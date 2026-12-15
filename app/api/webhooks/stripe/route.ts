import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import {
  buildGiftCardEmailHtml,
  buildStripePaymentCustomerEmailHtml,
} from "@/lib/email-templates";
import { buildWhatsAppReplyUrl } from "@/lib/phone";
import { addInboxItem, updateInboxItem } from "@/lib/server/inbox-store";
import { kvClaimOnce, kvRelease } from "@/lib/server/distributed-kv";
import { DESTINATION_EMAIL, RESEND_OWNER_EMAIL, sendWithResend } from "@/lib/server/email";
import { notifyOwnerMobile } from "@/lib/server/mobile-push";
import { incrementEditionsSold } from "@/lib/server/works-updater";
import { decodeSoldItemsMetadata } from "@/lib/sold-items-metadata";

export const runtime = "nodejs";

/** Tolerancia de 5 minutos para evitar ataques de repetición (igual que la librería oficial de Stripe). */
const SIGNATURE_TOLERANCE_SECONDS = 300;
const STRIPE_EVENT_DEDUP_TTL_SECONDS = 60 * 60 * 24;
const MAX_TRACKED_EVENTS = 500;
const processedEvents = new Set<string>();

function rememberProcessedEvent(eventId: string) {
  processedEvents.add(eventId);
  if (processedEvents.size > MAX_TRACKED_EVENTS) {
    const oldest = processedEvents.values().next().value;
    if (oldest) processedEvents.delete(oldest);
  }
}

async function claimStripeEvent(eventId: string): Promise<boolean> {
  if (!eventId) return true;
  if (processedEvents.has(eventId)) return false;

  const kvClaimed = await kvClaimOnce(
    `je:stripe:evt:${eventId}`,
    STRIPE_EVENT_DEDUP_TTL_SECONDS
  );
  if (kvClaimed === false) return false;
  rememberProcessedEvent(eventId);
  return true;
}

async function releaseStripeEvent(eventId: string): Promise<void> {
  if (!eventId) return;
  processedEvents.delete(eventId);
  await kvRelease(`je:stripe:evt:${eventId}`);
}

/**
 * Verifica la cabecera `Stripe-Signature` (esquema v1: HMAC-SHA256 de `${t}.${body}`).
 * https://docs.stripe.com/webhooks#verify-manually
 */
