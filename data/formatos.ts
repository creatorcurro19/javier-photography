import type { Photo } from "@/types/photo";
import type { SiteLang } from "@/lib/i18n-helpers";

export type PrintFormatId = "estudio" | "galeria" | "coleccion";

export interface BasePrintFormatSpec {
  id: PrintFormatId;
  name: string;
  nameEn: string;
  shortName: string;
  shortNameEn: string;
  dimensions: string;
  marginCm: number;
  defaultPrice: number;
  defaultEdition: number;
  maxWidthCm: number;
}

/**
 * ÚNICA FUENTE DE VERDAD PARA FORMATOS, MEDIDAS Y MÁRGENES FINE ART (/data/formatos.ts)
 * La mancha de imagen respeta siempre la proporción real de la obra sin recortes,
 * centrada dentro del papel con un margen blanco mínimo de conservación (`marginCm`).
 */
export const BASE_PRINT_FORMATS: Record<PrintFormatId, BasePrintFormatSpec> = {
  estudio: {
    id: "estudio",
    name: "Formato Estudio",
    nameEn: "Studio Format",
    shortName: "Estudio",
    shortNameEn: "Studio",
    dimensions: "30 × 45 cm",
    marginCm: 3,
    defaultPrice: 100,
    defaultEdition: 25,
    maxWidthCm: 45,
  },
  galeria: {
    id: "galeria",
    name: "Formato Galería",
    nameEn: "Gallery Format",
    shortName: "Galería",
    shortNameEn: "Gallery",
    dimensions: "50 × 70 cm",
    marginCm: 5,
    defaultPrice: 185,
    defaultEdition: 25,
    maxWidthCm: 70,
  },
  coleccion: {
    id: "coleccion",
    name: "Gran Colección",
    nameEn: "Grand Collection",
    shortName: "Gran Colección",
    shortNameEn: "Grand Collection",
    dimensions: "70 × 100 cm",
    marginCm: 5,
    defaultPrice: 305,
    defaultEdition: 25,
    maxWidthCm: 100,
  },
};

export const PRINT_FORMAT_ORDER: PrintFormatId[] = ["estudio", "galeria", "coleccion"];

/**
 * Convierte medidas en centímetros (ej. "30 × 45 cm") a pulgadas ("11.8 × 17.7 in").
 */
export function cmToInchesDims(dims: string): string | null {
  const nums = dims.match(/\d+(?:[.,]\d+)?/g);
  if (!nums || nums.length < 2) return null;
  const wCm = parseFloat(nums[0].replace(",", "."));
  const hCm = parseFloat(nums[1].replace(",", "."));
  if (!Number.isFinite(wCm) || !Number.isFinite(hCm)) return null;
  const wIn = Math.round((wCm / 2.54) * 10) / 10;
  const hIn = Math.round((hCm / 2.54) * 10) / 10;
  return `${wIn} × ${hIn} in`;
}

export function formatPaperDimensions(
  paperDims: string,
  lang: SiteLang = "es"
): string {
  if (lang !== "en") return paperDims;
  const inches = cmToInchesDims(paperDims);
  return inches ? `${paperDims} (${inches})` : paperDims;
}

/**
 * Calcula las medidas reales de mancha de imagen sin recortar la fotografía:
 * encaja la proporción real de la obra (3:2 por defecto) dentro del área útil
 * (papel − 2 × margen mínimo), mostrando los márgenes blancos exactos en ambos ejes.
 */
export function computeManchaDimensions(
  paperDims: string,
  formatId: PrintFormatId,
  lang: SiteLang = "es",
  photoAspect?: number
): { widthCm: number; heightCm: number; marginCm: number; label: string } {
  const spec = BASE_PRINT_FORMATS[formatId];
  const nums = paperDims.match(/\d+(?:[.,]\d+)?/g);
  const rawA = nums && nums.length >= 2 ? parseFloat(nums[0].replace(",", ".")) : NaN;
  const rawB = nums && nums.length >= 2 ? parseFloat(nums[1].replace(",", ".")) : NaN;
  const fallbackNums = (spec.dimensions.match(/\d+/g) ?? ["30", "45"]).map(Number);

  const paperShort = Number.isFinite(rawA) && Number.isFinite(rawB) ? Math.min(rawA, rawB) : Math.min(fallbackNums[0], fallbackNums[1]);
  const paperLong = Number.isFinite(rawA) && Number.isFinite(rawB) ? Math.max(rawA, rawB) : Math.max(fallbackNums[0], fallbackNums[1]);

  const maxShort = Math.max(10, paperShort - 2 * spec.marginCm);
  const maxLong = Math.max(10, paperLong - 2 * spec.marginCm);
  const ratio =
    photoAspect && Number.isFinite(photoAspect) && photoAspect > 0
      ? Math.max(photoAspect, 1 / photoAspect)
      : 1.5;

  const scale = Math.min(maxShort, maxLong / ratio);
  const widthCm = Math.round(scale * 10) / 10;
  const heightCm = Math.round(scale * ratio * 10) / 10;

  const mShort = Math.round(((paperShort - widthCm) / 2) * 10) / 10;
  const mLong = Math.round(((paperLong - heightCm) / 2) * 10) / 10;
  const uniformBorder = Math.abs(mShort - mLong) < 0.2;

  const fmtEs = (n: number) => String(n).replace(".", ",");
  const widthIn = Math.round((widthCm / 2.54) * 10) / 10;
  const heightIn = Math.round((heightCm / 2.54) * 10) / 10;

  const borderLabelEs = uniformBorder
    ? `margen blanco ${fmtEs(mShort)} cm`
    : `márgenes ${fmtEs(mShort)} / ${fmtEs(mLong)} cm`;
  const borderLabelEn = uniformBorder
    ? `${mShort} cm white border`
    : `${mShort} / ${mLong} cm white borders`;

  return {
    widthCm,
    heightCm,
    marginCm: spec.marginCm,
    label:
      lang === "en"
        ? `Image ${widthCm} × ${heightCm} cm / ${widthIn} × ${heightIn} in (uncropped · ${borderLabelEn})`
        : `Mancha ${fmtEs(widthCm)} × ${fmtEs(heightCm)} cm (sin recorte · ${borderLabelEs})`,
  };
}

export function getFormatPriceRanges(
  works: ReadonlyArray<Pick<Photo, "prints" | "pricing">>
): Record<PrintFormatId, { min: number; max: number; editionMin: number; editionMax: number }> {
  const printable = works.filter((w) => w.prints && w.pricing);
  const summarize = (id: PrintFormatId) => {
    const vals = printable.map((w) => w.pricing![id]);
    const editions = printable.map((w) => w.pricing!.editionTotal);
    return {
      min: vals.length > 0 ? Math.min(...vals) : BASE_PRINT_FORMATS[id].defaultPrice,
      max: vals.length > 0 ? Math.max(...vals) : BASE_PRINT_FORMATS[id].defaultPrice,
      editionMin: editions.length > 0 ? Math.min(...editions) : BASE_PRINT_FORMATS[id].defaultEdition,
      editionMax: editions.length > 0 ? Math.max(...editions) : BASE_PRINT_FORMATS[id].defaultEdition,
    };
  };

  return {
    estudio: summarize("estudio"),
    galeria: summarize("galeria"),
    coleccion: summarize("coleccion"),
  };
}
