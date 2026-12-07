import type { NextConfig } from "next";

const LEGACY_PORTFOLIO_REDIRECTS: ReadonlyArray<readonly [string, string]> = [
  ["posado-en-la-rama-fn-1", "cotorra-en-reposo"],
  ["vuelo-rasante-fn-2", "plumaje-esmeralda"],
  ["garza-blanca-al-sol-fn-3", "garza-blanca-al-sol"],
  ["mirada-del-lince-boreal-fn-4", "mirada-del-lince-boreal"],
  ["contemplacion-en-el-limite-fn-5", "vigias-del-risco"],
  ["perfil-en-el-sotobosque-fn-6", "descenso-en-la-roca"],
  ["atencion-en-la-maleza-fn-7", "cabras-monteses-en-la-pena"],
  ["el-paso-del-lobo-fn-8", "el-paso-del-lobo"],
  ["curva-en-la-cresta-pd-1", "palmeras-en-el-ocaso-atlantico"],
  ["linea-de-asfalto-en-la-penumbra-pd-2", "cumbre-nevada-al-alba"],
  ["paso-estrecho-pd-3", "pasarela-junto-al-mar"],
  ["serenidad-campestre-pd-4", "acantilados-al-atardecer"],
  ["cielo-y-relieve-pd-5", "ave-del-paraiso-al-sol"],
  ["ribera-y-silencio-pd-6", "reflejo-solar-en-la-orilla"],
  ["bruma-en-el-barranco-pd-7", "surcos-del-viento-en-la-arena"],
  ["horizonte-y-nubosidad-pd-8", "murallas-de-caliza"],
  ["salida-de-asistencia-cr-1", "parque-de-trabajo"],
  ["curva-en-apoyo-cr-2", "optica-clasica-en-el-box"],
  ["aceleracion-plena-cr-3", "preparacion-en-paddock"],
  ["clasico-a-tres-ruedas-cr-4", "clasico-a-tres-ruedas"],
  ["paso-en-horquilla-cr-5", "rotulacion-de-competicion"],
  ["estabilidad-al-limite-cr-6", "clasico-en-exhibicion"],
  ["trazada-del-golf-mk1-cr-7", "trazada-del-golf-mk1"],
  ["frenada-en-horquilla-cr-8", "frenada-en-horquilla"],
  ["firme-secundario-cr-9", "habitaculo-de-pilotaje"],
  ["encuadre-en-pendiente-cr-10", "notas-sobre-el-capo"],
  ["verticalidad-y-trazada-cr-11", "leyenda-con-librea-martini"],
  ["frenada-y-deriva-cr-12", "apoyo-en-el-cruce"],
  ["trazada-en-el-tramo-humedo-cr-13", "cruzada-sobre-el-asfalto"],
  ["compresion-a-600mm-cr-14", "rueda-en-el-aire"],
  ["volumenes-y-sombras-au-1", "farola-y-azulejeria-nocturna"],
  ["geometria-y-fugas-au-2", "paseo-nocturno-bajo-las-farolas"],
  ["estructura-y-reticula-au-3", "ventanas-tomadas-por-el-bosque"],
  ["diagonales-en-la-fachada-au-4", "tunel-de-laurisilva-en-la-bruma"],
  ["plano-elevado-au-5", "luz-entre-la-niebla-del-monte"],
  ["esquinas-de-hormigon-au-6", "celosia-de-hierro-y-otono"],
  ["luces-en-la-penumbra-urbana-au-7", "luna-creciente-sobre-el-paseo"],
  ["muelle-al-alba-vc-1", "fruteria-de-barrio"],
  ["gaviotas-en-la-baranda-vc-2", "la-espera-en-la-calleja"],
  ["noche-en-la-juderia-vc-3", "devocion-ante-el-retablo"],
  ["calleja-en-pendiente-vc-4", "procesion-y-fuegos-nocturnos"],
  ["contraluz-en-el-pasaje-vc-5", "humo-y-atardecer-en-la-plaza"],
  ["cisne-en-el-estanque-fn-11", "cisne-en-el-estanque"],
  ["carbonero-en-la-niebla-fn-12", "carbonero-en-la-niebla"],
  ["ciguena-entre-la-hierba-fn-13", "ciguena-entre-la-hierba"],
  ["artesano-en-el-callejon-textil-vc-9", "artesano-en-el-callejon-textil"],
  ["color-y-muros-vc-10", "rana-en-la-corriente"],
  ["almuerzo-en-la-medina-vc-11", "almuerzo-en-la-medina"],
  ["majestad-en-la-dehesa-fn-9", "majestad-en-la-dehesa"],
  ["perfil-del-venado-fn-10", "perfil-del-venado"],
  ["siluetas-en-la-cresta-vc-14", "caminante-a-contraluz"],
  ["paseo-al-atardecer-vc-15", "secadero-de-pimientos-en-la-vera"],
  ["columnata-de-la-madrasa-au-8", "columnata-de-la-madrasa"],
  ["detalle-en-la-tela-vc-17", "macro-de-saltamontes"],
  ["paso-bajo-los-arcos-vc-18", "farola-y-sombra-en-la-cal"],
  ["plaza-y-concurrencia-vc-19", "calleja-entre-muros-de-piedra"],
  ["conversacion-en-la-acera-vc-20", "perspectiva-hacia-el-campanario"],
  ["luz-en-el-rincon-vc-21", "dintel-de-granito-y-madera"],
  ["cesteria-tradicional-vc-22", "rincon-de-alfareria-y-piedra"],
  ["detalle-de-forja-vc-23", "entramados-de-villanueva-de-la-vera"],
  ["esperando-el-te-vc-24", "tarde-dorada-en-la-vera"],
  ["retrato-en-la-penumbra-vc-25", "el-puesto-de-especias-en-el-zoco"],
  ["estratos-volcanicos-junto-al-mar-pd-9", "estratos-volcanicos-junto-al-mar"],
  ["cruce-de-calles-vc-27", "aleros-convergentes"],
  ["luz-en-el-umbral-vc-28", "soportal-de-vigas-hacia-la-fiesta"],
  ["el-reposo-del-anciano-vc-29", "geometria-del-zellij-y-el-arco"],
  ["vendedora-de-especias-vc-30", "calle-real-engalanada"],
  ["textura-de-los-sacos-vc-31", "ristras-en-la-fachada-verata"],
  ["apoyo-del-autobianchi-a112-cr-15", "apoyo-del-autobianchi-a112"],
  ["mirada-infantil-vc-33", "plaza-de-villanueva-de-la-vera"],
  ["calor-y-tierra-vc-34", "claroscuro-en-la-calleja"],
  ["sombra-del-palmeral-vc-35", "silencio-en-el-casco-historico"],
  ["rostro-al-sol-vc-36", "escalinata-de-la-kasbah"],
  ["salida-del-zoco-vc-37", "verdor-entre-muros-veratos"],
  ["calma-en-el-campamento-vc-38", "siluetas-bajo-el-sol-del-desierto"],
  ["horizonte-calido-vc-39", "horizonte-de-dunas-al-atardecer"],
  ["dunas-en-el-crepusculo-vc-40", "dunas-en-el-crepusculo"],
  ["paso-en-la-sombra-vc-41", "caminantes-en-la-inmensidad"],
  ["olas-de-arena-vc-42", "ocaso-sobre-el-erg"],
  ["el-oficio-y-la-chispa-vc-44", "el-oficio-y-la-chispa"],
  ["umbral-de-la-medina-au-8", "umbral-de-la-medina"],
  ["linterna-y-arco-dorado-au-9", "arquitectura-urbana"],
  ["linterna-y-arco-dorado", "arquitectura-urbana"],
  ["arco-polilobulado-en-luz-au-10", "arquitectura-urbana"],
  ["arco-polilobulado-en-luz", "arquitectura-urbana"],
  ["vidriera-y-silueta-en-el-patio-au-11", "arquitectura-urbana"],
  ["vidriera-y-silueta-en-el-patio", "arquitectura-urbana"],
  ["tornero-de-madera-en-el-zoco-vc-45", "tornero-de-madera-en-el-zoco"],
  ["contraluz-en-el-callejon-del-zoco-vc-46", "contraluz-en-el-callejon-del-zoco"],
  ["pliegues-del-alto-atlas-pd-10", "pliegues-del-alto-atlas"],
  ["oasis-y-cumbres-del-atlas-pd-11", "oasis-y-cumbres-del-atlas"],
  ["arista-de-arena-y-sombra-pd-12", "arista-de-arena-y-sombra"],
  ["ciguena-bajo-la-lluvia-fn-14", "ciguena-bajo-la-lluvia"],
  ["cuervo-canario-ante-las-cumbres-fn-15", "cuervo-canario-ante-las-cumbres"],
  ["despliegue-de-alas-en-la-cresta-fn-16", "despliegue-de-alas-en-la-cresta"],
  ["vela-de-cristal-carabela-portuguesa-fn-17", "vela-de-cristal-carabela-portuguesa"],
  ["cangrejo-moro-en-el-basalto-fn-18", "cangrejo-moro-en-el-basalto"],
  ["mariposa-monarca-a-contraluz-fn-19", "mariposa-monarca-a-contraluz"],
  ["gaviota-sobre-azul-cobalto-fn-20", "gaviota-sobre-azul-cobalto"],
  ["vuelvepiedras-en-la-orilla-volcanica-fn-21", "vuelvepiedras-en-la-orilla-volcanica"],
  ["gamo-en-el-encinar-fn-22", "fauna-naturaleza"],
  ["gamo-en-el-encinar", "fauna-naturaleza"],
  ["garza-blanca-en-la-orilla", "fauna-naturaleza"],
  ["frontal-clasico-bmw-e30-cr-16", "frontal-clasico-bmw-e30"],
  ["el-esfuerzo-del-portador-vc-47", "viajes-cultura"],
  ["el-esfuerzo-del-portador", "viajes-cultura"],
  ["refugio-en-la-luz-marrakech", "viajes-cultura"],
];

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
        "source": "/:path((?!en(?:/|$)|api/|images/|_next/).+)",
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
    {
        "source": "/projects/la-gomera",
        "destination": "/projects/entre-la-bruma-y-el-volcan",
        "permanent": true
    },
    {
        "source": "/en/projects/la-gomera",
        "destination": "/en/projects/entre-la-bruma-y-el-volcan",
        "permanent": true
    },
    {
        "source": "/projects/ecos-del-sahara",
        "destination": "/projects/silencio-del-desierto",
        "permanent": true
    },
    {
        "source": "/en/projects/ecos-del-sahara",
        "destination": "/en/projects/silencio-del-desierto",
        "permanent": true
    },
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
    ...LEGACY_PORTFOLIO_REDIRECTS.flatMap(([oldSlug, destSlug]) => [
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
