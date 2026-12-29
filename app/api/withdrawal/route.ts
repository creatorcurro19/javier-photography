import { NextResponse } from "next/server";
import {
  buildWithdrawalCustomerEmailHtml,
  buildWithdrawalOwnerEmailHtml,
} from "@/lib/email-templates";
import { isSameOriginRequest } from "@/lib/server/admin-auth";
import {
  DESTINATION_EMAIL,
  RESEND_OWNER_EMAIL,
  sendWithResend,
} from "@/lib/server/email";
import { addInboxItem } from "@/lib/server/inbox-store";
import { notifyOwnerMobile } from "@/lib/server/mobile-push";
import { getClientIp, rateLimitAsync } from "@/lib/server/rate-limit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTROL_CHARS_RE = /[\r\n\0]/;

function formatRecordedTimestamp(date: Date, lang: "es" | "en"): string {
  const locale = lang === "en" ? "en-GB" : "es-ES";
  const formatted = new Intl.DateTimeFormat(locale, {
    timeZone: "Atlantic/Canary",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
  return `${formatted} (WET / Atlantic/Canary · UTC ${date.toISOString()})`;
}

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
    const rl = await rateLimitAsync(`withdrawal:${ip}`, 8, 10 * 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Too many attempts. Please wait a few minutes and try again."
            : "Demasiados intentos seguidos. Espera unos minutos e inténtalo de nuevo.",
        },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn ? "Invalid withdrawal payload." : "Datos de desistimiento no válidos.",
        },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;
    if (data._gotcha) {
      return NextResponse.json({ ok: true, filtered: true });
    }

    if (data.confirmed !== true) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Please confirm your withdrawal before submitting."
            : "Debes pulsar «Confirmar desistimiento» para completar la solicitud.",
        },
        { status: 400 }
      );
    }

    const rawNombre = typeof data.nombre === "string" ? data.nombre.trim() : "";
    const rawEmail = typeof data.email === "string" ? data.email.trim() : "";
    const rawOrderRef = typeof data.orderRef === "string" ? data.orderRef.trim() : "";
    const rawObra = typeof data.obra === "string" ? data.obra.trim() : "";
    const rawDeliveryDate = typeof data.deliveryDate === "string" ? data.deliveryDate.trim() : "";
    const rawAddress = typeof data.address === "string" ? data.address.trim() : "";
    const rawReason = typeof data.reason === "string" ? data.reason.trim() : "";

    if (!rawNombre || !rawEmail || !rawOrderRef || !rawObra) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Missing required fields (name, email, order reference, and artwork/item)."
            : "Faltan campos obligatorios (nombre, correo, referencia del pedido y obra).",
        },
        { status: 400 }
      );
    }

    if (
      CONTROL_CHARS_RE.test(rawNombre) ||
      CONTROL_CHARS_RE.test(rawEmail) ||
      CONTROL_CHARS_RE.test(rawOrderRef) ||
      CONTROL_CHARS_RE.test(rawDeliveryDate) ||
      !EMAIL_RE.test(rawEmail) ||
      rawNombre.length > 160 ||
      rawEmail.length > 180 ||
      rawOrderRef.length > 80 ||
      rawObra.length > 300 ||
      rawDeliveryDate.length > 40 ||
      rawAddress.length > 300 ||
      rawReason.length > 1500
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: isEn
            ? "Please check your email address and field lengths."
            : "Revisa el formato del correo electrónico y la longitud de los campos.",
        },
        { status: 400 }
      );
    }

    const now = new Date();
    const recordedAt = now.toISOString();
    const recordedAtLabel = formatRecordedTimestamp(now, reqLang);
    const withdrawalId = `DES-${now.getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const messageLines = [
      `Solicitud de desistimiento confirmada (${withdrawalId})`,
      `Fecha y hora de recepción: ${recordedAtLabel}`,
      `Referencia de pedido: ${rawOrderRef}`,
      `Obra / artículo: ${rawObra}`,
      rawDeliveryDate ? `Fecha de entrega indicada: ${rawDeliveryDate}` : "",
      rawAddress ? `Domicilio del comprador: ${rawAddress}` : "",
      rawReason ? `Motivo / notas: ${rawReason}` : "",
    ].filter(Boolean);

    // Registrar en bandeja de administración (sin bloquear la respuesta si falla escritura local/GitHub)
    try {
      await addInboxItem({
        id: withdrawalId,
        type: "desistimiento",
        createdAt: recordedAt,
        customerName: rawNombre,
        customerEmail: rawEmail.toLowerCase(),
        subject: `Desistimiento ${rawOrderRef} — ${rawObra}`,
        message: messageLines.join("\n"),
        photoTitle: rawObra,
        status: "pendiente",
      });
    } catch (err) {
      console.warn("[withdrawal] Error guardando en bandeja de admin:", err);
    }

    // Notificación push interna al propietario
    const mobilePushPromise = notifyOwnerMobile({
      kind: "consulta",
      title: `Desistimiento ${withdrawalId} · ${rawOrderRef}`,
      message: `${rawNombre} (${rawEmail})\nObra: ${rawObra}\nFecha: ${recordedAtLabel}`,
      priority: 5,
      tags: ["warning", "package"],
      tab: "inbox",
    }).catch(() => ({ ntfySent: false, telegramSent: false, anySent: false }));

    const ownerEmailSent = await sendWithResend(
      {
        to: [RESEND_OWNER_EMAIL],
        replyTo: rawEmail,
        subject: `[JARAL · DESISTIMIENTO ${withdrawalId}] ${rawOrderRef} — ${rawNombre}`,
        html: buildWithdrawalOwnerEmailHtml({
          withdrawalId,
          recordedAtLabel,
          lang: reqLang,
          nombre: rawNombre,
          email: rawEmail,
          orderRef: rawOrderRef,
          obra: rawObra,
          deliveryDate: rawDeliveryDate || undefined,
          address: rawAddress || undefined,
          reason: rawReason || undefined,
        }),
        text: [
          `Nuevo desistimiento confirmado (${withdrawalId})`,
          ...messageLines,
          `Cliente: ${rawNombre} <${rawEmail}>`,
        ].join("\n"),
      },
      "withdrawal-owner"
    ).catch(() => false);

    const acknowledgmentEmailSent = await sendWithResend(
      {
        to: [rawEmail],
        replyTo: DESTINATION_EMAIL,
        subject: isEn
          ? `Withdrawal Acknowledgment ${withdrawalId} — JARAL`
          : `Acuse de recibo de desistimiento ${withdrawalId} — JARAL`,
        html: buildWithdrawalCustomerEmailHtml({
          lang: reqLang,
          withdrawalId,
          recordedAtLabel,
          nombre: rawNombre,
          email: rawEmail,
          orderRef: rawOrderRef,
          obra: rawObra,
          deliveryDate: rawDeliveryDate || undefined,
          address: rawAddress || undefined,
          reason: rawReason || undefined,
        }),
        text: isEn
          ? [
              `Dear ${rawNombre},`,
              ``,
              `This email is your acknowledgment of receipt for your withdrawal request.`,
              `Withdrawal ID: ${withdrawalId}`,
              `Date & time received: ${recordedAtLabel}`,
              `Order reference: ${rawOrderRef}`,
              `Work / item: ${rawObra}`,
              rawDeliveryDate ? `Delivery date: ${rawDeliveryDate}` : "",
              ``,
              `Return shipping is paid by the buyer. We will refund your payment (including standard outbound shipping) within 14 calendar days maximum after receiving the print or proof of return shipment, whichever occurs first.`,
              `Reply to this email or write to ${DESTINATION_EMAIL} for return shipping instructions.`,
            ]
              .filter(Boolean)
              .join("\n")
          : [
              `Hola ${rawNombre},`,
              ``,
              `Este correo sirve como acuse de recibo de tu solicitud de desistimiento.`,
              `Referencia de desistimiento: ${withdrawalId}`,
              `Fecha y hora de recepción: ${recordedAtLabel}`,
              `Referencia de pedido: ${rawOrderRef}`,
              `Obra / producto: ${rawObra}`,
              rawDeliveryDate ? `Fecha de entrega: ${rawDeliveryDate}` : "",
              ``,
              `El envío de devolución corre a cargo del comprador. El reembolso (incluido el envío estándar de ida) se realizará en un máximo de 14 días naturales desde la recepción de la lámina o la prueba de envío de la devolución, lo que ocurra primero.`,
              `Responde a este correo o escribe a ${DESTINATION_EMAIL} para coordinar la devolución.`,
            ]
              .filter(Boolean)
              .join("\n"),
      },
      "withdrawal-customer"
    ).catch(() => false);

    await mobilePushPromise;

    return NextResponse.json({
      ok: true,
      withdrawalId,
      recordedAt,
      recordedAtLabel,
      acknowledgmentEmailSent,
      ownerEmailSent,
      destinationEmail: DESTINATION_EMAIL,
    });
  } catch (error) {
    console.error("[withdrawal] Error procesando desistimiento:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          reqLang === "en"
            ? "Unable to register your withdrawal right now. Please email us directly."
            : "No pudimos registrar el desistimiento ahora mismo. Escríbenos directamente por correo.",
      },
      { status: 500 }
    );
  }
}
