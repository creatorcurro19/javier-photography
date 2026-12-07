import type { NextConfig } from "next";
import legacyRedirectsData from "./data/legacy-redirects.json";

const LEGACY_PORTFOLIO_REDIRECTS: readonly string[][] = legacyRedirectsData.portfolio;
const LEGACY_PROJECT_REDIRECTS: readonly string[][] = legacyRedirectsData.projects;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    // Hasta 3840 px para pantallas retina/4K a pantalla completa.
    // Next optimiza bajo demanda sin superar la resolución de origen (hasta 3200 px / 3840 px hero).
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 512],
    // 75 para miniaturas; 85 para galerías y tarjetas; 90 para portada, ficha de obra y visores a pantalla completa.
    qualities: [75, 85, 90],
  },
  async headers() {
    const extraScriptHosts: string[] = [];
    const extraConnectHosts: string[] = [];
    const extraImgHosts: string[] = [];
    const extraFrameHosts: string[] = [];

    if (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || process.env.NEXT_PUBLIC_GTM_ID) {
      extraScriptHosts.push("https://www.googletagmanager.com");
      extraConnectHosts.push(
        "https://www.googletagmanager.com",
        "https://*.google-analytics.com",
        "https://*.analytics.google.com"
      );
      extraImgHosts.push(
        "https://www.googletagmanager.com",
        "https://*.google-analytics.com"
      );
    }
    if (process.env.NEXT_PUBLIC_META_PIXEL_ID) {
      extraScriptHosts.push("https://connect.facebook.net");
      extraConnectHosts.push("https://www.facebook.com");
      extraImgHosts.push("https://www.facebook.com");
    }
    if (process.env.NEXT_PUBLIC_PINTEREST_TAG_ID) {
      extraScriptHosts.push("https://s.pinimg.com", "https://ct.pinterest.com");
      extraConnectHosts.push("https://ct.pinterest.com");
      extraImgHosts.push("https://ct.pinterest.com");
      extraFrameHosts.push("https://ct.pinterest.com");
    }
    if (process.env.NEXT_PUBLIC_CLARITY_ID) {
      extraScriptHosts.push("https://www.clarity.ms", "https://scripts.clarity.ms");
      extraConnectHosts.push("https://*.clarity.ms", "https://c.bing.com");
      extraImgHosts.push("https://*.clarity.ms", "https://c.bing.com");
    }

    const contentSecurityPolicy = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://va.vercel-scripts.com https://vercel.live ${extraScriptHosts.join(" ")}`.trim(),
      "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data: blob: ${extraImgHosts.join(" ")}`.trim(),
      "font-src 'self' data:",
      `connect-src 'self' https://challenges.cloudflare.com https://va.vercel-scripts.com https://vitals.vercel-insights.com https://formsubmit.co ${extraConnectHosts.join(" ")}`.trim(),
      `frame-src https://challenges.cloudflare.com https://checkout.stripe.com ${extraFrameHosts.join(" ")}`.trim(),
      "worker-src 'self' blob:",
      "manifest-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      ...(process.env.VERCEL === "1" ? ["upgrade-insecure-requests"] : []),
    ].join("; ");

    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy,
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
          {
            key: "X-Permitted-Cross-Domain-Policies",
            value: "none",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "off",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, private",
          },
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
        ],
      },
      {
        source: "/api/((?!og$|og/|pin-image/).*)",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
        ],
      },
      ...["/cliente", "/en/cliente"].map((source) => ({
        source,
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      })),
      ...["/links", "/en/links"].map((source) => ({
        source,
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, follow",
          },
        ],
      })),
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/_opt/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  async redirects() {
    const customDomain = process.env.NEXT_PUBLIC_CUSTOM_DOMAIN;
    const domainRedirects = customDomain
      ? [
          {
            source: "/",
            has: [{ type: "host" as const, value: "javier-photography.vercel.app" }],
            destination: `https://${customDomain}`,
            permanent: true,
          },
          {
            source: "/:path((?!api(?:/|$)).+)",
            has: [{ type: "host" as const, value: "javier-photography.vercel.app" }],
            destination: `https://${customDomain}/:path`,
            permanent: true,
          },
        ]
      : [];

    return [
      ...domainRedirects,
    {
        "source": "/",
        "has": [{ "type": "query", "key": "lang", "value": "en" }],
        "destination": "/en",
        "permanent": true
    },
    {
        "source": "/:path((?!en(?:/|$)|api/|images/|_next/|_opt/|pinterest-rss/|feed\\.xml|catalog-feed|sitemap\\.xml|image-sitemap\\.xml|robots\\.txt|admin(?:/|$)|manifest\\.webmanifest|opengraph-image).*)",
        "has": [{ "type": "query", "key": "lang", "value": "en" }],
        "destination": "/en/:path",
        "permanent": true
    },
    {
        "source": "/stories",
        "destination": "/cuaderno",
        "permanent": true
    },
    {
        "source": "/en/stories",
        "destination": "/en/cuaderno",
        "permanent": true
    },
    ...LEGACY_PROJECT_REDIRECTS.filter((p) => p.length >= 2).flatMap(([oldSlug, dest]) => {
      const enDest = dest.startsWith("/en/") ? dest : `/en${dest}`;
      return [
        {
          source: `/projects/${oldSlug}`,
          destination: dest,
          permanent: true,
        },
        {
          source: `/en/projects/${oldSlug}`,
          destination: enDest,
          permanent: true,
        },
      ];
    }),
    {
        "source": "/images/portfolio/paisajes-documental/ave-del-paraiso-al-sol.jpg",
        "destination": "/images/portfolio/fauna-naturaleza/ave-del-paraiso-al-sol.jpg",
        "permanent": true
    },
    {
        "source": "/images/portfolio/arquitectura-urbana/tunel-de-laurisilva-en-la-bruma.jpg",
        "destination": "/images/portfolio/paisajes-documental/tunel-de-laurisilva-en-la-bruma.jpg",
        "permanent": true
    },
    {
        "source": "/images/portfolio/arquitectura-urbana/luz-entre-la-niebla-del-monte.jpg",
        "destination": "/images/portfolio/paisajes-documental/luz-entre-la-niebla-del-monte.jpg",
        "permanent": true
    },
    {
        "source": "/images/portfolio/viajes-cultura/ocaso-sobre-el-erg.jpg",
        "destination": "/images/portfolio/paisajes-documental/ocaso-sobre-el-erg.jpg",
        "permanent": true
    },
    {
        "source": "/images/portfolio/viajes-cultura/horizonte-de-dunas-al-atardecer.jpg",
        "destination": "/images/portfolio/paisajes-documental/horizonte-de-dunas-al-atardecer.jpg",
        "permanent": true
    },
    {
        "source": "/images/portfolio/viajes-cultura/dunas-en-el-crepusculo.jpg",
        "destination": "/images/portfolio/paisajes-documental/dunas-en-el-crepusculo.jpg",
        "permanent": true
    },
    {
        "source": "/images/portfolio/viajes-cultura/siluetas-bajo-el-sol-del-desierto.jpg",
        "destination": "/images/portfolio/paisajes-documental/siluetas-bajo-el-sol-del-desierto.jpg",
        "permanent": true
    },
    {
        "source": "/images/portfolio/viajes-cultura/caminantes-en-la-inmensidad.jpg",
        "destination": "/images/portfolio/paisajes-documental/caminantes-en-la-inmensidad.jpg",
        "permanent": true
    },
    ...LEGACY_PORTFOLIO_REDIRECTS.filter((p) => p.length >= 2).flatMap(([oldSlug, destSlug]) => [
      {
        source: `/portfolio/${oldSlug}`,
        destination: `/portfolio/${destSlug}`,
        permanent: true,
      },
      {
        source: `/en/portfolio/${oldSlug}`,
        destination: `/en/portfolio/${destSlug}`,
        permanent: true,
      },
    ]),
    {
        "source": "/cuaderno/borrador-01-observacion-fauna-600mm",
        "destination": "/cuaderno/observacion-fauna-600mm",
        "permanent": true
    },
    {
        "source": "/en/cuaderno/borrador-01-observacion-fauna-600mm",
        "destination": "/en/cuaderno/observacion-fauna-600mm",
        "permanent": true
    },
    {
        "source": "/cuaderno/borrador-02-luz-y-bruma-en-tenerife",
        "destination": "/cuaderno/luz-y-bruma-en-tenerife",
        "permanent": true
    },
    {
        "source": "/en/cuaderno/borrador-02-luz-y-bruma-en-tenerife",
        "destination": "/en/cuaderno/luz-y-bruma-en-tenerife",
        "permanent": true
    },
    {
        "source": "/cuaderno/borrador-03-tramo-y-asistencia-rally-historico",
        "destination": "/cuaderno/tramo-y-asistencia-rally-historico",
        "permanent": true
    },
    {
        "source": "/en/cuaderno/borrador-03-tramo-y-asistencia-rally-historico",
        "destination": "/en/cuaderno/tramo-y-asistencia-rally-historico",
        "permanent": true
    },
    {
        "source": "/en/gift",
        "destination": "/en/regalar",
        "permanent": true
    },
    {
        "source": "/en/guides",
        "destination": "/en/guias",
        "permanent": true
    },
    {
        "source": "/en/guides/:slug",
        "destination": "/en/guias/:slug",
        "permanent": true
    }
];
  },
};

export default nextConfig;
