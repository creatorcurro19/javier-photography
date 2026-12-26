import "server-only";
import crypto from "crypto";
import { getCurrentWorks } from "@/lib/server/works-updater";
import { kvPipeline, isDistributedKvConfigured } from "@/lib/server/distributed-kv";
import { isAuthenticatedRequest } from "@/lib/server/admin-auth";
import {
  formatAnalyticsPathLabel,
  normalizeReferrerSource,
  parsePublicRoute,
} from "@/lib/analytics-paths";
import {
  LEGACY_BASELINE_END_DATE,
  LEGACY_BASELINE_START_DATE,
  LEGACY_COUNTRIES_CLEAN,
  LEGACY_COUNTRIES_FULL,
  LEGACY_DAILY_ROWS,
  LEGACY_DEVICES_CLEAN,
  LEGACY_DEVICES_FULL,
  LEGACY_PATHS_CLEAN,
  LEGACY_PATHS_FULL,
  LEGACY_REFERRERS_CLEAN,
  LEGACY_REFERRERS_FULL,
} from "@/data/analytics-baseline";
import { CATEGORY_METADATA, PHOTO_CATEGORIES, type PhotoCategory } from "@/types/photo";
import { CURATED_WALL_SETS } from "@/data/curated-sets";
import { MOCKUP_ROOMS, MOCKUP_ROOM_MAP } from "@/data/wall-mockups";

export type AnalyticsRange = "today" | "7d" | "30d" | "90d" | "all";

export const AUTHOR_IGNORE_COOKIE_NAME = "jaral_author_ignore";

const DEDUP_TTL_SECONDS = 1800; // 30 minutos por sesión/obra
const MAX_BATCH_SLUGS = 32;

const CRAWLER_UA_RE =
  /bot|crawl|spider|slurp|googlebot|google-inspectiontool|googleother|google-read-aloud|feedfetcher-google|apis-google|mediapartners-google|adsbot|storebot|bingbot|yandex|duckduckbot|baiduspider|facebookexternalhit|pinterest|twitterbot|linkedinbot|whatsapp|applebot|lighthouse|pagespeed|oai-searchbot|chatgpt-user|claudebot|perplexity|semrush|ahrefs|petalbot|bytespider|sogou|yisouspider|360spider|headlesschrome|playwright|puppeteer|phantomjs|selenium|webdriver|curl\/|python-requests|python-urllib|wget\/|go-http-client|axios\/|node-fetch|postmanruntime|insomnia|uptimerobot|vercel-screenshot|vercel-health/i;

/** Firmas de scrapers y clientes HTTP automatizados sin identificador de crawler estándar. */
const SCRAPER_UA_RE =
  /^(?:android|okhttp(?:\/.*)?|java\/.*|mozilla\/[45]\.0)$|dalvik\/|\bmsie [1-9]\./i;

function isAutomatedUserAgent(ua: string): boolean {
  const trimmed = ua.trim();
  return !trimmed || CRAWLER_UA_RE.test(trimmed) || SCRAPER_UA_RE.test(trimmed);
}

const MOBILE_UA_RE = /mobile|iphone|ipad|ipod|android|blackberry|iemobile|opera mini/i;

export interface RecordImpressionInput {
  sessionId?: string;
  pathname: string;
  referrer?: string;
  pageView?: boolean;
  cardSlugs?: string[];
  setImprIds?: string[];
  printIntentSlug?: string;
  setEvent?: {
    kind: "set_add" | "wall_share" | "room_switch";
    setId?: string;
    roomId?: string;
  };
}

export interface RecordImpressionResult {
  recorded: boolean;
  skippedReason?: string;
  storageMode: "redis" | "memory-ephemeral";
  applied: {
    pageViews: number;
    workViews: number;
    cardImpressions: number;
    printIntents: number;
    setImpressions: number;
    setAdds: number;
    wallShares: number;
    roomSwitches: number;
  };
}

export interface DailyAnalyticsPoint {
  date: string;
  pageviews: number;
  visitors: number;
  cardImpressions: number;
  workViews: number;
  printIntents: number;
  legacyPageviews: number;
  legacyVisitors: number;
  source: "jaral" | "vercel-legacy" | "hybrid" | "empty";
  isAuditSpike?: boolean;
  auditNote?: string;
}

export interface WorkAnalyticsRow {
  id: string;
  slug: string;
  title: string;
  category: PhotoCategory;
  categoryTitle: string;
  image: string;
  prints: boolean;
  featured: boolean;
  cardImpressions: number;
  workViews: number;
  legacyViews: number;
  totalViews: number;
  printIntents: number;
  ctrPercent: number | null;
}

export interface RankedMetricItem {
  key: string;
  label: string;
  count: number;
  liveCount: number;
  legacyCount: number;
}

export interface CuratedSetAnalyticsRow {
  id: string;
  title: string;
  kind: "diptych" | "triptych";
  photoCount: number;
  defaultRoom: string;
  defaultRoomLabel: string;
  impressions: number;
  shares: number;
  adds: number;
  ctrPercent: number | null;
  images: string[];
}

export interface MockupRoomAnalyticsRow {
  id: string;
  label: string;
  swatchColor: string;
  count: number;
}

export interface AnalyticsReport {
  range: AnalyticsRange;
  startDate: string;
  endDate: string;
  generatedAt: string;
  storageMode: "redis" | "memory-ephemeral";
  kvConfigured: boolean;
  authorIgnoredCookie: boolean;
  includeBaseline: boolean;
  excludeAuditSpikes: boolean;
  summary: {
    totalPageviews: number;
    livePageviews: number;
    legacyPageviews: number;
    totalVisitors: number;
    liveVisitors: number;
    legacyVisitors: number;
    cardImpressions: number;
    workViews: number;
    printIntents: number;
    setImpressions: number;
    setAdds: number;
    wallShares: number;
    roomSwitches: number;
    langEs: number;
    langEn: number;
  };
  dailySeries: DailyAnalyticsPoint[];
  works: WorkAnalyticsRow[];
  curatedSets: CuratedSetAnalyticsRow[];
  mockupRooms: MockupRoomAnalyticsRow[];
  categories: Array<{
    category: PhotoCategory;
    title: string;
    cardImpressions: number;
    workViews: number;
    categoryPageviews: number;
    printIntents: number;
    workCount: number;
  }>;
  topPaths: RankedMetricItem[];
  countries: RankedMetricItem[];
  referrers: RankedMetricItem[];
  devices: {
    mobile: number;
    desktop: number;
    unknown: number;
  };
}

