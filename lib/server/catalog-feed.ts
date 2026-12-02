import { DEFAULT_EUR_USD_RATE, eurToUsd } from "@/lib/fx-constants";
import { localizeHref, type SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { SITE_URL } from "@/lib/metadata";
import { getPrintablePhotos } from "@/lib/photos";
import { getFormatsForPhoto } from "@/types/cart";
import { CATEGORY_METADATA } from "@/types/photo";

function truncateText(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r?\n/g, " ").trim();
  if (/[",]/.test(normalized)) {
    return `"${normalized.replace(/"/g, '""')}"`;
  }
  return normalized;
}

/**
 * Genera el catálogo oficial en formato CSV UTF-8 para Pinterest Catalogs
 * con las columnas exactas requeridas: id, title, description, link, image_link,
 * price, availability, condition, brand, google_product_category, product_type.
 */
export function buildPinterestCatalogCsv(lang: SiteLang): string {
  const isEn = lang === "en";
  const currency = isEn ? "USD" : "EUR";
  const photos = getPrintablePhotos();

  const header = [
    "id",
    "title",
    "description",
    "link",
    "image_link",
    "price",
    "availability",
    "condition",
    "brand",
    "google_product_category",
    "product_type",
    "custom_label_0",
    "custom_label_1",
  ].join(",");

  const rows = photos.map((raw) => {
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
        ? `${photo.description} Captured in ${loc} (${photo.camera}, ${photo.focalLength}). Signed and numbered limited edition of ${editionTotal} on 100% cotton Hahnemühle Photo Rag 308g archival paper with Certificate of Authenticity. Shipped unframed in a rigid protective tube worldwide.`
        : `${photo.description} Capturada en ${loc} (${photo.camera}, ${photo.focalLength}). Edición limitada numerada y firmada de ${editionTotal} copias en papel 100% algodón Hahnemühle Photo Rag 308g con Certificado de Autenticidad. Envío asegurado en tubo rígido sin marco.`,
      1000
    );

    const cols = [
      `JE-${photo.id.toUpperCase()}`,
      title,
      description,
      `${SITE_URL}${localizeHref(`/portfolio/${photo.slug}`, lang)}`,
      `${SITE_URL}${photo.image}`,
      `${priceMajor}.00 ${currency}`,
      "in stock",
      "new",
      "JARAL",
      "500044",
      `Fine Art Prints > ${catName}`,
      photo.category,
      `Edition of ${editionTotal}`,
    ];

    return cols.map(escapeCsvCell).join(",");
  });

  return `${header}\n${rows.join("\n")}\n`;
}
