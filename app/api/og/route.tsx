import { ImageResponse } from "next/og";
import { type NextRequest } from "next/server";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const isEn = searchParams.get("lang") === "en";
    const title = (searchParams.get("title") || "JARAL").slice(0, 90);
    const badge = (
      searchParams.get("badge") ||
      (isEn ? "Fine Art Editions" : "Ediciones Fine Art")
    ).slice(0, 36);
    const subtitle = (
      searchParams.get("subtitle") ||
      (isEn ? "Fine Art Editions by Javier Espinosa" : "Ediciones Fine Art de Javier Espinosa")
    ).slice(0, 110);
    const meta = (
      searchParams.get("meta") ||
      (isEn
        ? "Archival Cotton Paper · Javier Espinosa"
        : "Papel Fine Art de Archivo · Javier Espinosa")
    ).slice(0, 90);
    const roleLabel = isEn ? "Javier Espinosa · Tenerife" : "Javier Espinosa · Tenerife";
    const originRight = isEn ? "Worldwide & US Shipping" : "Envío asegurado";

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#F4F0E8",
            color: "#161614",
            padding: "56px 68px",
            position: "relative",
            fontFamily: "serif",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "24px",
              right: "24px",
              bottom: "24px",
              left: "24px",
              border: "1px solid #DDD6C8",
              display: "flex",
            }}
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <svg width="44" height="44" viewBox="0 0 100 100">
                <path
                  d="M50 38 C43.5 29.5 39 20.5 42.5 12 C45.5 8.8 54.5 8.8 57.5 12 C61 20.5 56.5 29.5 50 38 Z"
                  fill="#161614"
                />
                <path
                  d="M50 38 C43.5 29.5 39 20.5 42.5 12 C45.5 8.8 54.5 8.8 57.5 12 C61 20.5 56.5 29.5 50 38 Z"
                  fill="#161614"
                  transform="rotate(72 50 50)"
                />
                <path
                  d="M50 38 C43.5 29.5 39 20.5 42.5 12 C45.5 8.8 54.5 8.8 57.5 12 C61 20.5 56.5 29.5 50 38 Z"
                  fill="#161614"
                  transform="rotate(144 50 50)"
                />
                <path
                  d="M50 38 C43.5 29.5 39 20.5 42.5 12 C45.5 8.8 54.5 8.8 57.5 12 C61 20.5 56.5 29.5 50 38 Z"
                  fill="#161614"
                  transform="rotate(216 50 50)"
                />
                <path
                  d="M50 38 C43.5 29.5 39 20.5 42.5 12 C45.5 8.8 54.5 8.8 57.5 12 C61 20.5 56.5 29.5 50 38 Z"
                  fill="#161614"
                  transform="rotate(288 50 50)"
                />
                <circle cx="50" cy="50" r="4.3" fill="#8C5A3C" />
              </svg>

              <div style={{ display: "flex", flexDirection: "column" }}>
                <span
                  style={{
                    fontSize: "20px",
                    letterSpacing: "4px",
                    color: "#161614",
                    fontFamily: "serif",
                    fontWeight: 600,
                  }}
                >
                  JARAL
                </span>
                <span
                  style={{
                    fontSize: "12px",
                    color: "#6B665D",
                    fontFamily: "sans-serif",
                    marginTop: "2px",
                  }}
                >
                  {roleLabel}
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                border: "1px solid #DDD6C8",
                backgroundColor: "#FAF7F2",
                padding: "8px 16px",
                fontSize: "13px",
                color: "#8C5A3C",
                fontFamily: "sans-serif",
                fontWeight: 500,
              }}
            >
              {badge}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              marginTop: "16px",
              marginBottom: "16px",
              maxWidth: "1000px",
            }}
          >
            <h1
              style={{
                fontSize: title.length > 40 ? "48px" : "58px",
                lineHeight: "1.12",
                fontWeight: 400,
                color: "#161614",
                margin: 0,
                letterSpacing: "-0.5px",
                fontFamily: "serif",
              }}
            >
              {title}
            </h1>

            {subtitle && (
              <p
                style={{
                  fontSize: "22px",
                  color: "#5E5A51",
                  fontStyle: "italic",
                  marginTop: "16px",
                  lineHeight: "1.4",
                  display: "flex",
                }}
              >
                <span>{subtitle}</span>
              </p>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              borderTop: "1px solid #DDD6C8",
              paddingTop: "20px",
              fontFamily: "sans-serif",
              fontSize: "14px",
              color: "#6B665D",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span>{meta}</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#8C5A3C", fontWeight: 500 }}>
              <span>Tenerife</span>
              <span>·</span>
              <span>{originRight}</span>
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        headers: {
          "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        },
      }
    );
  } catch (error) {
    console.error("[og-generator] Error generando Open Graph:", error);
    return new Response("Error generando imagen Open Graph", { status: 500 });
  }
}