interface DayMemoryBucket {
  pageviews: number;
  workViews: number;
  cardImpressions: number;
  printIntents: number;
  setImpressions: number;
  setAdds: number;
  wallShares: number;
  roomSwitches: number;
  es: number;
  en: number;
  mobile: number;
  desktop: number;
  visitors: Set<string>;
  workViewsBySlug: Map<string, number>;
  cardImprBySlug: Map<string, number>;
  intentsBySlug: Map<string, number>;
  setImprById: Map<string, number>;
  setAddsById: Map<string, number>;
  setSharesById: Map<string, number>;
  roomsById: Map<string, number>;
  cats: Map<string, number>;
  paths: Map<string, number>;
  countries: Map<string, number>;
  referrers: Map<string, number>;
}

const memoryStore: {
  days: Map<string, DayMemoryBucket>;
  dedup: Map<string, number>;
} = {
  days: new Map(),
  dedup: new Map(),
};

function getMadridDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function addCalendarDays(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function enumerateDates(startDate: string, endDate: string): string[] {
  const result: string[] = [];
  let cursor = startDate;
  let guard = 0;
  while (cursor <= endDate && guard < 1100) {
    result.push(cursor);
    cursor = addCalendarDays(cursor, 1);
    guard += 1;
  }
  return result;
}

function hashSessionToken(day: string, sessionRaw: string): string {
  const secret = process.env.AUTH_SECRET?.trim() || "jaral-impressions-salt-2026";
  return crypto
    .createHmac("sha256", secret)
    .update(`${day}:${sessionRaw}`)
    .digest("hex")
    .slice(0, 16);
}

function getWorkBySlugMap() {
  const map = new Map<string, ReturnType<typeof getCurrentWorks>[number]>();
  for (const w of getCurrentWorks()) {
    map.set(w.slug, w);
  }
  return map;
}

function isPrefetchRequest(request: Request): boolean {
  const purpose = (request.headers.get("purpose") || "").toLowerCase();
  const secPurpose = (request.headers.get("sec-purpose") || "").toLowerCase();
  const nextPrefetch = request.headers.get("next-router-prefetch") || "";
  const xMoz = (request.headers.get("x-moz") || "").toLowerCase();
  return (
    purpose === "prefetch" ||
    secPurpose.includes("prefetch") ||
    secPurpose.includes("prerender") ||
    nextPrefetch === "1" ||
    xMoz === "prefetch"
  );
}

export function hasAuthorIgnoreCookie(request: Request): boolean {
  const cookieHeader = request.headers.get("cookie") || "";
  return new RegExp(`(?:^|;\\s*)${AUTHOR_IGNORE_COOKIE_NAME}=1(?:;|$)`).test(cookieHeader);
}

function isPreviewEnvironment(request: Request): boolean {
  if (process.env.VERCEL === "1" && process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return true;
  }
  const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || "").toLowerCase();
  const customDomain = (process.env.NEXT_PUBLIC_CUSTOM_DOMAIN || "").toLowerCase();
  if (process.env.VERCEL === "1" && customDomain && host.endsWith(".vercel.app")) {
    return true;
  }
  return false;
}

function getOrCreateMemoryDay(day: string): DayMemoryBucket {
  let bucket = memoryStore.days.get(day);
  if (!bucket) {
    bucket = {
      pageviews: 0,
      workViews: 0,
      cardImpressions: 0,
      printIntents: 0,
      setImpressions: 0,
      setAdds: 0,
      wallShares: 0,
      roomSwitches: 0,
      es: 0,
      en: 0,
      mobile: 0,
      desktop: 0,
      visitors: new Set(),
      workViewsBySlug: new Map(),
      cardImprBySlug: new Map(),
      intentsBySlug: new Map(),
      setImprById: new Map(),
      setAddsById: new Map(),
      setSharesById: new Map(),
      roomsById: new Map(),
      cats: new Map(),
      paths: new Map(),
      countries: new Map(),
      referrers: new Map(),
    };
    memoryStore.days.set(day, bucket);
  }
  return bucket;
}

function incMap(map: Map<string, number>, key: string, delta = 1) {
  map.set(key, (map.get(key) ?? 0) + delta);
}

function claimMemoryOnce(key: string, ttlSeconds: number): boolean {
  const now = Date.now();
  if (memoryStore.dedup.size > 10_000) {
    for (const [k, exp] of memoryStore.dedup) {
      if (exp <= now) memoryStore.dedup.delete(k);
    }
  }
  const existingExp = memoryStore.dedup.get(key);
  if (existingExp && existingExp > now) {
    return false;
  }
  memoryStore.dedup.set(key, now + ttlSeconds * 1000);
  return true;
}

function parseKvPairs(raw: unknown): Array<[string, string]> {
  if (!Array.isArray(raw)) return [];
  const pairs: Array<[string, string]> = [];
  for (let i = 0; i + 1 < raw.length; i += 2) {
    pairs.push([String(raw[i]), String(raw[i + 1])]);
  }
  return pairs;
}

function pairsToNumberRecord(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of parseKvPairs(raw)) {
    const n = Number(v);
    if (Number.isFinite(n)) {
      out[k] = (out[k] ?? 0) + n;
    }
  }
  return out;
}

function getCountryFromRequest(request: Request): string {
  const raw = (request.headers.get("x-vercel-ip-country") || "").trim().toUpperCase();
  return /^[A-Z]{2}$/.test(raw) ? raw : "ES";
}

/**
 * Registra una vista de página, impresiones de obras en galería e intención de compra,
 * filtrando bots, prefetches, previews de Vercel y sesiones del propio autor.
 */
