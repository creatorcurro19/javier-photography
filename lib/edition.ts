import type { SiteLang } from "@/lib/i18n-helpers";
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

/**
 * Formatea la etiqueta de edición respetando la regla de transparencia:
 * si aún no se ha vendido ninguna copia, muestra «Edición limitada de X» en vez de «Quedan X de X».
 */
export function formatEditionLabel(
  edition: EditionAvailability,
  lang: SiteLang,
  variant: "full" | "compact" = "full"
): string {
  const isEn = lang === "en";
  if (edition.isSoldOut) {
    return isEn
      ? `Sold out edition (${edition.total}/${edition.total})`
      : `Edición agotada (${edition.total}/${edition.total})`;
  }
  if (edition.sold === 0) {
    return isEn
      ? `Limited edition of ${edition.total}`
      : `Edición limitada de ${edition.total}`;
  }
  if (variant === "compact") {
    return isEn
      ? `Limited ed. (${edition.remaining}/${edition.total} left)`
      : `Ed. limitada (${edition.remaining}/${edition.total} disp.)`;
  }
  return isEn
    ? `Limited edition · ${edition.remaining} of ${edition.total} left`
    : `Edición limitada · Quedan ${edition.remaining} de ${edition.total}`;
}
