import { NextResponse, type NextRequest } from "next/server";

const ENGLISH_COUNTRIES = new Set(["US", "CA", "GB", "AU", "NZ", "IE"]);
const SPANISH_COUNTRIES = new Set([
  "ES", "MX", "AR", "CO", "CL", "PE", "EC", "VE", "UY", "PY",
  "BO", "CR", "PA", "DO", "GT", "HN", "NI", "SV", "CU", "PR", "GQ",
]);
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

/**
 * 1. En raíz (`/`), redirige a `/en` a visitantes internacionales fuera de países
 *    hispanohablantes (p. ej. EE. UU., China/Asia o Europa) cuando su idioma no es español,
 *    respetando la cookie manual (`javier_lang_pref`) y sin redirigir bots SEO.
 * 2. Bloquea en borde rutas de escaneo automático y exposición común
 *    (WordPress, PHP, archivos .env/.git, backups).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    const langPref = request.cookies.get("javier_lang_pref")?.value;
    if (langPref === "es") {
      return NextResponse.next();
    }

    const ua = request.headers.get("user-agent") ?? "";
    if (CRAWLER_RE.test(ua)) {
      const res = NextResponse.next();
      res.headers.set("Vary", "Accept-Language, Cookie, x-vercel-ip-country");
      return res;
    }

    const country = (request.headers.get("x-vercel-ip-country") ?? "").toUpperCase();
    const acceptLang = request.headers.get("accept-language");
    const isBrowserNavigate = request.headers.get("sec-fetch-mode") === "navigate";
    const { wantsSpanish, prefersEnglish, isEastAsianPrimary } =
      resolveLanguageSignals(acceptLang);

    const isNonSpanishCountry = country !== "" && !SPANISH_COUNTRIES.has(country);
    const shouldRedirectToEn =
      langPref === "en" ||
      (!wantsSpanish &&
        (ENGLISH_COUNTRIES.has(country) ||
          isNonSpanishCountry ||
          (isBrowserNavigate && (prefersEnglish || isEastAsianPrimary))));

    if (shouldRedirectToEn) {
      const target = request.nextUrl.clone();
      target.pathname = "/en";
      const res = NextResponse.redirect(target, 307);
      res.headers.set("Cache-Control", "private, no-store");
      res.headers.set("Vary", "Accept-Language, Cookie, x-vercel-ip-country");
      return res;
    }

    const res = NextResponse.next();
    res.headers.set("Vary", "Accept-Language, Cookie, x-vercel-ip-country");
    return res;
  }

  return new NextResponse("Forbidden", {
    status: 403,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

export const config = {
  matcher: [
    "/",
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
