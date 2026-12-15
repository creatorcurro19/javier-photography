import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import legacySlotsData from "@/data/pinterest-legacy-slots.json";
import publishedLedgerData from "@/data/pinterest-published.json";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { SITE_URL } from "@/lib/metadata";
import { getAllPhotos, getPhotosByCategory, PHOTO_CATEGORIES } from "@/lib/photos";
import { CATEGORY_METADATA, type Photo, type PhotoCategory } from "@/types/photo";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeCdataHtmlText(value: string): string {
  return value
    .replace(/]]>/g, "]]&gt;")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeCdataHtmlAttr(value: string): string {
  return escapeCdataHtmlText(value).replace(/"/g, "&quot;");
}

const PIN_KEYWORDS_BY_CAT: Record<PhotoCategory, string> = {
  "fauna-naturaleza": "Wildlife Fine Art Print · 600mm Natural Light Wall Art",
  "paisajes-documental": "Volcanic & Desert Landscape Fine Art Print · Wall Art",
  "coches-rally": "Classic Rally & Vintage Motorsport Fine Art Print · Wall Art",
  "arquitectura-urbana": "Architecture & Heritage Fine Art Print · Wall Art",
  "viajes-cultura": "Documentary & Craft Fine Art Photography Print · Wall Art",
};

export const dynamic = "force-dynamic";

// Calendario de goteo determinista (desde 3 dic 2026) para publicar bloques diarios
// suaves (2 obras/día por categoría tras el lote inicial) dentro de la ventana de 24 h.
const DAY_0_START_UTC = Date.UTC(2026, 11, 3, 16, 40, 0);
const NEXT_DAY_BASE_UTC = Date.UTC(2026, 11, 3, 21, 0, 0);
const ONE_DAY_MS = 86_400_000;
const RETENTION_WINDOW_MS = 7 * ONE_DAY_MS;

type ScheduledEntry = { raw: Photo; pubTs: number };

type LockedPinSnapshot = {
  slug: string;
  title: string;
  description: string;
  pubDateIso: string;
  imgWidth: number;
  imgHeight: number;
};

type PublishedLedger = {
  crossBoardOwners?: Record<string, string>;
  retiredByCategory?: Record<string, string[]>;
  fallbackAnchorByCategory?: Record<string, string>;
  lockedPinSnapshots?: Record<string, LockedPinSnapshot>;
};

const PUBLISHED_LEDGER = publishedLedgerData as PublishedLedger;

// Fechas fijas históricas o diferidas:
// - vc-28: superó el antiguo baseline=23 el 7 dic (ya fijado en Pinterest, congelado para ?all=1).
// - vc-37: omitido el 5 dic en Documentary & Travel (0 pines en Pinterest); programado una sola vez
//   el 15 dic a las 21:00 UTC sin reactivar el archivo antiguo.
const FIXED_LEGACY_PUB_OVERRIDES: Record<string, Record<string, number>> = {
  "viajes-cultura": {
    "vc-28": Date.UTC(2026, 11, 7, 12, 0, 0),
    "vc-37": Date.UTC(2026, 11, 15, 21, 0, 0),
  },
};

/**
 * Selecciona los ítems activos del canal:
 * - En tableros por categoría (modo normal), excluye obras ya fijadas o movidas desde otro tablero
 *   y limita el canal a una ventana deslizante de 7 días para impedir re-ingestas tras futuros deploys.
 * - Si no hay obras en ventana, mantiene un único Pin moderno ancla (sin servir nunca un RSS vacío).
 */
function selectFeedEntries(params: {
  entries: ScheduledEntry[];
  normalized: string;
  isBoardFeed: boolean;
  forceAll: boolean;
  nowMs: number;
}): ScheduledEntry[] {
  const { entries, normalized, isBoardFeed, forceAll, nowMs } = params;
  if (forceAll) {
    return [...entries].sort((a, b) => b.pubTs - a.pubTs);
  }

  const released = entries
    .filter((entry) => entry.pubTs <= nowMs)
    .sort((a, b) => b.pubTs - a.pubTs);

  if (!isBoardFeed) {
    return released;
  }

  const retiredIds = new Set(PUBLISHED_LEDGER.retiredByCategory?.[normalized] ?? []);
  const unretired = released.filter((entry) => !retiredIds.has(entry.raw.id));
  const minWindowTs = nowMs - RETENTION_WINDOW_MS;
  const activeWindow = unretired.filter((entry) => entry.pubTs >= minWindowTs);
  if (activeWindow.length > 0) {
    return activeWindow;
  }

  if (unretired.length > 0) {
    return [unretired[0]];
  }

  const fallbackId = PUBLISHED_LEDGER.fallbackAnchorByCategory?.[normalized];
  if (!fallbackId) {
    return [];
  }
  const fallbackEntry = released.find((entry) => entry.raw.id === fallbackId);
  return fallbackEntry ? [fallbackEntry] : [];
}

/** Construye un `<item>` RSS 2.0 + Media RSS congelando texto e imagen si existe snapshot verificado. */
function buildRssItemXml(entry: ScheduledEntry, useRawImages: boolean): string {
  const { raw, pubTs } = entry;
  const snapshot = !useRawImages
    ? PUBLISHED_LEDGER.lockedPinSnapshots?.[raw.id]
    : undefined;

  if (snapshot) {
    return buildItemEnvelope({
      url: `${SITE_URL}/en/portfolio/${snapshot.slug}`,
      imgUrl: `${SITE_URL}/api/pin-image/${snapshot.slug}?lang=en`,
      imgType: "image/jpeg",
      imgWidth: snapshot.imgWidth,
      imgHeight: snapshot.imgHeight,
      estLength: "380000",
      pinTitle: snapshot.title,
      pinDesc: snapshot.description,
      pubTs,
    });
  }

  const photo = getLocalizedPhoto(raw, "en");
  const isLandscape = photo.width > photo.height;
  const imgWidth = useRawImages
    ? photo.width
    : isLandscape
      ? 1000
      : Math.min(1200, photo.width || 1200);
  const imgHeight = useRawImages
    ? photo.height
    : isLandscape
      ? 1250
      : Math.round((imgWidth * (photo.height || 1800)) / (photo.width || 1200));
  const loc = photo.location
    ? `${photo.location}${photo.country && !photo.location.includes(photo.country) ? `, ${photo.country}` : ""}`
    : "Tenerife, Canary Islands";
  const suffix = PIN_KEYWORDS_BY_CAT[photo.category];
  const editionTotal = photo.pricing?.editionTotal ?? 25;
  const pinTitle = photo.prints
    ? `${photo.title} — ${suffix}`
    : `${photo.title} — ${CATEGORY_METADATA[photo.category].titleEn} Photography | JARAL`;
  const pinDesc = photo.prints
    ? `${photo.description} Photographed in ${loc} (${photo.camera} · ${photo.focalLength}). Limited edition of ${editionTotal} printed on professional archival Fine Art paper. Insured worldwide & US shipping. Use code COLLECTOR10 for 10% off your first print at JARAL.`
    : `${photo.description} Photographed in ${loc} (${photo.camera} · ${photo.focalLength}). Original motorsport & documentary photography archive by Javier Espinosa (JARAL) — collector print inquiries & editorial licensing available at jaraleditions.com.`;

  return buildItemEnvelope({
    url: `${SITE_URL}/en/portfolio/${photo.slug}`,
    imgUrl: useRawImages
      ? `${SITE_URL}${photo.image}`
      : `${SITE_URL}/api/pin-image/${photo.slug}?lang=en`,
    imgType: "image/jpeg",
    imgWidth,
    imgHeight,
    estLength: useRawImages ? "1500000" : "380000",
    pinTitle,
    pinDesc,
    pubTs,
  });
}

function buildItemEnvelope(params: {
  url: string;
  imgUrl: string;
  imgType: string;
  imgWidth: number;
  imgHeight: number;
  estLength: string;
  pinTitle: string;
  pinDesc: string;
  pubTs: number;
}): string {
  const { url, imgUrl, imgType, imgWidth, imgHeight, estLength, pinTitle, pinDesc, pubTs } =
    params;
  return `    <item>
      <title>${escapeXml(pinTitle)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${new Date(pubTs).toUTCString()}</pubDate>
      <description><![CDATA[<p><img src="${imgUrl}" alt="${escapeCdataHtmlAttr(pinTitle)}" /></p><p>${escapeCdataHtmlText(pinDesc)}</p>]]></description>
      <enclosure url="${escapeXml(imgUrl)}" type="${imgType}" length="${estLength}" />
      <media:content url="${escapeXml(imgUrl)}" type="${imgType}" medium="image" width="${imgWidth}" height="${imgHeight}">
        <media:title>${escapeXml(pinTitle)}</media:title>
        <media:description>${escapeXml(pinDesc)}</media:description>
      </media:content>
    </item>`;
}

function parseStartDayUtc(
  raw: string | null
): { day0Start: number; nextDayBase: number } | null {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) return null;
  const [y, m, d] = raw.trim().split("-").map(Number);
  const ts = Date.UTC(y, m - 1, d, 0, 5, 0);
  if (!Number.isFinite(ts)) return null;
  const verify = new Date(ts);
  if (
    verify.getUTCFullYear() !== y ||
    verify.getUTCMonth() !== m - 1 ||
    verify.getUTCDate() !== d
  ) {
    return null;
  }
  return {
    day0Start: ts,
    nextDayBase: Date.UTC(y, m - 1, d, 21, 0, 0),
  };
}

