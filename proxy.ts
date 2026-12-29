import { NextResponse, type NextRequest } from "next/server";

const BLOCKED_PROBE_RE =
  /^\/(?:wp-admin|wp-content|wp-includes|phpmyadmin|cgi-bin)(?:\/|$)|^\/\.(?:env|git)|\.(?:php|aspx?|jsp|sql|bak)$/i;

/**
 * Bloquea en borde rutas de escaneo automático y exposición común
 * (WordPress, PHP, archivos .env/.git, backups).
 *
 * Las URL en español (/, /prints, etc.) siempre cargan en español y no
 * redirigen automáticamente a /en por geo o idioma del navegador;
 * el usuario cambia entre ES y EN desde el selector manual.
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

  return NextResponse.next();
}

export const config = {
  matcher: [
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
