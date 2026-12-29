import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { BASE_PRINT_FORMATS, formatPaperDimensions } from "@/data/formatos";
import { WORKS_EN } from "@/data/works-en";
import {
  DEFAULT_EUR_USD_RATE,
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
import { normalizeExpressOrder, normalizeOrder } from "@/lib/server/order";
import { getClientIp, rateLimitAsync } from "@/lib/server/rate-limit";
import { encodeSoldItemsMetadata } from "@/lib/sold-items-metadata";
import {
  BUNDLE_DISCOUNT_RATE,
  computeBundleSummary,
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

let cachedFxRates: { rates: FxRates; fetchedAt: number } | null = null;

async function getServerFxRates(): Promise<FxRates> {
  const override = Number(process.env.NEXT_PUBLIC_EUR_USD_RATE);
  if (Number.isFinite(override) && override > 0) {
    return { eur: 1, usd: override, gbp: FALLBACK_ECB_EUR_GBP_RATE };
  }

  if (cachedFxRates && Date.now() - cachedFxRates.fetchedAt < 6 * 60 * 60 * 1000) {
    return cachedFxRates.rates;
  }

  try {
    const res = await fetch("https://api.frankfurter.dev/v1/latest?from=EUR&to=USD,GBP", {
      signal: AbortSignal.timeout(2500),
    });
    if (res.ok) {
      const data = (await res.json()) as { rates?: { GBP?: number } };
      const gbp = Number(data?.rates?.GBP);
      if (Number.isFinite(gbp) && gbp > 0) {
        const rates: FxRates = {
          eur: 1,
          usd: DEFAULT_EUR_USD_RATE,
          gbp,
        };
        cachedFxRates = { rates, fetchedAt: Date.now() };
        return rates;
      }
    }
  } catch {
    // Fallback a última referencia verificada
  }

  return DEFAULT_FX_RATES;
}

function appendLineItems(
  params: URLSearchParams,
  items: CartItem[],
  checkoutLang: SiteLang,
  currency: SiteCurrency,
  fxRates: FxRates,
  hasBundleDiscount: boolean,
  automaticTaxEnabled: boolean,
  productTaxCode: string
) {
  items.forEach((item, index) => {
    const spec = BASE_PRINT_FORMATS[item.format.id];
    const localizedTitle =
      checkoutLang === "en"
        ? WORKS_EN[item.photoId]?.title || WORKS_EN[item.slug]?.title || item.title
        : item.title;
    const formatLabel =
      checkoutLang === "en" ? spec?.nameEn || item.format.name : item.format.name;
    const dimsLabel = formatPaperDimensions(
      item.format.dimensions || spec?.dimensions || "50 × 70 cm",
      checkoutLang
    );
    const finishLabel =
      checkoutLang === "en"
        ? "Unframed matte archival cotton print · Limited edition"
        : "Lámina en papel algodón Fine Art mate · Edición limitada";
    const bundleNote = hasBundleDiscount
      ? checkoutLang === "en"
        ? " · Collector Set -15% Applied"
        : " · Pack Coleccionista -15% aplicado"
      : "";
    const description = `${formatLabel} · ${dimsLabel} · ${finishLabel}${bundleNote}`;
    const baseMajor = convertEurAmount(item.unitPrice, currency, fxRates);
    const discountedCents = hasBundleDiscount
      ? Math.round(baseMajor * (1 - BUNDLE_DISCOUNT_RATE) * 100)
      : Math.round(baseMajor * 100);

    params.append(`line_items[${index}][quantity]`, String(item.quantity));
    params.append(`line_items[${index}][price_data][currency]`, currency);
    params.append(
      `line_items[${index}][price_data][unit_amount]`,
      String(discountedCents)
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
  params.append("branding_settings[background_color]", "#F4F0E8");
  params.append("branding_settings[button_color]", "#161614");
  params.append("branding_settings[border_style]", "rectangular");
  params.append("branding_settings[font_family]", "inter");
  if (SITE_URL.startsWith("https://")) {
    params.append("branding_settings[icon][type]", "url");
    params.append("branding_settings[icon][url]", `${SITE_URL}/icon-512.png`);
  }
  params.append(
    "custom_text[submit][message]",
    isEn
      ? "14-day withdrawal right from delivery (buyer pays return shipping; refund incl. standard outbound shipping within 14 days max) · 3-year legal warranty."
      : "Derecho de desistimiento de 14 días naturales desde la entrega (envío de devolución a cargo del comprador; reembolso con envío estándar de ida en 14 días máx.) · Garantía legal de 3 años."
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
    const rl = await rateLimitAsync(`checkout:${ip}`, 30, 10 * 60 * 1000);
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

    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn ? "Invalid checkout payload." : "Datos de pago no válidos.",
        },
        { status: 400 }
      );
    }

    if ((raw as Record<string, unknown>)._gotcha) {
      return NextResponse.json({ ok: true, mode: "filtered" });
    }

    const isExpress = Boolean((raw as Record<string, unknown>).express === true);

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const printsPath = localizeHref("/prints", checkoutLang);
    const automaticTaxEnabled = process.env.STRIPE_AUTOMATIC_TAX === "true";
    const adaptivePricingEnabled = process.env.STRIPE_ADAPTIVE_PRICING !== "false";
    const productTaxCode = process.env.STRIPE_PRODUCT_TAX_CODE?.trim() || "";
    const requestedCurrency = (raw as Record<string, unknown>).currency;
    if (
      requestedCurrency !== undefined &&
      requestedCurrency !== null &&
      requestedCurrency !== "" &&
      !isSiteCurrency(requestedCurrency)
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn ? "Unsupported currency requested." : "Divisa solicitada no admitida.",
        },
        { status: 400 }
      );
    }
    const currency: SiteCurrency = isSiteCurrency(requestedCurrency)
      ? requestedCurrency
      : isEn
      ? "usd"
      : "eur";
    const fxRates = currency === "gbp" ? await getServerFxRates() : DEFAULT_FX_RATES;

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
          const title = isEn
            ? WORKS_EN[it.photoId]?.title || WORKS_EN[it.slug]?.title || it.title
            : it.title;
          const fmtName = isEn
            ? BASE_PRINT_FORMATS[it.format.id]?.nameEn || it.format.name
            : it.format.name;
          return `${it.quantity}× ${title} (${fmtName})`;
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

      const expressSubtotalMajor = convertEurAmount(expressRes.netSubtotal, currency, fxRates);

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
      params.append("metadata[subtotalEur]", String(expressRes.netSubtotal));
      if (expressRes.hasBundleDiscount) {
        params.append("metadata[bundleDiscountEur]", String(expressRes.bundleDiscountEur));
      }
      params.append("metadata[itemsSummary]", itemsSummary);
      for (const [k, v] of Object.entries(encodeSoldItemsMetadata(expressRes.items))) {
        params.append(`metadata[${k}]`, v);
      }

      appendLineItems(
        params,
        expressRes.items,
        checkoutLang,
        currency,
        fxRates,
        expressRes.hasBundleDiscount,
        automaticTaxEnabled,
        productTaxCode
      );

      // Opciones nativas de envío en Stripe Checkout (incluye Free Insured Shipping si alcanza umbral)
      const isFreeIntl = expressRes.subtotal >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
      const toCents = (eurCost: number) =>
        eurCost === 0 ? 0 : Math.round(convertEurAmount(eurCost, currency, fxRates) * 100);

      const appendShippingOption = (
        index: number,
        amountCents: number,
        displayName: string,
        minDays: number,
        maxDays: number
      ) => {
        params.append(`shipping_options[${index}][shipping_rate_data][type]`, "fixed_amount");
        params.append(
          `shipping_options[${index}][shipping_rate_data][fixed_amount][currency]`,
          currency
        );
        params.append(
          `shipping_options[${index}][shipping_rate_data][fixed_amount][amount]`,
          String(amountCents)
        );
        params.append(
          `shipping_options[${index}][shipping_rate_data][display_name]`,
          displayName
        );
        params.append(
          `shipping_options[${index}][shipping_rate_data][delivery_estimate][minimum][unit]`,
          "business_day"
        );
        params.append(
          `shipping_options[${index}][shipping_rate_data][delivery_estimate][minimum][value]`,
          String(minDays)
        );
        params.append(
          `shipping_options[${index}][shipping_rate_data][delivery_estimate][maximum][unit]`,
          "business_day"
        );
        params.append(
          `shipping_options[${index}][shipping_rate_data][delivery_estimate][maximum][value]`,
          String(maxDays)
        );
        if (automaticTaxEnabled) {
          params.append(
            `shipping_options[${index}][shipping_rate_data][tax_behavior]`,
            "inclusive"
          );
          params.append(
            `shipping_options[${index}][shipping_rate_data][tax_code]`,
            STRIPE_SHIPPING_TAX_CODE
          );
        }
      };

      if (isFreeIntl) {
        appendShippingOption(
          0,
          0,
          isEn
            ? "FREE Insured Air Shipping · US & Worldwide (Rigid Tube)"
            : "Envío Asegurado GRATIS · Canarias, Península, Europa y EE. UU.",
          isEn ? 19 : 10,
          isEn ? 35 : 30
        );
      } else {
        const intlCents = toCents(computeShippingCost("internacional", expressRes.subtotal));
        const euCents = toCents(computeShippingCost("europa", expressRes.subtotal));
        const spainCents = toCents(computeShippingCost("peninsula", expressRes.subtotal));

        if (isEn) {
          appendShippingOption(
            0,
            intlCents,
            "Insured Tracked Air Shipping · US & Worldwide (Rigid Tube)",
            19,
            35
          );
          appendShippingOption(
            1,
            euCents,
            "Europe (EU) · Insured Rigid Tube",
            17,
            30
          );
          appendShippingOption(
            2,
            spainCents,
            "Mainland Spain & Balearic Islands (Registered Tube)",
            14,
            25
          );
          appendShippingOption(
            3,
            0,
            "Canary Islands (Free Rigid Tube Delivery)",
            10,
            17
          );
        } else {
          appendShippingOption(
            0,
            0,
            "Tenerife e Islas Canarias (Envío Gratis Asegurado)",
            10,
            17
          );
          appendShippingOption(
            1,
            spainCents,
            "España Peninsular y Baleares (Tubo Rígido Asegurado)",
            14,
            25
          );
          appendShippingOption(
            2,
            euCents,
            "Europa UE (Tubo Rígido Asegurado)",
            17,
            30
          );
          appendShippingOption(
            3,
            intlCents,
            "EE. UU. y Resto del Mundo (Envío Aéreo Asegurado)",
            19,
            35
          );
        }
      }

      const bodyString = params.toString();
      const payloadHash = createHash("sha256").update(bodyString).digest("hex").slice(0, 24);
      const idempotencyKey = `${expressRes.orderId}-${payloadHash}`;

      const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        signal: AbortSignal.timeout(12000),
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
        return NextResponse.json(
          {
            ok: false,
            error: isEn
              ? "Unable to open Stripe Checkout right now. Please try again or use the order form."
              : "No pudimos abrir Stripe ahora mismo. Inténtalo de nuevo o usa el formulario directo.",
          },
          { status: 502 }
        );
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
        const title = isEn
          ? WORKS_EN[it.photoId]?.title || WORKS_EN[it.slug]?.title || it.title
          : it.title;
        const fmtName = isEn
          ? BASE_PRINT_FORMATS[it.format.id]?.nameEn || it.format.name
          : it.format.name;
        return `${it.quantity}× ${title} (${fmtName})`;
      })
      .join(", ")
      .slice(0, 500);
    const statePart = order.customer.estado ? `, ${order.customer.estado}` : "";
    const shippingAddressSummary =
      `${order.customer.direccion}, ${order.customer.ciudad}${statePart} ${order.customer.codigoPostal} (${order.customer.pais})`.slice(
        0,
        500
      );

    const orderBundle = computeBundleSummary(order.items);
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
    const orderTotalMajor = convertEurAmount(orderTotalEur, currency, fxRates);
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
    if (orderBundle.hasBundleDiscount) {
      params.append("metadata[bundleDiscountEur]", String(orderBundle.discountEur));
    }
    params.append("metadata[expectedTotalEur]", String(order.total ?? order.subtotal));
    params.append("metadata[itemsSummary]", itemsSummary);
    for (const [k, v] of Object.entries(encodeSoldItemsMetadata(order.items))) {
      params.append(`metadata[${k}]`, v);
    }

    appendLineItems(
      params,
      order.items,
      checkoutLang,
      currency,
      fxRates,
      orderBundle.hasBundleDiscount,
      automaticTaxEnabled,
      productTaxCode
    );

    // Envío en tubo rígido si aplica coste
    if (order.shippingCost && order.shippingCost > 0) {
      const shippingIdx = order.items.length;
      const localizedZones = getShippingZones(checkoutLang);
      const zoneInfo = order.shippingZone ? localizedZones[order.shippingZone] : null;
      const shippingMajor = convertEurAmount(order.shippingCost, currency, fxRates);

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
            ? "Tracked insured delivery in high-density rigid cylindrical tube (12–25 business days indicative to US)"
            : "Entrega certificada en tubo rígido cilíndrico de alta densidad")
      );
    }

    const bodyString = params.toString();
    const payloadHash = createHash("sha256").update(bodyString).digest("hex").slice(0, 24);
    const idempotencyKey = `${order.orderId}-${payloadHash}`;

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      signal: AbortSignal.timeout(12000),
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
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Could not start card checkout with Stripe right now. You can retry or switch to Studio invoice / reservation."
            : "No pudimos iniciar el pago con tarjeta en Stripe ahora mismo. Puedes reintentar o elegir transferencia bancaria.",
        },
        { status: 502 }
      );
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
