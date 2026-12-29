import "server-only";

import {
  computeBundleSummary,
  computeShippingCost,
  getFormatsForPhoto,
  SHIPPING_ZONES,
  type CartItem,
  type CartOrder,
  type OrderCustomer,
  type PrintFormat,
  type ShippingZoneId,
} from "@/types/cart";
import type { SiteLang } from "@/lib/i18n-helpers";
import { getAllPhotos, getEditionAvailability } from "@/lib/photos";
import type { Photo } from "@/types/photo";

/**
 * Normaliza y valida un pedido recibido desde el navegador.
 *
 * REGLA: nunca confiar en precios, formatos ni totales enviados por el cliente.
 * Todo importe se recalcula aquí a partir del catálogo (`PRINT_FORMATS` y `data/photos.ts`).
 */

const MAX_QTY_PER_ITEM = 10;
const MAX_ITEMS = 20;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ORDER_ID_RE = /^JE-\d{4}-\d{4,8}$/;

export type OrderValidationResult =
  | { ok: true; order: CartOrder }
  | { ok: false; error: string };

export type ExpressItemsValidationResult =
  | {
      ok: true;
      orderId: string;
      items: CartItem[];
      subtotal: number;
      bundleDiscountEur: number;
      netSubtotal: number;
      hasBundleDiscount: boolean;
      shippingZone: ShippingZoneId;
      shippingCost: number;
      total: number;
    }
  | { ok: false; error: string };

const CONTROL_CHARS_RE = /[\r\n\0]/;

function hasControlChars(value: unknown): boolean {
  return typeof value === "string" && CONTROL_CHARS_RE.test(value);
}

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function findPhoto(item: Partial<CartItem>): Photo | undefined {
  const photos = getAllPhotos();
  return (
    photos.find((p) => typeof item.slug === "string" && p.slug === item.slug) ??
    photos.find((p) => typeof item.photoId === "string" && p.id === item.photoId) ??
    photos.find((p) => typeof item.slug === "string" && p.id === item.slug) ??
    photos.find((p) => typeof item.image === "string" && p.image === item.image)
  );
}

function normalizeItemsList(
  rawItems: unknown,
  lang: SiteLang
): { ok: true; items: CartItem[] } | { ok: false; error: string } {
  const isEn = lang === "en";
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > MAX_ITEMS) {
    return {
      ok: false,
      error: isEn ? "Your bag is empty or invalid." : "La cesta está vacía o no es válida.",
    };
  }

  const items: CartItem[] = [];
  const requestedQtyByPhotoId = new Map<string, number>();
  for (const rawItem of rawItems as Partial<CartItem>[]) {
    if (!rawItem || typeof rawItem !== "object" || Array.isArray(rawItem)) {
      return {
        ok: false,
        error: isEn
          ? "One of the selected works or print sizes is not available for direct checkout."
          : "Una de las obras o formatos seleccionados no está disponible para pedido directo.",
      };
    }
    const photo = findPhoto(rawItem);
    const formatId = rawItem?.format?.id as PrintFormat["id"] | undefined;
    const photoFormats = photo ? getFormatsForPhoto(photo) : undefined;
    const format = formatId && photoFormats ? photoFormats[formatId] : undefined;
    const rawQty = Number(rawItem?.quantity);

    if (
      !photo ||
      !photo.prints ||
      !format ||
      !Number.isInteger(rawQty) ||
      rawQty < 1 ||
      rawQty > MAX_QTY_PER_ITEM
    ) {
      return {
        ok: false,
        error: isEn
          ? "One of the selected works or print sizes is not available for direct checkout."
          : "Una de las obras o formatos seleccionados no está disponible para pedido directo.",
      };
    }
    if (format.disabled) {
      return {
        ok: false,
        error: isEn
          ? `The "${format.name}" format is not available for "${photo.title}" (exceeds this artwork's maximum print format).`
          : `El formato «${format.name}» no está disponible para «${photo.title}» (supera el formato máximo permitido para esta obra).`,
      };
    }
    const quantity = rawQty;

    const availability = getEditionAvailability(photo);
    const cumulativeQty = (requestedQtyByPhotoId.get(photo.id) ?? 0) + quantity;
    if (availability.isSoldOut || cumulativeQty > availability.remaining) {
      return {
        ok: false,
        error: isEn
          ? `"${photo.title}" has only ${availability.remaining} remaining copy(ies) in this limited edition.`
          : `«${photo.title}» solo dispone de ${availability.remaining} ejemplar(es) en esta edición limitada.`,
      };
    }
    requestedQtyByPhotoId.set(photo.id, cumulativeQty);

    // Venta exclusiva de impresión Fine Art sin enmarcar enviada en tubo rígido
    const framed = false;
    const unitPrice = format.price;

    items.push({
      id: `${photo.slug}-${format.id}-print`,
      photoId: photo.id,
      slug: photo.slug,
      title: photo.title,
      image: photo.image,
      category: photo.category,
      format,
      framed,
      quantity,
      unitPrice,
      totalPrice: unitPrice * quantity,
    });
  }

  return { ok: true, items };
}

