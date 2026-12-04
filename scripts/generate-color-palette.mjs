#!/usr/bin/env node
/**
 * Extrae la paleta de color dominante de cada obra del catálogo en build/dev
 * usando sharp (muestreo rápido 32×32 px en espacio HSL) y genera data/photo-palettes.ts
 * para alimentar el filtro visual por paleta de color en /prints y /en/prints.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const WORKS_FILE = path.join(ROOT, "data", "works.ts");
const OUT_FILE = path.join(ROOT, "data", "photo-palettes.ts");

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h * 60, s, l];
}

async function classifyImage(absPath) {
  const { data } = await sharp(absPath)
    .rotate()
    .resize(32, 32, { fit: "cover" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const total = data.length / 3;
  let warm = 0;
  let blue = 0;
  let green = 0;
  let dark = 0;
  let light = 0;
  let sumL = 0;

  for (let i = 0; i < data.length; i += 3) {
    const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
    sumL += l;
    if (l < 0.24) dark += 1;
    if (l > 0.72 && s < 0.35) light += 1;

    if (s >= 0.16 && l >= 0.15 && l <= 0.85) {
      if ((h >= 0 && h < 58) || h >= 330) warm += 1;
      else if (h >= 58 && h < 168) green += 1;
      else if (h >= 168 && h < 268) blue += 1;
    }
  }

  const avgL = sumL / total;
  const ratios = {
    warm: warm / total,
    blue: blue / total,
    green: green / total,
    dark: dark / total,
    light: light / total,
  };

  const tones = [];
  if (ratios.warm >= 0.22) tones.push("warm");
  if (ratios.blue >= 0.18) tones.push("blue");
  if (ratios.green >= 0.16) tones.push("green");
  if (ratios.dark >= 0.36 || avgL < 0.33) tones.push("dark");
  if (ratios.light >= 0.24 || avgL > 0.62) tones.push("light");

  if (tones.length === 0) {
    // Fallback al bucket con mayor peso relativo
    const best = Object.entries(ratios).sort((a, b) => b[1] - a[1])[0]?.[0] || "dark";
    tones.push(best);
  }

  return tones.slice(0, 2);
}

async function main() {
  const fullSrc = fs.readFileSync(WORKS_FILE, "utf8");
  const worksIdx = fullSrc.indexOf("export const WORKS");
  const src = worksIdx >= 0 ? fullSrc.slice(worksIdx) : fullSrc;
  const slugRe = /"slug":\s*"([^"]+)"[\s\S]*?"image":\s*"([^"]+)"/g;
  const entries = [];
  let m;
  while ((m = slugRe.exec(src)) !== null) {
    entries.push({ slug: m[1], image: m[2] });
  }

  const map = {};
  const counts = { warm: 0, blue: 0, green: 0, dark: 0, light: 0 };

  for (const { slug, image } of entries) {
    const abs = path.join(ROOT, "public", image.replace(/^\//, ""));
    if (!fs.existsSync(abs)) continue;
    const tones = await classifyImage(abs);
    map[slug] = tones;
    for (const t of tones) counts[t] += 1;
  }

  const content = `// Generado automáticamente por scripts/generate-color-palette.mjs — no editar a mano.
export type PhotoColorTone = "warm" | "blue" | "green" | "dark" | "light";

export interface ColorToneOption {
  id: PhotoColorTone;
  labelEs: string;
  labelEn: string;
  swatch: string;
}

export const COLOR_TONE_OPTIONS: readonly ColorToneOption[] = [
  { id: "warm", labelEs: "Arena y Dorado", labelEn: "Sand & Gold", swatch: "#C89D62" },
  { id: "blue", labelEs: "Azul Atlántico", labelEn: "Atlantic Blue", swatch: "#3E6E8E" },
  { id: "green", labelEs: "Verde Bosque", labelEn: "Forest Green", swatch: "#4B6B4F" },
  { id: "dark", labelEs: "Volcánico y Oscuro", labelEn: "Volcanic Dark", swatch: "#26282E" },
  { id: "light", labelEs: "Luz y Minimal", labelEn: "Light & Minimal", swatch: "#DDD6C8" },
] as const;

export const PHOTO_COLOR_PALETTES: Record<string, PhotoColorTone[]> = ${JSON.stringify(map, null, 2)};
`;

  fs.writeFileSync(OUT_FILE, content, "utf8");
  console.log(`✓ Paletas de color generadas para ${Object.keys(map).length} obras:`, counts);
}

main().catch((err) => {
  console.error("[generate-color-palette] Error:", err);
  process.exit(1);
});
