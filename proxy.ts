import { NextResponse, type NextRequest } from "next/server";

const SPANISH_COUNTRIES = new Set([
  "ES", "AD", "MX", "AR", "CO", "CL", "PE", "EC", "VE", "UY", "PY",
  "BO", "CR", "PA", "DO", "GT", "HN", "NI", "SV", "CU", "PR", "GQ",
]);

const SPANISH_HTML_PATH_RE =
  /^\/(?:$|about|cliente(?:\/.*)?|condiciones|contact|cuaderno(?:\/.*)?|dossier|guias(?:\/.*)?|legal|licensing|links|portfolio(?:\/.*)?|prints|projects(?:\/.*)?|regalar|selected-work|servicios(?:\/.*)?|stories)$/i;

const BLOCKED_PROBE_RE =
  /^\/(?:wp-admin|wp-content|wp-includes|phpmyadmin|cgi-bin)(?:\/|$)|^\/\.(?:env|git)|\.(?:php|aspx?|jsp|sql|bak)$/i;

const CRAWLER_RE =
  /bot|crawl|spider|slurp|googlebot|google-inspectiontool|google-site-verification|google-extended|googleother|google-read-aloud|feedfetcher-google|apis-google|mediapartners-google|adsbot|storebot|bingbot|bingpreview|yandex|duckduckbot|baiduspider|facebookexternalhit|meta-externalagent|pinterest|twitterbot|linkedinbot|whatsapp|applebot|lighthouse|pagespeed|oai-searchbot|oai-adsbot|chatgpt-user|claudebot|perplexity|semrush|ahrefs|petalbot|bytespider|sogou|yisouspider|360spider/i;

function parseAcceptLanguage(acceptLanguage: string | null) {
  if (!acceptLanguage) return [] as Array<{ lang: string; q: number }>;
  return acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, qPart] = part.trim().split(";");
      const q = qPart?.startsWith("q=") ? parseFloat(qPart.slice(2)) : 1;
      return { lang: tag.toLowerCase(), q: Number.isFinite(q) ? q : 1 };
    })
    .filter((entry) => entry.lang.length > 0 && entry.lang !== "*")
    .sort((a, b) => b.q - a.q);
}

function resolveLanguageSignals(acceptLanguage: string | null) {
  const entries = parseAcceptLanguage(acceptLanguage);
  let wantsSpanish = false;
  let prefersEnglish = false;

  for (const entry of entries) {
    if (entry.lang === "es" || entry.lang.startsWith("es-")) {
      wantsSpanish = !prefersEnglish;
      break;
    }
    if (entry.lang === "en" || entry.lang.startsWith("en-")) {
      prefersEnglish = true;
      break;
    }
  }

  const primary = entries[0]?.lang ?? "";
  const isEastAsianPrimary = /^(?:zh|ja|ko)\b/.test(primary);

  return { wantsSpanish, prefersEnglish, isEastAsianPrimary };
}

function shouldRedirectToEnglish(request: NextRequest): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  if (
    request.headers.get("next-router-prefetch") === "1" ||
    request.headers.get("rsc") === "1"
  ) {
    return false;
  }

  const langPref = request.cookies.get("javier_lang_pref")?.value;
  if (langPref === "es") return false;
  if (langPref === "en") return true;

  const country = (request.headers.get("x-vercel-ip-country") ?? "").toUpperCase();
  if (country !== "") {
    return !SPANISH_COUNTRIES.has(country);
  }

  // Sin cabecera geo (entorno local o proxy sin país), solo redirigir en raíz
  // cuando el navegador solicita activamente idioma inglés o asiático oriental.
  if (request.nextUrl.pathname !== "/") return false;
  const isBrowserNavigate = request.headers.get("sec-fetch-mode") === "navigate";
  const { wantsSpanish, prefersEnglish, isEastAsianPrimary } = resolveLanguageSignals(
    request.headers.get("accept-language")
  );
  return isBrowserNavigate && !wantsSpanish && (prefersEnglish || isEastAsianPrimary);
}

/**
 * 1. Bloquea en borde rutas de escaneo automático y exposición común
 *    (WordPress, PHP, archivos .env/.git, backups).
 * 2. En rutas públicas en español (`/` y equivalentes), redirige a `/en...`
 *    a todo visitante fuera de España y Latinoamérica, respetando bots SEO
 *    y la preferencia manual (`javier_lang_pref=es`).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (BLOCKED_PROBE_RE.test(pathname)) {
    return new NextResponse("Forbidden", {
      status: 403,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
      },
    });
  }

  if (SPANISH_HTML_PATH_RE.test(pathname)) {
    const ua = request.headers.get("user-agent") ?? "";
    if (CRAWLER_RE.test(ua)) {
      const res = NextResponse.next();
      res.headers.set("Vary", "Accept-Language, Cookie, x-vercel-ip-country");
      return res;
    }

    if (shouldRedirectToEnglish(request)) {
      const target = request.nextUrl.clone();
      target.pathname = pathname === "/" ? "/en" : `/en${pathname}`;
      const res = NextResponse.redirect(target, 307);
      res.headers.set("Cache-Control", "private, no-store");
      res.headers.set("Vary", "Accept-Language, Cookie, x-vercel-ip-country");
      return res;
    }

    const res = NextResponse.next();
    res.headers.set("Vary", "Accept-Language, Cookie, x-vercel-ip-country");
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/about",
    "/cliente",
    "/cliente/:path*",
    "/condiciones",
    "/contact",
    "/cuaderno",
    "/cuaderno/:path*",
    "/dossier",
    "/guias",
    "/guias/:path*",
    "/legal",
    "/licensing",
    "/links",
    "/portfolio",
    "/portfolio/:path*",
    "/prints",
    "/projects",
    "/projects/:path*",
    "/regalar",
    "/selected-work",
    "/servicios",
    "/servicios/:path*",
    "/stories",
    "/wp-admin",
    "/wp-admin/:path*",
    "/wp-content",
    "/wp-content/:path*",
    "/wp-includes",
    "/wp-includes/:path*",
    "/phpmyadmin",
    "/phpmyadmin/:path*",
    "/cgi-bin",
    "/cgi-bin/:path*",
    "/(\\.env.*)",
    "/(\\.git.*)",
    "/(.*\\.php)",
    "/(.*\\.asp)",
    "/(.*\\.aspx)",
    "/(.*\\.jsp)",
    "/(.*\\.sql)",
    "/(.*\\.bak)",
  ],
};
