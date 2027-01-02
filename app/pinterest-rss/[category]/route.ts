import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import {
  getEditorialPinsForBoard,
  type EditorialPinSpec,
} from "@/data/pinterest-editorial";
import legacySlotsData from "@/data/pinterest-legacy-slots.json";
import publishedLedgerData from "@/data/pinterest-published.json";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { SITE_URL } from "@/lib/metadata";
import {
  getAllPhotos,
  getPhotoBySlug,
  getPhotosByCategory,
  PHOTO_CATEGORIES,
} from "@/lib/photos";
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

const TITLE_VARIANTS_BY_CAT: Record<PhotoCategory, string[]> = {
  "fauna-naturaleza": [
    "Wildlife Wall Art Print",
    "Bird & Nature Fine Art Print",
    "Minimalist Wildlife Wall Decor",
    "Nature Photography Wall Print",
    "Fine Art Bird Wall Poster",
  ],
  "paisajes-documental": [
    "Volcanic & Desert Wall Art Print",
    "Minimalist Landscape Wall Art",
    "Modern Living Room Landscape Print",
    "Earth Tone Landscape Wall Decor",
    "Coastal & Mountain Fine Art Print",
  ],
  "coches-rally": [
    "Classic Rally Car Wall Art Poster",
    "Vintage Motorsport Photography Print",
    "Historic Rally Car Garage Art",
    "Classic Racing Wall Print",
    "Retro Rally Car Fine Art Poster",
  ],
  "arquitectura-urbana": [
    "Minimalist Architecture Wall Art Print",
    "Warm Neutral Interior Wall Art",
    "Mediterranean Architecture Print",
    "Light & Shadow Fine Art Wall Decor",
    "Modern Archival Architecture Print",
  ],
  "viajes-cultura": [
    "Morocco & Spain Travel Wall Art Print",
    "Warm Earth Tone Travel Print",
    "Documentary Fine Art Wall Decor",
    "Modern Travel Photography Wall Art",
    "Editorial Culture Wall Art Print",
  ],
};

function stableIdHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const dynamic = "force-dynamic";

// Calendario de goteo determinista (desde 3 dic 2026) para publicar bloques diarios
// suaves (2 obras/día por categoría tras el lote inicial) dentro de la ventana de 24 h.
const DAY_0_START_UTC = Date.UTC(2026, 11, 3, 16, 40, 0);
const NEXT_DAY_BASE_UTC = Date.UTC(2026, 11, 3, 21, 0, 0);
const ONE_DAY_MS = 86_400_000;
const RETENTION_WINDOW_MS = 7 * ONE_DAY_MS;

type ScheduledEntry =
  | { kind: "photo"; id: string; raw: Photo; pubTs: number }
  | { kind: "editorial"; id: string; spec: EditorialPinSpec; pubTs: number };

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
  const unretired = released.filter((entry) => !retiredIds.has(entry.id));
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
  const fallbackEntry = released.find((entry) => entry.id === fallbackId);
  return fallbackEntry ? [fallbackEntry] : [];
}

function computeCleanPinDimensions(width?: number, height?: number): {
  imgWidth: number;
  imgHeight: number;
} {
  const srcW = width && width > 0 ? width : 1200;
  const srcH = height && height > 0 ? height : 1800;
  const scale = Math.min(1, 1400 / srcW);
  return {
    imgWidth: Math.round(srcW * scale),
    imgHeight: Math.round(srcH * scale),
  };
}

