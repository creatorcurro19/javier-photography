import { NextResponse, type NextRequest } from "next/server";

const ENGLISH_COUNTRIES = new Set(["US", "CA", "GB", "AU", "NZ", "IE"]);
const CRAWLER_RE =
  /bot|crawl|spider|slurp|googlebot|google-inspectiontool|google-site-verification|google-extended|googleother|google-read-aloud|feedfetcher-google|apis-google|mediapartners-google|adsbot|storebot|bingbot|bingpreview|yandex|duckduckbot|baiduspider|facebookexternalhit|meta-externalagent|pinterest|twitterbot|linkedinbot|whatsapp|applebot|lighthouse|pagespeed|oai-searchbot|oai-adsbot|chatgpt-user|claudebot|perplexity|semrush|ahrefs|petalbot|bytespider/i;

function prefersEnglish(acceptLanguage: string | null): boolean {
  if (!acceptLanguage) return false;
  const parsed = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, qPart] = part.trim().split(";");
      const q = qPart?.startsWith("q=") ? parseFloat(qPart.slice(2)) : 1;
      return { lang: tag.toLowerCase(), q: Number.isFinite(q) ? q : 1 };
    })
    .filter((entry) => entry.lang.length > 0)
    .sort((a, b) => b.q - a.q);

  for (const entry of parsed) {
    if (entry.lang.startsWith("es")) return false;
    if (entry.lang.startsWith("en")) return true;
  }
  return false;
}

/**
 * 1. En raíz (`/`), redirige visitantes de EE.UU. y navegadores en inglés a `/en`
 *    respetando la cookie de preferencia manual (`javier_lang_pref`) y sin redirigir bots SEO.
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
    const wantsSpanish = Boolean(acceptLang && /^\s*es\b/i.test(acceptLang));

    const shouldRedirectToEn =
      langPref === "en" ||
      (ENGLISH_COUNTRIES.has(country) && !wantsSpanish) ||
      (isBrowserNavigate && prefersEnglish(acceptLang));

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
