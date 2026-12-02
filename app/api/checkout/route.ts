import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { BASE_PRINT_FORMATS, formatPaperDimensions } from "@/data/formatos";
import { WORKS_EN } from "@/data/works-en";
import {
  DEFAULT_EUR_USD_RATE,
  eurToUsd,
} from "@/lib/fx-constants";
import { localizeHref, type SiteLang } from "@/lib/i18n-helpers";
import { SITE_URL } from "@/lib/metadata";
import { isSameOriginRequest } from "@/lib/server/admin-auth";
import { normalizeExpressOrder, normalizeOrder } from "@/lib/server/order";
import { getClientIp, rateLimit } from "@/lib/server/rate-limit";
import {
  computeShippingCost,
  FREE_INTL_SHIPPING_THRESHOLD_EUR,
  getShippingZones,
  type CartItem,
} from "@/types/cart";

/** Tax Code oficial de Stripe para envíos físicos (PostCheckoutSessions OpenAPI spec). */
const STRIPE_SHIPPING_TAX_CODE = "txcd_92010001";

const EXPRESS_ALLOWED_COUNTRIES = [
  "US",
  "CA",
  "GB",
  "AU",
  "NZ",
  "IE",
  "ES",
  "FR",
  "DE",
  "IT",
  "NL",
  "BE",
  "PT",
  "AT",
  "CH",
  "SE",
  "NO",
  "DK",
  "FI",
  "JP",
  "MX",
];

let cachedFxRate: { rate: number; fetchedAt: number } | null = null;

async function getServerEurUsdRate(): Promise<number> {
  const override = Number(process.env.NEXT_PUBLIC_EUR_USD_RATE);
  if (Number.isFinite(override) && override > 0) return override;

  if (cachedFxRate && Date.now() - cachedFxRate.fetchedAt < 6 * 60 * 60 * 1000) {
    return cachedFxRate.rate;
  }

  try {
    const res = await fetch("https://api.frankfurter.dev/v1/latest?from=EUR&to=USD", {
      signal: AbortSignal.timeout(2500),
    });
    if (res.ok) {
      const data = (await res.json()) as { rates?: { USD?: number } };
      const live = Number(data?.rates?.USD);
      if (Number.isFinite(live) && live > 0) {
        cachedFxRate = { rate: live, fetchedAt: Date.now() };
        return live;
      }
    }
  } catch {
    // Fallback a última referencia verificada
  }

  return DEFAULT_EUR_USD_RATE;
}

function appendLineItems(
  params: URLSearchParams,
  items: CartItem[],
  checkoutLang: SiteLang,
  currency: "usd" | "eur",
  fxRate: number,
  automaticTaxEnabled: boolean,
  productTaxCode: string
) {
  items.forEach((item, index) => {
    const spec = BASE_PRINT_FORMATS[item.format.id];
    const localizedTitle =
      checkoutLang === "en" ? WORKS_EN[item.slug]?.title || item.title : item.title;
    const formatLabel =
      checkoutLang === "en" ? spec?.nameEn || item.format.name : item.format.name;
    const dimsLabel = formatPaperDimensions(
      item.format.dimensions || spec?.dimensions || "50 × 70 cm",
      checkoutLang
    );
    const finishLabel =
      checkoutLang === "en"
        ? "Unframed archival Hahnemühle Photo Rag 308g print · Signed & Numbered COA"
        : "Lámina Fine Art Hahnemühle Photo Rag 308g · Certificado firmado y numerado";
    const description = `${formatLabel} (${dimsLabel}) · ${finishLabel}`;
    const unitAmountMajor =
      currency === "usd" ? eurToUsd(item.unitPrice, fxRate) : item.unitPrice;

    params.append(`line_items[${index}][quantity]`, String(item.quantity));
    params.append(`line_items[${index}][price_data][currency]`, currency);
    params.append(
      `line_items[${index}][price_data][unit_amount]`,
      String(Math.round(unitAmountMajor * 100))
    );
    if (automaticTaxEnabled) {
      params.append(`line_items[${index}][price_data][tax_behavior]`, "inclusive");
      if (productTaxCode) {
        params.append(`line_items[${index}][price_data][product_data][tax_code]`, productTaxCode);
      }
    }
    params.append(
      `line_items[${index}][price_data][product_data][name]`,
      `Fine Art Print: ${localizedTitle}`
    );
    params.append(
      `line_items[${index}][price_data][product_data][description]`,
      description
    );
    if (item.image.startsWith("/")) {
      params.append(
        `line_items[${index}][price_data][product_data][images][0]`,
        `${SITE_URL}${item.image}`
      );
    }
  });
}