function verifyStripeSignature(rawBody: string, header: string | null, secret: string): boolean {
  if (!header) return false;
  const parts = header.split(",").map((p) => p.trim().split("=") as [string, string]);
  const timestamp = parts.find(([k]) => k === "t")?.[1];
  const signatures = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!timestamp || signatures.length === 0) return false;

  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (!Number.isFinite(age) || age > SIGNATURE_TOLERANCE_SECONDS) return false;

  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`, "utf8").digest();
  return signatures.some((sig) => {
    const received = Buffer.from(sig, "hex");
    return received.length === expected.length && timingSafeEqual(received, expected);
  });
}

function extractSessionContext(session: Record<string, unknown>) {
  const metadata = (session.metadata as Record<string, string>) || {};
  const sessionId = typeof session.id === "string" ? session.id : "";
  const orderId =
    metadata.orderId ||
    (session.client_reference_id as string) ||
    sessionId ||
    "STRIPE-SESSION";
  const amountTotal =
    typeof session.amount_total === "number" ? session.amount_total / 100 : undefined;
  const currency = ((session.currency as string) || "eur").toUpperCase();
  const amountLabel =
    amountTotal !== undefined
      ? `${Number.isInteger(amountTotal) ? amountTotal : amountTotal.toFixed(2)} ${currency}`
      : `Importe pendiente (${currency})`;

  const presentmentDetails = session.presentment_details as
    | { presentment_amount?: number; presentment_currency?: string }
    | undefined;
  const presentmentNote =
    presentmentDetails &&
    typeof presentmentDetails.presentment_amount === "number" &&
    typeof presentmentDetails.presentment_currency === "string" &&
    presentmentDetails.presentment_currency.toUpperCase() !== currency
      ? ` (Cobro Adaptive Pricing al cliente: ${(presentmentDetails.presentment_amount / 100).toFixed(2)} ${presentmentDetails.presentment_currency.toUpperCase()})`
      : "";

  const customerDetails = session.customer_details as
    | {
        email?: string;
        name?: string;
        phone?: string;
        address?: {
          line1?: string;
          line2?: string;
          city?: string;
          state?: string;
          postal_code?: string;
          country?: string;
        };
      }
    | undefined;
  const collectedInfo = session.collected_information as
    | {
        shipping_details?: {
          name?: string;
          address?: {
            line1?: string;
            line2?: string;
            city?: string;
            state?: string;
            postal_code?: string;
            country?: string;
          };
        };
      }
    | undefined;
  const directShippingDetails = session.shipping_details as
    | {
        name?: string;
        address?: {
          line1?: string;
          line2?: string;
          city?: string;
          state?: string;
          postal_code?: string;
          country?: string;
        };
      }
    | undefined;
  const stripeShipping = collectedInfo?.shipping_details || directShippingDetails;
  const addr = stripeShipping?.address || customerDetails?.address;
  const formattedStripeAddress = addr
    ? [
        [addr.line1, addr.line2].filter(Boolean).join(", "),
        [addr.city, addr.state, addr.postal_code].filter(Boolean).join(" "),
        addr.country ? `(${addr.country})` : "",
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  const customerName =
    metadata.customerName || stripeShipping?.name || customerDetails?.name || "No especificado";
  const customerEmail =
    customerDetails?.email || (session.customer_email as string) || metadata.customerEmail || "";
  const customerPhone = metadata.customerPhone || customerDetails?.phone || "";
  const shippingAddress =
    metadata.shippingAddress || formattedStripeAddress || "Ver dirección en Stripe Dashboard";
  const shippingZone =
    metadata.shippingZone || (addr?.country ? `Stripe (${addr.country})` : "No especificada");
  const itemsSummary = metadata.itemsSummary || "";
  const lang: "es" | "en" = metadata.lang === "en" ? "en" : "es";
  const paymentIntent =
    typeof session.payment_intent === "string" ? session.payment_intent : undefined;
  const gatewayRef = paymentIntent || sessionId;
  const isMockEvent = sessionId.startsWith("cs_test_mock_");

  return {
    orderId,
    sessionId,
    amountTotal,
    amountLabel,
    currency,
    presentmentNote,
    customerName,
    customerEmail,
    customerPhone,
    shippingAddress,
    shippingZone,
    itemsSummary,
    lang,
    gatewayRef,
    isMockEvent,
  };
}

async function createStripeGiftPromoCode(params: {
  giftCode: string;
  amountCents: number;
  currency: string;
  recipientName: string;
}): Promise<boolean> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey || params.amountCents <= 0) return false;

  try {
    const expiresAt = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;
    const couponBody = new URLSearchParams({
      amount_off: String(params.amountCents),
      currency: params.currency.toLowerCase(),
      duration: "once",
      max_redemptions: "1",
      redeem_by: String(expiresAt),
      name: `JARAL Gift Card · ${params.recipientName.slice(0, 22)}`,
    });

    const couponRes = await fetch("https://api.stripe.com/v1/coupons", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": `gift-coupon-${params.giftCode}`,
      },
      body: couponBody.toString(),
    });
    const coupon = await couponRes.json().catch(() => null);
    if (!couponRes.ok || !coupon?.id) {
      console.error("[stripe-webhook] No se pudo crear cupón de tarjeta regalo:", coupon);
      return false;
    }

    const promoBody = new URLSearchParams({
      "promotion[type]": "coupon",
      "promotion[coupon]": String(coupon.id),
      code: params.giftCode,
      max_redemptions: "1",
      expires_at: String(expiresAt),
      active: "true",
    });

    const promoRes = await fetch("https://api.stripe.com/v1/promotion_codes", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": `gift-promo-${params.giftCode}`,
      },
      body: promoBody.toString(),
    });
    if (!promoRes.ok) {
      // Compatibilidad con API Stripe previa que usa campo top-level `coupon`
      const legacyPromoBody = new URLSearchParams({
        coupon: String(coupon.id),
        code: params.giftCode,
        max_redemptions: "1",
        expires_at: String(expiresAt),
        active: "true",
      });
      const retry = await fetch("https://api.stripe.com/v1/promotion_codes", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
          "Idempotency-Key": `gift-promo-legacy-${params.giftCode}`,
        },
        body: legacyPromoBody.toString(),
      });
      return retry.ok;
    }
    return true;
  } catch (err) {
    console.error("[stripe-webhook] Error creando código promocional regalo:", err);
    return false;
  }
}

async function handlePaidSession(session: Record<string, unknown>) {
  const ctx = extractSessionContext(session);
  const metadata = (session.metadata as Record<string, string>) || {};

  // Flujo dedicado: Tarjeta Regalo Digital JARAL (activa cupón 1 uso en Stripe + email certificado)
  if (metadata.type === "gift_card" && metadata.giftCode) {
    const giftCode = metadata.giftCode;
    const recipientName = metadata.recipientName || ctx.customerName;
    const senderName = metadata.senderName || ctx.customerName;
    const recipientEmail = metadata.recipientEmail || "";
    const giftMessage = metadata.giftMessage || "";
    const amountCents = typeof session.amount_total === "number" ? session.amount_total : 0;

    let promoActivated = false;
    if (!ctx.isMockEvent && amountCents > 0) {
      promoActivated = await createStripeGiftPromoCode({
        giftCode,
        amountCents,
        currency: ctx.currency,
        recipientName,
      });
    }

    if (!ctx.isMockEvent) {
      await addInboxItem({
        id: giftCode,
        type: "pedido",
        customerName: senderName,
        customerEmail: ctx.customerEmail,
        subject: `Tarjeta Regalo JARAL (${giftCode}) — ${ctx.amountLabel}`,
        message: `Para: ${recipientName}${recipientEmail ? ` (${recipientEmail})` : ""}${giftMessage ? `\nDedicatoria: ${giftMessage}` : ""}`,
        status: "pagado",
        orderTotal: ctx.amountTotal,
        notes: `Tarjeta Regalo pagada vía Stripe (${ctx.amountLabel}). Código Stripe ${promoActivated ? "ACTIVADO automáticamente" : "revisar en Dashboard"}: ${giftCode}.`,
      }).catch(() => null);
    }

    if (!ctx.isMockEvent) {
      await notifyOwnerMobile({
        kind: "pago",
        title: `Tarjeta Regalo vendida · ${ctx.amountLabel}`,
        message: `Código: ${giftCode} (${promoActivated ? "activado en Stripe" : "revisar"})\nDe: ${senderName} → Para: ${recipientName}`,
        priority: 5,
        tags: ["gift", "white_check_mark"],
        tab: "inbox",
      }).catch(() => null);

      await sendWithResend(
        {
          to: [RESEND_OWNER_EMAIL],
          replyTo: ctx.customerEmail || undefined,
          subject: `[TARJETA REGALO VENDIDA] ${giftCode} — ${ctx.amountLabel}`,
          text: [
            `TARJETA REGALO FINE ART CONFIRMADA`,
            `Código: ${giftCode} (Estado cupón Stripe: ${promoActivated ? "ACTIVO 1 uso · 12 meses" : "Verificar manualmente"})`,
            `Importe: ${ctx.amountLabel}`,
            `De: ${senderName} (${ctx.customerEmail || "Sin email"})`,
            `Para: ${recipientName}${recipientEmail ? ` (${recipientEmail})` : ""}`,
            giftMessage ? `Dedicatoria: ${giftMessage}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        },
        "stripe-gift-owner"
      ).catch(() => null);
    }

    const recipients = Array.from(
      new Set([ctx.customerEmail, recipientEmail].filter((e) => Boolean(e)))
    );
    if (recipients.length > 0 && !ctx.isMockEvent) {
      await sendWithResend(
        {
          to: recipients,
          replyTo: DESTINATION_EMAIL,
          subject:
            ctx.lang === "en"
              ? `Your JARAL Fine Art Gift Card (${ctx.amountLabel}) · ${giftCode}`
              : `Tu Tarjeta Regalo Fine Art JARAL (${ctx.amountLabel}) · ${giftCode}`,
          html: buildGiftCardEmailHtml({
            lang: ctx.lang,
            giftCode,
            amountLabel: ctx.amountLabel,
            recipientName,
            senderName,
            message: giftMessage || undefined,
          }),
          text:
            ctx.lang === "en"
              ? `JARAL Fine Art Gift Card (${ctx.amountLabel}) for ${recipientName} from ${senderName}. Code: ${giftCode}. Redeem at https://www.jaraleditions.com/en/prints`
              : `Tarjeta Regalo Fine Art JARAL (${ctx.amountLabel}) para ${recipientName} de ${senderName}. Código: ${giftCode}. Canjéalo en https://www.jaraleditions.com/prints`,
        },
        "stripe-gift-customer"
      ).catch(() => null);
    }
    return;
  }
  const whatsappUrl = buildWhatsAppReplyUrl(
    ctx.customerPhone,
    ctx.lang === "en"
      ? `Hello ${ctx.customerName}, this is Javier Espinosa confirming payment for your Fine Art order ${ctx.orderId}.`
      : `Hola ${ctx.customerName}, soy Javier Espinosa. Confirmamos tu pago del pedido Fine Art (${ctx.orderId}).`
  );

  console.info(`[stripe-webhook] Pago confirmado para pedido ${ctx.orderId}: ${ctx.amountLabel}`);

  // Actualizar stock de ediciones vendidas en el catálogo real (omitiendo simulaciones mock de E2E).
  const soldItems = decodeSoldItemsMetadata(metadata);
  let inventoryLine = "";
  let soldOutAlertLine = "";
  if (soldItems.length > 0 && !ctx.isMockEvent) {
    const inv = await incrementEditionsSold(ctx.orderId, soldItems).catch((err) => {
      console.warn("[stripe-webhook] Error actualizando editionSold:", err);
      return null;
    });
    if (inv && inv.updatedWorks.length > 0) {
      inventoryLine = inv.updatedWorks
        .map((w) => `${w.title} (${w.editionSold}/${w.editionTotal})`)
        .join(", ");
      const exhausted = inv.updatedWorks.filter((w) => w.justSoldOut);
      if (exhausted.length > 0) {
        soldOutAlertLine = `⚠️ EDICIÓN AGOTADA: ${exhausted.map((w) => w.title).join(", ")}`;
      }
    }
  }

  const paidNotes = `Pago online completado vía Stripe (${ctx.amountLabel})${ctx.presentmentNote}. Ref pasarela: ${ctx.gatewayRef}`;
  const updated = ctx.isMockEvent
    ? null
    : await updateInboxItem(ctx.orderId, {
        status: "pagado",
        notes: paidNotes,
      }).catch((err) => {
        console.warn("[stripe-webhook] Error actualizando estado en inbox:", err);
        return null;
      });

  // Si la función serverless arrancó en frío o el cliente pagó directo con Stripe sin /api/order previo, crear registro pagado.
  if (!updated && !ctx.isMockEvent) {
    await addInboxItem({
      id: ctx.orderId,
      type: "pedido",
      customerName: ctx.customerName,
      customerEmail: ctx.customerEmail,
      customerPhone: ctx.customerPhone || undefined,
      subject: `Pedido Fine Art (${ctx.orderId}) — ${ctx.amountLabel}`,
      message: ctx.itemsSummary || "Pedido completado directamente vía Stripe Checkout.",
      status: "pagado",
      orderTotal: ctx.amountTotal,
      shippingAddress: ctx.shippingAddress,
      notes: paidNotes,
    }).catch((err) => {
      console.warn("[stripe-webhook] Error creando registro pagado en inbox:", err);
    });
  }

  if (!ctx.isMockEvent) {
    await notifyOwnerMobile({
      kind: "pago",
      title: soldOutAlertLine
        ? `Pago · ${ctx.amountLabel} · Edición Agotada`
        : `Pago Stripe confirmado · ${ctx.amountLabel}`,
      message: [
        `Pedido: ${ctx.orderId}`,
        `Cliente: ${ctx.customerName} (${ctx.customerEmail || "Sin email"})`,
        ctx.itemsSummary ? `Obras: ${ctx.itemsSummary}` : "",
        inventoryLine ? `Tirada actualizada: ${inventoryLine}` : "",
        soldOutAlertLine,
        `Zona: ${ctx.shippingZone}${ctx.presentmentNote}`,
      ]
        .filter(Boolean)
        .join("\n"),
      priority: 5,
      tags: ["moneybag", "white_check_mark"],
      tab: "inbox",
      whatsappUrl,
    }).catch((err) => {
      console.warn("[stripe-webhook] Error enviando aviso móvil:", err);
    });

    await sendWithResend(
      {
        to: [RESEND_OWNER_EMAIL],
        replyTo: ctx.customerEmail || undefined,
        subject: soldOutAlertLine
          ? `[PAGO + EDICIÓN AGOTADA · STRIPE] Pedido ${ctx.orderId} — ${ctx.amountLabel}`
          : `[PAGO RECIBIDO · STRIPE] Pedido ${ctx.orderId} — ${ctx.amountLabel}`,
        text: [
          `PAGO CONFIRMADO VÍA STRIPE CHECKOUT`,
          `===================================`,
          `Referencia de Pedido: ${ctx.orderId}`,
          `Importe Cobrado: ${ctx.amountLabel}${ctx.presentmentNote}`,
          `Cliente: ${ctx.customerName} (${ctx.customerEmail || "Sin email"})`,
          ctx.customerPhone ? `Teléfono: ${ctx.customerPhone}` : "",
          `Dirección de Envío: ${ctx.shippingAddress}`,
          `Zona de Envío: ${ctx.shippingZone}`,
          ctx.itemsSummary ? `Obras: ${ctx.itemsSummary}` : "",
          inventoryLine ? `Estado de Tirada: ${inventoryLine}` : "",
          soldOutAlertLine,
          `ID de Transacción Stripe: ${ctx.gatewayRef}`,
          ``,
          `El estado del pedido en tu panel de administración ha pasado automáticamente a "Pagado (Stripe)".`,
          `Ya puedes gestionar la impresión de la lámina en papel Fine Art profesional de archivo y preparar el envío.`,
        ]
          .filter(Boolean)
          .join("\n"),
      },
      "stripe-payment-confirmed"
    ).catch((err) => {
      console.warn("[stripe-webhook] Error enviando aviso de pago:", err);
    });
  }

  if (ctx.customerEmail && !ctx.isMockEvent) {
    await sendWithResend(
      {
        to: [ctx.customerEmail],
        replyTo: DESTINATION_EMAIL,
        subject:
          ctx.lang === "en"
            ? `Payment Confirmed · Order ${ctx.orderId} — JARAL`
            : `Pago Confirmado · Pedido ${ctx.orderId} — JARAL`,
        text:
          ctx.lang === "en"
            ? `Dear ${ctx.customerName}, we received your Stripe payment (${ctx.amountLabel}) for order ${ctx.orderId}. Reference: ${ctx.gatewayRef}.`
            : `Estimado/a ${ctx.customerName}, hemos recibido tu pago vía Stripe (${ctx.amountLabel}) para el pedido ${ctx.orderId}. Ref: ${ctx.gatewayRef}.`,
        html: buildStripePaymentCustomerEmailHtml({
          orderId: ctx.orderId,
          customerName: ctx.customerName,
          amountLabel: ctx.amountLabel,
          itemsSummary: ctx.itemsSummary,
          shippingAddress: ctx.shippingAddress,
          lang: ctx.lang,
        }),
      },
      "stripe-payment-customer"
    ).catch((err) => {
      console.warn("[stripe-webhook] Error enviando recibo al cliente:", err);
    });
  }
}

