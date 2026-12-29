import { DEFAULT_EUR_USD_RATE, eurToUsd } from "@/lib/fx-constants";
import { localizeHref, type SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { SITE_URL } from "@/lib/metadata";
import { getEditionAvailability, getPrintablePhotos } from "@/lib/photos";
import { FREE_INTL_SHIPPING_THRESHOLD_EUR, getFormatsForPhoto } from "@/types/cart";
import { CATEGORY_METADATA } from "@/types/photo";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function truncateText(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

/**
 * Catálogo XML de productos compatible con:
 * - Pinterest Business Catalogs (Product Pins comprables con precio USD/EUR y enlace directo)
 * - Google Merchant Center / Google Shopping (listados gratuitos)
 *
 * Por defecto genera catálogo en inglés / USD (ideal para Pinterest EE. UU. e internacional).
 * Admite `?lang=es` para obtener el catálogo en español / EUR.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang: SiteLang = searchParams.get("lang") === "es" ? "es" : "en";
  const isEn = lang === "en";
  const currency = isEn ? "USD" : "EUR";

  const photos = getPrintablePhotos();

  const itemsXml = photos
    .map((raw) => {
      const photo = getLocalizedPhoto(raw, lang);
      const catMeta = CATEGORY_METADATA[photo.category];
      const formats = getFormatsForPhoto(photo, lang);
      const availableFormats = [formats.estudio, formats.galeria, formats.coleccion].filter(
        (fmt) => !fmt.disabled
      );
      const minEur =
        availableFormats.length > 0
          ? Math.min(...availableFormats.map((fmt) => fmt.price))
          : 170;
      const priceMajor = isEn ? eurToUsd(minEur, DEFAULT_EUR_USD_RATE) : minEur;
      const freeThresholdUsd = eurToUsd(FREE_INTL_SHIPPING_THRESHOLD_EUR, DEFAULT_EUR_USD_RATE);
      const edition = getEditionAvailability(raw);
      const editionTotal = edition.total;

      const productUrl = `${SITE_URL}${localizeHref(`/portfolio/${photo.slug}`, lang)}`;
      const imageUrl = `${SITE_URL}${photo.image}`;
      const catName = isEn ? catMeta?.titleEn || photo.category : catMeta?.title || photo.category;
      const loc = photo.location
        ? `${photo.location}${photo.country && !photo.location.includes(photo.country) ? `, ${photo.country}` : ""}`
        : "";

      const title = truncateText(
        isEn
          ? `${photo.title} — Limited Edition Fine Art Print | JARAL`
          : `${photo.title} — Lámina Fine Art Edición Limitada | JARAL`,
        150
      );

      const captureMeta = loc
        ? isEn
          ? `Captured in ${loc} (${photo.camera}, ${photo.focalLength}).`
          : `Capturada en ${loc} (${photo.camera}, ${photo.focalLength}).`
        : `(${photo.camera}, ${photo.focalLength}).`;

      const description = truncateText(
        isEn
          ? `${photo.description} ${captureMeta} Made to order in a limited edition of ${editionTotal} on matte archival cotton paper. 14-day withdrawal right (buyer pays return shipping) and 3-year legal warranty. Shipped unframed in a rigid tube (free shipping over $${freeThresholdUsd}).`
          : `${photo.description} ${captureMeta} Impresa bajo pedido en edición limitada de ${editionTotal} copias en papel algodón mate. 14 días naturales de desistimiento (devolución a cargo del comprador) y garantía legal de 3 años. Envío asegurado en tubo rígido.`,
        1000
      );

      const freeIntl = minEur >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
      const intlShipMajor = freeIntl ? 0 : eurToUsd(29, DEFAULT_EUR_USD_RATE);
      const euShipMajor = freeIntl ? 0 : 29;
      const esShipMajor = freeIntl ? 0 : 18;
      const esInUsd = freeIntl ? 0 : eurToUsd(18, DEFAULT_EUR_USD_RATE);
      const shippingXml = isEn
        ? [
            ...["US", "CA", "AU"].map(
              (c) => `      <g:shipping>
        <g:country>${c}</g:country>
        <g:service>Insured Rigid Tube Delivery</g:service>
        <g:price>${intlShipMajor}.00 USD</g:price>
        <g:min_transit_time>12</g:min_transit_time>
        <g:max_transit_time>25</g:max_transit_time>
      </g:shipping>`
            ),
            ...["GB", "DE", "FR", "IT", "NL"].map(
              (c) => `      <g:shipping>
        <g:country>${c}</g:country>
        <g:service>Insured Rigid Tube Delivery</g:service>
        <g:price>${intlShipMajor}.00 USD</g:price>
        <g:min_transit_time>10</g:min_transit_time>
        <g:max_transit_time>20</g:max_transit_time>
      </g:shipping>`
            ),
            `      <g:shipping>
        <g:country>ES</g:country>
        <g:service>Insured Rigid Tube Delivery</g:service>
        <g:price>${esInUsd}.00 USD</g:price>
        <g:min_transit_time>7</g:min_transit_time>
        <g:max_transit_time>15</g:max_transit_time>
      </g:shipping>`,
          ].join("\n")
        : [
            `      <g:shipping>
        <g:country>ES</g:country>
        <g:service>Envío asegurado en tubo rígido</g:service>
        <g:price>${esShipMajor}.00 EUR</g:price>
        <g:min_transit_time>7</g:min_transit_time>
        <g:max_transit_time>15</g:max_transit_time>
      </g:shipping>`,
            ...["PT", "FR", "DE", "IT", "GB"].map(
              (c) => `      <g:shipping>
        <g:country>${c}</g:country>
        <g:service>Envío asegurado en tubo rígido</g:service>
        <g:price>${euShipMajor}.00 EUR</g:price>
        <g:min_transit_time>10</g:min_transit_time>
        <g:max_transit_time>20</g:max_transit_time>
      </g:shipping>`
            ),
          ].join("\n");

      return `    <item>
      <g:id>${escapeXml(`JE-${photo.id.toUpperCase()}`)}</g:id>
      <g:title>${escapeXml(title)}</g:title>
      <g:description>${escapeXml(description)}</g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      <g:image_link>${escapeXml(imageUrl)}</g:image_link>
      <g:availability>${edition.isSoldOut ? "out of stock" : "in stock"}</g:availability>
      <g:condition>new</g:condition>
      <g:price>${priceMajor}.00 ${currency}</g:price>
      <g:brand>JARAL</g:brand>
      <g:google_product_category>500044</g:google_product_category>
      <g:product_type>${escapeXml(`Fine Art Prints > ${catName}`)}</g:product_type>
      <g:material>${escapeXml(isEn ? "Matte Archival Cotton Paper (285-310 gsm)" : "Papel Algodón Fine Art Mate de Archivo")}</g:material>
      <g:shipping_weight>0.6 kg</g:shipping_weight>
      <g:return_policy_label>14-day-withdrawal</g:return_policy_label>
      <g:identifier_exists>no</g:identifier_exists>
      <g:custom_label_0>${escapeXml(photo.category)}</g:custom_label_0>
      <g:custom_label_1>${escapeXml(`Edition of ${editionTotal}`)}</g:custom_label_1>
      <g:custom_label_2>${escapeXml(photo.featured ? "Featured" : "Archive")}</g:custom_label_2>
      <g:min_handling_time>7</g:min_handling_time>
      <g:max_handling_time>10</g:max_handling_time>
${shippingXml}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(
      isEn
        ? "JARAL — Limited Edition Fine Art Prints Catalog"
        : "JARAL — Catálogo de Láminas Fine Art de Edición Limitada"
    )}</title>
    <link>${escapeXml(`${SITE_URL}${localizeHref("/prints", lang)}`)}</link>
    <description>${escapeXml(
      isEn
        ? "Numbered limited edition photography prints by Javier Espinosa on matte archival cotton paper."
        : "Láminas numeradas de Javier Espinosa en papel algodón Fine Art mate de archivo."
    )}</description>
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
