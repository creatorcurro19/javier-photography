import { DEFAULT_EUR_USD_RATE, eurToUsd } from "@/lib/fx-constants";
import { localizeHref, type SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { SITE_URL } from "@/lib/metadata";
import { getPrintablePhotos } from "@/lib/photos";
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
      const editionTotal = photo.pricing?.editionTotal ?? 25;

      const productUrl = `${SITE_URL}${localizeHref(`/portfolio/${photo.slug}`, lang)}`;
      const imageUrl = `${SITE_URL}${photo.image}`;
      const catName = isEn ? catMeta?.titleEn || photo.category : catMeta?.title || photo.category;
      const loc = photo.location
        ? `${photo.location}${photo.country && !photo.location.includes(photo.country) ? `, ${photo.country}` : ""}`
        : isEn
          ? "Tenerife, Canary Islands"
          : "Tenerife, España";

      const title = truncateText(
        isEn
          ? `${photo.title} — Signed Limited Edition Fine Art Print | JARAL`
          : `${photo.title} — Lámina Fine Art Edición Limitada Firmada | JARAL`,
        150
      );

      const description = truncateText(
        isEn
          ? `${photo.description} Captured in ${loc} (${photo.camera}, ${photo.focalLength}). Signed & numbered limited edition of ${editionTotal} on 100% cotton Hahnemühle Photo Rag 308g archival paper with Certificate of Authenticity. Shipped unframed in a rigid protective tube worldwide (free US/EU shipping over $240).`
          : `${photo.description} Capturada en ${loc} (${photo.camera}, ${photo.focalLength}). Edición limitada numerada y firmada de ${editionTotal} copias en papel 100% algodón Hahnemühle Photo Rag 308g con Certificado de Autenticidad. Envío asegurado en tubo rígido sin marco.`,
        1000
      );

      const freeIntl = minEur >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
      const usShipMajor = freeIntl ? 0 : eurToUsd(29, DEFAULT_EUR_USD_RATE);
      const esShipMajor = freeIntl ? 0 : 18;
      const shippingXml = isEn
        ? `      <g:shipping>
        <g:country>US</g:country>
        <g:service>Insured Rigid Tube Delivery</g:service>
        <g:price>${usShipMajor}.00 USD</g:price>
      </g:shipping>
      <g:shipping>
        <g:country>GB</g:country>
        <g:service>Insured Rigid Tube Delivery</g:service>
        <g:price>${usShipMajor}.00 USD</g:price>
      </g:shipping>
      <g:shipping>
        <g:country>CA</g:country>
        <g:service>Insured Rigid Tube Delivery</g:service>
        <g:price>${usShipMajor}.00 USD</g:price>
      </g:shipping>`
        : `      <g:shipping>
        <g:country>ES</g:country>
        <g:service>Envío asegurado en tubo rígido</g:service>
        <g:price>${esShipMajor}.00 EUR</g:price>
      </g:shipping>`;

      return `    <item>
      <g:id>${escapeXml(`JE-${photo.id.toUpperCase()}`)}</g:id>
      <g:title>${escapeXml(title)}</g:title>
      <g:description>${escapeXml(description)}</g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      <g:image_link>${escapeXml(imageUrl)}</g:image_link>
      <g:availability>in stock</g:availability>
      <g:condition>new</g:condition>
      <g:price>${priceMajor}.00 ${currency}</g:price>
      <g:brand>JARAL</g:brand>
      <g:google_product_category>500044</g:google_product_category>
      <g:product_type>${escapeXml(`Fine Art Prints > ${catName}`)}</g:product_type>
      <g:identifier_exists>no</g:identifier_exists>
      <g:custom_label_0>${escapeXml(photo.category)}</g:custom_label_0>
      <g:custom_label_1>${escapeXml(`Edition of ${editionTotal}`)}</g:custom_label_1>
      <g:custom_label_2>${escapeXml(photo.featured ? "Featured" : "Archive")}</g:custom_label_2>
${shippingXml}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(
      isEn
        ? "JARAL — Signed Limited Edition Fine Art Prints Catalog"
        : "JARAL — Catálogo de Láminas Fine Art de Edición Limitada"
    )}</title>
    <link>${escapeXml(`${SITE_URL}${localizeHref("/prints", lang)}`)}</link>
    <description>${escapeXml(
      isEn
        ? "Museum-grade signed limited edition photography prints by Javier Espinosa on 100% cotton Hahnemühle Photo Rag 308g paper."
        : "Ediciones limitadas numeradas y firmadas por Javier Espinosa sobre papel 100% algodón Hahnemühle Photo Rag 308g."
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
