import {
  BASE_PRINT_FORMATS,
  computeManchaDimensions,
  formatPaperDimensions,
  type PrintFormatId,
} from "@/data/formatos";
import { translateMaxFormatReason, type SiteLang } from "@/lib/i18n-helpers";
import type { Photo } from "@/types/photo";

export type ShippingZoneId = "canarias" | "peninsula" | "europa" | "internacional";

/**
 * Umbral en EUR a partir del cual el envío asegurado a EE. UU. / Internacional es gratuito
 * (cubre prácticamente todos los formatos Galería y Gran Colección, o 2+ láminas Estudio).
 */
export const FREE_INTL_SHIPPING_THRESHOLD_EUR = 210;

/**
 * Descuento automático de Pack Coleccionista (Díptico / Tríptico):
 * al llevar 2 o más láminas en el mismo pedido se aplica 15 % de descuento automático en el pago.
 */
export const BUNDLE_MIN_ITEMS = 2;
export const BUNDLE_DISCOUNT_RATE = 0.15;

export interface BundleSummary {
  totalItems: number;
  subtotal: number;
  discountEur: number;
  netSubtotal: number;
  hasBundleDiscount: boolean;
  itemsNeededForBundle: number;
}

export function computeBundleSummary(
  items: Array<{ quantity: number; totalPrice: number }>
): BundleSummary {
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.totalPrice, 0);
  const hasBundleDiscount = totalItems >= BUNDLE_MIN_ITEMS;
  const discountEur = hasBundleDiscount ? Math.round(subtotal * BUNDLE_DISCOUNT_RATE) : 0;
  const netSubtotal = Math.max(0, subtotal - discountEur);
  return {
    totalItems,
    subtotal,
    discountEur,
    netSubtotal,
    hasBundleDiscount,
    itemsNeededForBundle: Math.max(0, BUNDLE_MIN_ITEMS - totalItems),
  };
}

export interface ShippingZone {
  id: ShippingZoneId;
  label: string;
  cost: number;
  freeOverEur?: number;
  taxNote: string;
  deliveryDays: string;
}

export function computeShippingCost(zone: ShippingZoneId, subtotalEur: number): number {
  const spec = SHIPPING_ZONES[zone];
  if (!spec) return 0;
  if (spec.freeOverEur && subtotalEur >= spec.freeOverEur) return 0;
  return spec.cost;
}

// El IGIC aplicable en entregas en Canarias corre a cargo del cliente (ver /condiciones#pago-impuestos).
// PENDIENTE: confirmar con gestor epígrafe / tipo aplicable y desglose exacto en factura (régimen general vs minorista).
export const SHIPPING_ZONES: Record<ShippingZoneId, ShippingZone> = {
  canarias: {
    id: "canarias",
    label: "Tenerife e Islas Canarias",
    cost: 0,
    taxNote: "Envío en tubo rígido incluido · IGIC aplicable a cargo del cliente · 14 días naturales para desistir (devolución a cargo del comprador) · Garantía legal de 3 años",
    deliveryDays: "7–10 días producción · 3–7 días laborables orientativos en tubo rígido",
  },
  peninsula: {
    id: "peninsula",
    label: "España Peninsular y Baleares",
    cost: 18,
    freeOverEur: FREE_INTL_SHIPPING_THRESHOLD_EUR,
    taxNote: "+ 18 € envío certificado (Gratis desde 210 €) · Posibles trámites DUA / impuestos de importación a cargo del destinatario · 14 días para desistir (devolución a cargo del comprador)",
    deliveryDays: "7–10 días producción · 7–15 días laborables orientativos (margen aduana/DUA)",
  },
  europa: {
    id: "europa",
    label: "Unión Europea y Europa",
    cost: 29,
    freeOverEur: FREE_INTL_SHIPPING_THRESHOLD_EUR,
    taxNote: "+ 29 € envío europeo asegurado (Gratis desde 210 €) · Impuestos/aduanas en destino a cargo del destinatario · 14 días para desistir (devolución a cargo del comprador)",
    deliveryDays: "7–10 días producción · 10–20 días laborables orientativos (margen aduanas)",
  },
  internacional: {
    id: "internacional",
    label: "Estados Unidos y Resto del Mundo",
    cost: 29,
    freeOverEur: FREE_INTL_SHIPPING_THRESHOLD_EUR,
    taxNote: "+ 29 € envío aéreo asegurado desde Tenerife (Gratis desde 210 €) · Obra Fine Art (HS 4911.91) · Impuestos/aranceles en destino a cargo del destinatario · 14 días para desistir (devolución a cargo del comprador)",
    deliveryDays: "7–10 días producción · 12–25 días laborables orientativos EE. UU. / Internacional",
  },
};