function normalizeCustomer(raw: unknown, lang: SiteLang): OrderCustomer | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const c = raw as Record<string, unknown>;
  if (
    hasControlChars(c.nombre) ||
    hasControlChars(c.email) ||
    hasControlChars(c.telefono) ||
    hasControlChars(c.direccion) ||
    hasControlChars(c.ciudad) ||
    hasControlChars(c.codigoPostal) ||
    hasControlChars(c.pais)
  ) {
    return null;
  }
  const customer: OrderCustomer = {
    nombre: str(c.nombre, 120),
    email: str(c.email, 160).toLowerCase(),
    telefono: str(c.telefono, 40),
    direccion: str(c.direccion, 200),
    ciudad: str(c.ciudad, 100),
    estado: str(c.estado, 60) || undefined,
    codigoPostal: str(c.codigoPostal, 20),
    pais: str(c.pais, 80) || (lang === "en" ? "United States" : "España"),
    notas: str(c.notas, 1000) || undefined,
  };
  if (!customer.nombre || !customer.direccion || !EMAIL_RE.test(customer.email)) return null;
  return customer;
}

export function normalizeOrder(raw: unknown, lang: SiteLang = "es"): OrderValidationResult {
  const isEn = lang === "en";
  if (!raw || typeof raw !== "object") {
    return {
      ok: false,
      error: isEn ? "Incomplete order details." : "Datos de pedido incompletos.",
    };
  }
  const input = raw as Partial<CartOrder>;

  const customer = normalizeCustomer(input.customer, lang);
  if (!customer) {
    return {
      ok: false,
      error: isEn
        ? "Incomplete shipping details or invalid email address."
        : "Datos del comprador incompletos o correo no válido.",
    };
  }

  const normalizedItems = normalizeItemsList(input.items, lang);
  if (!normalizedItems.ok) return normalizedItems;

  const orderId =
    typeof input.orderId === "string" && ORDER_ID_RE.test(input.orderId)
      ? input.orderId
      : `JE-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

  const rawZone =
    typeof input.shippingZone === "string"
      ? input.shippingZone
      : isEn
      ? "internacional"
      : "canarias";
  const shippingZone: ShippingZoneId =
    rawZone in SHIPPING_ZONES ? (rawZone as ShippingZoneId) : isEn ? "internacional" : "canarias";
  const bundle = computeBundleSummary(normalizedItems.items);
  const shippingCost = computeShippingCost(shippingZone, bundle.subtotal);
  const total = bundle.netSubtotal + shippingCost;

  return {
    ok: true,
    order: {
      orderId,
      customer,
      items: normalizedItems.items,
      subtotal: bundle.netSubtotal,
      shippingZone,
      shippingCost,
      total,
      createdAt: new Date().toISOString(),
    },
  };
}

/**
 * Valida una cesta para Express Checkout directo a Stripe (Apple Pay / Google Pay / Link),
 * donde Stripe recoge la dirección de envío y el email de forma nativa sin formulario intermedio.
 */
export function normalizeExpressOrder(
  raw: unknown,
  lang: SiteLang = "en"
): ExpressItemsValidationResult {
  const isEn = lang === "en";
  if (!raw || typeof raw !== "object") {
    return {
      ok: false,
      error: isEn ? "Incomplete checkout payload." : "Datos de pago incompletos.",
    };
  }
  const input = raw as Partial<CartOrder>;
  const normalizedItems = normalizeItemsList(input.items, lang);
  if (!normalizedItems.ok) return normalizedItems;

  const orderId =
    typeof input.orderId === "string" && ORDER_ID_RE.test(input.orderId)
      ? input.orderId
      : `JE-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

  const rawZone =
    typeof input.shippingZone === "string"
      ? input.shippingZone
      : isEn
      ? "internacional"
      : "canarias";
  const shippingZone: ShippingZoneId =
    rawZone in SHIPPING_ZONES ? (rawZone as ShippingZoneId) : isEn ? "internacional" : "canarias";
  const bundle = computeBundleSummary(normalizedItems.items);
  const shippingCost = computeShippingCost(shippingZone, bundle.subtotal);
  const total = bundle.netSubtotal + shippingCost;

  return {
    ok: true,
    orderId,
    items: normalizedItems.items,
    subtotal: bundle.subtotal,
    bundleDiscountEur: bundle.discountEur,
    netSubtotal: bundle.netSubtotal,
    hasBundleDiscount: bundle.hasBundleDiscount,
    shippingZone,
    shippingCost,
    total,
  };
}