function appendJaralCheckoutBranding(
  params: URLSearchParams,
  checkoutLang: SiteLang
): void {
  const isEn = checkoutLang === "en";
  params.append(
    "branding_settings[display_name]",
    isEn ? "JARAL · Fine Art Editions" : "JARAL · Ediciones Fine Art"
  );
  params.append("branding_settings[background_color]", "#0B0C0E");
  params.append("branding_settings[button_color]", "#C5A880");
  params.append("branding_settings[border_style]", "rectangular");
  params.append("branding_settings[font_family]", "inter");
  if (SITE_URL.startsWith("https://")) {
    params.append("branding_settings[icon][type]", "url");
    params.append("branding_settings[icon][url]", `${SITE_URL}/icon-512.png`);
  }
  params.append(
    "custom_text[submit][message]",
    isEn
      ? "Signed & numbered Hahnemühle Photo Rag 308g limited edition · Includes Certificate of Authenticity · Insured rigid-tube delivery · 30-day return guarantee."
      : "Edición limitada firmada y numerada en Hahnemühle Photo Rag 308g · Incluye Certificado de Autenticidad · Envío asegurado en tubo rígido."
  );
}

export async function POST(request: Request) {
  let checkoutLang: SiteLang = "es";

  try {
    const raw = await request.json().catch(() => null);
    checkoutLang =
      raw && typeof raw === "object" && (raw as Record<string, unknown>).lang === "en"
        ? "en"
        : "es";
    const isEn = checkoutLang === "en";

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
    const rl = rateLimit(`checkout:${ip}`, 10, 10 * 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Too many checkout attempts. Please wait a few minutes and try again."
            : "Demasiadas solicitudes de pago seguidas. Espera unos minutos.",
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }

    if (raw && typeof raw === "object" && (raw as Record<string, unknown>)._gotcha) {
      return NextResponse.json({ ok: true, mode: "filtered" });
    }

    const isExpress = Boolean(
      raw && typeof raw === "object" && (raw as Record<string, unknown>).express === true
    );

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const printsPath = localizeHref("/prints", checkoutLang);
    const automaticTaxEnabled = process.env.STRIPE_AUTOMATIC_TAX === "true";
    const adaptivePricingEnabled = process.env.STRIPE_ADAPTIVE_PRICING !== "false";
    const productTaxCode = process.env.STRIPE_PRODUCT_TAX_CODE?.trim() || "";
    const currency: "usd" | "eur" = isEn ? "usd" : "eur";
    const fxRate = currency === "usd" ? await getServerEurUsdRate() : 1;

    // -------------------------------------------------------------------------
    // MODO A: EXPRESS CHECKOUT (Apple Pay / Google Pay / Link directo en Stripe)
    // -------------------------------------------------------------------------
    if (isExpress) {
      const expressRes = normalizeExpressOrder(raw, checkoutLang);
      if (!expressRes.ok) {
        return NextResponse.json({ ok: false, error: expressRes.error }, { status: 400 });
      }

      if (!stripeKey) {
        return NextResponse.json({
          ok: true,
          mode: "reservation",
          orderId: expressRes.orderId,
        });
      }

      const itemsSummary = expressRes.items
        .map((it) => {
          const title = isEn ? WORKS_EN[it.slug]?.title || it.title : it.title;
          return `${it.quantity}× ${title} (${it.format.name})`;
        })
        .join(", ")
        .slice(0, 500);

      const params = new URLSearchParams();
      params.append("mode", "payment");
      params.append("ui_mode", "hosted_page");
      params.append("origin_context", "web");
      params.append("submit_type", "pay");
      params.append("customer_creation", "if_required");
      params.append("allow_promotion_codes", "true");
      params.append("locale", checkoutLang);
      params.append("client_reference_id", expressRes.orderId);
      params.append("phone_number_collection[enabled]", "true");
      appendJaralCheckoutBranding(params, checkoutLang);

      EXPRESS_ALLOWED_COUNTRIES.forEach((cc, i) => {
        params.append(`shipping_address_collection[allowed_countries][${i}]`, cc);
      });

      // Campo opcional para dedicatoria manuscrita
      params.append("custom_fields[0][key]", "dedication");
      params.append("custom_fields[0][type]", "text");
      params.append("custom_fields[0][optional]", "true");
      params.append("custom_fields[0][label][type]", "custom");
      params.append(
        "custom_fields[0][label][custom]",
        isEn
          ? "Optional handwritten dedication or delivery note"
          : "Dedicatoria manuscrita o nota de entrega (opcional)"
      );

      if (adaptivePricingEnabled) {
        params.append("adaptive_pricing[enabled]", "true");
      }
      if (automaticTaxEnabled) {
        params.append("automatic_tax[enabled]", "true");
        params.append("tax_id_collection[enabled]", "true");
        params.append("billing_address_collection", "required");
      }

      const expressSubtotalMajor =
        currency === "usd"
          ? eurToUsd(expressRes.subtotal, fxRate)
          : expressRes.subtotal;

      params.append(
        "success_url",
        `${SITE_URL}${printsPath}?pago=confirmado&ref=${encodeURIComponent(expressRes.orderId)}&amt=${encodeURIComponent(String(expressSubtotalMajor))}&cur=${currency.toUpperCase()}&session_id={CHECKOUT_SESSION_ID}`
      );
      params.append(
        "cancel_url",
        `${SITE_URL}${printsPath}?pago=cancelado&ref=${encodeURIComponent(expressRes.orderId)}`
      );
      params.append("payment_intent_data[description]", `JARAL Fine Art · ${expressRes.orderId}`);
      params.append("payment_intent_data[statement_descriptor_suffix]", "JARAL");
      params.append("payment_intent_data[metadata][orderId]", expressRes.orderId);
      params.append("payment_intent_data[metadata][checkoutFlow]", "express");
      params.append("metadata[orderId]", expressRes.orderId);
      params.append("metadata[lang]", checkoutLang);
      params.append("metadata[checkoutFlow]", "express");
      params.append("metadata[subtotalEur]", String(expressRes.subtotal));
      params.append("metadata[itemsSummary]", itemsSummary);

      appendLineItems(
        params,
        expressRes.items,
        checkoutLang,
        currency,
        fxRate,
        automaticTaxEnabled,
        productTaxCode
      );

      // Opciones nativas de envío en Stripe Checkout (incluye Free Insured Shipping si alcanza umbral)
      const isFreeIntl = expressRes.subtotal >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
      const intlCostEur = computeShippingCost("internacional", expressRes.subtotal);
      const intlAmountCents =
        intlCostEur === 0
          ? 0
          : Math.round((currency === "usd" ? eurToUsd(intlCostEur, fxRate) : intlCostEur) * 100);

      params.append("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
      params.append("shipping_options[0][shipping_rate_data][fixed_amount][currency]", currency);
      params.append(
        "shipping_options[0][shipping_rate_data][fixed_amount][amount]",
        String(intlAmountCents)
      );
      params.append(
        "shipping_options[0][shipping_rate_data][display_name]",
        isFreeIntl
          ? isEn
            ? "FREE Insured Air Shipping · US & Worldwide (Rigid Tube)"
            : "Envío Aéreo Asegurado GRATIS · EE. UU. / Internacional"
          : isEn
          ? "Insured Tracked Air Shipping · US & Worldwide (Rigid Tube)"
          : "Envío Aéreo Asegurado · EE. UU. y Resto del Mundo"
      );
      params.append("shipping_options[0][shipping_rate_data][delivery_estimate][minimum][unit]", "business_day");
      params.append("shipping_options[0][shipping_rate_data][delivery_estimate][minimum][value]", "19");
      params.append("shipping_options[0][shipping_rate_data][delivery_estimate][maximum][unit]", "business_day");
      params.append("shipping_options[0][shipping_rate_data][delivery_estimate][maximum][value]", "30");
      if (automaticTaxEnabled) {
        params.append("shipping_options[0][shipping_rate_data][tax_behavior]", "inclusive");
        params.append("shipping_options[0][shipping_rate_data][tax_code]", STRIPE_SHIPPING_TAX_CODE);
      }

      if (!isFreeIntl) {
        const spainCostEur = computeShippingCost("peninsula", expressRes.subtotal);
        const spainAmountCents = Math.round(
          (currency === "usd" ? eurToUsd(spainCostEur, fxRate) : spainCostEur) * 100
        );
        params.append("shipping_options[1][shipping_rate_data][type]", "fixed_amount");
        params.append("shipping_options[1][shipping_rate_data][fixed_amount][currency]", currency);
        params.append(
          "shipping_options[1][shipping_rate_data][fixed_amount][amount]",
          String(spainAmountCents)
        );
        params.append(
          "shipping_options[1][shipping_rate_data][display_name]",
          isEn
            ? "Mainland Spain & Balearic Islands (Registered Tube)"
            : "España Peninsular y Baleares (Tubo Rígido)"
        );
        params.append("shipping_options[1][shipping_rate_data][delivery_estimate][minimum][unit]", "business_day");
        params.append("shipping_options[1][shipping_rate_data][delivery_estimate][minimum][value]", "13");
        params.append("shipping_options[1][shipping_rate_data][delivery_estimate][maximum][unit]", "business_day");
        params.append("shipping_options[1][shipping_rate_data][delivery_estimate][maximum][value]", "20");

        params.append("shipping_options[2][shipping_rate_data][type]", "fixed_amount");
        params.append("shipping_options[2][shipping_rate_data][fixed_amount][currency]", currency);
        params.append("shipping_options[2][shipping_rate_data][fixed_amount][amount]", "0");
        params.append(
          "shipping_options[2][shipping_rate_data][display_name]",
          isEn
            ? "Canary Islands (Free Rigid Tube Delivery)"
            : "Tenerife e Islas Canarias (Envío Gratis)"
        );
        params.append("shipping_options[2][shipping_rate_data][delivery_estimate][minimum][unit]", "business_day");
        params.append("shipping_options[2][shipping_rate_data][delivery_estimate][minimum][value]", "10");
        params.append("shipping_options[2][shipping_rate_data][delivery_estimate][maximum][unit]", "business_day");
        params.append("shipping_options[2][shipping_rate_data][delivery_estimate][maximum][value]", "16");
      }

      const bodyString = params.toString();
      const payloadHash = createHash("sha256").update(bodyString).digest("hex").slice(0, 24);
      const idempotencyKey = `${expressRes.orderId}-${payloadHash}`;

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
        console.error(
          `[checkout:express] Stripe no creó la sesión (${stripeRes.status}) para ${expressRes.orderId}:`,
          session?.error?.message ?? session
        );
        return NextResponse.json({
          ok: true,
          mode: "reservation",
          orderId: expressRes.orderId,
        });
      }

      return NextResponse.json({
        ok: true,
        mode: "stripe",
        url: session.url,
        orderId: expressRes.orderId,
      });
    }

    // -------------------------------------------------------------------------
    // MODO B: CHECKOUT CON FORMULARIO DE CLIENTE PRE-RELLENADO
    // -------------------------------------------------------------------------
    const result = normalizeOrder(raw, checkoutLang);
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }
    // Importes recalculados en servidor: se ignora cualquier precio enviado por el navegador.
    const order = result.order;

    if (!stripeKey) {
      return NextResponse.json({
        ok: true,
        mode: "reservation",
        orderId: order.orderId,
      });
    }

    const itemsSummary = order.items
      .map((it) => {
        const title = isEn ? WORKS_EN[it.slug]?.title || it.title : it.title;
        return `${it.quantity}× ${title} (${it.format.name})`;
      })
      .join(", ")
      .slice(0, 500);
    const statePart = order.customer.estado ? `, ${order.customer.estado}` : "";
    const shippingAddressSummary =
      `${order.customer.direccion}, ${order.customer.ciudad}${statePart} ${order.customer.codigoPostal} (${order.customer.pais})`.slice(
        0,
        500
      );

    const params = new URLSearchParams();
    params.append("mode", "payment");
    params.append("ui_mode", "hosted_page");
    params.append("origin_context", "web");
    params.append("submit_type", "pay");
    params.append("customer_creation", "if_required");
    params.append("allow_promotion_codes", "true");
    params.append("locale", checkoutLang);
    params.append("customer_email", order.customer.email);
    params.append("client_reference_id", order.orderId);
    appendJaralCheckoutBranding(params, checkoutLang);
    if (adaptivePricingEnabled) {
      params.append("adaptive_pricing[enabled]", "true");
    }
    if (automaticTaxEnabled) {
      params.append("automatic_tax[enabled]", "true");
      params.append("tax_id_collection[enabled]", "true");
      params.append("billing_address_collection", "required");
    }
    const orderTotalEur = order.total ?? order.subtotal;
    const orderTotalMajor =
      currency === "usd" ? eurToUsd(orderTotalEur, fxRate) : orderTotalEur;
    params.append(
      "success_url",
      `${SITE_URL}${printsPath}?pago=confirmado&ref=${encodeURIComponent(order.orderId)}&amt=${encodeURIComponent(String(orderTotalMajor))}&cur=${currency.toUpperCase()}&session_id={CHECKOUT_SESSION_ID}`
    );
    params.append(
      "cancel_url",
      `${SITE_URL}${printsPath}?pago=cancelado&ref=${encodeURIComponent(order.orderId)}`
    );
    params.append("payment_intent_data[description]", `JARAL Fine Art · ${order.orderId}`);
    params.append("payment_intent_data[statement_descriptor_suffix]", "JARAL");
    params.append("payment_intent_data[receipt_email]", order.customer.email);
    params.append("payment_intent_data[metadata][orderId]", order.orderId);
    params.append(
      "payment_intent_data[metadata][shippingZone]",
      order.shippingZone || (isEn ? "internacional" : "canarias")
    );
    params.append("metadata[orderId]", order.orderId);
    params.append("metadata[lang]", checkoutLang);
    params.append("metadata[customerName]", order.customer.nombre);
    params.append("metadata[customerEmail]", order.customer.email);
    params.append("metadata[customerPhone]", order.customer.telefono || "");
    params.append("metadata[shippingAddress]", shippingAddressSummary);
    params.append("metadata[shippingZone]", order.shippingZone || (isEn ? "internacional" : "canarias"));
    params.append("metadata[shippingCostEur]", String(order.shippingCost ?? 0));
    params.append("metadata[subtotalEur]", String(order.subtotal));
    params.append("metadata[expectedTotalEur]", String(order.total ?? order.subtotal));
    params.append("metadata[itemsSummary]", itemsSummary);

    appendLineItems(
      params,
      order.items,
      checkoutLang,
      currency,
      fxRate,
      automaticTaxEnabled,
      productTaxCode
    );

    // Envío en tubo rígido si aplica coste
    if (order.shippingCost && order.shippingCost > 0) {
      const shippingIdx = order.items.length;
      const localizedZones = getShippingZones(checkoutLang);
      const zoneInfo = order.shippingZone ? localizedZones[order.shippingZone] : null;
      const shippingMajor =
        currency === "usd" ? eurToUsd(order.shippingCost, fxRate) : order.shippingCost;

      params.append(`line_items[${shippingIdx}][quantity]`, "1");
      params.append(`line_items[${shippingIdx}][price_data][currency]`, currency);
      params.append(
        `line_items[${shippingIdx}][price_data][unit_amount]`,
        String(Math.round(shippingMajor * 100))
      );
      if (automaticTaxEnabled) {
        params.append(`line_items[${shippingIdx}][price_data][tax_behavior]`, "inclusive");
        params.append(
          `line_items[${shippingIdx}][price_data][product_data][tax_code]`,
          STRIPE_SHIPPING_TAX_CODE
        );
      }
      params.append(
        `line_items[${shippingIdx}][price_data][product_data][name]`,
        isEn
          ? `Insured rigid tube shipping (${zoneInfo?.label || "United States & Worldwide"})`
          : `Envío asegurado en tubo rígido (${zoneInfo?.label || "Península"})`
      );
      params.append(
        `line_items[${shippingIdx}][price_data][product_data][description]`,
        zoneInfo?.deliveryDays ||
          (isEn
            ? "Tracked insured delivery in high-density rigid cylindrical tube (12–20 business days to US)"
            : "Entrega certificada en tubo rígido cilíndrico de alta densidad")
      );
    }

    const bodyString = params.toString();
    const payloadHash = createHash("sha256").update(bodyString).digest("hex").slice(0, 24);
    const idempotencyKey = `${order.orderId}-${payloadHash}`;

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
      console.error(
        `[checkout] Stripe no creó la sesión (${stripeRes.status}) para ${order.orderId}:`,
        session?.error?.message ?? session
      );
      return NextResponse.json({
        ok: true,
        mode: "reservation",
        orderId: order.orderId,
      });
    }

    return NextResponse.json({
      ok: true,
      mode: "stripe",
      url: session.url,
      orderId: order.orderId,
    });
  } catch (error) {
    console.error("[checkout] Error inesperado:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          checkoutLang === "en"
            ? "Unable to start secure checkout right now. Please try again."
            : "Error inicializando el pago seguro.",
      },
      { status: 500 }
    );
  }
}
