import { formatPaperDimensions, BASE_PRINT_FORMATS } from "@/data/formatos";
import { getPlazos } from "@/data/plazos";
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
              <div style="display:inline-block;border:1px solid rgba(197,168,128,0.55);padding:8px 16px;font-family:Arial,Helvetica,sans-serif;font-size:18px;letter-spacing:6px;color:#F7F4EE;margin-bottom:16px;">
                JE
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
                JAVIER ESPINOSA · THE ART OF SEEING
              </p>
              <p style="margin:0;">
                ${
                  isEn
                    ? "Hahnemühle Photo Rag® 308 gsm · ISO 9706 Archival · Hand-Signed & Numbered COA"
                    : "Hahnemühle Photo Rag® 308 g/m² · Norma ISO 9706 · Certificado Firmado y Numerado"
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
      const displayTitle = isEn ? WORKS_EN[item.slug]?.title || item.title : item.title;
      const spec = BASE_PRINT_FORMATS[item.format.id];
      const displayFormat = isEn && spec ? spec.nameEn : item.format.name;
      const displayDims = formatPaperDimensions(item.format.dimensions, lang);

      return `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.08);">
          <div style="font-family:Georgia,serif;font-size:15px;color:#F7F4EE;">${escapeHtml(displayTitle)}</div>
          <div style="font-size:12px;color:#8E8A80;margin-top:3px;">
            ${escapeHtml(displayFormat)} (${escapeHtml(displayDims)}) · ${
              isEn ? "Unframed Hahnemühle archival print" : "Lámina Fine Art sin enmarcar"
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
    "Adquisición de Obra Certificada",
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
      Each limited edition print is individually color-checked on 100% cotton Hahnemühle Photo Rag® 308 gsm paper, hand-signed and sequentially numbered before insured tube shipping. ${escapeHtml(plazos.copias)}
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
      Cada ejemplar se produce bajo demanda con supervisión de color sobre papel 100% algodón Hahnemühle Photo Rag® 308 g/m², numerado y firmado a mano por el autor. ${escapeHtml(plazos.copias)}
    </p>
  `;

  return wrapEmailShell(
    isEn ? `Order Received · ${orderId}` : `Confirmación de Reserva · ${orderId}`,
    isEn ? "Fine Art Collection · Javier Espinosa" : "Colección Fine Art · Javier Espinosa",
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
    "Contacto Directo · Estudio Javier Espinosa",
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
      Thank you for reaching out to Javier Espinosa Studio. Your inquiry regarding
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
    isEn ? "Javier Espinosa · Fine Art Studio" : "Javier Espinosa · Fotografía de Autor",
    body,
    params.lang
  );
}

export function buildWelcomeSubscriberEmailHtml(params: {
  lang: SiteLang;
  promoCode?: string;
}): string {
  const isEn = params.lang === "en";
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

  const body = isEn
    ? `
    <p style="margin:0 0 16px 0;">
      Welcome to the <strong style="color:#F7F4EE;">Javier Espinosa Collector's Circle</strong>.
    </p>
    <p style="margin:0 0 16px 0;">
      You now have priority access to newly released limited editions (strictly capped at 12–25 signed prints on 100% cotton Hahnemühle Photo Rag 308 gsm paper), studio field notes, and private collector releases.
    </p>
    ${promoBlock}
    <p style="margin:16px 0 0 0;font-size:13px;color:#8E8A80;">
      Orders over $240 USD include Free Insured Tracked Air Shipping to the United States and our 100% Free Transit-Damage Replacement Guarantee.
    </p>
  `
    : `
    <p style="margin:0 0 16px 0;">
      Bienvenido/a al <strong style="color:#F7F4EE;">Círculo de Coleccionistas de Javier Espinosa</strong>.
    </p>
    <p style="margin:0 0 16px 0;">
      Recibirás acceso anticipado a nuevas ediciones limitadas (numeradas y firmadas sobre papel 100% algodón Hahnemühle Photo Rag 308 g/m²) y crónicas de campo antes de su publicación general.
    </p>
    ${promoBlock}
    <p style="margin:16px 0 0 0;font-size:13px;color:#8E8A80;">
      Envío gratuito en Canarias y envío internacional asegurado gratis a partir de 220 €.
    </p>
  `;

  return wrapEmailShell(
    isEn ? "Welcome to the Collector's Circle" : "Bienvenido/a al Círculo de Coleccionistas",
    isEn ? "Javier Espinosa · Fine Art Studio" : "Javier Espinosa · Fotografía de Autor",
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
      <p style="margin:4px 0;"><strong style="color:#F7F4EE;">${isEn ? "Paper & Certificate:" : "Soporte y Certificado:"}</strong> Hahnemühle Photo Rag® 308 g/m² · ISO 9706</p>
    </div>
    <p style="margin:16px 0 0 0;font-size:13px;color:#8E8A80;">
      ${
        isEn
          ? `Each edition print is produced to museum standard, hand-signed and sequentially numbered in graphite pencil before insured dispatch in a high-density rigid tube. ${escapeHtml(plazos.copias)}`
          : `Cada ejemplar se produce bajo demanda con supervisión de color sobre papel 100% algodón Hahnemühle Photo Rag® 308 g/m², numerado y firmado a mano por el autor. ${escapeHtml(plazos.copias)}`
      }
    </p>
  `;

  return wrapEmailShell(
    isEn ? `Payment Confirmed · ${params.orderId}` : `Pago Confirmado · ${params.orderId}`,
    isEn ? "Fine Art Collection · Javier Espinosa" : "Colección Fine Art · Javier Espinosa",
    body,
    isEn ? "en" : "es"
  );
}
