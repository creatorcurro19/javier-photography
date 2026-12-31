#!/usr/bin/env node
/**
 * Notifica a Bing / IndexNow (api.indexnow.org) las URLs publicadas o actualizadas.
 *
 * Uso:
 *   node scripts/ping-indexnow.mjs                  # Envía rutas principales + todas las obras y series (ES y EN)
 *   node scripts/ping-indexnow.mjs --paths /a,/b    # Envía solo rutas concretas (ES y EN)
 */

import fs from "node:fs";
import path from "node:path";

const SITE_URL = "https://www.jaraleditions.com";
const HOST = new URL(SITE_URL).host;
const INDEXNOW_KEY = "b8e4f9a2c1d64e7a9b3c5d8e1f2a4b6c";
const KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;

const CORE_PATHS = [
  "/",
  "/portfolio",
  "/prints",
  "/projects",
  "/about",
  "/contact",
  "/servicios",
  "/licensing",
  "/cuaderno",
  "/guias",
  "/dossier",
  "/legal",
  "/condiciones",
  "/desistimiento",
];

function addLocalizedPair(set, rawPath) {
  const clean = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  set.add(`${SITE_URL}${clean}`);
  if (!clean.startsWith("/en") && !clean.startsWith("/api") && !clean.endsWith(".xml")) {
    set.add(`${SITE_URL}${clean === "/" ? "/en" : `/en${clean}`}`);
  }
}

function buildAllUrls() {
  const urls = new Set();
  for (const p of CORE_PATHS) addLocalizedPair(urls, p);
  urls.add(`${SITE_URL}/sitemap.xml`);
  urls.add(`${SITE_URL}/image-sitemap.xml`);
  urls.add(`${SITE_URL}/feed.xml`);
  urls.add(`${SITE_URL}/llms.txt`);
  urls.add(`${SITE_URL}/llms-full.txt`);

  const worksPath = path.join(process.cwd(), "data", "works.ts");
  const src = fs.readFileSync(worksPath, "utf8");

  const sStart = src.indexOf("= [", src.indexOf("export const SERIES")) + 2;
  const sEnd = src.indexOf("];", sStart) + 1;
  const series = JSON.parse(src.slice(sStart, sEnd));
  for (const s of series) {
    if (s.slug) addLocalizedPair(urls, `/projects/${s.slug}`);
  }

  const wStart = src.indexOf("= [", src.indexOf("export const WORKS")) + 2;
  const wEnd = src.lastIndexOf("];") + 1;
  const works = JSON.parse(src.slice(wStart, wEnd));
  for (const w of works) {
    if (w.slug) addLocalizedPair(urls, `/portfolio/${w.slug}`);
  }

  const guidesPath = path.join(process.cwd(), "data", "collector-guides.ts");
  if (fs.existsSync(guidesPath)) {
    const gSrc = fs.readFileSync(guidesPath, "utf8");
    for (const m of gSrc.matchAll(/\bslug:\s*"([^"]+)"/g)) {
      addLocalizedPair(urls, `/guias/${m[1]}`);
    }
  }

  return Array.from(urls);
}

async function main() {
  const args = process.argv.slice(2);
  const pathsFlagIdx = args.indexOf("--paths");
  let urlList;

  if (pathsFlagIdx !== -1 && args[pathsFlagIdx + 1]) {
    const urls = new Set();
    for (const p of args[pathsFlagIdx + 1].split(",")) {
      const trimmed = p.trim();
      if (trimmed) addLocalizedPair(urls, trimmed);
    }
    urlList = Array.from(urls);
  } else {
    urlList = buildAllUrls();
  }

  const payload = {
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList: urlList.slice(0, 10000),
  };

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });

  const body = await res.text().catch(() => "");
  if (res.status !== 200 && res.status !== 202) {
    console.error(`✗ IndexNow devolvió HTTP ${res.status}: ${body || "(sin cuerpo)"}`);
    process.exit(1);
  }

  console.log(`✓ IndexNow OK (HTTP ${res.status}) — ${payload.urlList.length} URLs enviadas a Bing/IndexNow.`);
}

main().catch((err) => {
  console.error("✗ Error enviando a IndexNow:", err);
  process.exit(1);
});