export function getShippingZones(lang: SiteLang): Record<ShippingZoneId, ShippingZone> {
  if (lang !== "en") return SHIPPING_ZONES;
  return {
    canarias: {
      id: "canarias",
      label: "Tenerife & Canary Islands",
      cost: 0,
      taxNote: "Insured rigid tube included · Applicable Canary Islands IGIC paid by buyer · 14-day withdrawal right (buyer pays return shipping) · 3-year legal warranty",
      deliveryDays: "7–10 business days print · 3–7 business days indicative delivery",
    },
    peninsula: {
      id: "peninsula",
      label: "Mainland Spain & Balearic Islands",
      cost: 18,
      freeOverEur: FREE_INTL_SHIPPING_THRESHOLD_EUR,
      taxNote: "€18 registered tube (FREE over €210) · Any DUA/import taxes paid by recipient · 14-day withdrawal right (buyer pays return shipping)",
      deliveryDays: "7–10 business days print · 7–15 business days indicative (incl. DUA/customs buffer)",
    },
    europa: {
      id: "europa",
      label: "European Union & UK",
      cost: 29,
      freeOverEur: FREE_INTL_SHIPPING_THRESHOLD_EUR,
      taxNote: "Insured tracked air tube (FREE over $229 USD / €210) · Any destination VAT/duties paid by buyer · 14-day withdrawal right (buyer pays return shipping)",
      deliveryDays: "7–10 business days print · 10–20 business days indicative (incl. customs buffer)",
    },
    internacional: {
      id: "internacional",
      label: "United States & Worldwide",
      cost: 29,
      freeOverEur: FREE_INTL_SHIPPING_THRESHOLD_EUR,
      taxNote: "Tracked insured air tube from the Canary Islands (FREE on orders $229+ USD / €210) · Declared as original fine art print (HS 4911.91) · Destination duties/taxes paid by buyer · 14-day withdrawal right (buyer pays return shipping)",
      deliveryDays: "7–10 business days production · 12–25 business days indicative to US / Worldwide",
    },
  };
}

export interface PrintFormat {
  id: PrintFormatId;
  name: string;
  dimensions: string;
  imageDimensions: string;
  price: number;
  framePrice: number;
  editionLimit: number;
  disabled?: boolean;
  disabledReason?: string;
}

export const PRINT_FORMATS: Record<PrintFormat["id"], PrintFormat> = {
  estudio: {
    id: "estudio",
    name: BASE_PRINT_FORMATS.estudio.name,
    dimensions: BASE_PRINT_FORMATS.estudio.dimensions,
    imageDimensions: computeManchaDimensions(
      BASE_PRINT_FORMATS.estudio.dimensions,
      "estudio"
    ).label,
    price: BASE_PRINT_FORMATS.estudio.defaultPrice,
    framePrice: 0,
    editionLimit: BASE_PRINT_FORMATS.estudio.defaultEdition,
  },
  galeria: {
    id: "galeria",
    name: BASE_PRINT_FORMATS.galeria.name,
    dimensions: BASE_PRINT_FORMATS.galeria.dimensions,
    imageDimensions: computeManchaDimensions(
      BASE_PRINT_FORMATS.galeria.dimensions,
      "galeria"
    ).label,
    price: BASE_PRINT_FORMATS.galeria.defaultPrice,
    framePrice: 0,
    editionLimit: BASE_PRINT_FORMATS.galeria.defaultEdition,
  },
  coleccion: {
    id: "coleccion",
    name: BASE_PRINT_FORMATS.coleccion.name,
    dimensions: BASE_PRINT_FORMATS.coleccion.dimensions,
    imageDimensions: computeManchaDimensions(
      BASE_PRINT_FORMATS.coleccion.dimensions,
      "coleccion"
    ).label,
    price: BASE_PRINT_FORMATS.coleccion.defaultPrice,
    framePrice: 0,
    editionLimit: BASE_PRINT_FORMATS.coleccion.defaultEdition,
  },
};

function computeImageArea(
  paperDims: string,
  tier: "estudio" | "galeria" | "coleccion",
  lang: SiteLang = "es",
  photoAspect?: number
): string {
  return computeManchaDimensions(paperDims, tier, lang, photoAspect).label;
}

/**
 * Devuelve los 3 formatos con el precio, dimensiones exactas (papel vs mancha sin recortes),
 * límite de edición y restricción de formato máximo según resolución e ISO.
 */
