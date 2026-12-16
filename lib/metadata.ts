import type { Metadata } from "next";
import { SITE_CONFIG } from "@/data/site-config";
import { DEFAULT_EUR_USD_RATE, eurToUsd } from "@/lib/fx-constants";
import { localizeHref, normalizeRoutePath, type SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { getEditionAvailability } from "@/lib/photos";
import { getFormatsForPhoto } from "@/types/cart";
import { CATEGORY_METADATA, type Photo } from "@/types/photo";

export const SITE_URL = SITE_CONFIG.siteUrl;

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

export function buildLanguageAlternates(path: string, lang: SiteLang = "es") {
  const basePath = normalizeRoutePath(path);
  const esUrl = absoluteUrl(basePath);
  const enUrl = absoluteUrl(localizeHref(basePath, "en"));

  return {
    canonical: lang === "en" ? enUrl : esUrl,
    languages: {
      "es-ES": esUrl,
      es: esUrl,
      "en-US": enUrl,
      en: enUrl,
      "x-default": enUrl,
    },
  };
}

const BRAND_SUFFIX = " | JARAL";
const MAX_TITLE_LEN = 62;
const MAX_DESC_LEN = 155;
const DANGLING_LAST_WORD_RE =
  /^(de|del|al|y|e|o|u|en|con|sin|por|para|sobre|entre|el|la|los|las|un|una|unos|unas|su|sus|a|and|or|in|on|of|to|for|with|from|by|at|as|the|an)$/i;

/**
 * Formatea cualquier título garantizando longitud < 60 caracteres sin cortes con "…".
 */
export function formatSeoTitle(rawTitle: string, lang: SiteLang = "es"): string {
  const cleaned = rawTitle
    .replace(/\s*\|\s*(JARAL|Javier Espinosa(\s+Fotograf[íi]a|\s+Photography)?)/gi, "")
    .replace(/^(JARAL|Javier Espinosa)\s*\|\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) {
    return lang === "en"
      ? `Fine Art Photography${BRAND_SUFFIX}`
      : `Fotografía de Autor${BRAND_SUFFIX}`;
  }

  const withBrand = `${cleaned}${BRAND_SUFFIX}`;
  if (withBrand.length < MAX_TITLE_LEN) {
    return withBrand;
  }

  // Si la parte de página cabe íntegra (< 60 chars) sin la marca, se devuelve sin cortar ni truncar.
  if (cleaned.length < MAX_TITLE_LEN) {
    return cleaned;
  }

  const words = cleaned.split(" ");
  let out = "";
  for (const word of words) {
    const next = out ? `${out} ${word}` : word;
    if (next.length >= MAX_TITLE_LEN) break;
    out = next;
  }
  return out || cleaned.slice(0, MAX_TITLE_LEN - 1);
}

/**
 * Ajusta la metadescripción sin cortes ni puntos suspensivos ("…"), <= 155 caracteres.
 */
export function formatSeoDescription(rawDesc: string): string {
  const clean = rawDesc.replace(/\s+/g, " ").trim();
  if (clean.length <= MAX_DESC_LEN) return clean;

  // Buscar un final de frase completo dentro de [90, 155]
  const sentenceEnd = clean.lastIndexOf(". ", MAX_DESC_LEN);
  if (sentenceEnd >= 90) {
    return clean.slice(0, sentenceEnd + 1);
  }

  const words = clean.split(" ");
  let acc = "";
  for (const word of words) {
    const next = acc ? `${acc} ${word}` : word;
    if (next.length >= MAX_DESC_LEN) break;
    acc = next;
  }
  const trimmedWords = (acc || clean.slice(0, MAX_DESC_LEN - 1)).split(" ");
  while (
    trimmedWords.length > 5 &&
    DANGLING_LAST_WORD_RE.test(trimmedWords[trimmedWords.length - 1].replace(/[,;:\s.—-]+$/g, ""))
  ) {
    trimmedWords.pop();
  }
  const trimmed = trimmedWords.join(" ").replace(/[,;:\s—-]+$/, "");
  return trimmed.endsWith(".") ? trimmed : `${trimmed}.`;
}

export function buildPageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  robots,
  lang = "es",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  robots?: Metadata["robots"];
  lang?: SiteLang;
}): Metadata {
  const localizedPath = localizeHref(path, lang);
  const url = absoluteUrl(localizedPath);
  const seoTitle = formatSeoTitle(title, lang);
  const seoDescription = formatSeoDescription(description);
  const fallbackOgCard = `${SITE_URL}/api/og?title=${encodeURIComponent(
    seoTitle.replace(/\s*\|\s*(JARAL|Javier Espinosa).*$/i, "")
  )}&subtitle=${encodeURIComponent(formatSeoDescription(seoDescription))}&badge=${
    lang === "en" ? "FINE%20ART%20PRINTS" : "FINE%20ART"
  }&lang=${lang}`;
  const resolvedImage = image ? absoluteUrl(image) : fallbackOgCard;
  const ogImages = image
    ? [
        { url: resolvedImage, alt: seoTitle },
        { url: fallbackOgCard, width: 1200, height: 630, alt: seoTitle },
      ]
    : [{ url: fallbackOgCard, width: 1200, height: 630, alt: seoTitle }];

  const siteName = SITE_CONFIG.brandName;

  const isNoIndex =
    typeof robots === "object" &&
    robots !== null &&
    "index" in robots &&
    robots.index === false;

  return {
    title: {
      absolute: seoTitle,
    },
    description: seoDescription,
    ...(robots ? { robots } : {}),
    ...(!isNoIndex ? { alternates: buildLanguageAlternates(path, lang) } : {}),
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url,
      siteName,
      type,
      locale: lang === "en" ? "en_US" : "es_ES",
      alternateLocale: lang === "en" ? ["es_ES", "en_GB"] : ["en_US", "en_GB"],
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
      images: [resolvedImage],
    },
  };
}

