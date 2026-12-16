import fs from "node:fs";
import path from "node:path";
import { computeSignature, compareSignatures } from "./lib/photo-similarity.mjs";

const ROOT = process.cwd();
const worksSrc = fs.readFileSync(path.join(ROOT, "data/works.ts"), "utf8");
const start = worksSrc.indexOf("= [", worksSrc.indexOf("export const WORKS")) + 2;
const end = worksSrc.lastIndexOf("];") + 1;
const works = JSON.parse(worksSrc.slice(start, end));
const byId = new Map(works.map((w) => [w.id, w]));

const groups = process.argv.slice(2).map((g) => g.split(","));
const sigs = new Map();
async function sig(id) {
  if (!sigs.has(id)) sigs.set(id, await computeSignature(path.join(ROOT, "public", byId.get(id).image)));
  return sigs.get(id);
}
for (const g of groups) {
  console.log("---", g.join(" "));
  for (let i = 0; i < g.length; i++) {
    for (let j = i + 1; j < g.length; j++) {
      const r = compareSignatures(await sig(g[i]), await sig(g[j]));
      console.log(
        `${g[i]} vs ${g[j]}  score=${r.score.toFixed(3)} layoutDiff=${r.layoutDiff.toFixed(3)} ham=${r.hamming} hue=${r.hueIntersection.toFixed(3)}`
      );
    }
  }
}
