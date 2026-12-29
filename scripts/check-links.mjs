#!/usr/bin/env node
/**
 * Comprueba la integridad de enlaces internos y rutas de imágenes en el repositorio.
 * Uso estático: node scripts/check-links.mjs
 * Uso con servidor levantado: node scripts/check-links.mjs --url=http://127.0.0.1:3000
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BASE_URL_ARG = process.argv.find((a) => a.startsWith("--url="));
const LIVE_URL = BASE_URL_ARG ? BASE_URL_ARG.slice("--url=".length).replace(/\/$/, "") : null;

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, files);
    } else if (/\.(ts|tsx|mjs)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

// 1. Recolectar rutas reales de app/ (eliminando grupos entre paréntesis como /(es) o /(en))
const appPages = new Set(["/"]);
for (const file of walk(path.join(ROOT, "app"))) {
  if (path.basename(file) === "page.tsx") {
    const relDir = path.relative(path.join(ROOT, "app"), path.dirname(file));
    const segments = relDir
      .replace(/\\/g, "/")
      .split("/")
      .filter((s) => s && !(s.startsWith("(") && s.endsWith(")")));
    const route = segments.length === 0 ? "/" : `/${segments.join("/")}`;
    appPages.add(route);
  }
}

// 2. Recolectar slugs y rutas de imágenes desde data/works.ts y data/service-landings.ts
const worksSrc = fs.readFileSync(path.join(ROOT, "data/works.ts"), "utf8");
const seriesStart = worksSrc.indexOf("= [", worksSrc.indexOf("export const SERIES")) + 2;
const seriesEnd = worksSrc.indexOf("];", seriesStart) + 1;
const seriesList = JSON.parse(worksSrc.slice(seriesStart, seriesEnd));

const worksStart = worksSrc.indexOf("= [", worksSrc.indexOf("export const WORKS")) + 2;
const worksEnd = worksSrc.lastIndexOf("];") + 1;
const worksList = JSON.parse(worksSrc.slice(worksStart, worksEnd));

const legacyRedirectsPath = path.join(ROOT, "data/legacy-redirects.json");
const legacyRedirects = JSON.parse(fs.readFileSync(legacyRedirectsPath, "utf8"));

const nextCfgSrc = fs.readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
const redirects = new Set();
for (const m of nextCfgSrc.matchAll(/"source":\s*"(\/[^"]+)"/g)) {
  redirects.add(m[1]);
}
for (const [oldSlug] of legacyRedirects.portfolio ?? []) {
  redirects.add(`/portfolio/${oldSlug}`);
  redirects.add(`/en/portfolio/${oldSlug}`);
}
for (const [oldSlug] of legacyRedirects.projects ?? []) {
  redirects.add(`/projects/${oldSlug}`);
  redirects.add(`/en/projects/${oldSlug}`);
}

const landingsSrc = fs.readFileSync(path.join(ROOT, "data/service-landings.ts"), "utf8");
const serviceSlugs = new Set([...landingsSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]));

const configSrc = fs.readFileSync(path.join(ROOT, "data/site-config.ts"), "utf8");
const cuadernoStart = configSrc.indexOf("= [", configSrc.indexOf("export const CUADERNO_POSTS")) + 2;
const cuadernoEnd = configSrc.indexOf("];", cuadernoStart) + 1;
const cuadernoPosts = JSON.parse(configSrc.slice(cuadernoStart, cuadernoEnd));

const categories = new Set([
  "fauna-naturaleza",
  "paisajes-documental",
  "coches-rally",
  "arquitectura-urbana",
  "viajes-cultura",
]);
const workSlugs = new Set(worksList.map((w) => w.slug));
const seriesSlugs = new Set(seriesList.map((s) => s.slug));
const cuadernoSlugs = new Set(cuadernoPosts.map((c) => c.slug));

const errors = [];

// 3. Verificar que cada imagen referenciada exista en public/
for (const w of worksList) {
  const imgFile = path.join(ROOT, "public", w.image);
  if (!fs.existsSync(imgFile)) {
    errors.push(`Imagen ausente en public: ${w.image} (obra ${w.slug})`);
  }
}
for (const s of seriesList) {
  const imgFile = path.join(ROOT, "public", s.coverImage);
  if (!fs.existsSync(imgFile)) {
    errors.push(`Portada de serie ausente: ${s.coverImage} (serie ${s.slug})`);
  }
}

// 4. Comprobar href="/..." estáticos en app/, components/ y data/
function isValidInternalPath(rawPath) {
  let cleanPath = rawPath.split("#")[0].split("?")[0];
  if (cleanPath === "/en" || cleanPath === "/en/") cleanPath = "/";
  else if (cleanPath.startsWith("/en/")) cleanPath = cleanPath.slice(3);
  if (!cleanPath || cleanPath === "/") return true;
  if (appPages.has(cleanPath)) return true;
  if (redirects.has(cleanPath)) return true;
  if (fs.existsSync(path.join(ROOT, "public", cleanPath))) return true;
  if (cleanPath.startsWith("/api/")) return true;

  if (cleanPath.startsWith("/portfolio/")) {
    const slug = cleanPath.slice("/portfolio/".length);
    return categories.has(slug) || workSlugs.has(slug);
  }
  if (cleanPath.startsWith("/projects/")) {
    const slug = cleanPath.slice("/projects/".length);
    return seriesSlugs.has(slug);
  }
  if (cleanPath.startsWith("/servicios/")) {
    const slug = cleanPath.slice("/servicios/".length);
    return serviceSlugs.has(slug);
  }
  if (cleanPath.startsWith("/cuaderno/")) {
    const slug = cleanPath.slice("/cuaderno/".length);
    return cuadernoSlugs.has(slug);
  }
  if (
    cleanPath === "/sitemap.xml" ||
    cleanPath === "/image-sitemap.xml" ||
    cleanPath === "/feed.xml" ||
    cleanPath === "/catalog-feed.xml" ||
    cleanPath === "/catalog-feed.csv" ||
    cleanPath === "/catalog-feed-es.csv" ||
    cleanPath === "/openai-feed.jsonl" ||
    cleanPath === "/llms.txt" ||
    cleanPath === "/llms-full.txt" ||
    cleanPath === "/robots.txt" ||
    cleanPath === "/manifest.webmanifest"
  ) {
    return true;
  }
  if (cleanPath.startsWith("/guias/")) {
    const guidesSrc = fs.readFileSync(path.join(ROOT, "data/collector-guides.ts"), "utf8");
    const slug = cleanPath.slice("/guias/".length);
    return guidesSrc.includes(`slug: "${slug}"`);
  }
  return false;
}

const staticLinks = new Set();
for (const dir of ["app", "components", "data"]) {
  for (const file of walk(path.join(ROOT, dir))) {
    const text = fs.readFileSync(file, "utf8");
    const lines = text.split("\n");
    lines.forEach((line, idx) => {
      for (const m of line.matchAll(/href=["'](\/[^"']*)["']/g)) {
        const href = m[1];
        if (href.startsWith("//")) continue;
        staticLinks.add(href.split("#")[0].split("?")[0] || "/");
        if (!isValidInternalPath(href)) {
          errors.push(`Enlace roto (${path.relative(ROOT, file)}:${idx + 1}): ${href}`);
        }
      }
    });
  }
}

// 4b. Guardias SEO permanentes: integridad de redirects, robots, proxy y rel="nofollow" en enlaces con query
const portfolioLegacySrcs = new Set((legacyRedirects.portfolio ?? []).map(([s]) => s));
for (const [oldSlug, destSlug] of legacyRedirects.portfolio ?? []) {
  if (workSlugs.has(oldSlug) || categories.has(oldSlug)) {
    errors.push(`Redirección duplicada/activa en legacy-redirects.json: /portfolio/${oldSlug}`);
  }
  if (!categories.has(destSlug) && !workSlugs.has(destSlug)) {
    errors.push(`Redirección rota (404) en legacy-redirects.json: /portfolio/${oldSlug} → /portfolio/${destSlug}`);
  }
  if (portfolioLegacySrcs.has(destSlug)) {
    errors.push(`Cadena de redirección en legacy-redirects.json: ${oldSlug} → ${destSlug}`);
  }
}

const projectLegacySrcs = new Set((legacyRedirects.projects ?? []).map(([s]) => s));
for (const [oldSlug, destPath] of legacyRedirects.projects ?? []) {
  if (seriesSlugs.has(oldSlug)) {
    errors.push(`Redirección de serie activa en legacy-redirects.json: /projects/${oldSlug}`);
  }
  if (!isValidInternalPath(destPath)) {
    errors.push(`Redirección de serie rota en legacy-redirects.json: /projects/${oldSlug} → ${destPath}`);
  }
  if (destPath.startsWith("/projects/") && projectLegacySrcs.has(destPath.slice("/projects/".length))) {
    errors.push(`Cadena de redirección de serie en legacy-redirects.json: ${oldSlug} → ${destPath}`);
  }
}

for (const m of nextCfgSrc.matchAll(/"source":\s*"(\/[^"*:(]+)",\s*\n\s*"destination":\s*"(\/[^":]+)"/g)) {
  const [, src, dest] = m;
  if (!isValidInternalPath(dest)) {
    errors.push(`Redirección rota en next.config.ts: ${src} → ${dest}`);
  }
  if (redirects.has(dest)) {
    errors.push(`Cadena de redirección en next.config.ts: ${src} → ${dest}`);
  }
}

const proxySrc = fs.readFileSync(path.join(ROOT, "proxy.ts"), "utf8");
if (proxySrc.includes("NextResponse.redirect")) {
  for (const requiredBot of ["googlebot", "google-inspectiontool", "googleother"]) {
    if (!proxySrc.includes(requiredBot)) {
      errors.push(`proxy.ts CRAWLER_RE debe incluir "${requiredBot}" para evitar 307 en Google Search Console.`);
    }
  }
}

const robotsSrc = fs.readFileSync(path.join(ROOT, "app/robots.ts"), "utf8");
if (robotsSrc.includes('"/cliente"') || robotsSrc.includes('"/en/cliente"')) {
  errors.push('app/robots.ts no debe incluir /cliente en disallow (usa noindex, no bloqueo por robots.txt).');
}
if (!robotsSrc.includes('"/api/og"') || !robotsSrc.includes('"/api/pin-image/"')) {
  errors.push('app/robots.ts debe permitir /api/og y /api/pin-image/.');
}
if (!nextCfgSrc.includes('"/api/((?!og$|og/|pin-image/).*)"')) {
  errors.push('next.config.ts no debe aplicar X-Robots-Tag: noindex sobre /api/og ni /api/pin-image/.');
}

const rootLayoutSrc = fs.readFileSync(path.join(ROOT, "lib/root-layout.tsx"), "utf8");
if (rootLayoutSrc.includes("buildLanguageAlternates")) {
  errors.push("lib/root-layout.tsx no debe inyectar buildLanguageAlternates en el layout raíz (rompe canonicals de páginas noindex).");
}
const metadataSrc = fs.readFileSync(path.join(ROOT, "lib/metadata.ts"), "utf8");
if (!metadataSrc.includes("!isNoIndex")) {
  errors.push("lib/metadata.ts debe omitir alternates en páginas con robots.index === false.");
}

// Exigir rel="nofollow" en enlaces públicos parametrizados (/contact?..., /prints?...) o hacia /cliente
function extractJsxTagAttrs(source, startIdx) {
  let depth = 0;
  let quote = null;
  for (let i = startIdx; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\" && i + 1 < source.length) {
        i++;
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}" && depth > 0) {
      depth--;
    } else if (ch === ">" && depth === 0) {
      return source.slice(startIdx, i);
    }
  }
  return "";
}

const localizedLinkSrc = fs.readFileSync(
  path.join(ROOT, "components/ui/LocalizedLink.tsx"),
  "utf8"
);
if (
  !localizedLinkSrc.includes('resolvedHref.includes("?")') ||
  !localizedLinkSrc.includes('"nofollow"')
) {
  errors.push(
    'components/ui/LocalizedLink.tsx debe aplicar rel="nofollow" automáticamente en enlaces internos con query o hacia /cliente.'
  );
}

for (const dir of ["app", "components"]) {
  for (const file of walk(path.join(ROOT, dir))) {
    const relFile = path.relative(ROOT, file).replace(/\\/g, "/");
    if (relFile.startsWith("app/admin/") || relFile.startsWith("components/admin/")) continue;
    const text = fs.readFileSync(file, "utf8");
    for (const m of text.matchAll(/<(?:Link|a)(?=[\s\n])/g)) {
      const attrs = extractJsxTagAttrs(text, m.index + m[0].length);
      const hasQueryCta =
        /href\s*=\s*(?:"\/(?:contact|prints)\?|\{`\/(?:contact|prints)\?)/.test(attrs) ||
        /href\s*=\s*\{landing\.(?:primary|secondary)Cta\.href\}/.test(attrs) ||
        /href\s*=\s*"\/(?:en\/)?cliente"/.test(attrs);
      const hasNoFollow =
        /rel\s*=\s*(?:"[^"]*\bnofollow\b[^"]*"|'[^']*\bnofollow\b[^']*'|\{[^}]*\bnofollow\b[^}]*\})/i.test(
          attrs
        );
      if (hasQueryCta && !hasNoFollow) {
        const line = text.slice(0, m.index).split("\n").length;
        errors.push(`Falta rel="nofollow" en enlace parametrizado/privado (${relFile}:${line})`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error("\n✗ Errores de enlaces o recursos:\n");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

// 4. Comprobar integridad inmutable de slots RSS de Pinterest (evita que obras sin createdAt cambien de pubDate)
const legacySlotsPath = path.join(ROOT, "data/pinterest-legacy-slots.json");
const legacySlots = JSON.parse(fs.readFileSync(legacySlotsPath, "utf8"));
const slotErrors = [];
for (const w of worksList) {
  const hasCreated = Boolean(w.createdAt && Number.isFinite(Date.parse(w.createdAt)));
  if (hasCreated) continue;
  const requiredFeeds = [w.category];
  if (w.category !== "coches-rally") requiredFeeds.push("all");
  if (w.prints) requiredFeeds.push("prints");
  for (const feedName of requiredFeeds) {
    const slotVal = legacySlots?.[feedName]?.[w.id];
    if (typeof slotVal !== "number" || !Number.isInteger(slotVal) || slotVal < 0) {
      slotErrors.push(`Obra "${w.id}" (${w.slug}) sin createdAt ni slot fijo en data/pinterest-legacy-slots.json[${feedName}]`);
    }
  }
}
for (const [feedName, map] of Object.entries(legacySlots)) {
  const vals = Object.values(map);
  if (new Set(vals).size !== vals.length) {
    slotErrors.push(`Slots duplicados detectados en data/pinterest-legacy-slots.json[${feedName}]`);
  }
}

// 5b. Integridad del registro anti-duplicados de Pinterest (pinterest-published.json)
const publishedPath = path.join(ROOT, "data/pinterest-published.json");
const publishedLedger = JSON.parse(fs.readFileSync(publishedPath, "utf8"));
const workById = new Map(worksList.map((w) => [w.id, w]));

for (const [id, ownerCat] of Object.entries(publishedLedger.crossBoardOwners ?? {})) {
  if (!workById.has(id)) {
    slotErrors.push(`Obra desconocida en pinterest-published.json[crossBoardOwners]: "${id}"`);
  }
  const work = workById.get(id);
  const retiredInCurrentCat = publishedLedger.retiredByCategory?.[work?.category] ?? [];
  if (work && work.category !== ownerCat && !retiredInCurrentCat.includes(id)) {
    slotErrors.push(`Obra "${id}" en crossBoardOwners (${ownerCat}) debe estar retirada de ${work.category}`);
  }
}

for (const [cat, ids] of Object.entries(publishedLedger.retiredByCategory ?? {})) {
  if (new Set(ids).size !== ids.length) {
    slotErrors.push(`IDs duplicados en pinterest-published.json[retiredByCategory][${cat}]`);
  }
  for (const id of ids) {
    if (!workById.has(id)) {
      slotErrors.push(`ID inexistente "${id}" en pinterest-published.json[retiredByCategory][${cat}]`);
    }
  }
}

for (const [cat, id] of Object.entries(publishedLedger.fallbackAnchorByCategory ?? {})) {
  const work = workById.get(id);
  if (!work || work.category !== cat) {
    slotErrors.push(`Ancla "${id}" en fallbackAnchorByCategory[${cat}] no pertenece a esa categoría`);
  }
  if (!publishedLedger.lockedPinSnapshots?.[id]) {
    slotErrors.push(`Ancla "${id}" en fallbackAnchorByCategory[${cat}] requiere entrada en lockedPinSnapshots`);
  }
}

if (slotErrors.length > 0) {
  console.error("\n✗ Fallo de integridad RSS Pinterest:\n");
  for (const e of slotErrors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(`✓ Validación estática de enlaces OK (${staticLinks.size} rutas comprobadas, ${worksList.length} imágenes verificadas).`);

if (LIVE_URL) {
  const toFetch = new Set([
    ...appPages,
    "/projects/la-gomera",
    "/stories",
    ...[...categories].map((c) => `/portfolio/${c}`),
    ...[...seriesSlugs].map((s) => `/projects/${s}`),
    ...[...serviceSlugs].map((s) => `/servicios/${s}`),
    ...worksList.slice(0, 10).map((w) => `/portfolio/${w.slug}`),
  ]);
  // Omitir rutas dinámicas sin parámetro concreto
  const concrete = [...toFetch].filter((p) => !p.includes("["));
  const liveFailures = [];
  for (const route of concrete) {
    try {
      const res = await fetch(`${LIVE_URL}${route}`, {
        redirect: "follow",
        signal: AbortSignal.timeout(10000),
      });
      if (res.status >= 400) {
        liveFailures.push(`${res.status} ${route}`);
      }
    } catch (err) {
      liveFailures.push(`ERR ${route}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  if (liveFailures.length > 0) {
    console.error("\n✗ Fallos HTTP en rutas:\n", liveFailures.join("\n"));
    process.exit(1);
  }
  console.log(`✓ Comprobación HTTP en vivo OK (${concrete.length} rutas sin 404/500).`);
}
