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
                  d="M49.49 38.38 C39.42 34.53 27.56 24.84 30.6 14.91 Q32.63 9.92 38.77 7.92 Q44.02 6.67 46.53 7.99 Q52.86 5.67 57.94 7.28 Q63.75 9.48 66.61 14.15 C70.18 23.39 58.99 33.68 49.49 38.38 Z"
                  fill="#161614"
                />
                <path
                  d="M60.56 46.36 C61.62 36.79 67.27 23.11 76.75 21.73 Q83.29 23.56 84.84 28.37 Q88.61 31.79 88.57 36.2 Q90.61 40 92.2 45.52 Q92.5 52.12 87.81 56.25 C79.8 60.68 67.29 53.26 60.56 46.36 Z"
                  fill="#161614"
                />
                <path
                  d="M56.78 59.16 C67.24 56.65 81.63 58.44 84.98 67.9 Q86.19 73.1 82.15 77.83 Q78.67 81.78 75.32 82.02 Q72.04 87.43 66.83 89.05 Q61.26 90.68 56.17 88.23 C48.18 82.69 51.49 68.31 56.78 59.16 Z"
                  fill="#161614"
                />
                <path
                  d="M43.31 59.37 C47.79 67.78 51.66 82.94 43.8 89.24 Q37.22 91.88 33.35 88.87 Q28.57 88.31 25.9 84.79 Q21.9 82.81 17.53 79.32 Q13.66 73.95 15.06 67.76 C19.34 59.4 33.91 57.88 43.31 59.37 Z"
                  fill="#161614"
                />
                <path
                  d="M38.91 46.5 C31.94 54.37 18.72 62.38 10.47 55.96 Q6.11 52.15 6.54 46.04 Q7.19 40.95 9.69 38.77 Q9.31 32.19 12.45 27.99 Q16.29 23.59 21.94 22.3 C31.8 22.23 37.68 36.16 38.91 46.5 Z"
                  fill="#161614"
                />
                <path
                  d="M49.5 46.2 C52.2 46.0 54.0 47.9 53.7 50.3 C53.4 52.8 51.3 54.1 48.9 53.7 C46.6 53.2 45.9 51.0 46.5 48.7 C47.0 47.1 48.1 46.3 49.5 46.2 Z"
                  fill="#8C5A3C"
                />
                <circle cx="49.7" cy="42.4" r="1.45" fill="#8C5A3C" />
                <circle cx="55.6" cy="44.8" r="1.25" fill="#8C5A3C" />
                <circle cx="57.3" cy="50.7" r="1.4" fill="#8C5A3C" />
                <circle cx="53.8" cy="56.1" r="1.2" fill="#8C5A3C" />
                <circle cx="47.4" cy="56.7" r="1.4" fill="#8C5A3C" />
                <circle cx="42.9" cy="52.3" r="1.2" fill="#8C5A3C" />
                <circle cx="43.9" cy="45.9" r="1.35" fill="#8C5A3C" />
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
