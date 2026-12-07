import { createHash, randomBytes } from "crypto";
import { NextResponse } from "next/server";
import {
  DEFAULT_FX_RATES,
  FALLBACK_ECB_EUR_GBP_RATE,
  convertEurAmount,
  isSiteCurrency,
  type FxRates,
  type SiteCurrency,
} from "@/lib/fx-constants";
import { localizeHref, type SiteLang } from "@/lib/i18n-helpers";
import { SITE_URL } from "@/lib/metadata";
import { isSameOriginRequest } from "@/lib/server/admin-auth";
import { getClientIp, rateLimitAsync } from "@/lib/server/rate-limit";

const ALLOWED_GIFT_TIERS_EUR = new Set([100, 200, 350, 500]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function getServerFxRates(): Promise<FxRates> {
  try {
    const res = await fetch("https://api.frankfurter.dev/v1/latest?from=EUR&to=USD,GBP", {
      signal: AbortSignal.timeout(2500),
    });
    if (res.ok) {
      const data = (await res.json()) as { rates?: { USD?: number; GBP?: number } };
      const usd = Number(data?.rates?.USD);
      const gbp = Number(data?.rates?.GBP);
      if (Number.isFinite(usd) && usd > 0) {
        return {
          eur: 1,
          usd,
          gbp: Number.isFinite(gbp) && gbp > 0 ? gbp : FALLBACK_ECB_EUR_GBP_RATE,
        };
      }
    }
  } catch {
    // Fallback
  }
  return DEFAULT_FX_RATES;
}

function createGiftCode(): string {
  const token = randomBytes(3).toString("hex").toUpperCase();
  return `JARAL-GIFT-${token}`;
}

export async function POST(request: Request) {
  let lang: SiteLang = "es";

  try {
    const raw = await request.json().catch(() => null);
    lang = raw && typeof raw === "object" && raw.lang === "en" ? "en" : "es";
    const isEn = lang === "en";

    if (!isSameOriginRequest(request)) {
      return NextResponse.json(
        { ok: false, error: isEn ? "Request origin not allowed." : "Origen no permitido." },
        { status: 403 }
      );
    }

    const ip = getClientIp(request);
    const rl = await rateLimitAsync(`gift-card:${ip}`, 8, 10 * 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Too many attempts. Please wait a few minutes."
            : "Demasiados intentos seguidos. Espera unos minutos.",
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }

    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json(
        { ok: false, error: isEn ? "Invalid request payload." : "Datos de tarjeta regalo no válidos." },
        { status: 400 }
      );
    }

    const rawAmount = Number(raw.amountEur);
    if (!Number.isInteger(rawAmount) || !ALLOWED_GIFT_TIERS_EUR.has(rawAmount)) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Please select a valid gift card amount."
            : "Selecciona un importe válido de tarjeta regalo.",
        },
        { status: 400 }
      );
    }
    const amountEur = rawAmount;

    if (
      raw.currency !== undefined &&
      raw.currency !== null &&
      raw.currency !== "" &&
      !isSiteCurrency(raw.currency)
    ) {
      return NextResponse.json(
        { ok: false, error: isEn ? "Unsupported currency." : "Divisa no admitida." },
        { status: 400 }
      );
    }

    const rawRecipient = typeof raw.recipientName === "string" ? raw.recipientName : "";
    const rawSender = typeof raw.senderName === "string" ? raw.senderName : "";
    const rawRecipientEmail = typeof raw.recipientEmail === "string" ? raw.recipientEmail : "";
    if (/[\r\n\0]/.test(rawRecipient) || /[\r\n\0]/.test(rawSender) || /[\r\n\0]/.test(rawRecipientEmail)) {
      return NextResponse.json(
        { ok: false, error: isEn ? "Invalid input characters." : "Caracteres no válidos en el formulario." },
        { status: 400 }
      );
    }

    const recipientName = rawRecipient.trim().slice(0, 80);
    const senderName = rawSender.trim().slice(0, 80);
    const recipientEmail = rawRecipientEmail.trim().toLowerCase().slice(0, 140);
    const message =
      typeof raw.message === "string" ? raw.message.trim().slice(0, 240) : "";

    if (!recipientName || !senderName) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Please enter both recipient and sender names."
            : "Indica el nombre de quien recibe y quien envía el regalo.",
        },
        { status: 400 }
      );
    }

    if (recipientEmail && !EMAIL_RE.test(recipientEmail)) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Recipient email address is invalid."
            : "El correo del destinatario no es válido.",
        },
        { status: 400 }
      );
    }

    const currency: SiteCurrency = isSiteCurrency(raw?.currency)
      ? raw.currency
      : isEn
      ? "usd"
      : "eur";
    const fxRates = currency === "eur" ? DEFAULT_FX_RATES : await getServerFxRates();
    const amountMajor = convertEurAmount(amountEur, currency, fxRates);
    const amountCents = Math.round(amountMajor * 100);
    const giftCode = createGiftCode();

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json({
        ok: true,
        mode: "reservation",
        giftCode,
        amountMajor,
        currency: currency.toUpperCase(),
      });
    }

    const giftPath = localizeHref("/regalar", lang);
    const successQuery = new URLSearchParams({
      regalo: "confirmado",
      code: giftCode,
      amt: String(amountMajor),
      cur: currency.toUpperCase(),
      to: recipientName,
      from: senderName,
      ...(message ? { msg: message } : {}),
    });

    const params = new URLSearchParams();
    params.append("mode", "payment");
    params.append("ui_mode", "hosted_page");
    params.append("origin_context", "web");
    params.append("submit_type", "pay");
    params.append("customer_creation", "if_required");
    params.append("locale", lang);
    params.append("client_reference_id", giftCode);
    params.append(
      "branding_settings[display_name]",
      isEn ? "JARAL · Fine Art Editions" : "JARAL · Ediciones Fine Art"
    );
    params.append("branding_settings[background_color]", "#0B0C0E");
    params.append("branding_settings[button_color]", "#C5A880");
    params.append("branding_settings[border_style]", "rectangular");
    params.append("branding_settings[font_family]", "inter");
    params.append("branding_settings[icon][type]", "url");
    params.append("branding_settings[icon][url]", `${SITE_URL}/icon-512.png`);
    params.append(
      "custom_text[submit][message]",
      isEn
        ? "Your JARAL Gift Code is activated immediately after payment and sent by email ready to print or forward."
        : "Tu código regalo JARAL se activa automáticamente tras el pago y llega por correo listo para imprimir o reenviar."
    );
    params.append(
      "success_url",
      `${SITE_URL}${giftPath}?${successQuery.toString()}&session_id={CHECKOUT_SESSION_ID}`
    );
    params.append("cancel_url", `${SITE_URL}${giftPath}?regalo=cancelado`);
    params.append("payment_intent_data[description]", `JARAL Fine Art Gift Card · ${giftCode}`);
    params.append("payment_intent_data[statement_descriptor_suffix]", "JARAL");
    params.append("metadata[type]", "gift_card");
    params.append("metadata[orderId]", giftCode);
    params.append("metadata[giftCode]", giftCode);
    params.append("metadata[giftAmountEur]", String(amountEur));
    params.append("metadata[recipientName]", recipientName);
    params.append("metadata[recipientEmail]", recipientEmail);
    params.append("metadata[senderName]", senderName);
    params.append("metadata[giftMessage]", message);
    params.append("metadata[lang]", lang);
    params.append(
      "metadata[itemsSummary]",
      `Tarjeta Regalo Fine Art JARAL (${amountMajor} ${currency.toUpperCase()}) para ${recipientName}`
    );

    params.append("line_items[0][quantity]", "1");
    params.append("line_items[0][price_data][currency]", currency);
    params.append("line_items[0][price_data][unit_amount]", String(amountCents));
    params.append(
      "line_items[0][price_data][product_data][name]",
      isEn
        ? `JARAL Fine Art Gift Card (${amountMajor} ${currency.toUpperCase()})`
        : `Tarjeta Regalo Fine Art JARAL (${amountMajor} ${currency.toUpperCase()})`
    );
    params.append(
      "line_items[0][price_data][product_data][description]",
      isEn
        ? `For ${recipientName} from ${senderName} · Redeemable for 12 months on any limited-edition print`
        : `Para ${recipientName} de ${senderName} · Canjeable durante 12 meses en cualquier lámina de edición limitada`
    );
    params.append("line_items[0][price_data][product_data][images][0]", `${SITE_URL}/icon-512.png`);

    const bodyString = params.toString();
    const idempotencyKey = `${giftCode}-${createHash("sha256").update(bodyString).digest("hex").slice(0, 16)}`;

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": idempotencyKey,
      },
      body: bodyString,
    });

    const session = await stripeRes.json().catch(() => null);
    if (!stripeRes.ok || !session?.url) {
      console.error("[gift-card] Stripe error:", stripeRes.status, session?.error?.message ?? session);
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Could not open Stripe Checkout. Please try again."
            : "No se pudo abrir la pasarela de pago. Inténtalo de nuevo.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      mode: "stripe",
      url: session.url,
      giftCode,
    });
  } catch (err) {
    console.error("[gift-card] Error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: lang === "en" ? "Unexpected server error." : "Error interno al crear la tarjeta regalo.",
      },
      { status: 500 }
    );
  }
}
