#!/usr/bin/env node
/**
 * Valida los sets curados de /data/curated-sets.ts contra /data/works.ts:
 *  - Todas las obras existen y no se repiten dentro del mismo set.
 *  - No se mezclan orientaciones opuestas (horizontal/vertical) en un mismo set uniforme.
 *  - Ningún par de fotos dentro de un set supera el umbral de similitud visual (score >= 0.62
 *    o zona crítica score >= 0.58 con layoutDiff <= 0.12), evitando dípticos/trípticos repetitivos.
 */
import fs from "node:fs";
import path from "node:path";
import { computeSignature, compareSignatures } from "./lib/photo-similarity.mjs";

const ROOT = process.cwd();
const MAX_SIMILARITY_SCORE = 0.62;
const STRICT_COMBO_SCORE = 0.58;
const STRICT_LAYOUT_DIFF = 0.12;

async function main() {
  const { CURATED_WALL_SETS } = await import(path.join(ROOT, "data/curated-sets.ts"));
  const worksSrc = fs.readFileSync(path.join(ROOT, "data/works.ts"), "utf8");
  const start = worksSrc.indexOf("= [", worksSrc.indexOf("export const WORKS")) + 2;
  const end = worksSrc.lastIndexOf("];") + 1;
  const works = JSON.parse(worksSrc.slice(start, end));
  const byId = new Map(works.map((w) => [w.id, w]));

  const errors = [];
  const sigCache = new Map();

  async function getSig(photo) {
    if (!sigCache.has(photo.id)) {
      sigCache.set(photo.id, await computeSignature(path.join(ROOT, "public", photo.image)));
    }
    return sigCache.get(photo.id);
  }

  for (const set of CURATED_WALL_SETS) {
    if (!Array.isArray(set.photoIds) || set.photoIds.length < 2) {
      errors.push(`Set "${set.id}": debe contener al menos 2 obras.`);
      continue;
    }

    const seenIds = new Set();
    const photos = [];
    for (const id of set.photoIds) {
      if (seenIds.has(id)) {
        errors.push(`Set "${set.id}": contiene obra duplicada (${id}).`);
        continue;
      }
      seenIds.add(id);
      const photo = byId.get(id);
      if (!photo) {
        errors.push(`Set "${set.id}": obra inexistente (${id}).`);
        continue;
      }
      photos.push(photo);
    }

    if (photos.length < 2) continue;

    const orientations = new Set(
      photos.map((p) => (p.width >= p.height ? "landscape" : "portrait"))
    );
    if (orientations.size > 1) {
      errors.push(
        `Set "${set.id}": mezcla orientaciones vertical y horizontal (${photos
          .map((p) => `${p.id}:${p.width}x${p.height}`)
          .join(", ")}).`
      );
    }

    for (let i = 0; i < photos.length; i++) {
      for (let j = i + 1; j < photos.length; j++) {
        const a = photos[i];
        const b = photos[j];
        const res = compareSignatures(await getSig(a), await getSig(b));
        const tooSimilar =
          res.score >= MAX_SIMILARITY_SCORE ||
          (res.score >= STRICT_COMBO_SCORE && res.layoutDiff <= STRICT_LAYOUT_DIFF);

        if (tooSimilar) {
          errors.push(
            `Set "${set.id}": ${a.id} (${a.slug}) y ${b.id} (${b.slug}) son demasiado parecidas (score=${res.score.toFixed(3)}, layoutDiff=${res.layoutDiff.toFixed(3)}).`
          );
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error("✗ Validación de sets curados fallida:\n- " + errors.join("\n- "));
    process.exit(1);
  }

  console.log(
    `✓ Validación de sets curados OK (${CURATED_WALL_SETS.length} sets verificados sin pares repetitivos ni mezclas de orientación).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
