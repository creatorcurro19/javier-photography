import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import type { SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { getPhotoBySlug } from "@/lib/photos";
import type { Photo } from "@/types/photo";

export const runtime = "nodejs";

const CANVAS_W = 1000;
const CANVAS_H = 1500;
const LEGACY_W = 1000;
const LEGACY_H = 1250;

type RoomKey =
  | "oscuro"
  | "nordico"
  | "terracota"
  | "travertino"
  | "roble"
  | "dormitorio";

type FrameVariant = "oak" | "dark";

interface RoomPreset {
  key: RoomKey;
  file: string;
  frameVariant: FrameVariant;
  frameBottomMax: number;
  maxFrameW: number;
  overlineColor: string;
  titleColor: string;
  metaColor: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
}

const ROOM_PRESETS: Record<RoomKey, RoomPreset> = {
  oscuro: {
    key: "oscuro",
    file: "oscuro.jpg",
    frameVariant: "oak",
    frameBottomMax: 1020,
    maxFrameW: 840,
    overlineColor: "#D2B892",
    titleColor: "#F4F0E8",
    metaColor: "rgba(235, 229, 218, 0.80)",
    pillBg: "rgba(20, 18, 17, 0.82)",
    pillBorder: "rgba(244, 240, 232, 0.20)",
    pillText: "#F4F0E8",
  },
  nordico: {
    key: "nordico",
    file: "nordico.jpg",
    frameVariant: "dark",
    frameBottomMax: 985,
    maxFrameW: 840,
    overlineColor: "#7F643E",
    titleColor: "#1D1B18",
    metaColor: "#534D45",
    pillBg: "rgba(246, 242, 234, 0.90)",
    pillBorder: "rgba(29, 27, 24, 0.16)",
    pillText: "#1D1B18",
  },
  terracota: {
    key: "terracota",
    file: "terracota.jpg",
    frameVariant: "dark",
    frameBottomMax: 1015,
    maxFrameW: 820,
    overlineColor: "#5E371C",
    titleColor: "#1E1510",
    metaColor: "#443125",
    pillBg: "rgba(246, 241, 233, 0.90)",
    pillBorder: "rgba(30, 21, 16, 0.16)",
    pillText: "#1E1510",
  },
  travertino: {
    key: "travertino",
    file: "travertino.jpg",
    frameVariant: "oak",
    frameBottomMax: 1030,
    maxFrameW: 840,
    overlineColor: "#754F2D",
    titleColor: "#1F1915",
    metaColor: "#4F4236",
    pillBg: "rgba(246, 242, 234, 0.90)",
    pillBorder: "rgba(31, 25, 21, 0.16)",
    pillText: "#1F1915",
  },
  roble: {
    key: "roble",
    file: "roble.jpg",
    frameVariant: "dark",
    frameBottomMax: 950,
    maxFrameW: 820,
    overlineColor: "#6E522E",
    titleColor: "#1E1C18",
    metaColor: "#4B453C",
    pillBg: "rgba(246, 242, 234, 0.90)",
    pillBorder: "rgba(30, 28, 24, 0.16)",
    pillText: "#1E1C18",
  },
  dormitorio: {
    key: "dormitorio",
    file: "dormitorio.jpg",
    frameVariant: "oak",
    frameBottomMax: 925,
    maxFrameW: 820,
    overlineColor: "#6E5536",
    titleColor: "#211E1A",
    metaColor: "#4E483F",
    pillBg: "rgba(246, 242, 234, 0.90)",
    pillBorder: "rgba(33, 30, 26, 0.16)",
    pillText: "#211E1A",
  },
};

const LANDSCAPE_ROTATION: RoomKey[] = [
  "oscuro",
  "nordico",
  "terracota",
  "travertino",
  "roble",
  "dormitorio",
];

const PORTRAIT_ROTATION: RoomKey[] = [
  "travertino",
  "oscuro",
  "nordico",
  "terracota",
];

const RALLY_ROTATION: RoomKey[] = [
  "oscuro",
  "roble",
  "travertino",
  "nordico",
];

let cachedFonts: { cormorant: Buffer; dmSans: Buffer } | null = null;
const cachedRooms = new Map<RoomKey, Buffer>();

function loadFonts(): { cormorant: Buffer; dmSans: Buffer } {
  if (cachedFonts) return cachedFonts;
  const fontsDir = path.join(process.cwd(), "app", "fonts");
  cachedFonts = {
    cormorant: fs.readFileSync(path.join(fontsDir, "cormorant-garamond-400.ttf")),
    dmSans: fs.readFileSync(path.join(fontsDir, "dm-sans-500.ttf")),
  };
  return cachedFonts;
}

function loadRoomBuffer(preset: RoomPreset): Buffer {
  const existing = cachedRooms.get(preset.key);
  if (existing) return existing;
  const filePath = path.join(
    process.cwd(),
    "public",
    "images",
    "mockups",
    "pins",
    preset.file
  );
  const buf = fs.readFileSync(filePath);
  cachedRooms.set(preset.key, buf);
  return buf;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function chooseRoomForWork(raw: Photo, overrideKey: string | null): RoomPreset {
  if (overrideKey && overrideKey in ROOM_PRESETS) {
    return ROOM_PRESETS[overrideKey as RoomKey];
  }

  const isPortrait = raw.height > raw.width;
  const idNumMatch = raw.id.match(/-(\d+)$/);
  const seqNum = idNumMatch ? Number.parseInt(idNumMatch[1], 10) : hashString(raw.slug);

  if (isPortrait) {
    const idx = seqNum % PORTRAIT_ROTATION.length;
    return ROOM_PRESETS[PORTRAIT_ROTATION[idx]];
  }

  if (raw.category === "coches-rally") {
    const idx = seqNum % RALLY_ROTATION.length;
    return ROOM_PRESETS[RALLY_ROTATION[idx]];
  }

  // fn-43 already has a manual dark-room pin published separately; keep its scheduled slot bright
  if (raw.id === "fn-43") {
    return ROOM_PRESETS.nordico;
  }

  const idx = seqNum % LANDSCAPE_ROTATION.length;
  return ROOM_PRESETS[LANDSCAPE_ROTATION[idx]];
}

async function readSourcePhotoBuffer(
  photo: Photo,
  origin: string
): Promise<Buffer> {
  const relPath = photo.image.replace(/^\/+/, "");
  const localPath = path.join(process.cwd(), "public", relPath);
  if (fs.existsSync(localPath)) {
    return fs.readFileSync(localPath);
  }

  const imgRes = await fetch(`${origin}${photo.image}`, {
    headers: { Accept: "image/*" },
  });
  if (!imgRes.ok) {
    throw new Error(`No se pudo cargar ${photo.image} (${imgRes.status})`);
  }
  return Buffer.from(await imgRes.arrayBuffer());
}

function computeFrameGeometry(photoW: number, photoH: number, room: RoomPreset) {
  const isPortrait = photoH > photoW;
  const framePx = isPortrait ? 13 : 15;
  const matPx = isPortrait ? 38 : 44;
  const chrome = framePx + matPx;

  const zoneTop = 258;
  const zoneBottom = room.frameBottomMax;
  const availW = room.maxFrameW;
  const availH = zoneBottom - zoneTop;

  const maxArtW = Math.max(240, availW - chrome * 2);
  const maxArtH = Math.max(240, availH - chrome * 2);
  const scale = Math.min(maxArtW / Math.max(1, photoW), maxArtH / Math.max(1, photoH));

  const artW = Math.round(photoW * scale);
  const artH = Math.round(photoH * scale);
  const matW = artW + matPx * 2;
  const matH = artH + matPx * 2;
  const outerW = matW + framePx * 2;
  const outerH = matH + framePx * 2;

  const outerX = Math.round((CANVAS_W - outerW) / 2);
  const freeH = Math.max(0, availH - outerH);
  const outerY = zoneTop + Math.round(freeH * 0.54);

  const matX = outerX + framePx;
  const matY = outerY + framePx;
  const artX = matX + matPx;
  const artY = matY + matPx;

  return {
    outerX,
    outerY,
    outerW,
    outerH,
    matX,
    matY,
    matW,
    matH,
    artX,
    artY,
    artW,
    artH,
  };
}

function buildFrameAndShadowSvg(
  geom: ReturnType<typeof computeFrameGeometry>,
  variant: FrameVariant
): Buffer {
  const { outerX, outerY, outerW, outerH, matX, matY, matW, matH, artX, artY, artW, artH } =
    geom;

  const isOak = variant === "oak";
  const frameStops = isOak
    ? `<stop offset="0%" stop-color="#CDA675" />
       <stop offset="48%" stop-color="#B08451" />
       <stop offset="100%" stop-color="#876034" />`
    : `<stop offset="0%" stop-color="#2E2A27" />
       <stop offset="50%" stop-color="#1E1C1A" />
       <stop offset="100%" stop-color="#131110" />`;

  const outerRimStroke = isOak
    ? "rgba(255, 248, 236, 0.28)"
    : "rgba(255, 255, 255, 0.14)";
  const innerRabbetStroke = isOak
    ? "rgba(38, 24, 12, 0.45)"
    : "rgba(0, 0, 0, 0.65)";

  const svg = `<svg width="${CANVAS_W}" height="${CANVAS_H}" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="wallAmbient" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="22" />
    </filter>
    <filter id="wallContact" x="-15%" y="-15%" width="130%" height="130%">
      <feGaussianBlur stdDeviation="7" />
    </filter>
    <linearGradient id="frameGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      ${frameStops}
    </linearGradient>
  </defs>

  <!-- Soft wall depth shadows -->
  <rect x="${outerX}" y="${outerY + 22}" width="${outerW}" height="${outerH}" rx="2" fill="rgba(12, 10, 8, 0.30)" filter="url(#wallAmbient)" />
  <rect x="${outerX}" y="${outerY + 7}" width="${outerW}" height="${outerH}" rx="2" fill="rgba(12, 10, 8, 0.28)" filter="url(#wallContact)" />

  <!-- Outer wooden/charcoal moulding -->
  <rect x="${outerX}" y="${outerY}" width="${outerW}" height="${outerH}" rx="2" fill="url(#frameGrad)" />
  <rect x="${outerX + 0.5}" y="${outerY + 0.5}" width="${outerW - 1}" height="${outerH - 1}" rx="1.5" fill="none" stroke="${outerRimStroke}" stroke-width="1" />

  <!-- Archival museum mat -->
  <rect x="${matX}" y="${matY}" width="${matW}" height="${matH}" fill="#F6F2EA" />
  <rect x="${matX + 0.5}" y="${matY + 0.5}" width="${matW - 1}" height="${matH - 1}" fill="none" stroke="${innerRabbetStroke}" stroke-width="1.2" />

  <!-- Beveled inner window edge -->
  <rect x="${artX - 2}" y="${artY - 2}" width="${artW + 4}" height="${artH + 4}" fill="#E4DDD0" />
  <rect x="${artX - 1}" y="${artY - 1}" width="${artW + 2}" height="${artH + 2}" fill="none" stroke="rgba(45, 38, 30, 0.24)" stroke-width="1" />
</svg>`;

  return Buffer.from(svg);
}

async function renderMockupTypographyOverlay(
  photo: Photo,
  room: RoomPreset,
  lang: SiteLang
): Promise<Buffer> {
  const fonts = loadFonts();
  const isEn = lang === "en";
  const editionTotal = photo.pricing?.editionTotal ?? 20;

  const overlineText = photo.prints
    ? isEn
      ? `FINE ART PRINT  ·  EDITION OF ${editionTotal}`
      : `LÁMINA FINE ART  ·  EDICIÓN DE ${editionTotal}`
    : isEn
      ? `PHOTOGRAPHIC ARCHIVE  ·  ${photo.year}`
      : `ARCHIVO FOTOGRÁFICO  ·  ${photo.year}`;

  const locationStr = photo.location || photo.country || "";
  const paperLabel = isEn ? "Archival Cotton Paper" : "Papel Algodón de Museo";
  const metaText = locationStr ? `${locationStr}  ·  ${paperLabel}` : paperLabel;

  const titleSize =
    photo.title.length > 30 ? 44 : photo.title.length > 23 ? 50 : 56;

  const overlayResponse = new ImageResponse(
    (
      <div
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "center",
          position: "relative",
          backgroundColor: "transparent",
          paddingTop: 52,
          paddingBottom: 38,
          paddingLeft: 56,
          paddingRight: 56,
        }}
      >
        {/* Top architectural gallery header */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              fontFamily: "DMSans",
              fontSize: 13,
              fontWeight: 500,
              letterSpacing: "0.24em",
              color: room.overlineColor,
              textTransform: "uppercase",
              marginBottom: 12,
            }}
          >
            {overlineText}
          </div>

          <div
            style={{
              fontFamily: "Cormorant",
              fontSize: titleSize,
              fontWeight: 400,
              lineHeight: 1.08,
              color: room.titleColor,
              letterSpacing: "-0.015em",
              textAlign: "center",
              maxWidth: 880,
            }}
          >
            {photo.title}
          </div>

          <div
            style={{
              fontFamily: "DMSans",
              fontSize: 14.5,
              fontWeight: 500,
              color: room.metaColor,
              letterSpacing: "0.04em",
              marginTop: 12,
              textAlign: "center",
            }}
          >
            {metaText}
          </div>
        </div>

        {/* Bottom brand pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: room.pillBg,
            borderWidth: 1,
            borderStyle: "solid",
            borderColor: room.pillBorder,
            borderRadius: 999,
            paddingTop: 10,
            paddingBottom: 10,
            paddingLeft: 26,
            paddingRight: 26,
          }}
        >
          <div
            style={{
              fontFamily: "DMSans",
              fontSize: 12,
              fontWeight: 500,
              letterSpacing: "0.20em",
              color: room.pillText,
              textTransform: "uppercase",
            }}
          >
            JARAL · jaraleditions.com
          </div>
        </div>
      </div>
    ),
    {
      width: CANVAS_W,
      height: CANVAS_H,
      fonts: [
        { name: "Cormorant", data: fonts.cormorant, weight: 400, style: "normal" },
        { name: "DMSans", data: fonts.dmSans, weight: 500, style: "normal" },
      ],
    }
  );

  return Buffer.from(await overlayResponse.arrayBuffer());
}

async function renderLegacyLandscapeCard(
  photo: Photo,
  rawBuffer: Buffer,
  lang: SiteLang
): Promise<Buffer> {
  const fonts = loadFonts();
  const isEn = lang === "en";
  const editionTotal = photo.pricing?.editionTotal ?? 20;

  const metaLine = [
    photo.location || photo.country || "",
    photo.prints
      ? isEn
        ? `Edition of ${editionTotal}`
        : `Edición de ${editionTotal}`
      : `${photo.year}`,
    isEn ? "Archival Print" : "Lámina Fine Art",
  ]
    .filter(Boolean)
    .join("  ·  ");

  const maxW = 880;
  const maxH = 740;
  const scale = Math.min(maxW / Math.max(1, photo.width), maxH / Math.max(1, photo.height));
  const artW = Math.round(photo.width * scale);
  const artH = Math.round(photo.height * scale);
  const matPad = 24;
  const boxW = artW + matPad * 2;
  const boxH = artH + matPad * 2;
  const boxX = Math.round((LEGACY_W - boxW) / 2);
  const boxY = Math.round((960 - boxH) / 2) + 48;

  const resizedArt = await sharp(rawBuffer)
    .rotate()
    .resize(artW, artH, { fit: "cover", kernel: "lanczos3" })
    .sharpen({ sigma: 0.5 })
    .toBuffer();

  const cardBgSvg = Buffer.from(
    `<svg width="${LEGACY_W}" height="${LEGACY_H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${LEGACY_W}" height="${LEGACY_H}" fill="#0B0C0E" />
      <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" fill="#F4F0E8" />
    </svg>`
  );

  const overlayResponse = new ImageResponse(
    (
      <div
        style={{
          width: LEGACY_W,
          height: LEGACY_H,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          alignItems: "center",
          backgroundColor: "transparent",
          paddingBottom: 72,
          paddingLeft: 64,
          paddingRight: 64,
        }}
      >
        <div
          style={{
            fontFamily: "Cormorant",
            fontSize: photo.title.length > 26 ? 42 : 48,
            fontWeight: 400,
            color: "#F4F0E8",
            textAlign: "center",
            marginBottom: 14,
          }}
        >
          {photo.title}
        </div>
        <div
          style={{
            fontFamily: "DMSans",
            fontSize: 15,
            fontWeight: 500,
            color: "#A8A095",
            textAlign: "center",
            letterSpacing: "0.06em",
            marginBottom: 18,
          }}
        >
          {metaLine}
        </div>
        <div
          style={{
            fontFamily: "DMSans",
            fontSize: 12,
            fontWeight: 500,
            color: "#D2B892",
            letterSpacing: "0.24em",
            textTransform: "uppercase",
          }}
        >
          JARAL · jaraleditions.com
        </div>
      </div>
    ),
    {
      width: LEGACY_W,
      height: LEGACY_H,
      fonts: [
        { name: "Cormorant", data: fonts.cormorant, weight: 400, style: "normal" },
        { name: "DMSans", data: fonts.dmSans, weight: 500, style: "normal" },
      ],
    }
  );

  const overlayBuf = Buffer.from(await overlayResponse.arrayBuffer());

  return sharp(cardBgSvg)
    .composite([
      { input: resizedArt, left: boxX + matPad, top: boxY + matPad },
      { input: overlayBuf, left: 0, top: 0 },
    ])
    .jpeg({ quality: 91, chromaSubsampling: "4:4:4", mozjpeg: true, progressive: true })
    .toBuffer();
}

function buildImageResponse(buffer: Buffer, slug: string): NextResponse {
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Disposition": `inline; filename="${slug}.jpg"`,
      "Cache-Control":
        "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      "X-Robots-Tag": "index, follow",
    },
  });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(req.url);
    const lang: SiteLang = searchParams.get("lang") === "es" ? "es" : "en";
    const forceClean =
      searchParams.get("raw") === "1" || searchParams.get("clean") === "1";
    const legacyMode = searchParams.get("legacy") === "1";
    const roomOverride = searchParams.get("room");

    const raw = getPhotoBySlug(slug);
    if (!raw) {
      return new NextResponse("Not Found", { status: 404 });
    }

    const photo = getLocalizedPhoto(raw, lang);
    const rawBuffer = await readSourcePhotoBuffer(photo, req.nextUrl.origin);

    const meta = await sharp(rawBuffer).rotate().metadata();
    const srcW = meta.width || photo.width || 1200;
    const srcH = meta.height || photo.height || 800;
    const isLandscape = srcW > srcH;

    // 1. Clean full-bleed photo (or legacy portrait mode)
    if (forceClean || (legacyMode && !isLandscape)) {
      const targetW = forceClean ? 1400 : 1200;
      const cleanBuf = await sharp(rawBuffer)
        .rotate()
        .resize(targetW, undefined, { withoutEnlargement: true, kernel: "lanczos3" })
        .jpeg({ quality: 92, chromaSubsampling: "4:4:4", mozjpeg: true, progressive: true })
        .toBuffer();
      return buildImageResponse(cleanBuf, photo.slug);
    }

    // 2. Legacy 1000x1250 dark archival card (for pre-Dec-17 frozen RSS snapshots)
    if (legacyMode && isLandscape) {
      const legacyBuf = await renderLegacyLandscapeCard(photo, rawBuffer, lang);
      return buildImageResponse(legacyBuf, photo.slug);
    }

    // 3. Default: 1000x1500 framed interior room mockup for Pinterest
    const room = chooseRoomForWork(raw, roomOverride);
    const roomBuf = loadRoomBuffer(room);
    const geom = computeFrameGeometry(srcW, srcH, room);

    const [frameSvgBuf, artBuf, overlayBuf] = await Promise.all([
      Promise.resolve(buildFrameAndShadowSvg(geom, room.frameVariant)),
      sharp(rawBuffer)
        .rotate()
        .resize(geom.artW, geom.artH, { fit: "cover", kernel: "lanczos3" })
        .sharpen({ sigma: 0.55 })
        .toBuffer(),
      renderMockupTypographyOverlay(photo, room, lang),
    ]);

    const finalBuf = await sharp(roomBuf)
      .composite([
        { input: frameSvgBuf, left: 0, top: 0 },
        { input: artBuf, left: geom.artX, top: geom.artY },
        { input: overlayBuf, left: 0, top: 0 },
      ])
      .jpeg({
        quality: 92,
        chromaSubsampling: "4:4:4",
        mozjpeg: true,
        progressive: true,
      })
      .toBuffer();

    return buildImageResponse(finalBuf, photo.slug);
  } catch (error) {
    console.error("[pin-image] render failed:", error);
    return new NextResponse("Image render error", { status: 500 });
  }
}