/** Construye un `<item>` RSS 2.0 + Media RSS congelando texto e imagen si existe snapshot verificado. */
function buildRssItemXml(entry: ScheduledEntry, useRawImages: boolean): string {
  if (entry.kind === "editorial") {
    const { spec, pubTs } = entry;
    const basePhoto = getPhotoBySlug(spec.photoSlug);
    const { imgWidth, imgHeight } = computeCleanPinDimensions(
      basePhoto?.width,
      basePhoto?.height
    );
    return buildItemEnvelope({
      url: `${SITE_URL}${spec.targetPath}`,
      imgUrl: `${SITE_URL}/api/pin-image/${spec.imageSlug}?clean=1`,
      imgType: "image/jpeg",
      imgWidth,
      imgHeight,
      estLength: "480000",
      pinTitle: spec.pinTitle,
      pinDesc: spec.pinDescription,
      pubTs,
    });
  }

  const { raw, pubTs } = entry;
  const snapshot = !useRawImages
    ? PUBLISHED_LEDGER.lockedPinSnapshots?.[raw.id]
    : undefined;

  if (snapshot) {
    const isLegacySnapshot =
      Date.parse(snapshot.pubDateIso) <= Date.parse("2026-12-17T23:59:59.999Z");
    return buildItemEnvelope({
      url: `${SITE_URL}/en/portfolio/${snapshot.slug}`,
      imgUrl: isLegacySnapshot
        ? `${SITE_URL}/api/pin-image/${snapshot.slug}?legacy=1`
        : `${SITE_URL}/api/pin-image/${snapshot.slug}?clean=1`,
      imgType: "image/jpeg",
      imgWidth: snapshot.imgWidth,
      imgHeight: snapshot.imgHeight,
      estLength: isLegacySnapshot ? "380000" : "480000",
      pinTitle: snapshot.title,
      pinDesc: snapshot.description,
      pubTs,
    });
  }

  const photo = getLocalizedPhoto(raw, "en");
  const cleanDims = computeCleanPinDimensions(photo.width, photo.height);
  const imgWidth = useRawImages ? photo.width : cleanDims.imgWidth;
  const imgHeight = useRawImages ? photo.height : cleanDims.imgHeight;
  const loc = photo.location
    ? `${photo.location}${photo.country && !photo.location.includes(photo.country) ? `, ${photo.country}` : ""}`
    : "Tenerife, Canary Islands";
  const locShort = photo.country || photo.location || "Spain";
  const h = stableIdHash(raw.id);
  const titlePool = TITLE_VARIANTS_BY_CAT[photo.category];
  const titleSuffix = titlePool[h % titlePool.length];
  const editionTotal = photo.pricing?.editionTotal ?? 25;

  const pinTitle = photo.prints
    ? h % 2 === 0
      ? `${photo.title} — ${titleSuffix}`
      : `${photo.title} · ${titleSuffix} (${locShort})`
    : `${photo.title} — ${CATEGORY_METADATA[photo.category].titleEn} Photography`;

  const storyLead = photo.story?.trim() ? `${photo.story.trim()} ` : "";
  const descVariants = photo.prints
    ? [
        `${photo.description} ${storyLead}Wall art print photographed in ${loc} (${photo.focalLength}), printed to order in a numbered edition of ${editionTotal} on matte archival cotton paper.`,
        `Wall art idea for calm modern living rooms and bedrooms: ${photo.description} Photographed on location in ${loc} (${photo.camera}). Numbered fine art print edition of ${editionTotal} by Javier Espinosa.`,
        `${photo.description} Captured in ${loc} (${photo.year}). Available as an unframed museum-grade cotton wall print in a limited run of ${editionTotal}, shipped safely in a rigid tube worldwide.`,
        `Minimalist home decor print — ${photo.title}: ${photo.description} ${storyLead}Matte archival pigment wall print from a numbered edition of ${editionTotal}.`,
        `Fine art photography wall decor from ${loc} (${photo.camera} · ${photo.focalLength}): ${photo.description} Printed on acid-free matte cotton paper in a numbered edition of ${editionTotal}.`,
      ]
    : [
        `${photo.description} ${storyLead}Archive photograph captured in ${loc} (${photo.camera} · ${photo.focalLength}).`,
        `${photo.description} Field frame from ${loc} (${photo.year}), available for editorial print or licensing inquiries through JARAL.`,
      ];
  const pinDesc = descVariants[h % descVariants.length];

  return buildItemEnvelope({
    url: `${SITE_URL}/en/portfolio/${photo.slug}`,
    imgUrl: useRawImages
      ? `${SITE_URL}${photo.image}`
      : `${SITE_URL}/api/pin-image/${photo.slug}?clean=1`,
    imgType: "image/jpeg",
    imgWidth,
    imgHeight,
    estLength: useRawImages ? "1500000" : "480000",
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

  const createdEntries: ScheduledEntry[] = rawPhotos
    .filter((raw) => Boolean(raw.createdAt && Number.isFinite(Date.parse(raw.createdAt))))
    .map((raw, idx) => ({
      kind: "photo" as const,
      id: raw.id,
      raw,
      pubTs: forceAll
        ? day0Start + (legacyPhotos.length + idx) * 60_000
        : Date.parse(raw.createdAt as string),
    }));

  const legacyEntries: ScheduledEntry[] = legacyPhotos.map((raw) => {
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
    return { kind: "photo" as const, id: raw.id, raw, pubTs };
  });

  const isBoardFeed = !isAll && !isPrints;
  const editorialEntries: ScheduledEntry[] = isBoardFeed && !useRawImages
    ? getEditorialPinsForBoard(normalized).map((spec, idx) => ({
        kind: "editorial" as const,
        id: spec.id,
        spec,
        pubTs: forceAll
          ? day0Start + (legacyPhotos.length + createdEntries.length + idx) * 60_000
          : Date.parse(spec.pubDateIso),
      }))
    : [];

  const releasedEntries = selectFeedEntries({
    entries: [...createdEntries, ...legacyEntries, ...editorialEntries],
    normalized,
    isBoardFeed,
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
    <description>Natural-light Morocco (Sahara &amp; Marrakech), wildlife, volcanic landscape, and architecture photographs by Javier Espinosa (JARAL). Matte archival cotton prints shipped unframed worldwide.</description>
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