export async function recordImpressions(
  request: Request,
  input: RecordImpressionInput
): Promise<RecordImpressionResult> {
  const storageMode: "redis" | "memory-ephemeral" = isDistributedKvConfigured()
    ? "redis"
    : "memory-ephemeral";

  const emptyApplied = {
    pageViews: 0,
    workViews: 0,
    cardImpressions: 0,
    printIntents: 0,
    setImpressions: 0,
    setAdds: 0,
    wallShares: 0,
    roomSwitches: 0,
  };

  const ua = request.headers.get("user-agent") || "";
  if (isAutomatedUserAgent(ua)) {
    return { recorded: false, skippedReason: "bot", storageMode, applied: emptyApplied };
  }
  if (isPrefetchRequest(request)) {
    return { recorded: false, skippedReason: "prefetch", storageMode, applied: emptyApplied };
  }
  if (isAuthenticatedRequest(request)) {
    return { recorded: false, skippedReason: "author-session", storageMode, applied: emptyApplied };
  }
  if (hasAuthorIgnoreCookie(request)) {
    return { recorded: false, skippedReason: "author-device", storageMode, applied: emptyApplied };
  }
  if (isPreviewEnvironment(request)) {
    return { recorded: false, skippedReason: "preview-env", storageMode, applied: emptyApplied };
  }

  const parsedRoute = parsePublicRoute(input.pathname || "/");
  if (
    parsedRoute.canonicalPath.startsWith("/admin") ||
    parsedRoute.canonicalPath.startsWith("/api") ||
    parsedRoute.canonicalPath.startsWith("/cliente")
  ) {
    return { recorded: false, skippedReason: "private-route", storageMode, applied: emptyApplied };
  }

  const worksBySlug = getWorkBySlugMap();
  const day = getMadridDateString();
  const rawSession =
    typeof input.sessionId === "string" && input.sessionId.trim().length >= 8
      ? input.sessionId.trim().slice(0, 64)
      : `${ua.slice(0, 80)}|${request.headers.get("accept-language")?.slice(0, 32) || ""}`;
  const sessionHash = hashSessionToken(day, rawSession);

  const uniqueCardSlugs = Array.from(
    new Set(
      (Array.isArray(input.cardSlugs) ? input.cardSlugs : [])
        .map((s) => String(s || "").trim().toLowerCase())
        .filter((s) => worksBySlug.has(s))
    )
  ).slice(0, MAX_BATCH_SLUGS);

  const knownSetIds = new Set(CURATED_WALL_SETS.map((s) => s.id));
  const uniqueSetIds = Array.from(
    new Set(
      (Array.isArray(input.setImprIds) ? input.setImprIds : [])
        .map((s) => String(s || "").trim())
        .filter((s) => knownSetIds.has(s))
    )
  ).slice(0, MAX_BATCH_SLUGS);

  const validRoomId = (raw?: string): string | null => {
    if (!raw) return null;
    const clean = raw.trim().toLowerCase();
    if (clean === "custom" || clean in MOCKUP_ROOM_MAP) return clean;
    return null;
  };

  const cleanPrintSlug =
    typeof input.printIntentSlug === "string" &&
    worksBySlug.has(input.printIntentSlug.trim().toLowerCase())
      ? input.printIntentSlug.trim().toLowerCase()
      : null;

  const detailWork =
    input.pageView && parsedRoute.workSlugCandidate
      ? worksBySlug.get(parsedRoute.workSlugCandidate) ?? null
      : null;

  const country = getCountryFromRequest(request);
  const referrer = normalizeReferrerSource(input.referrer);
  const device: "mobile" | "desktop" = MOBILE_UA_RE.test(ua) ? "mobile" : "desktop";

  // Construir lista ordenada de comprobaciones de deduplicación (30 minutos)
  type DedupEntry =
    | { kind: "pv"; key: string }
    | { kind: "wv"; key: string; slug: string; category: PhotoCategory }
    | { kind: "ci"; key: string; slug: string; category: PhotoCategory }
    | { kind: "pi"; key: string; slug: string; category: PhotoCategory }
    | { kind: "si"; key: string; setId: string }
    | { kind: "sa"; key: string; setId: string; roomId?: string }
    | { kind: "ws"; key: string; setId?: string; roomId: string }
    | { kind: "rs"; key: string; roomId: string };

  const dedupOps: DedupEntry[] = [];
  if (input.pageView) {
    const pvKey = `${parsedRoute.lang}:${parsedRoute.canonicalPath}`;
    dedupOps.push({
      kind: "pv",
      key: `je:imp:dedup:${sessionHash}:pv:${pvKey}`,
    });
  }
  if (detailWork) {
    dedupOps.push({
      kind: "wv",
      key: `je:imp:dedup:${sessionHash}:wv:${detailWork.slug}`,
      slug: detailWork.slug,
      category: detailWork.category,
    });
  }
  for (const slug of uniqueCardSlugs) {
    const work = worksBySlug.get(slug);
    if (!work) continue;
    dedupOps.push({
      kind: "ci",
      key: `je:imp:dedup:${sessionHash}:ci:${slug}`,
      slug,
      category: work.category,
    });
  }
  for (const setId of uniqueSetIds) {
    dedupOps.push({
      kind: "si",
      key: `je:imp:dedup:${sessionHash}:si:${setId}`,
      setId,
    });
  }
  if (cleanPrintSlug) {
    const work = worksBySlug.get(cleanPrintSlug);
    if (work) {
      dedupOps.push({
        kind: "pi",
        key: `je:imp:dedup:${sessionHash}:pi:${cleanPrintSlug}`,
        slug: cleanPrintSlug,
        category: work.category,
      });
    }
  }
  if (input.setEvent) {
    const evt = input.setEvent;
    const sId = evt.setId && knownSetIds.has(evt.setId) ? evt.setId : undefined;
    const rId = validRoomId(evt.roomId) ?? "nordico";
    if (evt.kind === "set_add" && sId) {
      dedupOps.push({
        kind: "sa",
        key: `je:imp:dedup:${sessionHash}:sa:${sId}`,
        setId: sId,
        roomId: rId,
      });
    } else if (evt.kind === "wall_share") {
      dedupOps.push({
        kind: "ws",
        key: `je:imp:dedup:${sessionHash}:ws:${sId ?? "single"}:${rId}`,
        setId: sId,
        roomId: rId,
      });
    } else if (evt.kind === "room_switch") {
      dedupOps.push({
        kind: "rs",
        key: `je:imp:dedup:${sessionHash}:rs:${rId}`,
        roomId: rId,
      });
    }
  }

  if (dedupOps.length === 0) {
    return { recorded: false, skippedReason: "empty", storageMode, applied: emptyApplied };
  }

  // Modo 1: Redis distribuido compartido (Upstash)
  if (storageMode === "redis") {
    const dedupCheckRes = await kvPipeline(
      dedupOps.map((op) => ["SET", op.key, "1", "EX", DEDUP_TTL_SECONDS, "NX"])
    );

    const accepted = dedupCheckRes
      ? dedupOps.filter((_, idx) => dedupCheckRes[idx]?.result === "OK")
      : [];

    if (accepted.length === 0) {
      return { recorded: false, skippedReason: "dedup", storageMode, applied: emptyApplied };
    }

    const writeCmds: Array<Array<string | number>> = [["SADD", "je:imp:active_days", day]];
    let pvDelta = 0;
    let wvDelta = 0;
    let ciDelta = 0;
    let piDelta = 0;
    let siDelta = 0;
    let saDelta = 0;
    let wsDelta = 0;
    let rsDelta = 0;

    for (const op of accepted) {
      if (op.kind === "pv") {
        pvDelta += 1;
        const fullTrackedPath =
          parsedRoute.lang === "en"
            ? parsedRoute.canonicalPath === "/"
              ? "/en"
              : `/en${parsedRoute.canonicalPath}`
            : parsedRoute.canonicalPath;

        writeCmds.push(["ZINCRBY", "je:imp:paths", 1, fullTrackedPath]);
        writeCmds.push(["ZINCRBY", `je:imp:d:paths:${day}`, 1, fullTrackedPath]);
        writeCmds.push(["HINCRBY", "je:imp:totals", `lang:${parsedRoute.lang}`, 1]);
        writeCmds.push(["HINCRBY", `je:imp:day:${day}`, parsedRoute.lang, 1]);
        writeCmds.push(["HINCRBY", "je:imp:totals", `device:${device}`, 1]);
        writeCmds.push(["HINCRBY", `je:imp:day:${day}`, device, 1]);
        writeCmds.push(["ZINCRBY", "je:imp:countries", 1, country]);
        writeCmds.push(["ZINCRBY", `je:imp:d:countries:${day}`, 1, country]);
        writeCmds.push(["ZINCRBY", "je:imp:referrers", 1, referrer]);
        writeCmds.push(["ZINCRBY", `je:imp:d:referrers:${day}`, 1, referrer]);
        if (parsedRoute.categorySlug) {
          writeCmds.push(["ZINCRBY", "je:imp:cat_pv", 1, parsedRoute.categorySlug]);
          writeCmds.push(["ZINCRBY", `je:imp:d:cat_pv:${day}`, 1, parsedRoute.categorySlug]);
        }
      } else if (op.kind === "wv") {
        wvDelta += 1;
        writeCmds.push(["ZINCRBY", "je:imp:works:views", 1, op.slug]);
        writeCmds.push(["ZINCRBY", `je:imp:d:views:${day}`, 1, op.slug]);
        writeCmds.push(["ZINCRBY", "je:imp:cats:views", 1, op.category]);
        writeCmds.push(["ZINCRBY", `je:imp:d:cats_views:${day}`, 1, op.category]);
      } else if (op.kind === "ci") {
        ciDelta += 1;
        writeCmds.push(["ZINCRBY", "je:imp:works:impr", 1, op.slug]);
        writeCmds.push(["ZINCRBY", `je:imp:d:impr:${day}`, 1, op.slug]);
        writeCmds.push(["ZINCRBY", "je:imp:cats:impr", 1, op.category]);
        writeCmds.push(["ZINCRBY", `je:imp:d:cats_impr:${day}`, 1, op.category]);
      } else if (op.kind === "pi") {
        piDelta += 1;
        writeCmds.push(["ZINCRBY", "je:imp:works:intents", 1, op.slug]);
        writeCmds.push(["ZINCRBY", `je:imp:d:intents:${day}`, 1, op.slug]);
        writeCmds.push(["ZINCRBY", "je:imp:cats:intents", 1, op.category]);
        writeCmds.push(["ZINCRBY", `je:imp:d:cats_intents:${day}`, 1, op.category]);
      } else if (op.kind === "si") {
        siDelta += 1;
        writeCmds.push(["ZINCRBY", "je:imp:sets:impr", 1, op.setId]);
        writeCmds.push(["ZINCRBY", `je:imp:d:set_impr:${day}`, 1, op.setId]);
      } else if (op.kind === "sa") {
        saDelta += 1;
        writeCmds.push(["ZINCRBY", "je:imp:sets:adds", 1, op.setId]);
        writeCmds.push(["ZINCRBY", `je:imp:d:set_adds:${day}`, 1, op.setId]);
      } else if (op.kind === "ws") {
        wsDelta += 1;
        if (op.setId) {
          writeCmds.push(["ZINCRBY", "je:imp:sets:shares", 1, op.setId]);
          writeCmds.push(["ZINCRBY", `je:imp:d:set_shares:${day}`, 1, op.setId]);
        }
        writeCmds.push(["ZINCRBY", "je:imp:rooms", 1, op.roomId]);
        writeCmds.push(["ZINCRBY", `je:imp:d:rooms:${day}`, 1, op.roomId]);
      } else if (op.kind === "rs") {
        rsDelta += 1;
        writeCmds.push(["ZINCRBY", "je:imp:rooms", 1, op.roomId]);
        writeCmds.push(["ZINCRBY", `je:imp:d:rooms:${day}`, 1, op.roomId]);
      }
    }

    if (pvDelta > 0) {
      writeCmds.push(["HINCRBY", "je:imp:totals", "pageviews", pvDelta]);
      writeCmds.push(["HINCRBY", `je:imp:day:${day}`, "pageviews", pvDelta]);
    }
    if (wvDelta > 0) {
      writeCmds.push(["HINCRBY", "je:imp:totals", "workViews", wvDelta]);
      writeCmds.push(["HINCRBY", `je:imp:day:${day}`, "workViews", wvDelta]);
    }
    if (ciDelta > 0) {
      writeCmds.push(["HINCRBY", "je:imp:totals", "cardImpressions", ciDelta]);
      writeCmds.push(["HINCRBY", `je:imp:day:${day}`, "cardImpressions", ciDelta]);
    }
    if (piDelta > 0) {
      writeCmds.push(["HINCRBY", "je:imp:totals", "printIntents", piDelta]);
      writeCmds.push(["HINCRBY", `je:imp:day:${day}`, "printIntents", piDelta]);
    }
    if (siDelta > 0) {
      writeCmds.push(["HINCRBY", "je:imp:totals", "setImpressions", siDelta]);
      writeCmds.push(["HINCRBY", `je:imp:day:${day}`, "setImpressions", siDelta]);
    }
    if (saDelta > 0) {
      writeCmds.push(["HINCRBY", "je:imp:totals", "setAdds", saDelta]);
      writeCmds.push(["HINCRBY", `je:imp:day:${day}`, "setAdds", saDelta]);
    }
    if (wsDelta > 0) {
      writeCmds.push(["HINCRBY", "je:imp:totals", "wallShares", wsDelta]);
      writeCmds.push(["HINCRBY", `je:imp:day:${day}`, "wallShares", wsDelta]);
    }
    if (rsDelta > 0) {
      writeCmds.push(["HINCRBY", "je:imp:totals", "roomSwitches", rsDelta]);
      writeCmds.push(["HINCRBY", `je:imp:day:${day}`, "roomSwitches", rsDelta]);
    }
    writeCmds.push(["PFADD", `je:imp:uv:${day}`, sessionHash]);
    writeCmds.push(["PFADD", "je:imp:uv:all", `${day}:${sessionHash}`]);

    await kvPipeline(writeCmds);

    return {
      recorded: true,
      storageMode,
      applied: {
        pageViews: pvDelta,
        workViews: wvDelta,
        cardImpressions: ciDelta,
        printIntents: piDelta,
        setImpressions: siDelta,
        setAdds: saDelta,
        wallShares: wsDelta,
        roomSwitches: rsDelta,
      },
    };
  }

  // Modo 2: Respaldo temporal en memoria local cuando Redis aún no está conectado
  const accepted = dedupOps.filter((op) => claimMemoryOnce(op.key, DEDUP_TTL_SECONDS));
  if (accepted.length === 0) {
    return { recorded: false, skippedReason: "dedup", storageMode, applied: emptyApplied };
  }

  const bucket = getOrCreateMemoryDay(day);
  bucket.visitors.add(sessionHash);

  let pvDelta = 0;
  let wvDelta = 0;
  let ciDelta = 0;
  let piDelta = 0;
  let siDelta = 0;
  let saDelta = 0;
  let wsDelta = 0;
  let rsDelta = 0;

  for (const op of accepted) {
    if (op.kind === "pv") {
      pvDelta += 1;
      bucket.pageviews += 1;
      if (parsedRoute.lang === "en") bucket.en += 1;
      else bucket.es += 1;
      if (device === "mobile") bucket.mobile += 1;
      else bucket.desktop += 1;

      const fullTrackedPath =
        parsedRoute.lang === "en"
          ? parsedRoute.canonicalPath === "/"
            ? "/en"
            : `/en${parsedRoute.canonicalPath}`
          : parsedRoute.canonicalPath;
      incMap(bucket.paths, fullTrackedPath, 1);
      incMap(bucket.countries, country, 1);
      incMap(bucket.referrers, referrer, 1);
      if (parsedRoute.categorySlug) {
        incMap(bucket.cats, `pv:${parsedRoute.categorySlug}`, 1);
      }
    } else if (op.kind === "wv") {
      wvDelta += 1;
      bucket.workViews += 1;
      incMap(bucket.workViewsBySlug, op.slug, 1);
      incMap(bucket.cats, `wv:${op.category}`, 1);
    } else if (op.kind === "ci") {
      ciDelta += 1;
      bucket.cardImpressions += 1;
      incMap(bucket.cardImprBySlug, op.slug, 1);
      incMap(bucket.cats, `ci:${op.category}`, 1);
    } else if (op.kind === "pi") {
      piDelta += 1;
      bucket.printIntents += 1;
      incMap(bucket.intentsBySlug, op.slug, 1);
      incMap(bucket.cats, `pi:${op.category}`, 1);
    } else if (op.kind === "si") {
      siDelta += 1;
      bucket.setImpressions += 1;
      incMap(bucket.setImprById, op.setId, 1);
    } else if (op.kind === "sa") {
      saDelta += 1;
      bucket.setAdds += 1;
      incMap(bucket.setAddsById, op.setId, 1);
    } else if (op.kind === "ws") {
      wsDelta += 1;
      bucket.wallShares += 1;
      if (op.setId) incMap(bucket.setSharesById, op.setId, 1);
      incMap(bucket.roomsById, op.roomId, 1);
    } else if (op.kind === "rs") {
      rsDelta += 1;
      bucket.roomSwitches += 1;
      incMap(bucket.roomsById, op.roomId, 1);
    }
  }

  return {
    recorded: true,
    storageMode,
    applied: {
      pageViews: pvDelta,
      workViews: wvDelta,
      cardImpressions: ciDelta,
      printIntents: piDelta,
      setImpressions: siDelta,
      setAdds: saDelta,
      wallShares: wsDelta,
      roomSwitches: rsDelta,
    },
  };
}

