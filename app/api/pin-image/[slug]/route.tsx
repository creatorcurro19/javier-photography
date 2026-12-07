import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import sharp from "sharp";
import type { SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { SITE_URL } from "@/lib/metadata";
import { getPhotoBySlug } from "@/lib/photos";
import { CATEGORY_METADATA } from "@/types/photo";

export const runtime = "nodejs";

const CACHE_HEADERS = {
  "Cache-Control":
    "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
} as const;

/** Genera una versión JPEG nítida a 1200 px de ancho con Lanczos3 y 4:4:4 para Pinterest. */
async function renderOptimizedFullBleedJpeg(imgBuf: Buffer): Promise<Buffer> {
  return sharp(imgBuf)
    .rotate()
    .resize({
      width: 1200,
      withoutEnlargement: true,
      kernel: sharp.kernel.lanczos3,
    })
    .toColorspace("srgb")
    .sharpen({ sigma: 0.55, m1: 0.5, m2: 1.4 })
    .jpeg({
      quality: 93,
      chromaSubsampling: "4:4:4",
      mozjpeg: true,
      progressive: true,
    })
    .toBuffer();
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
    const isEn = lang === "en";

    const rawPhoto = getPhotoBySlug(slug);
    if (!rawPhoto) {
      return new Response("Artwork not found", { status: 404 });
    }

    const origin = new URL(req.url).origin || SITE_URL;
    const imgUrl = new URL(rawPhoto.image, origin).toString();
    const imgRes = await fetch(imgUrl, { signal: AbortSignal.timeout(10_000) });
    if (!imgRes.ok) {
      return new Response("Image source unavailable", { status: 502 });
    }

    const imgBuf = Buffer.from(await imgRes.arrayBuffer());
    const isLandscape = rawPhoto.width > rawPhoto.height;

    // Obras verticales, cuadradas o modo ?clean=1: foto íntegra a 1200 px nítida en JPEG 4:4:4
    if (forceClean || !isLandscape) {
      const cleanJpeg = await renderOptimizedFullBleedJpeg(imgBuf);
      return new Response(new Uint8Array(cleanJpeg), {
        status: 200,
        headers: {
          "Content-Type": "image/jpeg",
          ...CACHE_HEADERS,
        },
      });
    }

    // Obras horizontales: lámina editorial 4:5 (1000 × 1250) con la fotografía al 90% del ancho,
    // reescalada píxel a píxel con sharp Lanczos3 antes de componer y servida como JPEG 4:4:4.
    const photo = getLocalizedPhoto(rawPhoto, lang);
    const catMeta = CATEGORY_METADATA[photo.category];
    const categoryLabel = (
      (isEn ? catMeta?.titleEn : catMeta?.title) || photo.category
    ).toUpperCase();
    const locationText = photo.location
      ? `${photo.location}${
          photo.country && !photo.location.includes(photo.country)
            ? `, ${photo.country}`
            : ""
        }`
      : isEn
        ? "Canary Islands"
        : "Islas Canarias";

    const editionTotal = photo.pricing?.editionTotal ?? 25;
    const subline = photo.prints
      ? isEn
        ? `${locationText}  ·  Edition of ${editionTotal}`
        : `${locationText}  ·  Edición de ${editionTotal}`
      : `${locationText}  ·  ${photo.camera}`;

    const maxDrawW = 900;
    const maxDrawH = 680;
    const aspect =
      photo.width > 0 && photo.height > 0 ? photo.width / photo.height : 1.5;
    let drawW = maxDrawW;
    let drawH = Math.round(drawW / aspect);
    if (drawH > maxDrawH) {
      drawH = maxDrawH;
      drawW = Math.round(drawH * aspect);
    }

    // Pre-escalado exacto 1:1 con Lanczos3 + microenfoque para evitar suavizado de Satori
    const sharpInnerPng = await sharp(imgBuf)
      .rotate()
      .resize(drawW, drawH, {
        fit: "fill",
        kernel: sharp.kernel.lanczos3,
      })
      .toColorspace("srgb")
      .sharpen({ sigma: 0.55, m1: 0.5, m2: 1.4 })
      .png()
      .toBuffer();

    const imgDataUri = `data:image/png;base64,${sharpInnerPng.toString("base64")}`;

    const pngResponse = new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#0B0C0E",
            color: "#F7F4EE",
            padding: "40px 34px 44px",
            position: "relative",
            fontFamily: "serif",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "14px",
              right: "14px",
              bottom: "14px",
              left: "14px",
              border: "1px solid rgba(197, 168, 128, 0.24)",
              display: "flex",
            }}
          />

          {/* Cabecera limpia y legible incluso en miniatura */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              paddingLeft: "6px",
              paddingRight: "6px",
            }}
          >
            <span
              style={{
                fontSize: "20px",
                letterSpacing: "7px",
                color: "#F7F4EE",
                fontFamily: "serif",
              }}
            >
              JARAL
            </span>
            <span
              style={{
                fontSize: "13px",
                letterSpacing: "2.5px",
                color: "#C5A880",
                fontFamily: "monospace",
              }}
            >
              {categoryLabel}
            </span>
          </div>

          {/* Paspartú ceñido a la proporción real de la foto (sin huecos vacíos enormes) */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              flex: 1,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#F3EFE6",
                border: "1px solid rgba(255, 255, 255, 0.14)",
                padding: "16px",
                boxShadow: "0 24px 55px rgba(0, 0, 0, 0.55)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imgDataUri}
                alt={photo.title}
                width={drawW}
                height={drawH}
                style={{ display: "block" }}
              />
            </div>
          </div>

          {/* Título limpio y línea única de procedencia */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              width: "100%",
              gap: "10px",
            }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: photo.title.length > 26 ? "38px" : "44px",
                lineHeight: "1.14",
                fontWeight: 400,
                color: "#F7F4EE",
                fontFamily: "serif",
              }}
            >
              {photo.title}
            </h1>
            <p
              style={{
                margin: 0,
                fontSize: "20px",
                color: "#C5A880",
                fontFamily: "sans-serif",
              }}
            >
              {subline}
            </p>
          </div>
        </div>
      ),
      {
        width: 1000,
        height: 1250,
      }
    );

    const pngBuf = Buffer.from(await pngResponse.arrayBuffer());
    const finalJpeg = await sharp(pngBuf)
      .jpeg({
        quality: 93,
        chromaSubsampling: "4:4:4",
        mozjpeg: true,
        progressive: true,
      })
      .toBuffer();

    return new Response(new Uint8Array(finalJpeg), {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        ...CACHE_HEADERS,
      },
    });
  } catch (error) {
    console.error("[pin-image] Error generando pin optimizado para Pinterest:", error);
    return new Response("Error generating pin image", { status: 500 });
  }
}
