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
export const FREE_INTL_SHIPPING_THRESHOLD_EUR = 220;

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

// PENDIENTE: confirmar con gestor el encuadre fiscal (IGIC / IVA / REPEP)
export const SHIPPING_ZONES: Record<ShippingZoneId, ShippingZone> = {
  canarias: {
    id: "canarias",
    label: "Tenerife e Islas Canarias",
    cost: 0,
    taxNote: "Envío en tubo rígido incluido · Impresión bajo pedido (reposición solo por daño acreditado en transporte en 48 h)",
    deliveryDays: "7–10 días producción · 3–6 días entrega en tubo rígido",
  },
  peninsula: {
    id: "peninsula",
    label: "España Peninsular y Baleares",
    cost: 18,
    freeOverEur: FREE_INTL_SHIPPING_THRESHOLD_EUR,
    taxNote: "+ 18 € envío certificado (Gratis desde 220 €) · Venta final bajo pedido (reposición solo por daño acreditado en 48 h)",
    deliveryDays: "7–10 días producción · 6–10 días entrega certificada",
  },
  europa: {
    id: "europa",
    label: "Unión Europea y Europa",
    cost: 29,
    freeOverEur: FREE_INTL_SHIPPING_THRESHOLD_EUR,
    taxNote: "+ 29 € envío europeo asegurado (Gratis desde 220 €) · Seguimiento y seguro total",
    deliveryDays: "7–10 días producción · 10–14 días laborables",
  },
  internacional: {
    id: "internacional",
    label: "Estados Unidos y Resto del Mundo",
    cost: 29,
    freeOverEur: FREE_INTL_SHIPPING_THRESHOLD_EUR,
    taxNote: "+ 29 € envío aéreo asegurado desde Tenerife (Gratis desde 220 €) · Declarado como obra Fine Art (HS 4911.91)",
    deliveryDays: "7–10 días producción · 12–20 días laborables EE. UU.",
  },
};

export function getShippingZones(lang: SiteLang): Record<ShippingZoneId, ShippingZone> {
  if (lang !== "en") return SHIPPING_ZONES;
  return {
    canarias: {
      id: "canarias",
      label: "Tenerife & Canary Islands",
      cost: 0,
      taxNote: "Insured rigid tube included · 100% free replacement if damaged in transit",
      deliveryDays: "7–10 business days print · 3–6 business days delivery",
    },
    peninsula: {
      id: "peninsula",
      label: "Mainland Spain & Balearic Islands",
      cost: 18,
      freeOverEur: FREE_INTL_SHIPPING_THRESHOLD_EUR,
      taxNote: "€18 registered tube (FREE over €220) · Tracked & fully insured",
      deliveryDays: "7–10 business days print · 6–10 business days delivery",
    },
    europa: {
      id: "europa",
      label: "European Union & UK",
      cost: 29,
      freeOverEur: FREE_INTL_SHIPPING_THRESHOLD_EUR,
      taxNote: "Insured tracked air tube (FREE over $240 USD / €220) · 100% damage guarantee",
      deliveryDays: "7–10 business days print · 10–14 business days delivery",
    },
    internacional: {
      id: "internacional",
      label: "United States & Worldwide",
      cost: 29,
      freeOverEur: FREE_INTL_SHIPPING_THRESHOLD_EUR,
      taxNote: "Tracked insured air tube from the Canary Islands (FREE on orders $240+ USD) · Declared as original fine art print (HS 4911.91) · 100% free damage replacement",
      deliveryDays: "7–10 business days production · 12–20 business days to US",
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
  lang: SiteLang = "es"
): string {
  return computeManchaDimensions(paperDims, tier, lang).label;
}

/**
 * Devuelve los 3 formatos con el precio, dimensiones exactas (papel vs mancha),
 * límite de edición y restricción de formato máximo según resolución e ISO.
 */
export function getFormatsForPhoto(
  photo: Pick<Photo, "pricing" | "maxRecommendedFormat" | "maxFormatReason" | "iso" | "camera">,
  lang: SiteLang = "es"
): Record<PrintFormat["id"], PrintFormat> {
  const p = photo.pricing;
  const editionLimit = p?.editionTotal ?? 25;
  const estudioDims = p?.dimensions.estudio ?? PRINT_FORMATS.estudio.dimensions;
  const galeriaDims = p?.dimensions.galeria ?? PRINT_FORMATS.galeria.dimensions;
  const coleccionDims = p?.dimensions.coleccion ?? PRINT_FORMATS.coleccion.dimensions;

  const isColeccionDisabled =
    photo.maxRecommendedFormat === "galeria" ||
    photo.maxRecommendedFormat === "estudio" ||
    (photo.iso !== undefined && photo.iso >= 3200) ||
    Boolean(photo.camera && photo.camera.includes("750D"));

  const fallbackDisabledReason =
    lang === "en"
      ? "Due to native sensor resolution or elevated ISO sensitivity, this work is limited to Gallery Format (50 × 70 cm / 19.7 × 27.6 in) to ensure maximum print sharpness."
      : "Por resolución nativa o sensibilidad ISO elevada, esta obra se limita a Formato Galería (50 × 70 cm) para garantizar máxima nitidez.";

  return {
    estudio: {
      id: "estudio",
      name: lang === "en" ? BASE_PRINT_FORMATS.estudio.nameEn : BASE_PRINT_FORMATS.estudio.name,
      dimensions: formatPaperDimensions(estudioDims, lang),
      imageDimensions: computeImageArea(estudioDims, "estudio", lang),
      price: p?.estudio ?? PRINT_FORMATS.estudio.price,
      framePrice: 0,
      editionLimit,
    },
    galeria: {
      id: "galeria",
      name: lang === "en" ? BASE_PRINT_FORMATS.galeria.nameEn : BASE_PRINT_FORMATS.galeria.name,
      dimensions: formatPaperDimensions(galeriaDims, lang),
      imageDimensions: computeImageArea(galeriaDims, "galeria", lang),
      price: p?.galeria ?? PRINT_FORMATS.galeria.price,
      framePrice: 0,
      editionLimit,
    },
    coleccion: {
      id: "coleccion",
      name: lang === "en" ? BASE_PRINT_FORMATS.coleccion.nameEn : BASE_PRINT_FORMATS.coleccion.name,
      dimensions: formatPaperDimensions(coleccionDims, lang),
      imageDimensions: computeImageArea(coleccionDims, "coleccion", lang),
      price: p?.coleccion ?? PRINT_FORMATS.coleccion.price,
      framePrice: 0,
      editionLimit,
      disabled: isColeccionDisabled,
      disabledReason: isColeccionDisabled
        ? translateMaxFormatReason(photo.maxFormatReason, lang) ?? fallbackDisabledReason
        : undefined,
    },
  };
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
