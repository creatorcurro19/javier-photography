import { CATEGORY_METADATA, PHOTO_CATEGORIES, type PhotoCategory } from "@/types/photo";

export const CATEGORY_SLUG_SET = new Set<string>(PHOTO_CATEGORIES);

const STATIC_ROUTE_LABELS: Record<string, string> = {
  "/": "Inicio (Portada)",
  "/portfolio": "Galería completa",
  "/selected-work": "Obras Seleccionadas",
  "/prints": "Tienda Fine Art (Prints)",
  "/projects": "Series y Proyectos",
  "/cuaderno": "Cuaderno de Campo",
  "/guias": "Guías de Coleccionismo",
  "/servicios": "Servicios y Encargos",
  "/licensing": "Licencias Editoriales",
  "/about": "Sobre Javier",
  "/contact": "Contacto",
  "/dossier": "Dossier Profesional",
  "/regalar": "Tarjeta Regalo",
  "/links": "Enlaces (Bio)",
  "/condiciones": "Condiciones de Venta",
  "/desistimiento": "Desistimiento (14 días)",
  "/legal": "Aviso Legal y Privacidad",
};

export interface ParsedPublicRoute {
  lang: "es" | "en";
  canonicalPath: string;
  categorySlug: PhotoCategory | null;
  workSlugCandidate: string | null;
}

/**
 * Normaliza una ruta pública del portfolio (ES o `/en/...`) a una clave estable
 * y determina si apunta a una categoría o a una ficha individual de obra.
 */
export function parsePublicRoute(rawPathname: string): ParsedPublicRoute {
  const cleaned = (rawPathname || "/")
    .split(/[?#]/)[0]
    .replace(/\/{2,}/g, "/")
    .trim();

  const noTrailing = cleaned.length > 1 ? cleaned.replace(/\/+$/, "") : cleaned || "/";
  const isEn = noTrailing === "/en" || noTrailing.startsWith("/en/");
  const stripped = isEn
    ? noTrailing === "/en"
      ? "/"
      : noTrailing.slice(3) || "/"
    : noTrailing;

  const safePath = stripped.slice(0, 140) || "/";
  const segments = safePath.split("/").filter(Boolean);

  let categorySlug: PhotoCategory | null = null;
  let workSlugCandidate: string | null = null;

  if (segments[0] === "portfolio" && segments.length === 2) {
    const seg = segments[1].toLowerCase();
    if (CATEGORY_SLUG_SET.has(seg)) {
      categorySlug = seg as PhotoCategory;
    } else if (/^[a-z0-9-]+$/i.test(seg)) {
      workSlugCandidate = seg;
    }
  }

  return {
    lang: isEn ? "en" : "es",
    canonicalPath: safePath,
    categorySlug,
    workSlugCandidate,
  };
}

/**
 * Devuelve una etiqueta legible para el panel de administración a partir de una ruta canónica.
 */
export function formatAnalyticsPathLabel(pathOrRaw: string): string {
  const parsed = parsePublicRoute(pathOrRaw);
  if (parsed.categorySlug) {
    const meta = CATEGORY_METADATA[parsed.categorySlug];
    return meta ? `Categoría · ${meta.title}` : parsed.canonicalPath;
  }
  if (STATIC_ROUTE_LABELS[parsed.canonicalPath]) {
    return STATIC_ROUTE_LABELS[parsed.canonicalPath];
  }
  if (parsed.canonicalPath.startsWith("/projects/")) {
    return `Serie · ${parsed.canonicalPath.replace("/projects/", "")}`;
  }
  if (parsed.canonicalPath.startsWith("/cuaderno/")) {
    return `Cuaderno · ${parsed.canonicalPath.replace("/cuaderno/", "")}`;
  }
  if (parsed.canonicalPath.startsWith("/guias/")) {
    return `Guía · ${parsed.canonicalPath.replace("/guias/", "")}`;
  }
  if (parsed.canonicalPath.startsWith("/servicios/")) {
    return `Servicio · ${parsed.canonicalPath.replace("/servicios/", "")}`;
  }
  if (parsed.workSlugCandidate) {
    return `Obra · ${parsed.workSlugCandidate}`;
  }
  return parsed.canonicalPath;
}

/**
 * Agrupa un referrer HTTP en un origen limpio y legible (sin almacenar URLs ni parámetros).
 */
export function normalizeReferrerSource(rawReferrer: string | null | undefined): string {
  const trimmed = (rawReferrer || "").trim();
  if (!trimmed || trimmed === "direct") return "Directo";

  let host = trimmed.toLowerCase();
  if (host.includes("://")) {
    try {
      host = new URL(trimmed).hostname.toLowerCase();
    } catch {
      return "Directo";
    }
  }
  host = host.replace(/^www\./, "").replace(/[^a-z0-9.-]/g, "").slice(0, 64);

  if (!host || host === "jaraleditions.com" || host === "localhost" || host === "127.0.0.1") {
    return "Directo";
  }
  if (host === "google" || host.startsWith("google.") || host.endsWith(".google.com")) {
    return "Google";
  }
  if (host.includes("pinterest.") || host === "pin.it") {
    return "Pinterest";
  }
  if (host.includes("instagram.com") || host === "l.instagram.com") {
    return "Instagram";
  }
  if (host === "bing.com" || host.endsWith(".bing.com")) {
    return "Bing";
  }
  if (host.includes("chatgpt.com") || host.includes("openai.com")) {
    return "ChatGPT / OpenAI";
  }
  if (host.includes("perplexity.ai")) {
    return "Perplexity";
  }
  if (host.includes("duckduckgo.com")) {
    return "DuckDuckGo";
  }
  if (host.includes("facebook.com") || host === "lm.facebook.com" || host === "l.facebook.com") {
    return "Facebook";
  }
  if (host === "t.co" || host.includes("twitter.com") || host === "x.com") {
    return "X / Twitter";
  }
  if (host.includes("linkedin.com") || host === "lnkd.in") {
    return "LinkedIn";
  }
  if (host === "vercel.com" || host.endsWith(".vercel.app")) {
    return "Vercel";
  }
  return host;
}