export function getFormatsForPhoto(
  photo: Pick<Photo, "pricing" | "maxRecommendedFormat" | "maxFormatReason" | "iso" | "camera"> & {
    width?: number;
    height?: number;
  },
  lang: SiteLang = "es"
): Record<PrintFormat["id"], PrintFormat> {
  const p = photo.pricing;
  const editionLimit = p?.editionTotal ?? 25;
  const estudioDims = p?.dimensions.estudio ?? PRINT_FORMATS.estudio.dimensions;
  const galeriaDims = p?.dimensions.galeria ?? PRINT_FORMATS.galeria.dimensions;
  const coleccionDims = p?.dimensions.coleccion ?? PRINT_FORMATS.coleccion.dimensions;
  const photoAspect =
    photo.width && photo.height && photo.width > 0 && photo.height > 0
      ? photo.width / photo.height
      : undefined;

  const isGaleriaDisabled = photo.maxRecommendedFormat === "estudio";
  const isColeccionDisabled =
    photo.maxRecommendedFormat === "galeria" ||
    photo.maxRecommendedFormat === "estudio" ||
    (photo.iso !== undefined && photo.iso >= 3200);

  const fallbackGaleriaDisabledReason =
    lang === "en"
      ? "Due to native sensor resolution or elevated ISO sensitivity, this work is limited to Studio Format to ensure maximum print sharpness."
      : "Por resolución nativa o sensibilidad ISO elevada, esta obra se limita a Formato Estudio para garantizar máxima nitidez.";

  const fallbackColeccionDisabledReason =
    lang === "en"
      ? "Due to native sensor resolution or elevated ISO sensitivity, this work is limited to Gallery Format (50 × 70 cm / 19.7 × 27.6 in) to ensure maximum print sharpness."
      : "Por resolución nativa o sensibilidad ISO elevada, esta obra se limita a Formato Galería (50 × 70 cm) para garantizar máxima nitidez.";

  const translatedReason = translateMaxFormatReason(photo.maxFormatReason, lang);

  return {
    estudio: {
      id: "estudio",
      name: lang === "en" ? BASE_PRINT_FORMATS.estudio.nameEn : BASE_PRINT_FORMATS.estudio.name,
      dimensions: formatPaperDimensions(estudioDims, lang),
      imageDimensions: computeImageArea(estudioDims, "estudio", lang, photoAspect),
      price: p?.estudio ?? PRINT_FORMATS.estudio.price,
      framePrice: 0,
      editionLimit,
    },
    galeria: {
      id: "galeria",
      name: lang === "en" ? BASE_PRINT_FORMATS.galeria.nameEn : BASE_PRINT_FORMATS.galeria.name,
      dimensions: formatPaperDimensions(galeriaDims, lang),
      imageDimensions: computeImageArea(galeriaDims, "galeria", lang, photoAspect),
      price: p?.galeria ?? PRINT_FORMATS.galeria.price,
      framePrice: 0,
      editionLimit,
      disabled: isGaleriaDisabled,
      disabledReason: isGaleriaDisabled
        ? translatedReason ?? fallbackGaleriaDisabledReason
        : undefined,
    },
    coleccion: {
      id: "coleccion",
      name: lang === "en" ? BASE_PRINT_FORMATS.coleccion.nameEn : BASE_PRINT_FORMATS.coleccion.name,
      dimensions: formatPaperDimensions(coleccionDims, lang),
      imageDimensions: computeImageArea(coleccionDims, "coleccion", lang, photoAspect),
      price: p?.coleccion ?? PRINT_FORMATS.coleccion.price,
      framePrice: 0,
      editionLimit,
      disabled: isColeccionDisabled,
      disabledReason: isColeccionDisabled
        ? translatedReason ?? (isGaleriaDisabled ? fallbackGaleriaDisabledReason : fallbackColeccionDisabledReason)
        : undefined,
    },
  };
}

export function getHighestEnabledFormatId(
  formats: Record<PrintFormatId, PrintFormat>
): PrintFormatId {
  if (!formats.coleccion.disabled) return "coleccion";
  if (!formats.galeria.disabled) return "galeria";
  return "estudio";
}

export function getFirstDisabledFormatReason(
  formats: Record<PrintFormatId, PrintFormat>
): string | undefined {
  if (formats.galeria.disabled && formats.galeria.disabledReason) {
    return formats.galeria.disabledReason;
  }
  if (formats.coleccion.disabled && formats.coleccion.disabledReason) {
    return formats.coleccion.disabledReason;
  }
  return undefined;
}

export interface CartItem {
  id: string; // unique item id: `${photoSlug}-${formatId}-${framed ? "framed" : "print"}`
  photoId: string;
  slug: string;
  title: string;
  image: string;
  width?: number;
  height?: number;
  category: string;
  format: PrintFormat;
  framed: boolean;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderCustomer {
  nombre: string;
  email: string;
  telefono: string;
  direccion: string;
  ciudad: string;
  estado?: string;
  codigoPostal: string;
  pais: string;
  notas?: string;
}

export interface CartOrder {
  orderId: string;
  customer: OrderCustomer;
  items: CartItem[];
  subtotal: number;
  shippingZone?: ShippingZoneId;
  shippingCost?: number;
  total?: number;
  createdAt: string;
}
