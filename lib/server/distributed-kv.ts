import "server-only";

interface KvCredentials {
  url: string;
  token: string;
}

function getKvCredentials(): KvCredentials | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ""
  ).trim();
  if (!url || !token) return null;
  return { url, token };
}

/** Indica si hay un almacén Redis/KV REST compartido configurado en el entorno. */
export function isDistributedKvConfigured(): boolean {
  return getKvCredentials() !== null;
}

/** Ejecuta un pipeline de comandos Redis REST con timeout corto para nunca bloquear rutas críticas. */
export async function kvPipeline(
  commands: Array<Array<string | number>>,
  timeoutMs = 1200
): Promise<Array<{ result?: unknown; error?: string }> | null> {
  const creds = getKvCredentials();
  if (!creds) return null;

  try {
    const res = await fetch(`${creds.url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${creds.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(commands),
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}

/**
 * Reserva una clave de idempotencia única mediante `SET key 1 EX ttl NX`.
 * Devuelve `true` si se reclamó, `false` si ya existía, o `null` si KV no está disponible.
 */
export async function kvClaimOnce(
  key: string,
  ttlSeconds: number
): Promise<boolean | null> {
  const results = await kvPipeline([["SET", key, "1", "EX", ttlSeconds, "NX"]]);
  if (!results || !results[0] || results[0].error) return null;
  return results[0].result === "OK";
}

/** Libera una clave temporal (útil si un webhook falla con 500 y debe reintentarse). */
export async function kvRelease(key: string): Promise<void> {
  await kvPipeline([["DEL", key]]);
}
