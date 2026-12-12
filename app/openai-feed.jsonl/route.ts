import { BASE_PRINT_FORMATS } from "@/data/formatos";
import { DEFAULT_EUR_USD_RATE, eurToUsd } from "@/lib/fx-constants";
import { localizeHref, type SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { SITE_URL } from "@/lib/metadata";
import { getEditionAvailability, getPrintablePhotos } from "@/lib/photos";
import { getFormatsForPhoto } from "@/types/cart";
import { CATEGORY_METADATA } from "@/types/photo";

/**
 * Catálogo oficial en formato JSONL (OpenAI Product Feed Specification)
 * para ChatGPT Search & Shopping Discovery (`OAI-SearchBot` / ChatGPT Merchants).
 * Por defecto en inglés / USD (admite `?lang=es` para español / EUR).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang: SiteLang = searchParams.get("lang") === "es" ? "es" : "en";
  const isEn = lang === "en";
  const currency = isEn ? "USD" : "EUR";
  const photos = getPrintablePhotos();

  const lines = photos.map((raw) => {
    const photo = getLocalizedPhoto(raw, lang);
    const catMeta = CATEGORY_METADATA[photo.category];
    const formats = getFormatsForPhoto(photo, lang);
    const availableFormats = [formats.estudio, formats.galeria, formats.coleccion].filter(
      (fmt) => !fmt.disabled
    );
    const minEur =
      availableFormats.length > 0
        ? Math.min(...availableFormats.map((fmt) => fmt.price))
        : BASE_PRINT_FORMATS.estudio.defaultPrice;
    const priceMajor = isEn ? eurToUsd(minEur, DEFAULT_EUR_USD_RATE) : minEur;
    const edition = getEditionAvailability(raw);
    const catName = isEn ? catMeta?.titleEn || photo.category : catMeta?.title || photo.category;
    const loc = photo.location
      ? `${photo.location}${photo.country && !photo.location.includes(photo.country) ? `, ${photo.country}` : ""}`
      : "";
    const captureMeta = loc
      ? isEn
        ? `Captured in ${loc} (${photo.camera}, ${photo.focalLength}).`
        : `Capturada en ${loc} (${photo.camera}, ${photo.focalLength}).`
      : `(${photo.camera}, ${photo.focalLength}).`;

    const record = {
      item_id: `JE-${photo.id.toUpperCase()}`,
      title: isEn
        ? `${photo.title} — Limited Edition Fine Art Print`
        : `${photo.title} — Lámina Fine Art Edición Limitada`,
      description: isEn
        ? `${photo.description} ${captureMeta} Numbered limited edition of ${edition.total} on professional archival Fine Art paper, shipped worldwide in a rigid protective tube.`
        : `${photo.description} ${captureMeta} Edición limitada numerada de ${edition.total} ejemplares en papel Fine Art profesional de archivo, con envío asegurado en tubo rígido.`,
      url: `${SITE_URL}${localizeHref(`/portfolio/${photo.slug}`, lang)}`,
      brand: "JARAL",
      seller_name: "JARAL",
      seller_url: isEn ? `${SITE_URL}/en` : SITE_URL,
      seller_privacy_policy: `${SITE_URL}${localizeHref("/legal", lang)}`,
      seller_tos: `${SITE_URL}${localizeHref("/condiciones", lang)}`,
      return_policy: `${SITE_URL}${localizeHref("/condiciones", lang)}`,
      return_window: 30,
      image_url: `${SITE_URL}${photo.image}`,
      condition: "new",
      material: isEn
        ? "Professional Archival Fine Art Paper (285–310 gsm)"
        : "Papel Fine Art Profesional de Archivo (285–310 g/m²)",
      size: formats.estudio.dimensions,
      category: `Fine Art Prints > ${catName}`,
      availability: edition.isSoldOut ? "out_of_stock" : "in_stock",
      inventory_quantity: edition.remaining,
      price: `${priceMajor}.00 ${currency}`,
      store_country: "ES",
      target_countries: isEn ? ["US", "CA", "GB", "ES", "DE", "FR", "NL"] : ["ES", "FR", "DE", "GB", "US"],
      enable_search: true,
      is_eligible_search: true,
    };

    return JSON.stringify(record);
  });

  return new Response(`${lines.join("\n")}\n`, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
