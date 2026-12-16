import { ImageResponse } from "next/og";

export const runtime = "nodejs";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#F4F0E8",
          color: "#161614",
          position: "relative",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "28px",
            right: "28px",
            bottom: "28px",
            left: "28px",
            border: "1px solid #DDD6C8",
            display: "flex",
          }}
        />

        {/* Corola de Jara en tinta plana */}
        <svg
          width="88"
          height="88"
          viewBox="0 0 100 100"
          style={{ marginBottom: "24px" }}
        >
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

        <div
          style={{
            display: "flex",
            fontSize: "15px",
            letterSpacing: "3px",
            textTransform: "uppercase",
            color: "#8C5A3C",
            fontFamily: "sans-serif",
            fontWeight: 500,
          }}
        >
          <span>Ediciones Fine Art</span>
        </div>

        <div
          style={{
            display: "flex",
            marginTop: "14px",
            fontSize: "76px",
            letterSpacing: "14px",
            textTransform: "uppercase",
            fontWeight: 500,
            color: "#161614",
            fontFamily: "serif",
            paddingLeft: "14px",
          }}
        >
          JARAL
        </div>

        <div
          style={{
            marginTop: "12px",
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: "24px",
            fontStyle: "italic",
            color: "#5E5A51",
          }}
        >
          <div style={{ width: "36px", height: "1px", backgroundColor: "#DDD6C8" }} />
          <span>Javier Espinosa · Tenerife</span>
          <div style={{ width: "36px", height: "1px", backgroundColor: "#DDD6C8" }} />
        </div>

        <div
          style={{
            position: "absolute",
            bottom: "54px",
            display: "flex",
            alignItems: "center",
            gap: "18px",
            fontSize: "13px",
            letterSpacing: "1.5px",
            color: "#6B665D",
            fontFamily: "sans-serif",
          }}
        >
          <span>Fauna</span>
          <span style={{ color: "#8C5A3C" }}>·</span>
          <span>Paisaje</span>
          <span style={{ color: "#8C5A3C" }}>·</span>
          <span>Rally Histórico</span>
          <span style={{ color: "#8C5A3C" }}>·</span>
          <span>Arquitectura</span>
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
}