async function handleAsyncPaymentFailed(session: Record<string, unknown>) {
  const ctx = extractSessionContext(session);
  console.warn(`[stripe-webhook] Pago diferido fallido para pedido ${ctx.orderId} (${ctx.gatewayRef})`);

  if (ctx.isMockEvent) {
    return;
  }

  await updateInboxItem(ctx.orderId, {
    notes: `AVISO: El cobro diferido en Stripe falló (${ctx.gatewayRef}). No producir ni enviar hasta confirmar pago.`,
  }).catch(() => null);

  await notifyOwnerMobile({
    kind: "pago",
    title: `Pago Stripe fallido · ${ctx.orderId}`,
    message: `El pago diferido de ${ctx.customerName} (${ctx.customerEmail || "Sin email"}) no se completó. NO producir ni enviar la copia hasta confirmar cobro.`,
    priority: 5,
    tags: ["warning", "x"],
    tab: "inbox",
  }).catch(() => null);
}

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    // Sin secreto no hay forma de comprobar que el aviso viene de Stripe: no se procesa nada.
    console.error("[stripe-webhook] STRIPE_WEBHOOK_SECRET no configurado; evento rechazado.");
    return NextResponse.json({ error: "Webhook no configurado" }, { status: 503 });
  }

  const rawBody = await request.text();
  if (!verifyStripeSignature(rawBody, request.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ error: "Firma de Stripe no válida" }, { status: 400 });
  }

  let event: { id?: string; type?: string; data?: { object?: Record<string, unknown> } };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Payload JSON inválido" }, { status: 400 });
  }

  const eventId = typeof event.id === "string" ? event.id : "";
  if (eventId && !(await claimStripeEvent(eventId))) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    const session = event.data?.object || {};

    if (event.type === "checkout.session.completed") {
      // Con métodos diferidos la sesión puede completarse antes de liquidarse el cobro.
      if (session.payment_status !== "paid") {
        return NextResponse.json({ received: true, ignored: "payment_status != paid" });
      }
      await handlePaidSession(session);
    } else if (event.type === "checkout.session.async_payment_succeeded") {
      await handlePaidSession(session);
    } else if (event.type === "checkout.session.async_payment_failed") {
      await handleAsyncPaymentFailed(session);
    } else if (event.type === "checkout.session.expired") {
      const ctx = extractSessionContext(session);
      console.info(`[stripe-webhook] Sesión expirada sin pago para ${ctx.orderId}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    if (eventId) {
      await releaseStripeEvent(eventId).catch(() => null);
    }
    console.error("[stripe-webhook] Error procesando webhook:", error);
    return NextResponse.json(
      { error: "Error interno procesando evento Stripe" },
      { status: 500 }
    );
  }
}