/**
 * Construye el informe completo de impresiones e historial histórico para `/admin`.
 */
export async function getAnalyticsReport(options: {
  range: AnalyticsRange;
  includeBaseline: boolean;
  excludeAuditSpikes: boolean;
  authorIgnoredCookie: boolean;
}): Promise<AnalyticsReport> {
  const { range, includeBaseline, excludeAuditSpikes, authorIgnoredCookie } = options;
  const kvConfigured = isDistributedKvConfigured();
  const storageMode: "redis" | "memory-ephemeral" = kvConfigured ? "redis" : "memory-ephemeral";
  const today = getMadridDateString();

  // Determinar ventana de fechas
  let startDate = today;
  if (range === "7d") startDate = addCalendarDays(today, -6);
  else if (range === "30d") startDate = addCalendarDays(today, -29);
  else if (range === "90d") startDate = addCalendarDays(today, -89);
  else if (range === "all") {
    startDate = includeBaseline ? LEGACY_BASELINE_START_DATE : addCalendarDays(today, -29);
  }

  // Leer datos en vivo desde Redis o memoria local
  const liveByDay = new Map<
    string,
    {
      pageviews: number;
      visitors: number;
      workViews: number;
      cardImpressions: number;
      printIntents: number;
      setImpressions: number;
      setAdds: number;
      wallShares: number;
      roomSwitches: number;
      es: number;
      en: number;
      mobile: number;
      desktop: number;
    }
  >();

  let liveTotalVisitors = 0;
  let livePageviews = 0;
  let liveWorkViews = 0;
  let liveCardImpressions = 0;
  let livePrintIntents = 0;
  let liveSetImpressions = 0;
  let liveSetAdds = 0;
  let liveWallShares = 0;
  let liveRoomSwitches = 0;
  let liveEs = 0;
  let liveEn = 0;
  let liveMobile = 0;
  let liveDesktop = 0;

  let liveWorkViewsMap: Record<string, number> = {};
  let liveWorkImprMap: Record<string, number> = {};
  let liveWorkIntentsMap: Record<string, number> = {};
  let liveSetImprMap: Record<string, number> = {};
  let liveSetAddsMap: Record<string, number> = {};
  let liveSetSharesMap: Record<string, number> = {};
  let liveRoomsMap: Record<string, number> = {};
  let livePathsMap: Record<string, number> = {};
  let liveCountriesMap: Record<string, number> = {};
  let liveReferrersMap: Record<string, number> = {};
  let liveCatPvMap: Record<string, number> = {};
  let liveCatWvMap: Record<string, number> = {};
  let liveCatCiMap: Record<string, number> = {};
  let liveCatPiMap: Record<string, number> = {};

  if (kvConfigured) {
    const headRes = await kvPipeline(
      [
        ["SMEMBERS", "je:imp:active_days"],
        ["HGETALL", "je:imp:totals"],
        ["PFCOUNT", "je:imp:uv:all"],
      ],
      2500
    );

    const activeDaysRaw = Array.isArray(headRes?.[0]?.result)
      ? (headRes![0].result as unknown[]).map(String).sort()
      : [];

    if (range === "all" && !includeBaseline && activeDaysRaw.length > 0) {
      startDate = activeDaysRaw[0] < today ? activeDaysRaw[0] : today;
    }

    const activeInWindow = activeDaysRaw.filter((d) => d >= startDate && d <= today);

    // Pedir series diarias activas en bloques
    if (activeInWindow.length > 0) {
      const dayCmds: Array<Array<string | number>> = [];
      for (const d of activeInWindow) {
        dayCmds.push(["HGETALL", `je:imp:day:${d}`]);
        dayCmds.push(["PFCOUNT", `je:imp:uv:${d}`]);
      }
      const dayRes = await kvPipeline(dayCmds, 3500);
      if (dayRes) {
        for (let i = 0; i < activeInWindow.length; i += 1) {
          const d = activeInWindow[i];
          const h = pairsToNumberRecord(dayRes[i * 2]?.result);
          const uv = Number(dayRes[i * 2 + 1]?.result) || 0;
          liveByDay.set(d, {
            pageviews: h.pageviews ?? 0,
            visitors: uv,
            workViews: h.workViews ?? 0,
            cardImpressions: h.cardImpressions ?? 0,
            printIntents: h.printIntents ?? 0,
            setImpressions: h.setImpressions ?? 0,
            setAdds: h.setAdds ?? 0,
            wallShares: h.wallShares ?? 0,
            roomSwitches: h.roomSwitches ?? 0,
            es: h.es ?? 0,
            en: h.en ?? 0,
            mobile: h.mobile ?? 0,
            desktop: h.desktop ?? 0,
          });
        }
      }
    }

    if (range === "all") {
      const lifeTotals = pairsToNumberRecord(headRes?.[1]?.result);
      livePageviews = lifeTotals.pageviews ?? 0;
      liveWorkViews = lifeTotals.workViews ?? 0;
      liveCardImpressions = lifeTotals.cardImpressions ?? 0;
      livePrintIntents = lifeTotals.printIntents ?? 0;
      liveSetImpressions = lifeTotals.setImpressions ?? 0;
      liveSetAdds = lifeTotals.setAdds ?? 0;
      liveWallShares = lifeTotals.wallShares ?? 0;
      liveRoomSwitches = lifeTotals.roomSwitches ?? 0;
      liveEs = lifeTotals["lang:es"] ?? 0;
      liveEn = lifeTotals["lang:en"] ?? 0;
      liveMobile = lifeTotals["device:mobile"] ?? 0;
      liveDesktop = lifeTotals["device:desktop"] ?? 0;
      liveTotalVisitors = Number(headRes?.[2]?.result) || 0;

      const lifeRes = await kvPipeline(
        [
          ["ZREVRANGE", "je:imp:works:views", 0, -1, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:works:impr", 0, -1, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:works:intents", 0, -1, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:paths", 0, 99, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:countries", 0, 29, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:referrers", 0, 29, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:cat_pv", 0, -1, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:cats:views", 0, -1, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:cats:impr", 0, -1, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:cats:intents", 0, -1, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:sets:impr", 0, -1, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:sets:adds", 0, -1, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:sets:shares", 0, -1, "WITHSCORES"],
          ["ZREVRANGE", "je:imp:rooms", 0, -1, "WITHSCORES"],
        ],
        3500
      );
      if (lifeRes) {
        liveWorkViewsMap = pairsToNumberRecord(lifeRes[0]?.result);
        liveWorkImprMap = pairsToNumberRecord(lifeRes[1]?.result);
        liveWorkIntentsMap = pairsToNumberRecord(lifeRes[2]?.result);
        livePathsMap = pairsToNumberRecord(lifeRes[3]?.result);
        liveCountriesMap = pairsToNumberRecord(lifeRes[4]?.result);
        liveReferrersMap = pairsToNumberRecord(lifeRes[5]?.result);
        liveCatPvMap = pairsToNumberRecord(lifeRes[6]?.result);
        liveCatWvMap = pairsToNumberRecord(lifeRes[7]?.result);
        liveCatCiMap = pairsToNumberRecord(lifeRes[8]?.result);
        liveCatPiMap = pairsToNumberRecord(lifeRes[9]?.result);
        liveSetImprMap = pairsToNumberRecord(lifeRes[10]?.result);
        liveSetAddsMap = pairsToNumberRecord(lifeRes[11]?.result);
        liveSetSharesMap = pairsToNumberRecord(lifeRes[12]?.result);
        liveRoomsMap = pairsToNumberRecord(lifeRes[13]?.result);
      }
    } else if (activeInWindow.length > 0) {
      for (const row of liveByDay.values()) {
        livePageviews += row.pageviews;
        liveWorkViews += row.workViews;
        liveCardImpressions += row.cardImpressions;
        livePrintIntents += row.printIntents;
        liveSetImpressions += row.setImpressions;
        liveSetAdds += row.setAdds;
        liveWallShares += row.wallShares;
        liveRoomSwitches += row.roomSwitches;
        liveEs += row.es;
        liveEn += row.en;
        liveMobile += row.mobile;
        liveDesktop += row.desktop;
      }

      // Calcular visitantes únicos exactos del rango haciendo PFCOUNT sobre la unión de días
      const uvKeys = activeInWindow.map((d) => `je:imp:uv:${d}`);
      const detailCmds: Array<Array<string | number>> = [["PFCOUNT", ...uvKeys]];
      for (const d of activeInWindow) {
        detailCmds.push(["ZREVRANGE", `je:imp:d:views:${d}`, 0, -1, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:impr:${d}`, 0, -1, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:intents:${d}`, 0, -1, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:paths:${d}`, 0, 99, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:countries:${d}`, 0, 29, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:referrers:${d}`, 0, 29, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:cat_pv:${d}`, 0, -1, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:cats_views:${d}`, 0, -1, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:cats_impr:${d}`, 0, -1, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:cats_intents:${d}`, 0, -1, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:set_impr:${d}`, 0, -1, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:set_adds:${d}`, 0, -1, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:set_shares:${d}`, 0, -1, "WITHSCORES"]);
        detailCmds.push(["ZREVRANGE", `je:imp:d:rooms:${d}`, 0, -1, "WITHSCORES"]);
      }
      const detRes = await kvPipeline(detailCmds, 3500);
      if (detRes) {
        liveTotalVisitors = Number(detRes[0]?.result) || 0;
        const mergeInto = (target: Record<string, number>, raw: unknown) => {
          for (const [k, v] of Object.entries(pairsToNumberRecord(raw))) {
            target[k] = (target[k] ?? 0) + v;
          }
        };
        for (let i = 0; i < activeInWindow.length; i += 1) {
          const baseIdx = 1 + i * 14;
          mergeInto(liveWorkViewsMap, detRes[baseIdx]?.result);
          mergeInto(liveWorkImprMap, detRes[baseIdx + 1]?.result);
          mergeInto(liveWorkIntentsMap, detRes[baseIdx + 2]?.result);
          mergeInto(livePathsMap, detRes[baseIdx + 3]?.result);
          mergeInto(liveCountriesMap, detRes[baseIdx + 4]?.result);
          mergeInto(liveReferrersMap, detRes[baseIdx + 5]?.result);
          mergeInto(liveCatPvMap, detRes[baseIdx + 6]?.result);
          mergeInto(liveCatWvMap, detRes[baseIdx + 7]?.result);
          mergeInto(liveCatCiMap, detRes[baseIdx + 8]?.result);
          mergeInto(liveCatPiMap, detRes[baseIdx + 9]?.result);
          mergeInto(liveSetImprMap, detRes[baseIdx + 10]?.result);
          mergeInto(liveSetAddsMap, detRes[baseIdx + 11]?.result);
          mergeInto(liveSetSharesMap, detRes[baseIdx + 12]?.result);
          mergeInto(liveRoomsMap, detRes[baseIdx + 13]?.result);
        }
      }
    }
  } else {
    // Lectura desde memoria temporal local
    const activeDates = Array.from(memoryStore.days.keys()).sort();
    if (range === "all" && !includeBaseline && activeDates.length > 0) {
      startDate = activeDates[0] < today ? activeDates[0] : today;
    }

    const uniqueVisitorsWindow = new Set<string>();
    const addRecord = (target: Record<string, number>, map: Map<string, number>, prefix?: string) => {
      for (const [k, v] of map.entries()) {
        if (prefix && !k.startsWith(prefix)) continue;
        const cleanKey = prefix ? k.slice(prefix.length) : k;
        target[cleanKey] = (target[cleanKey] ?? 0) + v;
      }
    };

    for (const d of activeDates) {
      if (d < startDate || d > today) continue;
      const b = memoryStore.days.get(d)!;
      liveByDay.set(d, {
        pageviews: b.pageviews,
        visitors: b.visitors.size,
        workViews: b.workViews,
        cardImpressions: b.cardImpressions,
        printIntents: b.printIntents,
        setImpressions: b.setImpressions,
        setAdds: b.setAdds,
        wallShares: b.wallShares,
        roomSwitches: b.roomSwitches,
        es: b.es,
        en: b.en,
        mobile: b.mobile,
        desktop: b.desktop,
      });
      livePageviews += b.pageviews;
      liveWorkViews += b.workViews;
      liveCardImpressions += b.cardImpressions;
      livePrintIntents += b.printIntents;
      liveSetImpressions += b.setImpressions;
      liveSetAdds += b.setAdds;
      liveWallShares += b.wallShares;
      liveRoomSwitches += b.roomSwitches;
      liveEs += b.es;
      liveEn += b.en;
      liveMobile += b.mobile;
      liveDesktop += b.desktop;
      for (const vis of b.visitors) uniqueVisitorsWindow.add(`${d}:${vis}`);

      addRecord(liveWorkViewsMap, b.workViewsBySlug);
      addRecord(liveWorkImprMap, b.cardImprBySlug);
      addRecord(liveWorkIntentsMap, b.intentsBySlug);
      addRecord(liveSetImprMap, b.setImprById);
      addRecord(liveSetAddsMap, b.setAddsById);
      addRecord(liveSetSharesMap, b.setSharesById);
      addRecord(liveRoomsMap, b.roomsById);
      addRecord(livePathsMap, b.paths);
      addRecord(liveCountriesMap, b.countries);
      addRecord(liveReferrersMap, b.referrers);
      addRecord(liveCatPvMap, b.cats, "pv:");
      addRecord(liveCatWvMap, b.cats, "wv:");
      addRecord(liveCatCiMap, b.cats, "ci:");
      addRecord(liveCatPiMap, b.cats, "pi:");
    }
    liveTotalVisitors = uniqueVisitorsWindow.size;
  }

  // Fusionar serie diaria con histórico base de Vercel Web Analytics si aplica
  const legacyMap = new Map(LEGACY_DAILY_ROWS.map((r) => [r.date, r]));
  const allDates = enumerateDates(startDate, today);

  let legacyPageviewsTotal = 0;
  let legacyVisitorsTotal = 0;

  const dailySeries: DailyAnalyticsPoint[] = allDates.map((date) => {
    const live = liveByDay.get(date);
    const leg = includeBaseline ? legacyMap.get(date) : undefined;
    const hideLegacySpike = Boolean(leg?.isAuditSpike && excludeAuditSpikes);

    const legPv = leg && !hideLegacySpike ? leg.pageviews : 0;
    const legVis = leg && !hideLegacySpike ? leg.visitors : 0;

    legacyPageviewsTotal += legPv;
    legacyVisitorsTotal += legVis;

    const livePv = live?.pageviews ?? 0;
    const liveVis = live?.visitors ?? 0;

    let source: DailyAnalyticsPoint["source"] = "empty";
    if (livePv > 0 && legPv > 0) source = "hybrid";
    else if (livePv > 0) source = "jaral";
    else if (legPv > 0) source = "vercel-legacy";

    return {
      date,
      pageviews: livePv + legPv,
      visitors: liveVis + legVis,
      cardImpressions: live?.cardImpressions ?? 0,
      workViews: live?.workViews ?? 0,
      printIntents: live?.printIntents ?? 0,
      legacyPageviews: legPv,
      legacyVisitors: legVis,
      source,
      isAuditSpike: leg?.isAuditSpike,
      auditNote: leg?.note,
    };
  });

  // Incluir desglose histórico (rutas, países, orígenes, dispositivos) solo cuando el rango cubre el periodo base
  const rangeCoversBaseline =
    includeBaseline &&
    startDate <= LEGACY_BASELINE_END_DATE &&
    today >= LEGACY_BASELINE_START_DATE &&
    (range === "30d" || range === "90d" || range === "all");

  const legacyPathsSource = excludeAuditSpikes ? LEGACY_PATHS_CLEAN : LEGACY_PATHS_FULL;
  const legacyCountriesSource = excludeAuditSpikes ? LEGACY_COUNTRIES_CLEAN : LEGACY_COUNTRIES_FULL;
  const legacyReferrersSource = excludeAuditSpikes ? LEGACY_REFERRERS_CLEAN : LEGACY_REFERRERS_FULL;
  const legacyDevicesSource = excludeAuditSpikes ? LEGACY_DEVICES_CLEAN : LEGACY_DEVICES_FULL;

  const legacyWorkViewsBySlug: Record<string, number> = {};
  const legacyCatPageviews: Record<string, number> = {};
  let legacyEsCount = 0;
  let legacyEnCount = 0;

  if (rangeCoversBaseline) {
    for (const [rawPath, cnt] of legacyPathsSource) {
      const parsed = parsePublicRoute(rawPath);
      if (parsed.lang === "en") legacyEnCount += cnt;
      else legacyEsCount += cnt;
      if (parsed.workSlugCandidate) {
        legacyWorkViewsBySlug[parsed.workSlugCandidate] =
          (legacyWorkViewsBySlug[parsed.workSlugCandidate] ?? 0) + cnt;
      }
      if (parsed.categorySlug) {
        legacyCatPageviews[parsed.categorySlug] =
          (legacyCatPageviews[parsed.categorySlug] ?? 0) + cnt;
      }
    }
  }

  // Ranking por obra (129+ obras del catálogo actual)
  const currentWorks = getCurrentWorks();
  const worksRows: WorkAnalyticsRow[] = currentWorks.map((w) => {
    const impr = liveWorkImprMap[w.slug] ?? 0;
    const wv = liveWorkViewsMap[w.slug] ?? 0;
    const legWv = rangeCoversBaseline ? legacyWorkViewsBySlug[w.slug] ?? 0 : 0;
    const totalWv = wv + legWv;
    const intents = liveWorkIntentsMap[w.slug] ?? 0;
    const ctrPercent = impr > 0 ? Math.round((wv / impr) * 1000) / 10 : null;

    return {
      id: w.id,
      slug: w.slug,
      title: w.title,
      category: w.category,
      categoryTitle: CATEGORY_METADATA[w.category]?.title ?? w.category,
      image: w.image,
      prints: w.prints,
      featured: w.featured,
      cardImpressions: impr,
      workViews: wv,
      legacyViews: legWv,
      totalViews: totalWv,
      printIntents: intents,
      ctrPercent,
    };
  });

  // Orden por defecto: más vistas totales, luego impresiones en galería, luego orden catálogo
  worksRows.sort(
    (a, b) =>
      b.totalViews - a.totalViews ||
      b.cardImpressions - a.cardImpressions ||
      b.printIntents - a.printIntents ||
      a.title.localeCompare(b.title)
  );

  const categories = PHOTO_CATEGORIES.map((cat) => {
    const countInCat = currentWorks.filter((w) => w.category === cat).length;
    return {
      category: cat,
      title: CATEGORY_METADATA[cat]?.title ?? cat,
      cardImpressions: liveCatCiMap[cat] ?? 0,
      workViews: liveCatWvMap[cat] ?? 0,
      categoryPageviews: (liveCatPvMap[cat] ?? 0) + (legacyCatPageviews[cat] ?? 0),
      printIntents: liveCatPiMap[cat] ?? 0,
      workCount: countInCat,
    };
  }).sort(
    (a, b) =>
      b.cardImpressions + b.workViews + b.categoryPageviews -
      (a.cardImpressions + a.workViews + a.categoryPageviews)
  );

  // Combinar listas rankeadas (live + legacy)
  const buildRanked = (
    liveMap: Record<string, number>,
    legacyList: ReadonlyArray<[string, number]>,
    formatLabel: (k: string) => string,
    maxItems: number
  ): RankedMetricItem[] => {
    const merged = new Map<string, { live: number; legacy: number }>();
    for (const [k, v] of Object.entries(liveMap)) {
      merged.set(k, { live: v, legacy: 0 });
    }
    if (rangeCoversBaseline) {
      for (const [k, v] of legacyList) {
        const cur = merged.get(k) ?? { live: 0, legacy: 0 };
        cur.legacy += v;
        merged.set(k, cur);
      }
    }
    return Array.from(merged.entries())
      .map(([key, counts]) => ({
        key,
        label: formatLabel(key),
        count: counts.live + counts.legacy,
        liveCount: counts.live,
        legacyCount: counts.legacy,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, maxItems);
  };

  const topPaths = buildRanked(livePathsMap, legacyPathsSource, formatAnalyticsPathLabel, 30);
  const countries = buildRanked(liveCountriesMap, legacyCountriesSource, (k) => k, 20);
  const referrers = buildRanked(liveReferrersMap, legacyReferrersSource, (k) => k, 15);

  let devMobile = liveMobile;
  let devDesktop = liveDesktop;
  let devUnknown = 0;
  if (rangeCoversBaseline) {
    for (const [dType, cnt] of legacyDevicesSource) {
      if (dType === "mobile") devMobile += cnt;
      else if (dType === "desktop") devDesktop += cnt;
      else devUnknown += cnt;
    }
  }

  const worksByIdMap = new Map(currentWorks.map((w) => [w.id, w]));
  const curatedSets: CuratedSetAnalyticsRow[] = CURATED_WALL_SETS.map((set) => {
    const impr = liveSetImprMap[set.id] ?? 0;
    const shares = liveSetSharesMap[set.id] ?? 0;
    const adds = liveSetAddsMap[set.id] ?? 0;
    const ctrPercent = impr > 0 ? Math.round((adds / impr) * 1000) / 10 : null;
    const roomSpec = MOCKUP_ROOM_MAP[set.defaultRoom];
    return {
      id: set.id,
      title: set.titleEs,
      kind: set.kind,
      photoCount: set.photoIds.length,
      defaultRoom: set.defaultRoom,
      defaultRoomLabel: roomSpec?.labelEs ?? set.defaultRoom,
      impressions: impr,
      shares,
      adds,
      ctrPercent,
      images: set.photoIds
        .map((id) => worksByIdMap.get(id)?.image)
        .filter((img): img is string => Boolean(img)),
    };
  }).sort((a, b) => b.adds - a.adds || b.shares - a.shares || b.impressions - a.impressions);

  const mockupRooms: MockupRoomAnalyticsRow[] = [
    ...MOCKUP_ROOMS.map((room) => ({
      id: room.id,
      label: room.labelEs,
      swatchColor: room.swatchColor,
      count: liveRoomsMap[room.id] ?? 0,
    })),
    {
      id: "custom",
      label: "Foto propia del cliente",
      swatchColor: "#C5A880",
      count: liveRoomsMap.custom ?? 0,
    },
  ].sort((a, b) => b.count - a.count);

  return {
    range,
    startDate,
    endDate: today,
    generatedAt: new Date().toISOString(),
    storageMode,
    kvConfigured,
    authorIgnoredCookie,
    includeBaseline,
    excludeAuditSpikes,
    summary: {
      totalPageviews: livePageviews + legacyPageviewsTotal,
      livePageviews,
      legacyPageviews: legacyPageviewsTotal,
      totalVisitors: liveTotalVisitors + legacyVisitorsTotal,
      liveVisitors: liveTotalVisitors,
      legacyVisitors: legacyVisitorsTotal,
      cardImpressions: liveCardImpressions,
      workViews: liveWorkViews,
      printIntents: livePrintIntents,
      setImpressions: liveSetImpressions,
      setAdds: liveSetAdds,
      wallShares: liveWallShares,
      roomSwitches: liveRoomSwitches,
      langEs: liveEs + legacyEsCount,
      langEn: liveEn + legacyEnCount,
    },
    dailySeries,
    works: worksRows,
    curatedSets,
    mockupRooms,
    categories,
    topPaths,
    countries,
    referrers,
    devices: {
      mobile: devMobile,
      desktop: devDesktop,
      unknown: devUnknown,
    },
  };
}
