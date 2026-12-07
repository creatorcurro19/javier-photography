import { NextResponse } from "next/server";
import { buildWelcomeSubscriberEmailHtml } from "@/lib/email-templates";
import {
  DESTINATION_EMAIL,
  RESEND_OWNER_EMAIL,
  relayWithFormSubmit,
  sendWithResend,
} from "@/lib/server/email";
import { getClientIp, rateLimitAsync } from "@/lib/server/rate-limit";
import { notifyOwnerMobile } from "@/lib/server/mobile-push";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let reqLang: "es" | "en" = "es";

  try {
    const body = await req.json().catch(() => null);
    reqLang = body?.lang === "en" ? "en" : "es";
    const isEn = reqLang === "en";

    const ip = getClientIp(req);
    const rl = await rateLimitAsync(`subscribe:${ip}`, 8, 10 * 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json(
        {
          error: isEn
            ? "Too many attempts in a row. Please try again in a few minutes."
            : "Demasiados intentos seguidos. Inténtalo de nuevo en unos minutos.",
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        {
          error: isEn ? "Invalid subscription payload." : "Datos de suscripción no válidos.",
        },
        { status: 400 }
      );
    }

    if (body._gotcha) {
      return NextResponse.json({ ok: true, provider: "spam-filtered" });
    }
    const rawEmailInput = typeof body.email === "string" ? body.email : "";
    const rawEmail = rawEmailInput.trim().toLowerCase();
    const consent = Boolean(body.consent);

    if (
      !rawEmail ||
      rawEmail.length > 160 ||
      /[\r\n\0]/.test(rawEmailInput) ||
      !EMAIL_RE.test(rawEmail)
    ) {
      return NextResponse.json(
        {
          error: isEn
            ? "Please enter a valid email address."
            : "Dirección de correo electrónico no válida.",
        },
        { status: 400 }
      );
    }

    if (!consent) {
      return NextResponse.json(
        {
          error: isEn
            ? "Please accept the privacy policy to join the Collector's Circle."
            : "Debes aceptar la política de privacidad y el consentimiento RGPD.",
        },
        { status: 400 }
      );
    }

    const provider = process.env.NEWSLETTER_PROVIDER;
    const apiKey = process.env.RESEND_API_KEY;
    const audienceId = process.env.NEWSLETTER_AUDIENCE_ID;
    const webhookUrl = process.env.NEWSLETTER_WEBHOOK_URL;
    const promoCode = process.env.NEXT_PUBLIC_WELCOME_PROMO_CODE?.trim() || "COLLECTOR10";
    const timestamp = new Date().toISOString();

    const sendWelcomeEmail = () =>
      sendWithResend(
        {
          to: [rawEmail],
          replyTo: DESTINATION_EMAIL,
          subject: isEn
            ? "Your 3 Free 4K Wallpapers + 10% Welcome Code — JARAL"
            : "Tus 3 Fondos 4K Gratis + 10% de Bienvenida — JARAL",
          html: buildWelcomeSubscriberEmailHtml({
            lang: reqLang,
            promoCode: promoCode || undefined,
          }),
          text: isEn
            ? `Welcome to the JARAL Collector's Circle (by Javier Espinosa)!${promoCode ? ` Your welcome code for 10% off your first print: ${promoCode}.` : ""} Free 4K Wallpapers: https://www.jaraleditions.com/downloads/wallpapers/jaral-ojos-de-ambar-4k.jpg | https://www.jaraleditions.com/downloads/wallpapers/jaral-alba-sobre-el-volcan-4k.jpg | https://www.jaraleditions.com/downloads/wallpapers/jaral-dunas-crepusculo-mobile.jpg`
            : `¡Bienvenido/a al Círculo de Coleccionistas de JARAL (Javier Espinosa)!${promoCode ? ` Tu código de bienvenida del 10%: ${promoCode}.` : ""} Fondos 4K gratis: https://www.jaraleditions.com/downloads/wallpapers/jaral-ojos-de-ambar-4k.jpg | https://www.jaraleditions.com/downloads/wallpapers/jaral-alba-sobre-el-volcan-4k.jpg | https://www.jaraleditions.com/downloads/wallpapers/jaral-dunas-crepusculo-mobile.jpg`,
        },
        "subscribe-welcome"
      ).catch(() => false);

    const mobilePushPromise = notifyOwnerMobile({
      kind: "newsletter",
      title: `Nuevo coleccionista suscrito${isEn ? " (EN/US)" : ""}`,
      message: `${rawEmail}\nAlta en avisos de nuevas tiradas Fine Art (Idioma: ${reqLang.toUpperCase()}).`,
      priority: 3,
      tags: ["sparkles", "email"],
      tab: "inbox",
    }).catch(() => ({ ntfySent: false, telegramSent: false, anySent: false }));

    // 1. Webhook externo si está configurado
    if (webhookUrl) {
      try {
        const whRes = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: rawEmail, lang: reqLang, consent: true, date: timestamp }),
        });
        if (whRes.ok) {
          await Promise.all([mobilePushPromise, sendWelcomeEmail()]);
          return NextResponse.json({ ok: true, registered: true, provider: "webhook" });
        }
        console.error(`[subscribe] Webhook devolvió ${whRes.status}`);
      } catch (err) {
        console.error("[subscribe] Error conectando con webhook:", err);
      }
    }

    // 2. Resend Audiences si están configurados NEWSLETTER_PROVIDER="resend", RESEND_API_KEY y NEWSLETTER_AUDIENCE_ID
    if (provider === "resend" && apiKey && audienceId) {
      try {
        const res = await fetch(`https://api.resend.com/audiences/${audienceId}/contacts`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: rawEmail,
            unsubscribed: false,
          }),
        });

        if (res.ok) {
          await Promise.all([mobilePushPromise, sendWelcomeEmail()]);
          return NextResponse.json({ ok: true, registered: true, provider: "resend-audience" });
        }
        const errorData = await res.json().catch(() => ({}));
        console.error("[subscribe] Error en Resend Audiences:", errorData);
      } catch (err) {
        console.error("[subscribe] Error de red con Resend Audiences:", err);
      }
    }

    // 3. Respaldo por correo al autor (Resend transactional o FormSubmit) para no perder ningún suscriptor
    const subject = `[NUEVO SUSCRIPTOR TIRADAS FINE ART${isEn ? " · EN/US" : ""}] ${rawEmail}`;
    const text = [
      `Nueva alta en Avisos de Nuevas Tiradas de Autor (RGPD aceptado)`,
      `---------------------------------------------------------------`,
      `Correo del coleccionista: ${rawEmail}`,
      `Idioma: ${reqLang.toUpperCase()}`,
      `Consentimiento RGPD: Sí (${timestamp})`,
    ].join("\n");

    const emailedViaResend = await sendWithResend(
      {
        to: [RESEND_OWNER_EMAIL],
        replyTo: rawEmail,
        subject,
        text,
      },
      "subscribe-fallback"
    );

    if (emailedViaResend) {
      await Promise.all([mobilePushPromise, sendWelcomeEmail()]);
      return NextResponse.json({ ok: true, registered: true, provider: "resend-email" });
    }

    const relay = await relayWithFormSubmit(
      {
        _subject: subject,
        _replyto: rawEmail,
        Suscriptor_Email: rawEmail,
        Idioma: reqLang.toUpperCase(),
        Consentimiento_RGPD: `Aceptado (${timestamp})`,
        Lista: "Collector's Circle · Fine Art",
      },
      "subscribe-fallback"
    );

    const mobilePush = await mobilePushPromise;

    if (relay === "sent") {
      return NextResponse.json({ ok: true, registered: true, provider: "formsubmit" });
    }

    if (mobilePush.anySent) {
      return NextResponse.json({ ok: true, registered: true, provider: "mobile-push" });
    }

    console.warn(
      `[subscribe] No hay proveedor de newsletter ni relé activo para registrar a ${rawEmail}. ` +
        `Configura RESEND_API_KEY (y opcionalmente NEWSLETTER_PROVIDER="resend" + NEWSLETTER_AUDIENCE_ID) o NEWSLETTER_WEBHOOK_URL.`
    );

    return NextResponse.json(
      {
        ok: false,
        registered: false,
        error: isEn
          ? "Automatic signup is temporarily unavailable. You can reach us via Contact to join the Collector's Circle."
          : "El servicio de suscripción automática no está disponible en este momento. Puedes escribirnos desde Contacto para unirte a la lista privada.",
      },
      { status: 503 }
    );
  } catch (error) {
    console.error("[subscribe] Error inesperado:", error);
    return NextResponse.json(
      {
        error:
          reqLang === "en"
            ? "Server error while processing your signup. Please try again."
            : "Error interno del servidor al procesar la suscripción.",
      },
      { status: 500 }
    );
  }
}
