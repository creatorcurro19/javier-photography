import type { Photo } from "@/types/photo";

export interface EditionAvailability {
  total: number;
  sold: number;
  remaining: number;
  isLowStock: boolean;
  isSoldOut: boolean;
}

/**
 * Calcula la disponibilidad restante de una edición limitada sin importar el catálogo completo.
 */
export function getEditionAvailability(photo: Pick<Photo, "pricing">): EditionAvailability {
  const total = Math.max(1, photo.pricing?.editionTotal ?? 25);
  const rawSold = photo.pricing?.editionSold ?? 0;
  const sold = Math.min(total, Math.max(0, Math.floor(rawSold)));
  const remaining = Math.max(0, total - sold);
  return {
    total,
    sold,
    remaining,
    isLowStock: remaining > 0 && remaining <= Math.min(3, Math.ceil(total * 0.25)),
    isSoldOut: remaining === 0,
  };
}
