import "server-only";
import { kvPipeline } from "@/lib/server/distributed-kv";

/**
 * Limitador de intentos híbrido: usa Redis/KV REST compartido cuando está configurado en Vercel
 * y decae de forma transparente a memoria local por instancia si no hay almacén distribuido.
 */

const buckets = new Map<string, { count: number; resetAt: number }>();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
}

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
    }
    return { ok: true, retryAfter: 0 };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    return { ok: false, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { ok: true, retryAfter: 0 };
}

/**
 * Comprueba y consume un intento en el almacén distribuido compartido (con respaldo en memoria).
 */
export async function rateLimitAsync(
  key: string,
  limit: number,
  windowMs: number
): Promise<{ ok: boolean; retryAfter: number }> {
  const redisKey = `je:rl:${key}`;
  const results = await kvPipeline([
    ["INCR", redisKey],
    ["PEXPIRE", redisKey, windowMs, "NX"],
    ["PTTL", redisKey],
  ]);

  const count = Number(results?.[0]?.result);
  if (results && Number.isFinite(count) && count > 0 && !results[0]?.error) {
    let pttl = Number(results[2]?.result);
    if (!Number.isFinite(pttl) || pttl < 0) {
      // Garantiza expiración si otra versión de Redis ignoró el modificador NX o la clave quedó sin TTL.
      await kvPipeline([["PEXPIRE", redisKey, windowMs]]);
      pttl = windowMs;
    }
    if (count > limit) {
      return { ok: false, retryAfter: Math.max(1, Math.ceil(pttl / 1000)) };
    }
    return { ok: true, retryAfter: 0 };
  }

  return rateLimit(key, limit, windowMs);
}
