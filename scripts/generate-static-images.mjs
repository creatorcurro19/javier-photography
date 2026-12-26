#!/usr/bin/env node
/**
 * Genera versiones WebP estáticas optimizadas (800px para rejillas/móvil y 1920px para detalle/hero)
 * en public/_opt/ durante el build, eliminando el 100% de las llamadas a /_next/image
 * (0 Image Transformations en Vercel Hobby y carga aún más rápida desde CDN estático).
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import sharp from "sharp";

const ROOT = process.cwd();
const SOURCE_DIR = path.join(ROOT, "public", "images");
const OUT_ROOT = path.join(ROOT, "public", "_opt");

const VARIANTS = [
  { bucket: "480", width: 480, quality: 68 },
  { bucket: "800", width: 800, quality: 70 },
  { bucket: "1920", width: 1920, quality: 82 },
];

const IMG_EXT_RE = /\.(jpe?g|png)$/i;

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full));
    } else if (entry.isFile() && IMG_EXT_RE.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

async function runPool(items, concurrency, worker) {
  let index = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (index < items.length) {
      const current = items[index++];
      await worker(current);
    }
  });
  await Promise.all(runners);
}

async function main() {
  const startedAt = Date.now();
  const sources = walkFiles(SOURCE_DIR);
  const expectedOutputs = new Set();
  const tasks = [];

  for (const srcPath of sources) {
    const relFromPublic = path.relative(path.join(ROOT, "public"), srcPath);
    const webpRel = relFromPublic.replace(IMG_EXT_RE, ".webp");
    const srcStat = fs.statSync(srcPath);

    for (const variant of VARIANTS) {
      const destPath = path.join(OUT_ROOT, variant.bucket, webpRel);
      expectedOutputs.add(destPath);

      let needsBuild = true;
      if (fs.existsSync(destPath)) {
        const destStat = fs.statSync(destPath);
        if (destStat.mtimeMs >= srcStat.mtimeMs && destStat.size > 0) {
          needsBuild = false;
        }
      }
      if (needsBuild) {
        tasks.push({ srcPath, destPath, variant });
      }
    }
  }

  // Eliminar derivados huérfanos si se borró alguna foto en /admin
  if (fs.existsSync(OUT_ROOT)) {
    const existing = [];
    const scanOut = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) scanOut(full);
        else if (entry.isFile()) existing.push(full);
      }
    };
    scanOut(OUT_ROOT);
    for (const file of existing) {
      if (!expectedOutputs.has(file)) {
        fs.unlinkSync(file);
      }
    }
  }

  let built = 0;
  let totalBytes = 0;
  const concurrency = Math.max(2, Math.min(os.cpus().length, 6));

  await runPool(tasks, concurrency, async ({ srcPath, destPath, variant }) => {
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    const info = await sharp(srcPath)
      .rotate()
      .resize({ width: variant.width, withoutEnlargement: true })
      .webp({ quality: variant.quality, effort: 6, smartSubsample: true })
      .toFile(destPath);
    built += 1;
    totalBytes += info.size;
  });

  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(2);
  const mb = (totalBytes / (1024 * 1024)).toFixed(1);
  console.log(
    `✓ Imágenes WebP estáticas listas (${sources.length} fuentes · ${built} generadas · ${mb} MB nuevos · ${elapsed}s · 0 transformaciones Vercel).`
  );
}

main().catch((err) => {
  console.error("[generate-static-images] Error:", err);
  process.exit(1);
});
