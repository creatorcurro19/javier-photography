import {
  CATEGORY_METADATA,
  PHOTO_CATEGORIES,
  type Photo,
  type PhotoCategory,
} from "@/types/photo";
import type { SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import {
  getAllPhotos,
  getCollectorFavoritePrints,
  getPhotoBySlug,
  getPhotosByCategory,
  getPrintablePhotos,
} from "@/lib/photos";

export interface HeroSlideData {
  id: string;
  slug: string;
  image: string;
  position: string;
  discipline: string;
  title: string;
  altTitle: string;
  location: string;
  isPortrait: boolean;
}

const HERO_SLIDE_CONFIG: {
  id: string;
  slug: string;
  category: PhotoCategory;
  disciplineEs: string;
  disciplineEn: string;
  position: string;
}[] = [
  {
    id: "landscapes",
    slug: "mar-de-dunas-al-ocaso",
    category: "paisajes-documental",
    disciplineEs: "TERRITORIO",
    disciplineEn: "LANDSCAPE",
    position: "object-[center_48%]",
  },
  {
    id: "peaks",
    slug: "cumbre-nevada-al-alba",
    category: "paisajes-documental",
    disciplineEs: "PAISAJE MINERAL",
    disciplineEn: "VOLCANIC PEAKS",
    position: "object-[center_36%]",
  },
  {
    id: "wildlife",
    slug: "mirada-del-lince-boreal",
    category: "fauna-naturaleza",
    disciplineEs: "FAUNA Y NATURALEZA",
    disciplineEn: "WILDLIFE & NATURE",
    position: "object-[center_30%]",
  },
  {
    id: "anaga-wildlife",
    slug: "cuervo-canario-ante-las-cumbres",
    category: "fauna-naturaleza",
    disciplineEs: "FAUNA Y TERRITORIO",
    disciplineEn: "WILDLIFE & TERRITORY",
    position: "object-[center_45%]",
  },
  {
    id: "documentary",
    slug: "el-oficio-y-la-chispa",
    category: "viajes-cultura",
    disciplineEs: "DOCUMENTAL",
    disciplineEn: "DOCUMENTARY",
    position: "object-[center_38%]",
  },
];

export function getHeroSlidesData(lang: SiteLang): HeroSlideData[] {
  const allPhotos = getAllPhotos();
  const byLabel = lang === "en" ? "by" : "por";
  const archiveFallback = lang === "en" ? "Photographic Archive" : "Archivo Fotográfico";

  return HERO_SLIDE_CONFIG.map((cfg, idx) => {
    const slot = idx + 1;
    const customHeroWork = allPhotos.find((p) => p.heroOrder === slot);
    const catPhotos = getPhotosByCategory(cfg.category);
    const work =
      customHeroWork ??
      getPhotoBySlug(cfg.slug) ??
      catPhotos.find((p) => p.featured) ??
      catPhotos[0];
    const catMeta = customHeroWork ? CATEGORY_METADATA[customHeroWork.category] : undefined;
    const localized = work ? getLocalizedPhoto(work, lang) : undefined;
    const discipline =
      lang === "en"
        ? (catMeta?.codeEn ?? cfg.disciplineEn)
        : (catMeta?.code ?? cfg.disciplineEs);
    const title =
      localized?.title ?? (lang === "en" ? cfg.disciplineEn : cfg.disciplineEs);
    const location = localized?.location
      ? `${localized.location}${
          localized.country && !localized.location.includes(localized.country)
            ? ` · ${localized.country}`
            : ""
        }`
      : archiveFallback;

    return {
      id: cfg.id,
      slug: work?.slug ?? cfg.slug,
      image: work?.image ?? "/images/portfolio/hero/hero.jpg",
      position: cfg.position,
      discipline,
      title,
      altTitle: `${title} — ${discipline} ${byLabel} Javier Espinosa Martínez`,
      location,
      isPortrait: work ? work.height > work.width : false,
    };
  });
}

export interface CollectorFavoriteItem {
  rawPhoto: Photo;
  title: string;
  alt: string;
  location?: string;
}

export function getCollectorFavoritesData(lang: SiteLang): {
  items: CollectorFavoriteItem[];
  totalPrintableCount: number;
} {
  const heroSlugs = new Set(getHeroSlidesData(lang).map((slide) => slide.slug));
  const printablePhotos = getPrintablePhotos();
  const distinctPrintable = printablePhotos.filter((photo) => !heroSlugs.has(photo.slug));
  const favorites = (distinctPrintable.length >= 6 ? distinctPrintable : getCollectorFavoritePrints(6)).slice(0, 6);
  const totalPrintableCount = printablePhotos.length;
  return {
    items: favorites.map((rawPhoto) => {
      const loc = getLocalizedPhoto(rawPhoto, lang);
      return {
        rawPhoto,
        title: loc.title,
        alt: loc.alt,
        location: loc.location,
      };
    }),
    totalPrintableCount,
  };
}

export interface CollectionOverviewItem {
  category: PhotoCategory;
  aspectClass: string;
  colSpanClass: string;
  count: number;
  coverImage: string;
}

const WINGS_CONFIG: {
  category: (typeof PHOTO_CATEGORIES)[number];
  aspectClass: string;
  colSpanClass: string;
}[] = [
  {
    category: "paisajes-documental",
    aspectClass: "aspect-[16/10]",
    colSpanClass: "lg:col-span-6",
  },
  {
    category: "fauna-naturaleza",
    aspectClass: "aspect-[16/10]",
    colSpanClass: "lg:col-span-6",
  },
  {
    category: "coches-rally",
    aspectClass: "aspect-[3/2]",
    colSpanClass: "lg:col-span-4",
  },
  {
    category: "arquitectura-urbana",
    aspectClass: "aspect-[3/2]",
    colSpanClass: "lg:col-span-4",
  },
  {
    category: "viajes-cultura",
    aspectClass: "aspect-[3/2]",
    colSpanClass: "lg:col-span-4",
  },
];

const HERO_SLUGS = new Set([
  "mar-de-dunas-al-ocaso",
  "cumbre-nevada-al-alba",
  "mirada-del-lince-boreal",
  "cuervo-canario-ante-las-cumbres",
  "el-oficio-y-la-chispa",
]);

function pickWingCover(catPhotos: Photo[]): Photo | undefined {
  const customCover = catPhotos.find((p) => p.categoryCover);
  if (customCover) return customCover;

  const horizontal = catPhotos.filter((p) => p.width >= p.height);
  return (
    horizontal.find((p) => p.featured && !p.heroOrder && !HERO_SLUGS.has(p.slug)) ??
    horizontal.find((p) => !p.heroOrder && !HERO_SLUGS.has(p.slug)) ??
    horizontal[0] ??
    catPhotos[0]
  );
}

export function getCollectionsOverviewData(): {
  collections: CollectionOverviewItem[];
  totalPhotos: number;
} {
  const totalPhotos = getAllPhotos().length;
  const collections = WINGS_CONFIG.map((wing) => {
    const info = CATEGORY_METADATA[wing.category];
    const catPhotos = getPhotosByCategory(wing.category);
    const pickedCover = pickWingCover(catPhotos);
    return {
      category: wing.category,
      aspectClass: wing.aspectClass,
      colSpanClass: wing.colSpanClass,
      count: catPhotos.length,
      coverImage: pickedCover?.image ?? info.coverImage,
    };
  });

  return { collections, totalPhotos };
}
