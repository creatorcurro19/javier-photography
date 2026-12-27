import { randomInt } from "node:crypto";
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
  getPhotosByCategory,
  getPrintablePhotos,
} from "@/lib/photos";

export interface HeroSlideData {
  id: string;
  slug: string;
  image: string;
  width: number;
  height: number;
  position: string;
  discipline: string;
  title: string;
  altTitle: string;
  location: string;
  isPortrait: boolean;
}

const HERO_FOCAL_POSITIONS: Record<string, string> = {
  "mar-de-dunas-al-ocaso": "object-[center_48%]",
  "cumbre-nevada-al-alba": "object-[center_36%]",
  "siesta-en-la-medina": "object-[center_45%]",
  "ciguena-bajo-la-lluvia": "object-[center_38%]",
  "mirada-del-lince-boreal": "object-[center_30%]",
  "cuervo-canario-ante-las-cumbres": "object-[center_45%]",
  "el-oficio-y-la-chispa": "object-[center_38%]",
};

function shuffleWithCrypto<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickCategoryBalancedWorks(pool: readonly Photo[], count: number): Photo[] {
  if (pool.length <= count) return shuffleWithCrypto(pool);

  const shuffled = shuffleWithCrypto(pool);
  const picked: Photo[] = [shuffled[0]];
  const usedIds = new Set<string>([shuffled[0].id]);

  // Después del primer protagonista aleatorio sobre todo el archivo, prioriza el resto de disciplinas
  for (const cat of shuffleWithCrypto(PHOTO_CATEGORIES)) {
    if (picked.length >= count) break;
    if (cat === picked[0].category) continue;
    const candidate = shuffled.find((p) => p.category === cat && !usedIds.has(p.id));
    if (candidate) {
      picked.push(candidate);
      usedIds.add(candidate.id);
    }
  }

  for (const candidate of shuffled) {
    if (picked.length >= count) break;
    if (!usedIds.has(candidate.id)) {
      picked.push(candidate);
      usedIds.add(candidate.id);
    }
  }

  return picked;
}

export function getHeroSlidesData(lang: SiteLang): HeroSlideData[] {
  const allPhotos = getAllPhotos();
  const byLabel = lang === "en" ? "by" : "por";
  const archiveFallback = lang === "en" ? "Photographic Archive" : "Archivo Fotográfico";
  const selectedWorks = pickCategoryBalancedWorks(allPhotos, 5);

  return selectedWorks.map((work) => {
    const catMeta = CATEGORY_METADATA[work.category];
    const localized = getLocalizedPhoto(work, lang);
    const discipline = lang === "en" ? catMeta.codeEn : catMeta.code;
    const title = localized.title;
    const location = localized.location
      ? `${localized.location}${
          localized.country && !localized.location.includes(localized.country)
            ? ` · ${localized.country}`
            : ""
        }`
      : archiveFallback;

    return {
      id: work.id,
      slug: work.slug,
      image: work.image,
      width: work.width,
      height: work.height,
      position: HERO_FOCAL_POSITIONS[work.slug] ?? "object-center",
      discipline,
      title,
      altTitle: `${title} — ${discipline} ${byLabel} Javier Espinosa Martínez`,
      location,
      isPortrait: work.height > work.width,
    };
  });
}

export interface CollectorFavoriteItem {
  rawPhoto: Photo;
  title: string;
  alt: string;
  location?: string;
}

export function getCollectorFavoritesData(
  lang: SiteLang,
  excludedHeroSlugs?: ReadonlySet<string>
): {
  items: CollectorFavoriteItem[];
  totalPrintableCount: number;
} {
  const printablePhotos = getPrintablePhotos();
  const landscapePool = printablePhotos.filter(
    (photo) => photo.width >= photo.height && !excludedHeroSlugs?.has(photo.slug)
  );
  const fallbackPool = printablePhotos.filter((photo) => !excludedHeroSlugs?.has(photo.slug));
  const pool = landscapePool.length >= 6 ? landscapePool : fallbackPool;
  const favorites = shuffleWithCrypto(pool).slice(0, 6);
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