/**
 * Descriptor de intención de búsqueda para el <title> de cada ficha de obra.
 * Añade la palabra clave transaccional («Fine Art Print» / «Lámina Fine Art») que la gente
 * realmente busca, en lugar de dejar solo el título poético de la obra.
 */
export function getPhotoSeoDescriptor(
  photo: Pick<Photo, "category" | "prints">,
  lang: SiteLang
): string {
  const isEn = lang === "en";
  if (!photo.prints) {
    if (photo.category === "coches-rally") {
      return isEn ? "Classic Rally Photograph" : "Fotografía de Rally Clásico";
    }
    return isEn ? "Fine Art Photograph" : "Fotografía Fine Art";
  }
  const en: Record<string, string> = {
    "fauna-naturaleza": "Wildlife Fine Art Print",
    "paisajes-documental": "Landscape Fine Art Print",
    "coches-rally": "Classic Rally Art Print",
    "arquitectura-urbana": "Architecture Fine Art Print",
    "viajes-cultura": "Documentary Fine Art Print",
  };
  const es: Record<string, string> = {
    "fauna-naturaleza": "Lámina Fine Art de Fauna",
    "paisajes-documental": "Lámina Fine Art de Paisaje",
    "coches-rally": "Lámina de Rally Clásico",
    "arquitectura-urbana": "Lámina Fine Art de Arquitectura",
    "viajes-cultura": "Lámina Fine Art Documental",
  };
  return (isEn ? en : es)[photo.category] ?? (isEn ? "Fine Art Print" : "Lámina Fine Art");
}

