import { NextResponse } from "next/server";
import {
  buildOrderCustomerEmailHtml,
  buildOrderOwnerEmailHtml,
} from "@/lib/email-templates";
import { PAGOS_ACTIVOS } from "@/data/site-config";
import { isSameOriginRequest } from "@/lib/server/admin-auth";
import { normalizeOrder } from "@/lib/server/order";
import { getClientIp, rateLimit } from "@/lib/server/rate-limit";
import { DESTINATION_EMAIL, RESEND_OWNER_EMAIL, relayWithFormSubmit, sendWithResend } from "@/lib/server/email";
import { addInboxItem } from "@/lib/server/inbox-store";
import { notifyOwnerMobile } from "@/lib/server/mobile-push";
import { buildWhatsAppReplyUrl } from "@/lib/phone";

export async function POST(request: Request) {
  let orderLang: "es" | "en" = "es";

  try {
    const raw = await request.json().catch(() => null);
    orderLang =
      raw && typeof raw === "object" && (raw as Record<string, unknown>).lang === "en"
        ? "en"
        : "es";
    const isEn = orderLang === "en";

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
    const rl = rateLimit(`order:${ip}`, 6, 10 * 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Too many order attempts. Please wait a few minutes and try again."
            : "Demasiados intentos seguidos. Espera unos minutos e inténtalo de nuevo.",
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }

    if (raw && typeof raw === "object" && (raw as Record<string, unknown>)._gotcha) {
      return NextResponse.json({ ok: true, provider: "spam-filtered" });
    }
    const result = normalizeOrder(raw, orderLang);
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }
    // Importes recalculados en servidor a partir del catálogo.
    const order = result.order;
    const { customer, items, subtotal, shippingCost = 0, total = subtotal, shippingZone = isEn ? "internacional" : "canarias", orderId } = order;
    const statePart = customer.estado ? `, ${customer.estado}` : "";

    const itemsSummary = items
      .map(
        (it, idx) =>
          `${idx + 1}. [${it.title}] — ${it.format.name} (${it.format.dimensions}) | ${
            it.framed ? "CON MARCO MUSEO (+ UV 99%)" : "Lámina suelta"
          } | Cantidad: ${it.quantity} | Subtotal: ${it.totalPrice} €`
      )
      .join("\n");

    const subject = `[NUEVO PEDIDO FINE ART · REF: ${orderId}] ${customer.nombre} — ${total} €`;

    const textBody = [
      `SOLICITUD DE PEDIDO FINE ART — JAVIER ESPINOSA PHOTOGRAPHY`,
      `============================================================`,
      `Referencia de Pedido: ${orderId}`,
      `Fecha: ${new Date().toLocaleString("es-ES", { timeZone: "Europe/Madrid" })}`,
      `Subtotal Obras: ${subtotal} €`,
      `Gastos de Envío (${shippingZone}): ${shippingCost} €`,
      `Total del Pedido: ${total} €`,
      `Estado del pago: ${PAGOS_ACTIVOS ? 'pendiente (si el comprador paga online recibirás confirmación automática)' : 'pendiente de confirmación directa'}.`,
      ``,
      `DATOS DEL COLECCIONISTA / COMPRADOR:`,
      `------------------------------------`,
      `Nombre: ${customer.nombre}`,
      `Email: ${customer.email}`,
      `Teléfono: ${customer.telefono}`,
      `Dirección: ${customer.direccion}`,
      `Ciudad / Estado / C.P.: ${customer.ciudad}${statePart}, ${customer.codigoPostal}`,
      `País: ${customer.pais}`,
      `Notas / Instrucciones: ${customer.notas || "Sin notas adicionales"}`,
      ``,
      `OBRAS SOLICITADAS:`,
      `------------------`,
      itemsSummary,
      ``,
      `SOPORTE: Papel 100% algodón Hahnemühle Photo Rag® 308 g/m² (ISO 9706).`,
      `CERTIFICADO: Numerado y firmado a mano por Javier Espinosa Martínez.`,
    ].join("\n");

    const whatsappUrl = buildWhatsAppReplyUrl(
      customer.telefono,
      `Hola ${customer.nombre}, soy Javier Espinosa. Confirmamos la recepción de tu pedido Fine Art (${orderId}).`
    );

    // Notificación push inmediata al móvil en paralelo
    const mobilePushPromise = notifyOwnerMobile({
      kind: "pedido",
      title: `Pedido Fine Art (${orderId}) — ${total} €`,
      message: [
        `Cliente: ${customer.nombre} (${customer.pais})`,
        `Email: ${customer.email}`,
        customer.telefono ? `Tel: ${customer.telefono}` : "",
        `Envío: ${shippingZone} (${shippingCost} €)`,
        items.map((it) => `• ${it.quantity}× ${it.title} (${it.format.name})`).join("\n"),
      ]
        .filter(Boolean)
        .join("\n"),
      priority: 4,
      tags: ["framed_picture", "package"],
      tab: "inbox",
      whatsappUrl,
    }).catch(() => ({ ntfySent: false, telegramSent: false, anySent: false }));

    // Registrar en la bandeja de administración
    try {
      await addInboxItem({
        id: orderId,
        type: "pedido",
        customerName: customer.nombre,
        customerEmail: customer.email,
        customerPhone: customer.telefono || undefined,
        subject: `Pedido Fine Art (${orderId}) — ${total} €`,
        message: customer.notas || "Sin notas adicionales del cliente.",
        status: "pendiente",
        orderTotal: total,
        items: items.map((it) => ({
          title: it.title,
          format: `${it.format.name} (${it.format.dimensions})`,
          quantity: it.quantity,
          price: it.totalPrice,
        })),
        shippingAddress: `${customer.direccion}, ${customer.ciudad}${statePart} ${customer.codigoPostal} (${customer.pais})`,
        notes: `Zona: ${shippingZone} (Envío: ${shippingCost} €). Total a cobrar: ${total} €`,
      });
    } catch (err) {
      console.warn("[order] Error guardando en bandeja de admin:", err);
    }

    // 1. Resend: aviso al autor + confirmación al comprador
    const ownerSent = await sendWithResend(
      {
        to: [RESEND_OWNER_EMAIL],
        replyTo: customer.email,
        subject,
        text: textBody,
        html: buildOrderOwnerEmailHtml(order),
      },
      "order-owner"
    );

    if (ownerSent) {
      await mobilePushPromise;
      await sendWithResend(
        {
          to: [customer.email],
          replyTo: DESTINATION_EMAIL,
          subject: isEn
            ? `Fine Art Print Order Confirmation · Ref. ${orderId} — Javier Espinosa`
            : `Confirmación de Reserva Fine Art · Ref. ${orderId} — Javier Espinosa`,
          text: isEn
            ? `Dear ${customer.nombre},\n\nThank you for your Fine Art print order (${orderId}).\nWe have logged your request and will send confirmation and insured tracking details shortly.\n\nJavier Espinosa Photography`
            : textBody,
          html: buildOrderCustomerEmailHtml(order, orderLang),
        },
        "order-customer"
      );
      return NextResponse.json({ ok: true, provider: "resend", orderId, subtotal });
    }

    // 2. FormSubmit como respaldo
    const relay = await relayWithFormSubmit(
      {
        _subject: subject,
        _replyto: customer.email,
        Referencia_Pedido: orderId,
        Nombre_Cliente: customer.nombre,
        Email: customer.email,
        Telefono: customer.telefono,
        Direccion_Envio: `${customer.direccion}, ${customer.ciudad}${statePart} ${customer.codigoPostal} (${customer.pais})`,
        Total_Pedido: `${total} € (incl. ${shippingCost} € envío)`,
        Obras: itemsSummary,
        Notas: customer.notas || "Ninguna",
      },
      "order"
    );

    const mobilePush = await mobilePushPromise;

    if (relay === "sent") {
      return NextResponse.json({ ok: true, provider: "formsubmit", orderId, subtotal, mobileNotified: mobilePush.anySent });
    }

    if (mobilePush.anySent) {
      return NextResponse.json({ ok: true, provider: "mobile-push", mobileNotified: true, orderId, subtotal });
    }

    // Informe honesto: el pedido NO ha llegado a Javier. El cliente debe ofrecer una vía alternativa.
    console.error(`[order] Pedido ${orderId} NO entregado por ningún proveedor de correo.`);
    return NextResponse.json(
      {
        ok: false,
        delivered: false,
        orderId,
        destinationEmail: DESTINATION_EMAIL,
        error: isEn
          ? "We could not register your order automatically. Please email us directly to complete it."
          : "No hemos podido registrar tu pedido automáticamente. Escríbenos directamente para completarlo.",
      },
      { status: 503 }
    );
  } catch (error) {
    console.error("[order] Error inesperado:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          orderLang === "en"
            ? "Error processing your order. Please try again."
            : "Error procesando el pedido.",
      },
      { status: 500 }
    );
  }
}
