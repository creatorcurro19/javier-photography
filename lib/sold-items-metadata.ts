export interface SoldItemCount {
  photoId: string;
  quantity: number;
}

const STRIPE_METADATA_VALUE_LIMIT = 480;
const MAX_SOLD_ITEM_CHUNKS = 20;

function chunkKey(index: number): string {
  return index === 0 ? "soldItems" : `soldItems${index + 1}`;
}

/** Agrupa unidades vendidas por obra y serializa pares `id:cantidad` en chunks <= 480 caracteres. */
export function encodeSoldItemsMetadata(
  items: ReadonlyArray<SoldItemCount>
): Record<string, string> {
  const merged = new Map<string, number>();
  for (const it of items) {
    const id = typeof it.photoId === "string" ? it.photoId.trim() : "";
    if (!id || !Number.isInteger(it.quantity) || it.quantity <= 0) continue;
    merged.set(id, (merged.get(id) ?? 0) + it.quantity);
  }

  const tokens = Array.from(merged.entries()).map(
    ([id, qty]) => `${encodeURIComponent(id)}:${qty}`
  );
  const out: Record<string, string> = {};
  let chunkIdx = 0;
  let current = "";

  for (const token of tokens) {
    if (token.length > STRIPE_METADATA_VALUE_LIMIT) continue;
    const candidate = current ? `${current},${token}` : token;
    if (candidate.length <= STRIPE_METADATA_VALUE_LIMIT) {
      current = candidate;
    } else {
      if (chunkIdx < MAX_SOLD_ITEM_CHUNKS && current) {
        out[chunkKey(chunkIdx++)] = current;
      }
      current = token;
    }
  }
  if (current && chunkIdx < MAX_SOLD_ITEM_CHUNKS) {
    out[chunkKey(chunkIdx)] = current;
  }
  return out;
}

/** Extrae y agrega las unidades vendidas validadas desde los metadatos de Stripe Checkout. */
export function decodeSoldItemsMetadata(
  metadata: Record<string, unknown> | undefined
): SoldItemCount[] {
  if (!metadata) return [];
  const merged = new Map<string, number>();

  for (let i = 0; i < MAX_SOLD_ITEM_CHUNKS; i++) {
    const raw = metadata[chunkKey(i)];
    if (typeof raw !== "string" || !raw.trim()) {
      if (i === 0) continue;
      break;
    }
    for (const part of raw.split(",")) {
      const sep = part.lastIndexOf(":");
      if (sep <= 0) continue;
      let id: string;
      try {
        id = decodeURIComponent(part.slice(0, sep)).trim();
      } catch {
        continue;
      }
      const qty = Number(part.slice(sep + 1));
      if (!id || !Number.isInteger(qty) || qty <= 0) continue;
      merged.set(id, (merged.get(id) ?? 0) + qty);
    }
  }

  return Array.from(merged.entries()).map(([photoId, quantity]) => ({ photoId, quantity }));
}
