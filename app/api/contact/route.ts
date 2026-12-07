import { NextResponse } from "next/server";
import { getPlazos } from "@/data/plazos";
import {
  buildContactCustomerEmailHtml,
  buildContactOwnerEmailHtml,
} from "@/lib/email-templates";
import { isSameOriginRequest } from "@/lib/server/admin-auth";
import { DESTINATION_EMAIL, RESEND_OWNER_EMAIL, relayWithFormSubmit, sendWithResend } from "@/lib/server/email";
import { getClientIp, rateLimitAsync } from "@/lib/server/rate-limit";
import { addInboxItem } from "@/lib/server/inbox-store";
import { notifyOwnerMobile } from "@/lib/server/mobile-push";
import { buildWhatsAppReplyUrl } from "@/lib/phone";

export async function POST(request: Request) {
  let reqLang: "es" | "en" = "es";

  try {
    const body = await request.json().catch(() => null);
    reqLang =
      body && typeof body === "object" && (body as Record<string, unknown>).lang === "en"
        ? "en"
        : "es";
    const isEn = reqLang === "en";

    if (!isSameOriginRequest(request)) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn ? "Request origin not allowed." : "Origen de solicitud no permitido.",
        },
        { status: 403 }
      );
    }

    const ip = getClientIp(request);
    const rl = await rateLimitAsync(`contact:${ip}`, 10, 10 * 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Too many attempts in a row. Please wait a few minutes and try again."
            : "Demasiados intentos seguidos. Espera unos minutos e inténtalo de nuevo.",
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn ? "Invalid inquiry payload." : "Datos de consulta no válidos.",
        },
        { status: 400 }
      );
    }

    const { nombre, email, telefono, motivo, referencia, mensaje, _gotcha, turnstileToken } = body;

    // Anti-spam honeypot: reject bots silently
    if (_gotcha) {
      return NextResponse.json({ ok: true, provider: "spam-filtered" });
    }

    // Verificación Cloudflare Turnstile estricta (fail-closed) cuando TURNSTILE_SECRET_KEY está configurada
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();
    if (turnstileSecret) {
      const cleanToken = typeof turnstileToken === "string" ? turnstileToken.trim() : "";
      if (!cleanToken) {
        return NextResponse.json(
          {
            ok: false,
            error: isEn
              ? "Please complete the verification check before submitting."
              : "Completa la verificación antispam antes de enviar la consulta.",
          },
          { status: 400 }
        );
      }
      try {
        const verifyRes = await fetch(
          "https://challenges.cloudflare.com/turnstile/v0/siteverify",
          {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            signal: AbortSignal.timeout(5000),
            body: new URLSearchParams({
              secret: turnstileSecret,
              response: cleanToken,
              remoteip: ip,
            }),
          }
        );
        const verifyJson = (await verifyRes.json().catch(() => null)) as { success?: boolean } | null;
        if (!verifyRes.ok || !verifyJson?.success) {
          return NextResponse.json(
            {
              ok: false,
              error: isEn
                ? "Anti-spam verification failed. Please try again."
                : "Verificación antispam (Turnstile) no superada.",
            },
            { status: 400 }
          );
        }
      } catch {
        return NextResponse.json(
          {
            ok: false,
            error: isEn
              ? "Unable to validate verification check. Please try again."
              : "No se pudo validar la verificación antispam. Inténtalo de nuevo.",
          },
          { status: 503 }
        );
      }
    }

    if (
      typeof nombre !== "string" ||
      typeof email !== "string" ||
      typeof mensaje !== "string" ||
      (telefono !== undefined && typeof telefono !== "string") ||
      (motivo !== undefined && typeof motivo !== "string") ||
      (referencia !== undefined && typeof referencia !== "string")
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn ? "Invalid field types in inquiry." : "Tipos de campo no válidos en la consulta.",
        },
        { status: 400 }
      );
    }

    const rawNombre = nombre.trim();
    const rawEmail = email.trim();
    const rawMensaje = mensaje.trim();
    if (!rawNombre || !rawEmail || !rawMensaje) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Missing required fields (name, email, or message)."
            : "Faltan campos obligatorios (nombre, correo o mensaje).",
        },
        { status: 400 }
      );
    }

    if (
      rawNombre.length > 200 ||
      rawEmail.length > 200 ||
      rawMensaje.length > 10000 ||
      /[\r\n\0]/.test(rawNombre) ||
      /[\r\n\0]/.test(rawEmail) ||
      (typeof telefono === "string" && /[\r\n\0]/.test(telefono)) ||
      (typeof motivo === "string" && /[\r\n\0]/.test(motivo)) ||
      (typeof referencia === "string" && /[\r\n\0]/.test(referencia))
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Invalid characters or field length exceeded."
            : "Caracteres no válidos o longitud máxima superada.",
        },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(rawEmail)) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Please enter a valid email address."
            : "El formato de correo electrónico no es válido.",
        },
        { status: 400 }
      );
    }

    const cleanNombre = rawNombre.slice(0, 140);
    const cleanEmail = rawEmail.slice(0, 160);
    const cleanTelefono = telefono ? telefono.trim().slice(0, 40) : "";
    const cleanMotivo = (motivo || (isEn ? "Inquiry" : "Consulta")).trim().slice(0, 80);
    const cleanReferencia = referencia ? referencia.trim().slice(0, 200) : "";
    const cleanMensaje = rawMensaje.slice(0, 4000);
    const plazos = getPlazos(reqLang);

    const subject = `[JARAL · ${cleanMotivo.toUpperCase()}${isEn ? " · EN" : ""}] ${cleanNombre}`;

    const whatsappUrl = buildWhatsAppReplyUrl(
      cleanTelefono,
      isEn
        ? `Hi ${cleanNombre}, this is Javier Espinosa following up on your inquiry regarding ${cleanMotivo}.`
        : `Hola ${cleanNombre}, soy Javier Espinosa. Te contacto respecto a tu consulta sobre ${cleanMotivo}.`
    );

    // Registrar en la bandeja unificada de administración + aviso push al móvil en paralelo
    const mobilePushPromise = notifyOwnerMobile({
      kind: "consulta",
      title: `Nueva consulta${isEn ? " (EN/US)" : ""} · ${cleanNombre}`,
      message: [
        `Motivo: ${cleanMotivo}${cleanReferencia ? ` (${cleanReferencia})` : ""}`,
        `Email: ${cleanEmail}`,
        cleanTelefono ? `Tel: ${cleanTelefono}` : "",
        cleanMensaje.slice(0, 220),
      ]
        .filter(Boolean)
        .join("\n"),
      priority: 4,
      tags: ["camera", "envelope_with_arrow"],
      tab: "inbox",
      whatsappUrl,
    }).catch(() => ({ ntfySent: false, telegramSent: false, anySent: false }));

    try {
      const type = cleanMotivo.toLowerCase().includes("rally")
        ? "rally"
        : cleanMotivo.toLowerCase().includes("licencia")
        ? "licencia"
        : "consulta";

      await addInboxItem({
        type,
        customerName: cleanNombre,
        customerEmail: cleanEmail,
        customerPhone: cleanTelefono || undefined,
        subject: cleanReferencia ? `${cleanMotivo} — ${cleanReferencia}` : cleanMotivo,
        message: cleanMensaje,
        photoTitle: cleanReferencia || undefined,
        status: "pendiente",
      });
    } catch (err) {
      console.warn("[contact] Error guardando en bandeja de admin:", err);
    }

    // 1. Envío mediante Resend API si RESEND_API_KEY está configurada
    const resendOk = await sendWithResend(
      {
        to: [RESEND_OWNER_EMAIL],
        replyTo: cleanEmail,
        subject,
        html: buildContactOwnerEmailHtml({
          nombre: cleanNombre,
          email: cleanEmail,
          motivo: cleanMotivo,
          asunto: cleanReferencia || subject,
          mensaje: cleanMensaje,
        }),
        text: [
          `Nueva consulta desde la web oficial de Javier Espinosa Martínez (${reqLang.toUpperCase()})`,
          `--------------------------------------------------------------`,
          `Nombre / Entidad: ${cleanNombre}`,
          `Correo electrónico: ${cleanEmail}`,
          `Teléfono: ${cleanTelefono || "No indicado"}`,
          `Tipo de solicitud: ${cleanMotivo}`,
          `Obra(s) o formato de referencia: ${cleanReferencia || "General"}`,
          ``,
          `Mensaje:`,
          cleanMensaje,
        ].join("\n"),
      },
      "contact"
    );

    if (resendOk) {
      await mobilePushPromise;
      // Enviar correo de confirmación automática al remitente en su idioma
      const confirmationSent = await sendWithResend(
        {
          to: [cleanEmail],
          replyTo: DESTINATION_EMAIL,
          subject: isEn
            ? "Inquiry Received — JARAL by Javier Espinosa"
            : "Confirmación de consulta recibida — JARAL",
          html: buildContactCustomerEmailHtml({
            nombre: cleanNombre,
            motivo: cleanMotivo,
            referencia: cleanReferencia || undefined,
            lang: reqLang,
          }),
          text: isEn
            ? `Hi ${cleanNombre},\n\nThank you for contacting JARAL regarding ${cleanMotivo}${cleanReferencia ? ` (${cleanReferencia})` : ""}.\n${plazos.respuesta}\n\nJARAL — Javier Espinosa Martínez\nTenerife, Canary Islands`
            : `Hola ${cleanNombre},\n\nHemos recibido tu consulta en JARAL (${cleanMotivo} · ${cleanReferencia || "General"}).\n${plazos.respuesta}\n\nJARAL — Javier Espinosa Martínez\nTenerife, Islas Canarias`,
        },
        "contact-customer"
      ).catch(() => false);

      return NextResponse.json({ ok: true, provider: "resend", confirmationSent });
    }

    // 2. FormSubmit AJAX relay directo a DESTINATION_EMAIL
    const relay = await relayWithFormSubmit(
      {
        _subject: subject,
        _replyto: cleanEmail,
        Idioma: reqLang.toUpperCase(),
        Nombre: cleanNombre,
        Email: cleanEmail,
        Telefono: cleanTelefono || "No indicado",
        Motivo: cleanMotivo,
        Referencia_Obra: cleanReferencia || "General",
        Mensaje: cleanMensaje,
      },
      "contact"
    );

    const mobilePush = await mobilePushPromise;

    if (relay === "sent") {
      return NextResponse.json({ ok: true, provider: "formsubmit", mobileNotified: mobilePush.anySent });
    }

    if (mobilePush.anySent) {
      return NextResponse.json({ ok: true, provider: "mobile-push", mobileNotified: true });
    }

    if (relay === "needs-activation") {
      return NextResponse.json(
        {
          ok: false,
          needsActivation: true,
          error: isEn
            ? `Email relay pending activation for ${DESTINATION_EMAIL}. Please use the direct email option below.`
            : `FormSubmit ha enviado un correo de activación a ${DESTINATION_EMAIL}. Revisa tu bandeja de entrada o correo no deseado y haz clic en 'Activate Form'.`,
          destinationEmail: DESTINATION_EMAIL,
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        missingConfig: true,
        error: isEn
          ? "Automatic form delivery is unavailable right now. Please send directly via email."
          : "Pasarela automática no disponible. Por favor, utilice el envío directo por gestor de correo.",
        destinationEmail: DESTINATION_EMAIL,
      },
      { status: 503 }
    );
  } catch (error) {
    console.error("[contact] Error procesando consulta:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          reqLang === "en"
            ? "Error processing your inquiry. Please try again."
            : "Error procesando la solicitud.",
      },
      { status: 500 }
    );
  }
}
