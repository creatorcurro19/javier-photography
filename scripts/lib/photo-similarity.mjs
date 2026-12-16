/**
 * Utilidades de similitud visual entre fotografías (100 % local, sin red).
 * Regla permanente del estudio: dípticos, trípticos y sets NO deben mezclar fotos
 * demasiado parecidas (misma escena/composición/paleta casi idéntica).
 *
 * Se usan tres señales independientes sobre miniaturas:
 *  - layout:  diferencia media de una miniatura 16×24 en color (composición + tono por zonas)
 *  - dhash:   distancia de Hamming (0-64) de un dHash 9×8 (estructura de bordes)
 *  - hue:     intersección del histograma de matiz ponderado por saturación (paleta)
 * `similarityScore` devuelve 0..1 (1 = prácticamente la misma imagen).
 */
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

const LAYOUT_W = 16;
const LAYOUT_H = 24;
const HUE_BINS = 24;

export async function computeSignature(filePath) {
  const layoutRaw = await sharp(filePath)
    .resize(LAYOUT_W, LAYOUT_H, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer();
  const layout = Float32Array.from(layoutRaw);

  const dRaw = await sharp(filePath)
    .resize(9, 8, { fit: "fill" })
    .greyscale()
    .raw()
    .toBuffer();
  const bits = [];
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      bits.push(dRaw[y * 9 + x] > dRaw[y * 9 + x + 1] ? 1 : 0);
    }
  }

  const hRaw = await sharp(filePath)
    .resize(64, 64, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer();
  const hue = new Float32Array(HUE_BINS);
  let total = 0;
  for (let i = 0; i < hRaw.length; i += 3) {
    const r = hRaw[i] / 255;
    const g = hRaw[i + 1] / 255;
    const b = hRaw[i + 2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    const sat = max === 0 ? 0 : d / max;
    if (d < 1e-6) continue;
    let h;
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    const weight = sat * max;
    hue[Math.min(HUE_BINS - 1, Math.floor((h / 360) * HUE_BINS))] += weight;
    total += weight;
  }
  if (total > 0) for (let i = 0; i < HUE_BINS; i++) hue[i] /= total;

  return { layout, bits, hue };
}

export function compareSignatures(a, b) {
  let sum = 0;
  for (let i = 0; i < a.layout.length; i++) sum += Math.abs(a.layout[i] - b.layout[i]);
  const layoutDiff = sum / a.layout.length / 255; // 0 = idéntico

  let ham = 0;
  for (let i = 0; i < 64; i++) if (a.bits[i] !== b.bits[i]) ham++;

  let inter = 0;
  for (let i = 0; i < HUE_BINS; i++) inter += Math.min(a.hue[i], b.hue[i]);

  const layoutSim = 1 - Math.min(1, layoutDiff / 0.35);
  const dhashSim = 1 - ham / 64;
  const score = 0.45 * layoutSim + 0.2 * dhashSim + 0.35 * inter;
  return { layoutDiff, hamming: ham, hueIntersection: inter, score };
}
