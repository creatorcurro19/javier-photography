import { formatPaperDimensions, BASE_PRINT_FORMATS } from "@/data/formatos";
import { getPlazos } from "@/data/plazos";
import { SITE_CONFIG } from "@/data/site-config";
import { WORKS_EN } from "@/data/works-en";
import { formatUsd } from "@/lib/fx-constants";
import type { SiteLang } from "@/lib/i18n-helpers";
import type { CartOrder } from "@/types/cart";

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrapEmailShell(
  title: string,
  subtitle: string,
  bodyHtml: string,
  lang: SiteLang = "es"
): string {
  const isEn = lang === "en";
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#0B0C0E;color:#EBE7DF;font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0B0C0E;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#151618;border:1px solid rgba(197,168,128,0.35);">
          <!-- Top Gold Accent Bar -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#8A6F4E,#C5A880,#E5CCA8,#C5A880,#8A6F4E);"></td>
          </tr>

          <!-- Header Monogram -->
          <tr>
            <td align="center" style="padding:36px 32px 24px 32px;border-bottom:1px solid rgba(197,168,128,0.2);">
              <div style="display:inline-block;border:1px solid rgba(197,168,128,0.55);padding:8px 18px;font-family:Georgia,'Times New Roman',serif;font-size:18px;letter-spacing:8px;color:#F7F4EE;margin-bottom:16px;padding-left:24px;">
                JARAL
              </div>
              <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:4px;text-transform:uppercase;color:#C5A880;">
                ${escapeHtml(subtitle)}
              </div>
              <h1 style="margin:12px 0 0 0;font-size:26px;font-weight:300;color:#F7F4EE;letter-spacing:1px;">
                ${escapeHtml(title)}
              </h1>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:32px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.65;color:#D4CEC3;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding:24px 32px;background-color:#0E0F11;border-top:1px solid rgba(197,168,128,0.2);font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#8E8A80;letter-spacing:1px;">
              <p style="margin:0 0 6px 0;color:#C5A880;letter-spacing:3px;text-transform:uppercase;">
                JARAL · FINE ART EDITIONS BY JAVIER ESPINOSA
              </p>
              <p style="margin:0;">
                ${
                  isEn
                    ? "Professional Archival Fine Art Paper · Numbered Limited Editions"
                    : "Papel Fine Art Profesional de Archivo · Ediciones Limitadas Numeradas"
                }
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildItemsTableHtml(order: CartOrder, lang: SiteLang = "es"): string {
  const isEn = lang === "en";
  const formatAmount = (eur: number) => (isEn ? formatUsd(eur) : `${eur} €`);

  const rows = order.items
    .map((item) => {
      const displayTitle = isEn
        ? WORKS_EN[item.photoId]?.title || WORKS_EN[item.slug]?.title || item.title
        : item.title;
      const spec = BASE_PRINT_FORMATS[item.format.id];
      const displayFormat = isEn && spec ? spec.nameEn : item.format.name;
      const displayDims = formatPaperDimensions(item.format.dimensions, lang);

      return `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="font-family:Georgia,serif;font-size:15px;color:#F7F4EE;">${escapeHtml(displayTitle)}</div>
          <div style="font-size:12px;color:#8E8A80;margin-top:3px;">
            ${escapeHtml(displayFormat)} (${escapeHtml(displayDims)}) · ${
              isEn ? "Unframed archival Fine Art print" : "Lámina Fine Art sin enmarcar"
            } · ${isEn ? "Qty" : "Cantidad"}: ${item.quantity}
          </div>
        </td>
        <td align="right" style="padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.08);font-family:monospace;font-size:14px;color:#EBE7DF;white-space:nowrap;">
          ${formatAmount(item.totalPrice)}
        </td>
      </tr>`;
    })
    .join("");

  const zoneLabel = isEn
    ? order.shippingZone === "canarias"
      ? "Canary Islands"
      : order.shippingZone === "peninsula"
      ? "Mainland Spain & Balearics"
      : order.shippingZone === "europa"
      ? "Europe & UK"
      : "United States & Worldwide"
    : order.shippingZone === "canarias"
    ? "Canarias"
    : order.shippingZone === "peninsula"
    ? "Península y Baleares"
    : order.shippingZone === "europa"
    ? "Unión Europea y Europa"
    : "Estados Unidos y Resto del Mundo";

  const shippingRow =
    order.shippingCost !== undefined
      ? `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);font-size:12px;color:#8E8A80;">
          ${isEn ? `Insured rigid tube shipping (${zoneLabel})` : `Envío asegurado en tubo rígido (${zoneLabel})`}
        </td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);font-family:monospace;font-size:13px;color:#EBE7DF;">
          ${
            order.shippingCost === 0
              ? isEn
                ? "FREE (Included)"
                : "Gratis (incluido)"
              : formatAmount(order.shippingCost)
          }
        </td>
      </tr>`
      : "";

  const finalTotal = order.total ?? order.subtotal + (order.shippingCost ?? 0);

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:20px 0;border-top:1px solid rgba(197,168,128,0.25);">
      ${rows}
      ${shippingRow}
      <tr>
        <td style="padding:16px 0 0 0;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#C5A880;">
          ${isEn ? "Order Total" : "Importe Total"}
        </td>
        <td align="right" style="padding:16px 0 0 0;font-family:Georgia,serif;font-size:22px;color:#F7F4EE;">
          ${formatAmount(finalTotal)}
        </td>
      </tr>
    </table>`;
}

export function buildOrderOwnerEmailHtml(order: CartOrder): string {
  const { customer, orderId } = order;
  const statePart = customer.estado ? `, ${customer.estado}` : "";
  const body = `
    <p style="margin:0 0 16px 0;">
      Se ha registrado una nueva solicitud de obra Fine Art con referencia
      <strong style="color:#C5A880;">${escapeHtml(orderId)}</strong>.
    </p>
    <div style="background-color:#0E0F11;border:1px solid rgba(255,255,255,0.08);padding:16px 20px;margin-bottom:20px;">
      <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C5A880;margin-bottom:8px;">
        Datos del Coleccionista
      </div>
      <p style="margin:4px 0;"><strong style="color:#F7F4EE;">Nombre:</strong> ${escapeHtml(customer.nombre)}</p>
      <p style="margin:4px 0;"><strong style="color:#F7F4EE;">Email:</strong> ${escapeHtml(customer.email)}</p>
      <p style="margin:4px 0;"><strong style="color:#F7F4EE;">Teléfono:</strong> ${escapeHtml(customer.telefono || "No indicado")}</p>
      <p style="margin:4px 0;"><strong style="color:#F7F4EE;">Envío:</strong> ${escapeHtml(customer.direccion)}, ${escapeHtml(customer.ciudad)}${escapeHtml(statePart)} ${escapeHtml(customer.codigoPostal)} (${escapeHtml(customer.pais)})</p>
      ${
        customer.notas
          ? `<p style="margin:8px 0 0 0;"><strong style="color:#F7F4EE;">Notas:</strong> ${escapeHtml(customer.notas)}</p>`
          : ""
      }
    </div>
    ${buildItemsTableHtml(order, "es")}
  `;

  return wrapEmailShell(
    `Nuevo Pedido Fine Art · ${orderId}`,
    "Adquisición de Obra de Edición Limitada",
    body,
    "es"
  );
}

export function buildOrderCustomerEmailHtml(
  order: CartOrder,
  lang: SiteLang = "es"
): string {
  const isEn = lang === "en";
  const { customer, orderId } = order;
  const plazos = getPlazos(lang);

  const body = isEn
    ? `
    <p style="margin:0 0 16px 0;">
      Dear <strong style="color:#F7F4EE;">${escapeHtml(customer.nombre)}</strong>,
    </p>
    <p style="margin:0 0 16px 0;">
      Thank you for collecting Javier Espinosa's work. We have received your Fine Art print order with reference
      <strong style="color:#C5A880;">${escapeHtml(orderId)}</strong>.
    </p>
    ${buildItemsTableHtml(order, "en")}
    <p style="margin:20px 0 0 0;font-size:13px;color:#8E8A80;">
      Each limited edition print is individually color-checked on professional archival Fine Art paper and sequentially numbered before insured tube shipping. ${escapeHtml(plazos.copias)}
    </p>
  `
    : `
    <p style="margin:0 0 16px 0;">
      Estimado/a <strong style="color:#F7F4EE;">${escapeHtml(customer.nombre)}</strong>,
    </p>
    <p style="margin:0 0 16px 0;">
      Gracias por tu interés en la obra de Javier Espinosa Martínez. Hemos registrado correctamente tu reserva con referencia
      <strong style="color:#C5A880;">${escapeHtml(orderId)}</strong>.
    </p>
    ${buildItemsTableHtml(order, "es")}
    <p style="margin:20px 0 0 0;font-size:13px;color:#8E8A80;">
      Cada ejemplar se produce bajo demanda con supervisión de color sobre papel Fine Art profesional de archivo y numerado dentro de su edición limitada. ${escapeHtml(plazos.copias)}
    </p>
  `;

  return wrapEmailShell(
    isEn ? `Order Received · ${orderId}` : `Confirmación de Reserva · ${orderId}`,
    isEn ? "JARAL · Fine Art Editions" : "JARAL · Ediciones Fine Art",
    body,
    lang
  );
}

export function buildContactOwnerEmailHtml(payload: {
  nombre: string;
  email: string;
  motivo: string;
  asunto: string;
  mensaje: string;
}): string {
  const body = `
    <div style="background-color:#0E0F11;border:1px solid rgba(255,255,255,0.08);padding:16px 20px;margin-bottom:20px;">
      <p style="margin:4px 0;"><strong style="color:#C5A880;">Remitente:</strong> ${escapeHtml(payload.nombre)}</p>
      <p style="margin:4px 0;"><strong style="color:#C5A880;">Email:</strong> ${escapeHtml(payload.email)}</p>
      <p style="margin:4px 0;"><strong style="color:#C5A880;">Motivo:</strong> ${escapeHtml(payload.motivo)}</p>
      <p style="margin:4px 0;"><strong style="color:#C5A880;">Asunto:</strong> ${escapeHtml(payload.asunto)}</p>
    </div>
    <div style="padding:18px 20px;border-left:2px solid #C5A880;background-color:#0E0F11;white-space:pre-wrap;color:#F7F4EE;">
      ${escapeHtml(payload.mensaje)}
    </div>
  `;

  return wrapEmailShell(
    payload.asunto || "Nueva Consulta Privada",
    "Contacto Directo · JARAL",
    body,
    "es"
  );
}

export function buildContactCustomerEmailHtml(params: {
  nombre: string;
  motivo: string;
  referencia?: string;
  lang: SiteLang;
}): string {
  const isEn = params.lang === "en";
  const plazos = getPlazos(params.lang);
  const body = isEn
    ? `
    <p style="margin:0 0 16px 0;">
      Hi <strong style="color:#F7F4EE;">${escapeHtml(params.nombre)}</strong>,
    </p>
    <p style="margin:0 0 16px 0;">
      Thank you for reaching out to JARAL (Javier Espinosa). Your inquiry regarding
      <strong style="color:#C5A880;">${escapeHtml(params.motivo)}</strong>${
        params.referencia ? ` (${escapeHtml(params.referencia)})` : ""
      } has been received.
    </p>
    <p style="margin:0;font-size:13px;color:#A39E93;">
      ${escapeHtml(plazos.respuesta)}
    </p>
  `
    : `
    <p style="margin:0 0 16px 0;">
      Hola <strong style="color:#F7F4EE;">${escapeHtml(params.nombre)}</strong>,
    </p>
    <p style="margin:0 0 16px 0;">
      Hemos recibido correctamente tu consulta sobre
      <strong style="color:#C5A880;">${escapeHtml(params.motivo)}</strong>${
        params.referencia ? ` (${escapeHtml(params.referencia)})` : ""
      }.
    </p>
    <p style="margin:0;font-size:13px;color:#A39E93;">
      ${escapeHtml(plazos.respuesta)}
    </p>
  `;

  return wrapEmailShell(
    isEn ? "We Received Your Inquiry" : "Hemos recibido tu consulta",
    isEn ? "JARAL · Fine Art Editions" : "JARAL · Ediciones Fine Art",
    body,
    params.lang
  );
}

export function buildWelcomeSubscriberEmailHtml(params: {
  lang: SiteLang;
  promoCode?: string;
}): string {
  const isEn = params.lang === "en";
  const siteBase = SITE_CONFIG.siteUrl.replace(/\/$/, "");
  const promoBlock = params.promoCode
    ? `<div style="margin:20px 0;padding:16px 20px;border:1px solid rgba(197,168,128,0.45);background-color:#0E0F11;text-align:center;">
        <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#C5A880;">
          ${isEn ? "Collector Welcome Gift · 10% Off First Print" : "Bienvenida Coleccionista · 10% en tu primera copia"}
        </div>
        <div style="margin-top:8px;font-family:monospace;font-size:20px;letter-spacing:4px;color:#F7F4EE;font-weight:bold;">
          ${escapeHtml(params.promoCode)}
        </div>
      </div>`
    : "";

  const wallpaperBlock = `
    <div style="margin:20px 0;padding:16px 20px;border:1px solid rgba(255,255,255,0.08);background-color:#0E0F11;">
      <div style="font-size:10px;letter-spacing:2.5px;text-transform:uppercase;color:#C5A880;margin-bottom:10px;">
        ${isEn ? "Your 3 Free 4K Wallpapers" : "Tus 3 Fondos de Pantalla 4K (Gratis)"}
      </div>
      <p style="margin:6px 0;font-size:13px;">
        • <a href="${siteBase}/downloads/wallpapers/jaral-ojos-de-ambar-4k.jpg" style="color:#E5D3B3;text-decoration:underline;">${isEn ? "Amber Eyes — Lynx (4K Desktop)" : "Ojos de Ámbar — Lince (4K Escritorio)"}</a>
      </p>
      <p style="margin:6px 0;font-size:13px;">
        • <a href="${siteBase}/downloads/wallpapers/jaral-alba-sobre-el-volcan-4k.jpg" style="color:#E5D3B3;text-decoration:underline;">${isEn ? "Dawn over Teide — Tenerife (4K Desktop)" : "Alba sobre el Volcán — Teide (4K Escritorio)"}</a>
      </p>
      <p style="margin:6px 0;font-size:13px;">
        • <a href="${siteBase}/downloads/wallpapers/jaral-dunas-crepusculo-mobile.jpg" style="color:#E5D3B3;text-decoration:underline;">${isEn ? "Dunes at Dusk — Sahara (Retina Mobile)" : "Dunas en el Crepúsculo — Sahara (Retina Móvil)"}</a>
      </p>
    </div>
  `;

  const body = isEn
    ? `
    <p style="margin:0 0 16px 0;">
      Welcome to the <strong style="color:#F7F4EE;">JARAL Collector's Circle</strong> by Javier Espinosa.
    </p>
    <p style="margin:0 0 16px 0;">
      You now have priority access to newly released limited editions (strictly capped at 12–25 numbered prints on professional archival Fine Art paper), studio field notes, and private collector releases.
    </p>
    ${promoBlock}
    ${wallpaperBlock}
    <p style="margin:16px 0 0 0;font-size:13px;color:#8E8A80;">
      Orders over €210 ($229 USD) include Free Insured Tracked Air Shipping worldwide. You have 14 calendar days from delivery to withdraw (buyer pays return shipping; refund including standard outbound shipping within 14 days max after receiving the print or proof of return shipment) plus a 3-year legal warranty. Ordering 2+ prints unlocks an automatic 15% Collector Set discount.
    </p>
  `
    : `
    <p style="margin:0 0 16px 0;">
      Bienvenido/a al <strong style="color:#F7F4EE;">Círculo de Coleccionistas de JARAL</strong> (Javier Espinosa).
    </p>
    <p style="margin:0 0 16px 0;">
      Recibirás acceso anticipado a nuevas ediciones limitadas y numeradas sobre papel Fine Art profesional de archivo, además de crónicas de campo antes de su publicación general.
    </p>
    ${promoBlock}
    ${wallpaperBlock}
    <p style="margin:16px 0 0 0;font-size:13px;color:#8E8A80;">
      Envío gratuito en Canarias y envío asegurado gratis desde 210 €. Dispones de 14 días naturales de desistimiento (la devolución corre a cargo del comprador) y garantía legal de 3 años. Además, al llevar 2 o más láminas disfrutas de un 15 % automático de Pack Coleccionista.
    </p>
  `;

  return wrapEmailShell(
    isEn ? "Your 4K Wallpapers & Welcome Code" : "Tus Fondos 4K y Código de Bienvenida",
    isEn ? "JARAL · Fine Art Editions" : "JARAL · Ediciones Fine Art",
    body,
    params.lang
  );
}

export function buildWithdrawalCustomerEmailHtml(params: {
  lang: SiteLang;
  withdrawalId: string;
  recordedAtLabel: string;
  nombre: string;
  email: string;
  orderRef: string;
  obra: string;
  deliveryDate?: string;
  address?: string;
  reason?: string;
}): string {
  const isEn = params.lang === "en";
  const body = isEn
    ? `
    <p style="margin:0 0 14px 0;">
      Dear <strong style="color:#F7F4EE;">${escapeHtml(params.nombre)}</strong>,
    </p>
    <p style="margin:0 0 16px 0;">
      This email is your formal <strong style="color:#C5A880;">acknowledgment of receipt</strong> of your withdrawal request submitted through jaraleditions.com.
    </p>
    <div style="margin:18px 0;padding:18px;border:1px solid rgba(197,168,128,0.45);background-color:#0E0F11;font-size:13px;line-height:1.7;">
      <div><span style="color:#8E8A80;">Withdrawal reference:</span> <strong style="color:#F7F4EE;">${escapeHtml(params.withdrawalId)}</strong></div>
      <div><span style="color:#8E8A80;">Date &amp; time received:</span> <strong style="color:#F7F4EE;">${escapeHtml(params.recordedAtLabel)}</strong></div>
      <div><span style="color:#8E8A80;">Order reference:</span> <strong style="color:#F7F4EE;">${escapeHtml(params.orderRef)}</strong></div>
      <div><span style="color:#8E8A80;">Work / item:</span> ${escapeHtml(params.obra)}</div>
      ${params.deliveryDate ? `<div><span style="color:#8E8A80;">Delivery date:</span> ${escapeHtml(params.deliveryDate)}</div>` : ""}
      ${params.address ? `<div><span style="color:#8E8A80;">Customer address:</span> ${escapeHtml(params.address)}</div>` : ""}
      ${params.reason ? `<div><span style="color:#8E8A80;">Notes:</span> ${escapeHtml(params.reason)}</div>` : ""}
    </div>
    <p style="margin:0 0 12px 0;font-size:13px;color:#C8C2B7;">
      <strong>Next steps:</strong> Reply to this email (or write to ${escapeHtml(SITE_CONFIG.contactEmail)}) to receive the return shipping details. Return shipping costs are borne by the buyer. We will refund your payment—including standard outbound shipping—within 14 calendar days maximum from receiving the returned print or proof of return shipment, whichever occurs first.
    </p>
    <p style="margin:0;font-size:12px;color:#8E8A80;">
      Please keep this acknowledgment for your records.
    </p>
  `
    : `
    <p style="margin:0 0 14px 0;">
      Hola <strong style="color:#F7F4EE;">${escapeHtml(params.nombre)}</strong>,
    </p>
    <p style="margin:0 0 16px 0;">
      Este correo constituye el <strong style="color:#C5A880;">acuse de recibo</strong> oficial de tu solicitud de desistimiento registrada en jaraleditions.com.
    </p>
    <div style="margin:18px 0;padding:18px;border:1px solid rgba(197,168,128,0.45);background-color:#0E0F11;font-size:13px;line-height:1.7;">
      <div><span style="color:#8E8A80;">Referencia de desistimiento:</span> <strong style="color:#F7F4EE;">${escapeHtml(params.withdrawalId)}</strong></div>
      <div><span style="color:#8E8A80;">Fecha y hora de recepción:</span> <strong style="color:#F7F4EE;">${escapeHtml(params.recordedAtLabel)}</strong></div>
      <div><span style="color:#8E8A80;">Referencia del pedido:</span> <strong style="color:#F7F4EE;">${escapeHtml(params.orderRef)}</strong></div>
      <div><span style="color:#8E8A80;">Obra / producto:</span> ${escapeHtml(params.obra)}</div>
      ${params.deliveryDate ? `<div><span style="color:#8E8A80;">Fecha de entrega:</span> ${escapeHtml(params.deliveryDate)}</div>` : ""}
      ${params.address ? `<div><span style="color:#8E8A80;">Domicilio indicado:</span> ${escapeHtml(params.address)}</div>` : ""}
      ${params.reason ? `<div><span style="color:#8E8A80;">Observaciones:</span> ${escapeHtml(params.reason)}</div>` : ""}
    </div>
    <p style="margin:0 0 12px 0;font-size:13px;color:#C8C2B7;">
      <strong>Siguientes pasos:</strong> Responde a este correo (o escribe a ${escapeHtml(SITE_CONFIG.contactEmail)}) para coordinar la dirección de devolución del tubo rígido. El coste del envío de devolución corre a cargo del comprador. El reembolso —incluido el envío estándar de ida— se efectuará en un plazo máximo de 14 días naturales desde la recepción de la lámina o de la prueba de envío de la devolución, lo que ocurra primero.
    </p>
    <p style="margin:0;font-size:12px;color:#8E8A80;">
      Conserva este acuse de recibo como justificante.
    </p>
  `;

  return wrapEmailShell(
    isEn
      ? `Withdrawal Acknowledgment (${params.withdrawalId})`
      : `Acuse de recibo de desistimiento (${params.withdrawalId})`,
    isEn ? "Right of Withdrawal · 14 Days" : "Derecho de Desistimiento · 14 días",
    body,
    params.lang
  );
}

export function buildWithdrawalOwnerEmailHtml(params: {
  withdrawalId: string;
  recordedAtLabel: string;
  lang: SiteLang;
  nombre: string;
  email: string;
  orderRef: string;
  obra: string;
  deliveryDate?: string;
  address?: string;
  reason?: string;
}): string {
  const body = `
    <p style="margin:0 0 14px 0;color:#C5A880;font-weight:bold;">
      Nuevo desistimiento confirmado desde la web (${params.lang.toUpperCase()})
    </p>
    <div style="margin:14px 0;padding:18px;border:1px solid rgba(197,168,128,0.45);background-color:#0E0F11;font-size:13px;line-height:1.7;">
      <div><span style="color:#8E8A80;">ID Desistimiento:</span> <strong style="color:#F7F4EE;">${escapeHtml(params.withdrawalId)}</strong></div>
      <div><span style="color:#8E8A80;">Fecha y hora:</span> <strong style="color:#F7F4EE;">${escapeHtml(params.recordedAtLabel)}</strong></div>
      <div><span style="color:#8E8A80;">Pedido:</span> <strong style="color:#F7F4EE;">${escapeHtml(params.orderRef)}</strong></div>
      <div><span style="color:#8E8A80;">Cliente:</span> ${escapeHtml(params.nombre)} (${escapeHtml(params.email)})</div>
      <div><span style="color:#8E8A80;">Obra / artículo:</span> ${escapeHtml(params.obra)}</div>
      ${params.deliveryDate ? `<div><span style="color:#8E8A80;">Fecha de entrega:</span> ${escapeHtml(params.deliveryDate)}</div>` : ""}
      ${params.address ? `<div><span style="color:#8E8A80;">Domicilio:</span> ${escapeHtml(params.address)}</div>` : ""}
      ${params.reason ? `<div><span style="color:#8E8A80;">Motivo / notas:</span> ${escapeHtml(params.reason)}</div>` : ""}
    </div>
    <p style="margin:0;font-size:12px;color:#C8C2B7;">
      Acción requerida: responder con las instrucciones de devolución y reembolsar (incluido el envío estándar de ida) en un máximo de 14 días tras recibir la lámina o la prueba de envío.
    </p>
  `;

  return wrapEmailShell(
    `Desistimiento ${params.withdrawalId} · ${params.orderRef}`,
    "Aviso interno · JARAL",
    body,
    "es"
  );
}

export function buildGiftCardEmailHtml(params: {
  lang: SiteLang;
  giftCode: string;
  amountLabel: string;
  recipientName: string;
  senderName: string;
  message?: string;
}): string {
  const isEn = params.lang === "en";
  const siteBase = SITE_CONFIG.siteUrl.replace(/\/$/, "");
  const printsUrl = isEn ? `${siteBase}/en/prints` : `${siteBase}/prints`;
  const noteBlock = params.message
    ? `<div style="margin:18px 0;padding:14px 18px;border-left:2px solid #C5A880;background-color:#0E0F11;font-style:italic;color:#EBE7DF;">
        «${escapeHtml(params.message)}»
      </div>`
    : "";

  const body = `
    <p style="margin:0 0 14px 0;">
      ${isEn ? "Dear" : "Para"} <strong style="color:#F7F4EE;">${escapeHtml(params.recipientName)}</strong>,
    </p>
    <p style="margin:0 0 16px 0;">
      ${
        isEn
          ? `<strong style="color:#F7F4EE;">${escapeHtml(params.senderName)}</strong> has gifted you a <strong style="color:#C5A880;">JARAL Fine Art Gift Card</strong> valid toward any numbered limited-edition print on professional archival Fine Art paper.`
          : `<strong style="color:#F7F4EE;">${escapeHtml(params.senderName)}</strong> te ha regalado una <strong style="color:#C5A880;">Tarjeta Regalo Fine Art de JARAL</strong> canjeable por cualquier lámina de edición limitada sobre papel Fine Art profesional de archivo.`
      }
    </p>
    ${noteBlock}
    <div style="margin:22px 0;padding:22px 20px;border:1px solid rgba(197,168,128,0.5);background-color:#0E0F11;text-align:center;">
      <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#C5A880;">
        ${isEn ? "Fine Art Gift Voucher" : "Tarjeta Regalo Fine Art"} · ${escapeHtml(params.amountLabel)}
      </div>
      <div style="margin-top:10px;font-family:monospace;font-size:22px;letter-spacing:4px;color:#F7F4EE;font-weight:bold;">
        ${escapeHtml(params.giftCode)}
      </div>
      <div style="margin-top:10px;font-size:12px;color:#A39E93;">
        ${
          isEn
            ? "Enter this code in the Promotion Code field at Stripe Checkout · Valid for 12 months"
            : "Introduce este código en el campo de código promocional en Stripe Checkout · Válido 12 meses"
        }
      </div>
    </div>
    <p style="margin:16px 0 0 0;text-align:center;">
      <a href="${printsUrl}" style="display:inline-block;padding:12px 24px;background-color:#C5A880;color:#0B0C0E;font-family:monospace;font-size:11px;letter-spacing:2px;text-transform:uppercase;text-decoration:none;font-weight:bold;">
        ${isEn ? "Explore Limited Editions →" : "Elegir tu Lámina Fine Art →"}
      </a>
    </p>
  `;

  return wrapEmailShell(
    isEn ? `JARAL Fine Art Gift Card · ${params.amountLabel}` : `Tarjeta Regalo JARAL · ${params.amountLabel}`,
    isEn ? "JARAL · Fine Art Editions" : "JARAL · Ediciones Fine Art",
    body,
    params.lang
  );
}

export function buildStripePaymentCustomerEmailHtml(params: {
  orderId: string;
  customerName: string;
  amountLabel: string;
  itemsSummary?: string;
  shippingAddress?: string;
  lang?: SiteLang;
}): string {
  const isEn = params.lang === "en";
  const plazos = getPlazos(isEn ? "en" : "es");
  const body = `
    <p style="margin:0 0 16px 0;">
      ${isEn ? "Dear" : "Estimado/a"} <strong style="color:#F7F4EE;">${escapeHtml(params.customerName)}</strong>,
    </p>
    <p style="margin:0 0 16px 0;">
      ${
        isEn
          ? `We have safely received your Stripe payment of <strong style="color:#C5A880;">${escapeHtml(params.amountLabel)}</strong> for Fine Art order`
          : `Hemos recibido correctamente tu pago vía Stripe por importe de <strong style="color:#C5A880;">${escapeHtml(params.amountLabel)}</strong> correspondiente al pedido`
      }
      <strong style="color:#C5A880;">${escapeHtml(params.orderId)}</strong>.
    </p>
    <div style="background-color:#0E0F11;border:1px solid rgba(255,255,255,0.08);padding:16px 20px;margin-bottom:20px;">
      ${
        params.itemsSummary
          ? `<p style="margin:4px 0;"><strong style="color:#F7F4EE;">${isEn ? "Works:" : "Obras:"}</strong> ${escapeHtml(params.itemsSummary)}</p>`
          : ""
      }
      ${
        params.shippingAddress
          ? `<p style="margin:4px 0;"><strong style="color:#F7F4EE;">${isEn ? "Shipping address:" : "Envío:"}</strong> ${escapeHtml(params.shippingAddress)}</p>`
          : ""
      }
      <p style="margin:4px 0;"><strong style="color:#F7F4EE;">${isEn ? "Archival Paper:" : "Soporte de Archivo:"}</strong> ${isEn ? "Professional Archival Fine Art Paper · Numbered Edition" : "Papel Fine Art Profesional de Archivo · Edición Numerada"}</p>
    </div>
    <p style="margin:16px 0 0 0;font-size:13px;color:#8E8A80;">
      ${
        isEn
          ? `Each edition print is color-checked on professional archival Fine Art paper and sequentially numbered before insured dispatch in a high-density rigid tube. ${escapeHtml(plazos.copias)}`
          : `Cada ejemplar se produce bajo demanda con supervisión de color sobre papel Fine Art profesional de archivo, numerado dentro de su edición limitada. ${escapeHtml(plazos.copias)}`
      }
    </p>
  `;

  return wrapEmailShell(
    isEn ? `Payment Confirmed · ${params.orderId}` : `Pago Confirmado · ${params.orderId}`,
    isEn ? "JARAL · Fine Art Editions" : "JARAL · Ediciones Fine Art",
    body,
    isEn ? "en" : "es"
  );
}