export function buildPhotoMetadata(
  rawPhoto: Photo,
  lang: SiteLang = "es"
): Metadata {
  const photo = getLocalizedPhoto(rawPhoto, lang);
  const catMeta = CATEGORY_METADATA[photo.category];
  const fullDescriptor = getPhotoSeoDescriptor(photo, lang);
  const shortDescriptor =
    lang === "en"
      ? photo.prints
        ? "Fine Art Print"
        : "Fine Art Photo"
      : photo.prints
        ? "Lámina Fine Art"
        : "Fotografía Autor";
  const compactDescriptor =
    lang === "en"
      ? photo.prints
        ? "Art Print"
        : "Photo"
      : photo.prints
        ? "Lámina"
        : "Foto";
  const htmlLen = (s: string) => s.replace(/&/g, "&amp;").length;
  const candidates = [
    `${photo.title} — ${fullDescriptor}${BRAND_SUFFIX}`,
    `${photo.title} — ${shortDescriptor}${BRAND_SUFFIX}`,
    `${photo.title} — ${compactDescriptor}${BRAND_SUFFIX}`,
    `${photo.title}${BRAND_SUFFIX}`,
    `${photo.title} — ${fullDescriptor}`,
    `${photo.title} — ${shortDescriptor}`,
  ];
  const seoTitle =
    candidates.find((c) => htmlLen(c) < MAX_TITLE_LEN) ??
    formatSeoTitle(photo.title, lang);
  const locText = photo.location
    ? `${photo.location}${
        photo.country && !photo.location.includes(photo.country)
          ? `, ${photo.country}`
          : ""
      }`
    : "";
  const baseDesc = photo.description.replace(/\s+/g, " ").trim();
  const baseWithDot = baseDesc.endsWith(".") ? baseDesc : `${baseDesc}.`;

  let rawDescription: string;
  if (lang === "en") {
    const printNote = photo.prints
      ? ` Matte cotton print${locText ? ` (${locText})` : ""}.`
      : locText && !baseDesc.toLowerCase().includes(locText.toLowerCase())
      ? ` ${locText}.`
      : "";
    const candidate = `${baseWithDot}${printNote}`;
    rawDescription =
      candidate.length <= MAX_DESC_LEN
        ? candidate
        : baseWithDot.length <= MAX_DESC_LEN
        ? baseWithDot
        : `${photo.title}${locText ? ` (${locText})` : ""}. ${
            catMeta?.titleEn ?? "Fine Art Photography"
          } · ${photo.focalLength}.`;
  } else {
    const printCta = photo.prints ? " Edición limitada en papel algodón mate." : "";
    const locAddition =
      locText && !baseDesc.toLowerCase().includes(locText.toLowerCase())
        ? ` ${locText}.`
        : "";
    const withLocAndPrint = `${baseWithDot}${locAddition}${printCta}`;
    const withPrint = `${baseWithDot}${printCta}`;
    const withLoc = `${baseWithDot}${locAddition}`;
    rawDescription =
      withLocAndPrint.length <= MAX_DESC_LEN
        ? withLocAndPrint
        : withPrint.length <= MAX_DESC_LEN
        ? withPrint
        : withLoc.length <= MAX_DESC_LEN
        ? withLoc
        : baseWithDot.length <= MAX_DESC_LEN
        ? baseWithDot
        : `${photo.title}${locText ? ` (${locText})` : ""}. ${
            catMeta?.title ?? "Fotografía de autor"
          } con ${photo.focalLength}.`;
  }

  const seoDescription = formatSeoDescription(rawDescription);
  const basePath = `/portfolio/${photo.slug}`;
  const url = absoluteUrl(localizeHref(basePath, lang));
  const photoImageUrl = absoluteUrl(photo.image);
  const siteName = SITE_CONFIG.brandName;
  const isEn = lang === "en";

  let productOtherMeta: Record<string, string> | undefined;
  if (photo.prints) {
    const formats = getFormatsForPhoto(photo, lang);
    const availableFormats = [formats.estudio, formats.galeria, formats.coleccion].filter(
      (fmt) => !fmt.disabled
    );
    const eurPrices = availableFormats.map((fmt) => fmt.price);
    const minEur = eurPrices.length > 0 ? Math.min(...eurPrices) : 170;
    const priceMajor = isEn ? eurToUsd(minEur, DEFAULT_EUR_USD_RATE) : minEur;
    const currencyCode = isEn ? "USD" : "EUR";
    const edition = getEditionAvailability(photo);
    const availability = edition.isSoldOut ? "out of stock" : "in stock";

    productOtherMeta = {
      "product:price:amount": `${priceMajor}.00`,
      "product:price:currency": currencyCode,
      "og:price:amount": `${priceMajor}.00`,
      "og:price:currency": currencyCode,
      "product:availability": availability,
      "og:availability": edition.isSoldOut ? "out of stock" : "instock",
      "product:condition": "new",
      "product:brand": siteName,
    };
  }

  return {
    title: {
      absolute: seoTitle,
    },
    description: seoDescription,
    alternates: buildLanguageAlternates(basePath, lang),
    ...(productOtherMeta ? { other: productOtherMeta } : {}),
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url,
      siteName,
      type: "article",
      locale: lang === "en" ? "en_US" : "es_ES",
      alternateLocale: lang === "en" ? ["es_ES", "en_GB"] : ["en_US", "en_GB"],
      images: [
        {
          url: photoImageUrl,
          width: photo.width,
          height: photo.height,
          alt: photo.alt || `${photo.title} — ${siteName}`,
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDescription,
      images: [photoImageUrl],
    },
  };
}
