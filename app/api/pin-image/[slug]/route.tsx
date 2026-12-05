import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import type { SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { SITE_URL } from "@/lib/metadata";
import { getPhotoBySlug } from "@/lib/photos";
import { CATEGORY_METADATA } from "@/types/photo";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(req.url);
    const lang: SiteLang = searchParams.get("lang") === "es" ? "es" : "en";
    const isEn = lang === "en";

    const rawPhoto = getPhotoBySlug(slug);
    if (!rawPhoto) {
      return new Response("Artwork not found", { status: 404 });
    }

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
    const footerSpec = photo.prints
      ? isEn
        ? `ARCHIVAL FINE ART PAPER · EDITION OF ${editionTotal}`
        : `PAPEL FINE ART DE ARCHIVO · EDICIÓN LIMITADA DE ${editionTotal}`
      : isEn
        ? `FINE ART ARCHIVE · ${photo.camera.toUpperCase()}`
        : `ARCHIVO FINE ART · ${photo.camera.toUpperCase()}`;

    const origin = new URL(req.url).origin || SITE_URL;
    const imgUrl = new URL(photo.image, origin).toString();
    const imgRes = await fetch(imgUrl, { signal: AbortSignal.timeout(10_000) });
    if (!imgRes.ok) {
      return new Response("Image source unavailable", { status: 502 });
    }

    const imgBuf = Buffer.from(await imgRes.arrayBuffer());
    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    const imgDataUri = `data:${contentType};base64,${imgBuf.toString("base64")}`;

    // Mantener la proporción exacta de la obra dentro del paspartú 2:3 (1000 × 1500)
    const maxDrawW = 796;
    const maxDrawH = 740;
    const aspect = photo.width > 0 && photo.height > 0 ? photo.width / photo.height : 1.5;
    let drawW = maxDrawW;
    let drawH = Math.round(drawW / aspect);
    if (drawH > maxDrawH) {
      drawH = maxDrawH;
      drawW = Math.round(drawH * aspect);
    }

    return new ImageResponse(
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
            padding: "46px 56px",
            position: "relative",
            fontFamily: "serif",
          }}
        >
          {/* Marco perimetral sutil de galería */}
          <div
            style={{
              position: "absolute",
              top: "20px",
              right: "20px",
              bottom: "20px",
              left: "20px",
              border: "1px solid rgba(197, 168, 128, 0.3)",
              display: "flex",
            }}
          />

          {/* Cabecera sobria */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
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
                  fontSize: "12px",
                  letterSpacing: "2px",
                  color: "#8E8A80",
                  fontFamily: "monospace",
                }}
              >
                · FINE ART EDITIONS
              </span>
            </div>

            <span
              style={{
                fontSize: "11px",
                letterSpacing: "3px",
                color: "#C5A880",
                fontFamily: "monospace",
              }}
            >
              {categoryLabel}
            </span>
          </div>

          {/* Lámina centrada sobre paspartú marfil museístico */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              flex: 1,
              paddingTop: "24px",
              paddingBottom: "24px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "888px",
                height: "880px",
                backgroundColor: "#F5F2EA",
                border: "1px solid rgba(255, 255, 255, 0.14)",
                padding: "46px",
                boxShadow: "0 28px 60px rgba(0, 0, 0, 0.55)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px solid rgba(11, 12, 14, 0.14)",
                  padding: "4px",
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
          </div>

          {/* Ficha tipográfica al pie */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              gap: "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <h1
                style={{
                  margin: 0,
                  fontSize: photo.title.length > 28 ? "38px" : "44px",
                  lineHeight: "1.14",
                  fontWeight: 300,
                  color: "#F7F4EE",
                  fontFamily: "serif",
                }}
              >
                {photo.title}
              </h1>
              <p
                style={{
                  margin: 0,
                  fontSize: "19px",
                  color: "#C5A880",
                  fontStyle: "italic",
                  fontFamily: "serif",
                }}
              >
                {locationText}
              </p>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                borderTop: "1px solid rgba(255, 255, 255, 0.14)",
                paddingTop: "16px",
                fontFamily: "monospace",
                fontSize: "12px",
                letterSpacing: "2px",
                color: "#A39E93",
              }}
            >
              <span>{footerSpec}</span>
              <span style={{ color: "#C5A880" }}>JARALEDITIONS.COM</span>
            </div>
          </div>
        </div>
      ),
      {
        width: 1000,
        height: 1500,
        headers: {
          "Cache-Control":
            "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
        },
      }
    );
  } catch (error) {
    console.error("[pin-image] Error generando pin vertical 2:3:", error);
    return new Response("Error generating vertical pin image", { status: 500 });
  }
}