function getScheduledTimestamp(params: {
  fromEnd: number;
  day0Batch: number;
  batchSize: number;
  forceAll: boolean;
  day0Start: number;
  nextDayBase: number;
}): number {
  const { fromEnd, day0Batch, batchSize, forceAll, day0Start, nextDayBase } = params;
  // Ninguna rama depende nunca de Date.now(): cada slot produce siempre la misma fecha UTC
  // inmutable para evitar re-publicaciones duplicadas en el crawler de Pinterest.
  if (forceAll) {
    return day0Start + fromEnd * 60_000;
  }
  if (fromEnd < day0Batch) {
    const intervalMs = day0Batch > 8 ? 300_000 : 600_000;
    return day0Start + fromEnd * intervalMs;
  }
  const remaining = fromEnd - day0Batch;
  const day = 1 + Math.floor(remaining / batchSize);
  const slot = remaining % batchSize;
  const intervalMs = batchSize > 8 ? 300_000 : 600_000;
  return nextDayBase + day * ONE_DAY_MS + slot * intervalMs;
}

/**
 * Feeds RSS 2.0 + Media RSS en inglés optimizados para Pinterest Business Auto-Publish:
 * - /pinterest-rss/all.xml (obras Fine Art disponibles · sin coches-rally)
 * - /pinterest-rss/prints.xml (láminas disponibles para compra directa)
 * - /pinterest-rss/fauna-naturaleza.xml
 * - /pinterest-rss/paisajes-documental.xml
 * - /pinterest-rss/arquitectura-urbana.xml
 * - /pinterest-rss/viajes-cultura.xml
 * - /pinterest-rss/coches-rally.xml
 *
 * Por defecto libera 2 obras nuevas al día por categoría (8/día en all/prints)
 * dentro de la ventana de 24 h. Soporta:
 * - ?start=YYYY-MM-DD (fecha de inicio si conectas un tablero días después)
 * - ?rate=N (pines por día, 1..50)
 * - ?all=1 (incluye toda la categoría dentro de la ventana actual)
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ category: string }> }
) {
  const { category: rawParam } = await context.params;
  const normalized = rawParam.replace(/\.xml$/i, "").toLowerCase();
  const { searchParams } = new URL(request.url);
  const forceAll = searchParams.get("all") === "1";
  const useRawImages = searchParams.get("raw") === "1";
  const startWindow = parseStartDayUtc(searchParams.get("start"));
  const rateRaw = Number(searchParams.get("rate"));
  const hasCustomRate = Number.isFinite(rateRaw) && rateRaw >= 1;

  const isAll = normalized === "all";
  const isPrints = normalized === "prints";
  const isValidCategory = (PHOTO_CATEGORIES as readonly string[]).includes(normalized);

  if (!isAll && !isPrints && !isValidCategory) {
    return NextResponse.json({ error: "Feed category not found." }, { status: 404 });
  }

  const rawPhotosPool = isAll
    ? getAllPhotos().filter((p) => p.category !== "coches-rally")
    : isPrints
      ? getAllPhotos().filter((p) => p.prints)
      : getPhotosByCategory(normalized as PhotoCategory);

  const crossBoardOwners = PUBLISHED_LEDGER.crossBoardOwners ?? {};
  const rawPhotos = rawPhotosPool.filter((p) => {
    if (!p.prints && !p.licensing) return false;
    if (
      !isAll &&
      !isPrints &&
      crossBoardOwners[p.id] &&
      crossBoardOwners[p.id] !== normalized
    ) {
      return false;
    }
    return true;
  });

  const nowMs = Date.now();
  const defaultBatch = isAll || isPrints ? 8 : 2;
  const batchSize = hasCustomRate
    ? Math.min(Math.trunc(rateRaw), 50)
    : defaultBatch;
  const day0Batch =
    !startWindow && !hasCustomRate && !isAll && !isPrints ? 4 : batchSize;
  const day0Start = startWindow?.day0Start ?? DAY_0_START_UTC;
  const nextDayBase = startWindow?.nextDayBase ?? NEXT_DAY_BASE_UTC;

  const legacyPhotos = rawPhotos
    .filter((raw) => {
      if (!raw.createdAt) return true;
      return !Number.isFinite(Date.parse(raw.createdAt));
    })
    .sort((a, b) => a.id.localeCompare(b.id));
  const feedSlots = (legacySlotsData as Record<string, Record<string, number>>)[normalized] ?? {};
  const feedOverrides = FIXED_LEGACY_PUB_OVERRIDES[normalized] ?? {};
  const slotValues = Object.values(feedSlots);
  let nextMissingSlot = slotValues.length > 0 ? Math.max(...slotValues) + 1 : 0;

  const createdEntries = rawPhotos
    .filter((raw) => Boolean(raw.createdAt && Number.isFinite(Date.parse(raw.createdAt))))
    .map((raw, idx) => ({
      raw,
      pubTs: forceAll
        ? day0Start + (legacyPhotos.length + idx) * 60_000
        : Date.parse(raw.createdAt as string),
    }));

  const legacyEntries = legacyPhotos.map((raw) => {
    const pinnedSlot = feedSlots[raw.id];
    const fromEnd = typeof pinnedSlot === "number" ? pinnedSlot : nextMissingSlot++;
    const overrideTs =
      !forceAll && !startWindow && !hasCustomRate ? feedOverrides[raw.id] : undefined;
    const pubTs =
      typeof overrideTs === "number"
        ? overrideTs
        : getScheduledTimestamp({
            fromEnd,
            day0Batch,
            batchSize,
            forceAll,
            day0Start,
            nextDayBase,
          });
    return { raw, pubTs };
  });

  const releasedEntries = selectFeedEntries({
    entries: [...createdEntries, ...legacyEntries],
    normalized,
    isBoardFeed: !isAll && !isPrints,
    forceAll,
    nowMs,
  });

  const feedTitle = isAll
    ? "JARAL — Limited Edition Fine Art Photography Prints"
    : isPrints
      ? "JARAL — Shop Limited Edition Fine Art Prints"
      : `JARAL — ${CATEGORY_METADATA[normalized as PhotoCategory].titleEn} Fine Art Prints`;
  const feedLink =
    isAll || isPrints
      ? `${SITE_URL}/en/prints`
      : `${SITE_URL}/en/portfolio/${normalized}`;
  const queryStr = searchParams.toString();
  const selfUrl = `${SITE_URL}/pinterest-rss/${normalized}.xml${queryStr ? `?${queryStr}` : ""}`;
  const lastBuildDate = new Date(
    releasedEntries[0]?.pubTs ?? day0Start
  ).toUTCString();

  const itemsXml = releasedEntries
    .map((entry) => buildRssItemXml(entry, useRawImages))
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
     xmlns:atom="http://www.w3.org/2005/Atom"
     xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(feedTitle)}</title>
    <link>${escapeXml(feedLink)}</link>
    <description>Limited-edition Fine Art photography prints by Javier Espinosa (JARAL) on professional archival Fine Art paper, shipped insured to the US &amp; worldwide.</description>
    <language>en-US</language>
    <ttl>60</ttl>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  const etag = `"rss-${createHash("sha256").update(rss).digest("base64url").slice(0, 24)}"`;
  const headers = {
    "Content-Type": "application/xml; charset=utf-8",
    ETag: etag,
    "Last-Modified": lastBuildDate,
    "Cache-Control": "public, max-age=600, s-maxage=600",
  };
  const ifNoneMatch = request.headers.get("if-none-match");
  if (ifNoneMatch) {
    const tags = ifNoneMatch.split(",").map((t) => t.trim().replace(/^W\//, ""));
    if (tags.includes("*") || tags.includes(etag)) {
      return new Response(null, { status: 304, headers });
    }
  }

  return new Response(rss, { headers });
}
