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

        {/* Corola silvestre de Jara en tinta plana */}
        <svg
          width="88"
          height="88"
          viewBox="0 0 100 100"
          style={{ marginBottom: "24px" }}
        >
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
