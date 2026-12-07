import "server-only";
import fs from "fs";
import path from "path";
import initialLegacyRedirects from "@/data/legacy-redirects.json";

export interface LegacyRedirectsStore {
  portfolio: [string, string][];
  projects: [string, string][];
}

const store: LegacyRedirectsStore = {
  portfolio: (initialLegacyRedirects.portfolio ?? []).map(([s, d]) => [String(s), String(d)]),
  projects: (initialLegacyRedirects.projects ?? []).map(([s, d]) => [String(s), String(d)]),
};

function upsertPairList(
  list: [string, string][],
  retireSlug: string,
  targetDest: string
): boolean {
  const cleanSrc = retireSlug.trim();
  const cleanDest = targetDest.trim();
  if (!cleanSrc || !cleanDest || cleanSrc === cleanDest) return false;

  let changed = false;

  // Evitar cadenas: si alguna redirección apuntaba al slug retirado, redirigirla al nuevo destino final
  for (const entry of list) {
    if (entry[1] === cleanSrc) {
      entry[1] = cleanDest;
      changed = true;
    }
  }

  const existingIdx = list.findIndex(([src]) => src === cleanSrc);
  if (existingIdx === -1) {
    list.push([cleanSrc, cleanDest]);
    changed = true;
  } else if (list[existingIdx][1] !== cleanDest) {
    list[existingIdx][1] = cleanDest;
    changed = true;
  }

  return changed;
}

function pruneActiveFromList(
  list: [string, string][],
  activeSlugs: Set<string>
): boolean {
  let changed = false;
  for (let i = list.length - 1; i >= 0; i--) {
    if (activeSlugs.has(list[i][0])) {
      list.splice(i, 1);
      changed = true;
    }
  }
  return changed;
}

/**
 * Sincroniza data/legacy-redirects.json ante altas, cambios de slug o eliminaciones en Admin.
 * Garantiza que ninguna obra o serie eliminada deje URLs 404 ni cadenas de redirección.
 */
export function updateLegacyRedirects(params: {
  retiredPortfolioPairs?: readonly [string, string][];
  retiredProjectPairs?: readonly [string, string][];
  activeWorkSlugs: ReadonlySet<string>;
  activeSeriesSlugs: ReadonlySet<string>;
}): { changed: boolean; jsonContent: string } {
  let changed = false;

  for (const [oldSlug, dest] of params.retiredPortfolioPairs ?? []) {
    if (upsertPairList(store.portfolio, oldSlug, dest)) changed = true;
  }

  for (const [oldSlug, destPath] of params.retiredProjectPairs ?? []) {
    // Normalizar enlaces internos heredados "/projects/<oldSlug>" en destino de proyectos
    for (const entry of store.projects) {
      if (entry[1] === `/projects/${oldSlug}`) {
        entry[1] = destPath;
        changed = true;
      }
    }
    const idx = store.projects.findIndex(([s]) => s === oldSlug);
    if (idx === -1) {
      store.projects.push([oldSlug, destPath]);
      changed = true;
    } else if (store.projects[idx][1] !== destPath) {
      store.projects[idx][1] = destPath;
      changed = true;
    }
  }

  if (pruneActiveFromList(store.portfolio, new Set(params.activeWorkSlugs))) {
    changed = true;
  }
  if (pruneActiveFromList(store.projects, new Set(params.activeSeriesSlugs))) {
    changed = true;
  }

  const jsonContent = `${JSON.stringify(store, null, 2)}\n`;
  if (changed && process.env.VERCEL !== "1") {
    try {
      const filePath = path.join(process.cwd(), "data", "legacy-redirects.json");
      fs.writeFileSync(filePath, jsonContent, "utf8");
    } catch (err) {
      console.warn("[legacy-redirects] No se pudo escribir en disco:", err);
    }
  }

  return { changed, jsonContent };
}
