import "server-only";
import fs from "fs";
import path from "path";
import { WORKS, SERIES } from "@/data/works";
import {
  SITE_SETTINGS,
  CUADERNO_POSTS,
  type SiteSettings,
  type CuadernoPost,
} from "@/data/site-config";
import { CATEGORY_METADATA, PHOTO_CATEGORIES, type Photo, type PhotoCategory, type Project } from "@/types/photo";
import { embedAuthorMetadataInBase64Jpeg } from "@/lib/server/jpeg-metadata";
import { updateLegacyRedirects } from "@/lib/server/legacy-redirects";

function syncCatalogRedirects(params: {
  retiredPortfolioPairs?: readonly [string, string][];
  retiredProjectPairs?: readonly [string, string][];
}): GithubFileEntry | null {
  const res = updateLegacyRedirects({
    retiredPortfolioPairs: params.retiredPortfolioPairs,
    retiredProjectPairs: params.retiredProjectPairs,
    activeWorkSlugs: new Set(inMemoryWorks.map((w) => w.slug)),
    activeSeriesSlugs: new Set(inMemorySeries.map((s) => s.slug)),
  });
  if (!res.changed) return null;
  return { path: "data/legacy-redirects.json", content: res.jsonContent, encoding: "utf-8" };
}

const DEFAULT_HERO_SLUGS = [
  "mar-de-dunas-al-ocaso",
  "cumbre-nevada-al-alba",
  "mirada-del-lince-boreal",
  "cuervo-canario-ante-las-cumbres",
  "el-oficio-y-la-chispa",
];

function initWorks(): Photo[] {
  const list: Photo[] = WORKS.map((w) => ({ ...w }));
  // Inicializar heroOrder (1..5) si ninguna foto lo tiene asignado aún
  if (!list.some((w) => typeof w.heroOrder === "number")) {
    DEFAULT_HERO_SLUGS.forEach((slug, idx) => {
      const found = list.find((w) => w.slug === slug);
      if (found) found.heroOrder = idx + 1;
    });
  }
  // Inicializar categoryCover si ninguna foto de la categoría lo tiene asignado aún
  for (const cat of PHOTO_CATEGORIES) {
    if (!list.some((w) => w.category === cat && w.categoryCover)) {
      const defaultCoverImg = CATEGORY_METADATA[cat]?.coverImage;
      const found =
        list.find((w) => w.category === cat && w.image === defaultCoverImg) ??
        list.find((w) => w.category === cat);
      if (found) found.categoryCover = true;
    }
  }
  return list;
}

// Copia en memoria para reflejar los cambios inmediatamente en el runtime del servidor
const inMemoryWorks: Photo[] = initWorks();
const inMemorySeries: Project[] = SERIES.map((s) => ({
  ...s,
  statement: [...s.statement],
  photoIds: [...s.photoIds],
}));
let inMemorySiteSettings: SiteSettings = { ...SITE_SETTINGS };
const inMemoryCuadernoPosts: CuadernoPost[] = CUADERNO_POSTS.map((p) => ({
  ...p,
  body: [...p.body],
  cta: { ...p.cta },
  ...(p.en ? { en: { ...p.en, ...(p.en.body ? { body: [...p.en.body] } : {}) } } : {}),
}));

export function getCurrentWorks(): Photo[] {
  return inMemoryWorks;
}

export function getCurrentSeries(): Project[] {
  return inMemorySeries;
}

export function getCurrentSiteSettings(): SiteSettings {
  return inMemorySiteSettings;
}

export function getCurrentCuadernoPosts(): CuadernoPost[] {
  return inMemoryCuadernoPosts;
}

const FILE_HEADER = `import type { Photo, Project } from "@/types/photo";

/**
 * ÚNICA FUENTE DE VERDAD DEL ARCHIVO FOTOGRÁFICO (/data/works.ts)
 * Contiene las obras verificadas y las series monográficas.
 * Todas las páginas, componentes, sitemaps, schemas JSON-LD y validadores de pedido leen de este módulo.
 */
`;

/**
 * Genera el contenido completo del archivo data/works.ts (series + obras) como TypeScript válido.
 */
export function generateWorksTsSource(
  worksToSerialize: Photo[] = inMemoryWorks,
  seriesToSerialize: Project[] = inMemorySeries
): string {
  return `${FILE_HEADER}
export const SERIES: Project[] = ${JSON.stringify(seriesToSerialize, null, 2)};

export const WORKS: Photo[] = ${JSON.stringify(worksToSerialize, null, 2)};

export const photos: Photo[] = WORKS;
export const PROJECTS: Project[] = SERIES;
`;
}

const MAX_UPLOAD_IMAGE_BYTES = 12 * 1024 * 1024; // 12 MB máximo por imagen

function assertValidPhotoCategory(category: unknown): PhotoCategory {
  if (typeof category === "string" && (PHOTO_CATEGORIES as readonly string[]).includes(category)) {
    return category as PhotoCategory;
  }
  throw new Error("Categoría fotográfica no válida.");
}

function sanitizeSafeSlug(slugCandidate: string, fallbackId: string): string {
  const fromSlug = String(slugCandidate || "")
    .replace(/[^a-z0-9-]/gi, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 96);
  if (fromSlug && fromSlug !== "." && fromSlug !== "..") {
    return fromSlug;
  }
  const fromId = String(fallbackId || "")
    .replace(/[^a-z0-9-]/gi, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 64);
  if (fromId && fromId !== "." && fromId !== "..") {
    return fromId;
  }
  return `obra-${Date.now()}`;
}

function parseAndValidateImageBase64(imageBase64: string): {
  cleanRawBase64: string;
  buffer: Buffer;
  isJpeg: boolean;
} {
  const trimmed = imageBase64.trim();
  const dataPrefixMatch = trimmed.match(/^data:([^;]+);base64,/i);
  if (dataPrefixMatch) {
    const mime = dataPrefixMatch[1].toLowerCase();
    if (mime !== "image/jpeg" && mime !== "image/jpg" && mime !== "image/png" && mime !== "image/webp") {
      throw new Error("Formato de imagen no permitido. Solo se aceptan JPEG, PNG o WebP.");
    }
  }

  const rawBase64 = trimmed.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/i, "").trim();
  if (!rawBase64 || rawBase64.length > Math.ceil((MAX_UPLOAD_IMAGE_BYTES * 4) / 3) + 64) {
    throw new Error("El archivo de imagen está vacío o supera el máximo permitido (12 MB).");
  }

  const buffer = Buffer.from(rawBase64, "base64");
  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_IMAGE_BYTES) {
    throw new Error("El archivo de imagen decodificado no es válido o supera 12 MB.");
  }

  const isJpeg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isWebp =
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP";

  if (!isJpeg && !isPng && !isWebp) {
    throw new Error("Archivo rechazado: la cabecera binaria no corresponde a JPEG, PNG ni WebP.");
  }

  return {
    cleanRawBase64: buffer.toString("base64"),
    buffer,
    isJpeg,
  };
}

function resolveSafePortfolioDiskPath(category: PhotoCategory, safeSlug: string): string {
  const portfolioRoot = path.resolve(process.cwd(), "public", "images", "portfolio");
  const candidate = path.resolve(portfolioRoot, category, `${safeSlug}.jpg`);
  if (!candidate.startsWith(portfolioRoot + path.sep)) {
    throw new Error("Ruta de archivo fuera del directorio permitido.");
  }
  return candidate;
}

function prepareUploadedPhotoAsset(
  photo: Photo,
  imageBase64: string
): {
  photo: Photo;
  safeSlug: string;
  cleanBase64: string;
  repoImagePath: string;
} {
  const parsed = parseAndValidateImageBase64(imageBase64);
  const safeSlug = sanitizeSafeSlug(photo.slug, photo.id);
  const nextPhoto: Photo = {
    ...photo,
    slug: safeSlug,
    image: `/images/portfolio/${photo.category}/${safeSlug}.jpg`,
  };
  const cleanBase64 = parsed.isJpeg
    ? embedAuthorMetadataInBase64Jpeg(parsed.cleanRawBase64, nextPhoto)
    : parsed.cleanRawBase64;
  return {
    photo: nextPhoto,
    safeSlug,
    cleanBase64,
    repoImagePath: `public/images/portfolio/${nextPhoto.category}/${safeSlug}.jpg`,
  };
}

/**
 * Elimina campos que no corresponden a la categoría de la obra
 * (p. ej. condición de fauna en una foto de arquitectura).
 */
export function sanitizePhotoForCategory(photo: Photo): Photo {
  const validCategory = assertValidPhotoCategory(photo.category);
  const clean: Photo = { ...photo, category: validCategory };
  if (clean.category !== "fauna-naturaleza") {
    delete clean.wildlifeCondition;
    delete clean.realLocation;
  }
  if (!clean.heroOrder || clean.heroOrder < 1 || clean.heroOrder > 5) {
    delete clean.heroOrder;
  }
  if (!clean.categoryCover) {
    delete clean.categoryCover;
  }
  (["story", "location", "country", "maxFormatReason", "exifWarning", "createdAt"] as const).forEach((key) => {
    if (typeof clean[key] === "string" && (clean[key] as string).trim() === "") {
      delete clean[key];
    }
  });
  return clean;
}

/**
 * Aplica reglas de exclusividad para Carrusel Hero (1..5), Portada de Categoría y Portada de Serie.
 */
function applyPlacementExclusivity(photo: Photo, seriesCoverSlugs?: string[]): void {
  if (photo.heroOrder && photo.heroOrder >= 1 && photo.heroOrder <= 5) {
    for (const w of inMemoryWorks) {
      if (w.id !== photo.id && w.heroOrder === photo.heroOrder) {
        delete w.heroOrder;
      }
    }
  }
  if (photo.categoryCover) {
    for (const w of inMemoryWorks) {
      if (w.id !== photo.id && w.category === photo.category && w.categoryCover) {
        delete w.categoryCover;
      }
    }
  }
  if (Array.isArray(seriesCoverSlugs)) {
    for (const series of inMemorySeries) {
      if (seriesCoverSlugs.includes(series.slug)) {
        series.coverImage = photo.image;
      }
    }
  }
}

/**
 * Sincroniza la pertenencia de la obra a las series monográficas.
 */
function applySeriesMembership(photo: Photo, seriesSlugs: string[] | undefined): Photo {
  if (!seriesSlugs) return photo;

  const valid = new Set(inMemorySeries.map((s) => s.slug));
  const wanted = seriesSlugs.filter((slug) => valid.has(slug));

  for (const series of inMemorySeries) {
    const isMember = series.photoIds.includes(photo.id);
    const shouldBe = wanted.includes(series.slug);
    if (shouldBe && !isMember) series.photoIds.push(photo.id);
    if (!shouldBe && isMember) series.photoIds = series.photoIds.filter((id) => id !== photo.id);
  }

  const updated: Photo = { ...photo };
  const primary = inMemorySeries.find((s) => s.slug === wanted[0]);
  if (primary) {
    updated.series = primary.title;
    updated.seriesSlug = primary.slug;
  } else {
    delete updated.series;
    delete updated.seriesSlug;
  }
  return updated;
}

/**
 * Sincroniza los campos series / seriesSlug de todas las fotos a partir de inMemorySeries.
 */
function syncAllPhotosSeriesTags(): void {
  for (const work of inMemoryWorks) {
    const matching = inMemorySeries.find((s) => s.photoIds.includes(work.id));
    if (matching) {
      work.series = matching.title;
      work.seriesSlug = matching.slug;
    } else {
      delete work.series;
      delete work.seriesSlug;
    }
  }
}

/**
 * Asegura que todas las series tengan como coverImage una foto existente en el catálogo.
 */
function ensureValidSeriesCovers(): void {
  const validImages = new Set(inMemoryWorks.map((w) => w.image));
  for (const series of inMemorySeries) {
    series.photoIds = series.photoIds.filter((id) =>
      inMemoryWorks.some((w) => w.id === id)
    );
    if (!validImages.has(series.coverImage)) {
      const firstSeriesPhoto = series.photoIds
        .map((id) => inMemoryWorks.find((w) => w.id === id))
        .find((w): w is Photo => Boolean(w));
      const fallbackCategoryPhoto = inMemoryWorks.find(
        (w) => w.category === series.category
      );
      const replacement =
        firstSeriesPhoto ?? fallbackCategoryPhoto ?? inMemoryWorks[0];
      if (replacement) {
        series.coverImage = replacement.image;
      }
    }
  }
}

export interface GithubFileEntry {
  path: string;
  content: string;
  encoding: "utf-8" | "base64";
}

/**
 * Realiza un commit atómico (uno o varios archivos a la vez) en la rama main de GitHub.
 */
export async function commitFilesToGithub(
  commitMessage: string,
  files: GithubFileEntry[],
  customGithubToken?: string
): Promise<{ ok: boolean; commitUrl?: string; conflict?: boolean }> {
  const githubToken = customGithubToken?.trim() || process.env.GITHUB_TOKEN?.trim();
  if (!githubToken) return { ok: false };

  const repoOwner = process.env.GITHUB_REPO_OWNER || "creatorcurro19";
  const repoName = process.env.GITHUB_REPO_NAME || "javier-photography";
  const baseApi = `https://api.github.com/repos/${repoOwner}/${repoName}`;
  const headers = {
    Authorization: `Bearer ${githubToken}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
    "User-Agent": "JavierEspinosa-AdminPanel",
  };

  try {
    const refRes = await fetch(`${baseApi}/git/ref/heads/main`, {
      headers,
      cache: "no-store",
    });
    if (!refRes.ok) {
      console.error("[works-updater] No se pudo obtener ref/heads/main:", await refRes.text());
      return { ok: false };
    }
    const refData = await refRes.json();
    const latestCommitSha: string = refData.object.sha;

    const commitRes = await fetch(`${baseApi}/git/commits/${latestCommitSha}`, {
      headers,
      cache: "no-store",
    });
    if (!commitRes.ok) {
      console.error("[works-updater] No se pudo obtener el commit base:", await commitRes.text());
      return { ok: false };
    }
    const commitData = await commitRes.json();
    const baseTreeSha: string = commitData.tree.sha;

    const treeEntries: { path: string; mode: "100644"; type: "blob"; sha: string }[] = [];
    for (const file of files) {
      const blobRes = await fetch(`${baseApi}/git/blobs`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          content: file.content,
          encoding: file.encoding,
        }),
      });
      if (!blobRes.ok) {
        console.error(`[works-updater] Error creando blob para ${file.path}:`, await blobRes.text());
        return { ok: false };
      }
      const blobData = await blobRes.json();
      treeEntries.push({
        path: file.path,
        mode: "100644",
        type: "blob",
        sha: blobData.sha,
      });
    }

    const newTreeRes = await fetch(`${baseApi}/git/trees`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        base_tree: baseTreeSha,
        tree: treeEntries,
      }),
    });
    if (!newTreeRes.ok) {
      console.error("[works-updater] Error creando git tree:", await newTreeRes.text());
      return { ok: false };
    }
    const newTreeData = await newTreeRes.json();

    const newCommitRes = await fetch(`${baseApi}/git/commits`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        message: commitMessage,
        tree: newTreeData.sha,
        parents: [latestCommitSha],
        author: {
          name: "Javier Espinosa",
          email: inMemorySiteSettings.contactEmail || "studio@jaraleditions.com",
        },
      }),
    });
    if (!newCommitRes.ok) {
      console.error("[works-updater] Error creando git commit:", await newCommitRes.text());
      return { ok: false };
    }
    const newCommitData = await newCommitRes.json();

    const updateRefRes = await fetch(`${baseApi}/git/refs/heads/main`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({
        sha: newCommitData.sha,
      }),
    });
    if (!updateRefRes.ok) {
      const errText = await updateRefRes.text();
      console.error("[works-updater] Error actualizando ref/heads/main:", errText);
      return {
        ok: false,
        conflict: updateRefRes.status === 409 || updateRefRes.status === 422,
      };
    }

    return { ok: true, commitUrl: newCommitData.html_url };
  } catch (err) {
    console.error("[works-updater] Excepción en commitFilesToGithub:", err);
    return { ok: false };
  }
}

function writeWorksToLocalDisk(fullSource: string): { ok: boolean; error?: string } {
  if (process.env.VERCEL === "1") return { ok: false };
  try {
    const filePath = path.join(process.cwd(), "data", "works.ts");
    fs.writeFileSync(filePath, fullSource, "utf8");
    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn("[works-updater] No se pudo guardar en disco:", msg);
    return { ok: false, error: msg };
  }
}

export interface SaveResult {
  ok: boolean;
  persistedToDisk: boolean;
  persistedToGit: boolean;
  message: string;
  photo: Photo;
  gitCommitUrl?: string;
  error?: string;
}

/**
 * Crea o actualiza una fotografía (con subida opcional de archivo de imagen)
 * en memoria, en disco local y en GitHub.
 */
export async function saveWork(
  incomingPhoto: Photo,
  seriesSlugs?: string[],
  customGithubToken?: string,
  imageBase64?: string,
  seriesCoverSlugs?: string[]
): Promise<SaveResult> {
  await syncCatalogFromGithub(customGithubToken);
  let updatedPhoto = sanitizePhotoForCategory(incomingPhoto);

  let cleanBase64: string | undefined;
  let safeSlug: string | undefined;
  let repoImagePath: string | undefined;
  if (imageBase64 && imageBase64.trim().length > 0) {
    const asset = prepareUploadedPhotoAsset(updatedPhoto, imageBase64);
    updatedPhoto = asset.photo;
    safeSlug = asset.safeSlug;
    cleanBase64 = asset.cleanBase64;
    repoImagePath = asset.repoImagePath;
  }

  updatedPhoto = applySeriesMembership(updatedPhoto, seriesSlugs);
  applyPlacementExclusivity(updatedPhoto, seriesCoverSlugs);

  const index = inMemoryWorks.findIndex((w) => w.id === updatedPhoto.id);
  const isNew = index === -1;
  const retiredPortfolioPairs: [string, string][] = [];
  if (isNew) {
    if (!updatedPhoto.createdAt) {
      updatedPhoto.createdAt = new Date().toISOString();
    }
    inMemoryWorks.unshift(updatedPhoto);
  } else {
    const previousSlug = inMemoryWorks[index].slug;
    if (previousSlug && previousSlug !== updatedPhoto.slug) {
      retiredPortfolioPairs.push([previousSlug, updatedPhoto.slug]);
    }
    if (!updatedPhoto.createdAt && inMemoryWorks[index].createdAt) {
      updatedPhoto.createdAt = inMemoryWorks[index].createdAt;
    }
    inMemoryWorks[index] = updatedPhoto;
  }
  ensureValidSeriesCovers();
  const redirectEntry = syncCatalogRedirects({ retiredPortfolioPairs });

  const fullSource = generateWorksTsSource();
  let persistedToDisk = false;
  let diskError: string | undefined;

  if (process.env.VERCEL !== "1") {
    try {
      if (cleanBase64 && safeSlug) {
        const absImgPath = resolveSafePortfolioDiskPath(updatedPhoto.category, safeSlug);
        fs.mkdirSync(path.dirname(absImgPath), { recursive: true });
        fs.writeFileSync(absImgPath, Buffer.from(cleanBase64, "base64"));
      }
      const diskRes = writeWorksToLocalDisk(fullSource);
      persistedToDisk = diskRes.ok;
      diskError = diskRes.error;
    } catch (err: unknown) {
      diskError = err instanceof Error ? err.message : String(err);
    }
  }

  const filesToCommit: GithubFileEntry[] = [
    { path: "data/works.ts", content: fullSource, encoding: "utf-8" },
  ];
  if (redirectEntry) {
    filesToCommit.push(redirectEntry);
  }
  if (cleanBase64 && repoImagePath) {
    filesToCommit.push({
      path: repoImagePath,
      content: cleanBase64,
      encoding: "base64",
    });
  }

  const commitVerb = isNew ? "nueva obra" : "actualización de obra";
  const gitResult = await commitFilesToGithub(
    `Editorial: ${commitVerb} "${updatedPhoto.title}" [${updatedPhoto.id}]`,
    filesToCommit,
    customGithubToken
  );

  let message: string;
  if (gitResult.ok) {
    message = isNew
      ? `Nueva fotografía "${updatedPhoto.title}" añadida y publicada.`
      : `"${updatedPhoto.title}" guardada y publicada.`;
  } else if (persistedToDisk) {
    message = `"${updatedPhoto.title}" guardada en data/works.ts (entorno local).`;
  } else {
    message = `"${updatedPhoto.title}" NO se ha publicado en la web: falta conectar GitHub.`;
  }

  return {
    ok: true,
    persistedToDisk,
    persistedToGit: gitResult.ok,
    gitCommitUrl: gitResult.commitUrl,
    message,
    photo: updatedPhoto,
    error: diskError,
  };
}

/**
 * Subida en lote (#1): crea múltiples fotografías y sube todos sus archivos .jpg en un único commit atómico.
 */
export async function batchCreateWorks(
  items: { photo: Photo; imageBase64: string }[],
  seriesSlugs?: string[],
  customGithubToken?: string
): Promise<{
  ok: boolean;
  persistedToDisk: boolean;
  persistedToGit: boolean;
  message: string;
  createdPhotos: Photo[];
}> {
  await syncCatalogFromGithub(customGithubToken);
  const createdPhotos: Photo[] = [];
  const filesToCommit: GithubFileEntry[] = [];
  const batchNowMs = Date.now();

  for (const item of items) {
    let cleanPhoto = sanitizePhotoForCategory(item.photo);
    const asset = prepareUploadedPhotoAsset(cleanPhoto, item.imageBase64);
    cleanPhoto = applySeriesMembership(asset.photo, seriesSlugs);
    if (!cleanPhoto.createdAt) {
      cleanPhoto.createdAt = new Date(
        batchNowMs - createdPhotos.length * 120_000
      ).toISOString();
    }
    const cleanBase64 = asset.cleanBase64;
    inMemoryWorks.unshift(cleanPhoto);
    createdPhotos.push(cleanPhoto);

    filesToCommit.push({
      path: asset.repoImagePath,
      content: cleanBase64,
      encoding: "base64",
    });

    if (process.env.VERCEL !== "1" && cleanBase64) {
      try {
        const absImgPath = resolveSafePortfolioDiskPath(cleanPhoto.category, asset.safeSlug);
        fs.mkdirSync(path.dirname(absImgPath), { recursive: true });
        fs.writeFileSync(absImgPath, Buffer.from(cleanBase64, "base64"));
      } catch {
        // ignore local write errors
      }
    }
  }

  ensureValidSeriesCovers();
  const fullSource = generateWorksTsSource();
  const diskRes = writeWorksToLocalDisk(fullSource);
  filesToCommit.push({ path: "data/works.ts", content: fullSource, encoding: "utf-8" });

  const gitResult = await commitFilesToGithub(
    `Editorial: subida en lote de ${createdPhotos.length} fotografías`,
    filesToCommit,
    customGithubToken
  );

  const message = gitResult.ok
    ? `${createdPhotos.length} fotografías añadidas al catálogo y publicadas.`
    : diskRes.ok
    ? `${createdPhotos.length} fotografías guardadas en entorno local.`
    : `${createdPhotos.length} fotografías añadidas solo en sesión.`;

  return {
    ok: true,
    persistedToDisk: diskRes.ok,
    persistedToGit: gitResult.ok,
    message,
    createdPhotos,
  };
}

/**
 * Ajuste de precios en bloque (#2): modifica los precios de todo el catálogo o de una categoría en un solo paso.
 */
export async function bulkUpdatePrices(
  params: {
    scope: "all" | PhotoCategory;
    mode: "set" | "delta";
    estudio?: number;
    galeria?: number;
    coleccion?: number;
    deltaAmount?: number;
    editionTotal?: number;
    prints?: boolean;
  },
  customGithubToken?: string
): Promise<{
  ok: boolean;
  persistedToDisk: boolean;
  persistedToGit: boolean;
  updatedCount: number;
  message: string;
}> {
  await syncCatalogFromGithub(customGithubToken);
  let updatedCount = 0;
  for (const w of inMemoryWorks) {
    if (params.scope !== "all" && w.category !== params.scope) continue;
    updatedCount += 1;

    const current = w.pricing ?? {
      estudio: 95,
      galeria: 175,
      coleccion: 290,
      dimensions: {
        estudio: "30 × 45 cm",
        galeria: "50 × 70 cm",
        coleccion: "70 × 100 cm",
      },
      paper: "Papel Fine Art profesional de archivo",
      editionTotal: 25,
      score: 85,
    };

    if (params.mode === "set") {
      w.pricing = {
        ...current,
        estudio:
          typeof params.estudio === "number" && params.estudio >= 20
            ? Math.round(params.estudio)
            : current.estudio,
        galeria:
          typeof params.galeria === "number" && params.galeria >= 20
            ? Math.round(params.galeria)
            : current.galeria,
        coleccion:
          typeof params.coleccion === "number" && params.coleccion >= 20
            ? Math.round(params.coleccion)
            : current.coleccion,
        editionTotal:
          typeof params.editionTotal === "number" && params.editionTotal >= 1
            ? Math.round(params.editionTotal)
            : current.editionTotal,
      };
    } else if (params.mode === "delta" && typeof params.deltaAmount === "number") {
      const d = Math.round(params.deltaAmount);
      w.pricing = {
        ...current,
        estudio: Math.max(20, current.estudio + d),
        galeria: Math.max(30, current.galeria + d),
        coleccion: Math.max(50, current.coleccion + d),
      };
    }

    if (typeof params.prints === "boolean") {
      w.prints = params.prints;
    }
  }

  const fullSource = generateWorksTsSource();
  const diskRes = writeWorksToLocalDisk(fullSource);
  const scopeLabel =
    params.scope === "all"
      ? "todo el catálogo"
      : CATEGORY_METADATA[params.scope]?.title ?? params.scope;

  const gitResult = await commitFilesToGithub(
    `Editorial: actualización de precios en lote (${scopeLabel}, ${updatedCount} obras)`,
    [{ path: "data/works.ts", content: fullSource, encoding: "utf-8" }],
    customGithubToken
  );

  return {
    ok: true,
    persistedToDisk: diskRes.ok,
    persistedToGit: gitResult.ok,
    updatedCount,
    message: `Precios actualizados en ${updatedCount} obras (${scopeLabel}).`,
  };
}

/**
 * Edición de una Serie Monográfica (#4): actualiza textos, portada y orden de fotografías de una serie.
 */
export async function saveSeriesItem(
  incomingSeries: Project,
  customGithubToken?: string
): Promise<{
  ok: boolean;
  persistedToDisk: boolean;
  persistedToGit: boolean;
  seriesItem: Project;
  message: string;
}> {
  await syncCatalogFromGithub(customGithubToken);
  const idx = inMemorySeries.findIndex((s) => s.slug === incomingSeries.slug || s.id === incomingSeries.id);
  const cleanSeries: Project = {
    ...incomingSeries,
    statement: incomingSeries.statement.map((p) => p.trim()).filter((p) => p.length > 0),
    photoIds: incomingSeries.photoIds.filter((id) => inMemoryWorks.some((w) => w.id === id)),
  };

  const retiredProjectPairs: [string, string][] = [];
  if (idx === -1) {
    inMemorySeries.push(cleanSeries);
  } else {
    const previousSlug = inMemorySeries[idx].slug;
    if (previousSlug && previousSlug !== cleanSeries.slug) {
      retiredProjectPairs.push([previousSlug, `/projects/${cleanSeries.slug}`]);
    }
    inMemorySeries[idx] = cleanSeries;
  }

  ensureValidSeriesCovers();
  syncAllPhotosSeriesTags();
  const redirectEntry = syncCatalogRedirects({ retiredProjectPairs });

  const fullSource = generateWorksTsSource();
  const diskRes = writeWorksToLocalDisk(fullSource);
  const filesToCommit: GithubFileEntry[] = [
    { path: "data/works.ts", content: fullSource, encoding: "utf-8" },
    ...(redirectEntry ? [redirectEntry] : []),
  ];
  const gitResult = await commitFilesToGithub(
    `Editorial: actualización de serie "${cleanSeries.title}"`,
    filesToCommit,
    customGithubToken
  );

  return {
    ok: true,
    persistedToDisk: diskRes.ok,
    persistedToGit: gitResult.ok,
    seriesItem: cleanSeries,
    message: `Serie "${cleanSeries.title}" actualizada y publicada.`,
  };
}

/**
 * Eliminación de una Serie Monográfica (#1): elimina la serie sin borrar las fotografías del catálogo general.
 */
export async function deleteSeriesItem(
  seriesSlug: string,
  customGithubToken?: string
): Promise<{
  ok: boolean;
  persistedToDisk: boolean;
  persistedToGit: boolean;
  deletedSlug: string;
  message: string;
}> {
  await syncCatalogFromGithub(customGithubToken);
  const idx = inMemorySeries.findIndex(
    (s) => s.slug === seriesSlug || s.id === seriesSlug
  );
  if (idx === -1) {
    return {
      ok: false,
      persistedToDisk: false,
      persistedToGit: false,
      deletedSlug: seriesSlug,
      message: "La serie ya no existe.",
    };
  }
  const [removed] = inMemorySeries.splice(idx, 1);
  syncAllPhotosSeriesTags();
  const redirectEntry = syncCatalogRedirects({
    retiredProjectPairs: [[removed.slug, `/portfolio/${removed.category}`]],
  });

  const fullSource = generateWorksTsSource();
  const diskRes = writeWorksToLocalDisk(fullSource);
  const filesToCommit: GithubFileEntry[] = [
    { path: "data/works.ts", content: fullSource, encoding: "utf-8" },
    ...(redirectEntry ? [redirectEntry] : []),
  ];
  const gitResult = await commitFilesToGithub(
    `Editorial: eliminación de serie "${removed.title}"`,
    filesToCommit,
    customGithubToken
  );

  return {
    ok: true,
    persistedToDisk: diskRes.ok,
    persistedToGit: gitResult.ok,
    deletedSlug: seriesSlug,
    message: `Serie "${removed.title}" eliminada (sus fotos se conservan en el archivo general).`,
  };
}

export function generateSiteConfigTsSource(
  settings: SiteSettings = inMemorySiteSettings,
  posts: CuadernoPost[] = inMemoryCuadernoPosts
): string {
  return `import { PLAZOS } from "@/data/plazos";
import type { SiteLang } from "@/lib/i18n-helpers";

export interface CuadernoPostTranslationEn {
  title?: string;
  subtitle?: string;
  date?: string;
  categoryLabel?: string;
  body?: string[];
  ctaLabel?: string;
}

export interface CuadernoPost {
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  date: string;
  author: string;
  categoryLabel: string;
  relatedWorkSlug: string;
  status: "borrador" | "publicado";
  body: string[];
  cta: {
    label: string;
    href: string;
  };
  en?: CuadernoPostTranslationEn;
}

export interface SiteSettings {
  authorPortraitUrl: string;
  showAuthorPortrait: boolean;
  showCuaderno: boolean;
  contactEmail: string;
  whatsappNumber: string;
  instagramUrl: string;
  instagramFaunaUrl: string;
  locationLabel: string;
  basePrintPrice: number;
  baseCommissionPrice: number;
  baseLicensePrice: number;
}

export const SITE_SETTINGS: SiteSettings = ${JSON.stringify(settings, null, 2)};

export const PAGOS_ACTIVOS: boolean =
  process.env.NEXT_PUBLIC_STRIPE_ACTIVE === "true";

const DEFAULT_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "https://www.jaraleditions.com");

const DEFAULT_CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || SITE_SETTINGS.contactEmail;

export const SITE_CONFIG = {
  siteUrl: DEFAULT_SITE_URL,
  siteHost: DEFAULT_SITE_URL.replace(/^https?:\\/\\//, "").replace(/\\/$/, ""),
  brandName: "JARAL",
  siteName: "JARAL — Ediciones Fine Art de Javier Espinosa",
  siteNameEn: "JARAL — Fine Art Editions by Javier Espinosa",
  authorName: "Javier Espinosa Martínez",
  contactEmail: DEFAULT_CONTACT_EMAIL,
  locationLabel: SITE_SETTINGS.locationLabel,
  locationLabelEn: "Puerto de la Cruz · Tenerife (Canary Islands)",
  pagosActivos: PAGOS_ACTIVOS,
  social: {
    instagram: SITE_SETTINGS.instagramUrl,
    instagramFauna: SITE_SETTINGS.instagramFaunaUrl,
    pinterest: "https://www.pinterest.com/JaralEditions/",
    saatchi: "https://www.saatchiart.com/javier-espinosa-photography",
    getty:
      "https://www.istockphoto.com/portfolio/JavierEspinosa?sort=purerecency&assettype=image",
  },
  plazos: PLAZOS,
  navigation: [
    { href: "/portfolio", labelEs: "Fotos", labelEn: "Photos" },
    { href: "/prints", labelEs: "Comprar Láminas", labelEn: "Buy Prints" },
    { href: "/about", labelEs: "Sobre mí", labelEn: "About" },
    { href: "/contact", labelEs: "Contacto", labelEn: "Contact" },
  ],
} as const;

export const CUADERNO_POSTS: CuadernoPost[] = ${JSON.stringify(posts, null, 2)};

export const CUADERNO_POSTS_EN: Record<
  string,
  Pick<CuadernoPost, "title" | "subtitle" | "date" | "categoryLabel" | "body" | "cta">
> = Object.fromEntries(
  CUADERNO_POSTS.filter((p) => p.en).map((p) => [
    p.slug,
    {
      title: p.en?.title || p.title,
      subtitle: p.en?.subtitle || p.subtitle,
      date: p.en?.date || p.date,
      categoryLabel: p.en?.categoryLabel || p.categoryLabel,
      body: p.en?.body && p.en.body.length > 0 ? p.en.body : p.body,
      cta: {
        label: p.en?.ctaLabel || p.cta.label,
        href: p.cta.href,
      },
    },
  ])
);

export function getLocalizedCuadernoPost<T extends CuadernoPost>(post: T, lang: SiteLang): T {
  if (lang !== "en") return post;
  if (post.en) {
    return {
      ...post,
      title: post.en.title?.trim() || post.title,
      subtitle: post.en.subtitle?.trim() || post.subtitle,
      date: post.en.date?.trim() || post.date,
      categoryLabel: post.en.categoryLabel?.trim() || post.categoryLabel,
      body: post.en.body && post.en.body.length > 0 ? post.en.body : post.body,
      cta: {
        label: post.en.ctaLabel?.trim() || post.cta.label,
        href: post.cta.href,
      },
    };
  }
  const tr = CUADERNO_POSTS_EN[post.slug];
  if (!tr) return post;
  return { ...post, ...tr };
}
`;
}

/**
 * Guarda los Ajustes de la Web (retrato de Sobre mí, visibilidad y artículos del Cuaderno, contacto/WhatsApp y tarifas base).
 */
export async function saveSiteConfig(
  incomingSettings: SiteSettings,
  incomingPosts: CuadernoPost[],
  portraitBase64?: string,
  customGithubToken?: string
): Promise<{
  ok: boolean;
  persistedToDisk: boolean;
  persistedToGit: boolean;
  siteSettings: SiteSettings;
  cuadernoPosts: CuadernoPost[];
  message: string;
}> {
  let nextSettings: SiteSettings = {
    ...inMemorySiteSettings,
    ...incomingSettings,
  };

  let cleanPortraitBase64: string | undefined;
  const repoPortraitPath = "public/images/portfolio/hero/retrato-javier-espinosa.jpg";
  if (portraitBase64 && portraitBase64.trim().length > 0) {
    cleanPortraitBase64 = parseAndValidateImageBase64(portraitBase64).cleanRawBase64;
    nextSettings = {
      ...nextSettings,
      authorPortraitUrl: "/images/portfolio/hero/retrato-javier-espinosa.jpg",
      showAuthorPortrait: true,
    };
  }

  inMemorySiteSettings = nextSettings;
  inMemoryCuadernoPosts.length = 0;
  for (const p of incomingPosts) {
    const { en: rawEn, ...rest } = p;
    const cleanEnBody = Array.isArray(rawEn?.body)
      ? rawEn.body.map((b) => b.trim()).filter((b) => b.length > 0)
      : undefined;
    const hasEnContent = Boolean(
      rawEn &&
        (rawEn.title?.trim() ||
          rawEn.subtitle?.trim() ||
          rawEn.date?.trim() ||
          rawEn.categoryLabel?.trim() ||
          rawEn.ctaLabel?.trim() ||
          (cleanEnBody && cleanEnBody.length > 0))
    );
    inMemoryCuadernoPosts.push({
      ...rest,
      body: p.body.map((b) => b.trim()).filter((b) => b.length > 0),
      cta: { ...p.cta },
      ...(hasEnContent && rawEn
        ? {
            en: {
              ...(rawEn.title?.trim() ? { title: rawEn.title.trim() } : {}),
              ...(rawEn.subtitle?.trim() ? { subtitle: rawEn.subtitle.trim() } : {}),
              ...(rawEn.date?.trim() ? { date: rawEn.date.trim() } : {}),
              ...(rawEn.categoryLabel?.trim() ? { categoryLabel: rawEn.categoryLabel.trim() } : {}),
              ...(rawEn.ctaLabel?.trim() ? { ctaLabel: rawEn.ctaLabel.trim() } : {}),
              ...(cleanEnBody && cleanEnBody.length > 0 ? { body: cleanEnBody } : {}),
            },
          }
        : {}),
    });
  }

  const configSource = generateSiteConfigTsSource();
  let persistedToDisk = false;

  if (process.env.VERCEL !== "1") {
    try {
      if (cleanPortraitBase64) {
        const absPortrait = path.join(
          process.cwd(),
          "public",
          "images",
          "portfolio",
          "hero",
          "retrato-javier-espinosa.jpg"
        );
        fs.mkdirSync(path.dirname(absPortrait), { recursive: true });
        fs.writeFileSync(absPortrait, Buffer.from(cleanPortraitBase64, "base64"));
      }
      const configPath = path.join(process.cwd(), "data", "site-config.ts");
      fs.writeFileSync(configPath, configSource, "utf8");
      persistedToDisk = true;
    } catch (err) {
      console.warn("[works-updater] No se pudo guardar data/site-config.ts en disco:", err);
    }
  }

  const filesToCommit: GithubFileEntry[] = [
    { path: "data/site-config.ts", content: configSource, encoding: "utf-8" },
  ];
  if (cleanPortraitBase64) {
    filesToCommit.push({
      path: repoPortraitPath,
      content: cleanPortraitBase64,
      encoding: "base64",
    });
  }

  const gitResult = await commitFilesToGithub(
    "Editorial: actualización de Ajustes de la Web y Cuaderno de Campo",
    filesToCommit,
    customGithubToken
  );

  return {
    ok: true,
    persistedToDisk,
    persistedToGit: gitResult.ok,
    siteSettings: inMemorySiteSettings,
    cuadernoPosts: inMemoryCuadernoPosts,
    message: gitResult.ok
      ? "Ajustes de la web y Cuaderno guardados y publicados."
      : persistedToDisk
      ? "Ajustes guardados en entorno local."
      : "Ajustes guardados solo en sesión.",
  };
}

/**
 * Restaurar estado anterior (#7: Deshacer último cambio / recuperar foto borrada).
 */
export async function restoreCatalogSnapshot(
  worksSnapshot: Photo[],
  seriesSnapshot: Project[],
  label: string,
  customGithubToken?: string
): Promise<{
  ok: boolean;
  persistedToDisk: boolean;
  persistedToGit: boolean;
  message: string;
}> {
  inMemoryWorks.length = 0;
  for (const w of worksSnapshot) {
    inMemoryWorks.push({ ...w });
  }
  inMemorySeries.length = 0;
  for (const s of seriesSnapshot) {
    inMemorySeries.push({
      ...s,
      statement: [...(s.statement ?? [])],
      photoIds: [...(s.photoIds ?? [])],
    });
  }
  ensureValidSeriesCovers();
  const redirectEntry = syncCatalogRedirects({});

  const fullSource = generateWorksTsSource();
  const diskRes = writeWorksToLocalDisk(fullSource);
  const filesToCommit: GithubFileEntry[] = [
    { path: "data/works.ts", content: fullSource, encoding: "utf-8" },
    ...(redirectEntry ? [redirectEntry] : []),
  ];
  const gitResult = await commitFilesToGithub(
    `Editorial: deshacer cambio (${label})`,
    filesToCommit,
    customGithubToken
  );

  return {
    ok: true,
    persistedToDisk: diskRes.ok,
    persistedToGit: gitResult.ok,
    message: `Cambio deshecho: ${label}.`,
  };
}

export interface DeleteResult {
  ok: boolean;
  persistedToDisk: boolean;
  persistedToGit: boolean;
  message: string;
  deletedId: string;
  deletedSlug?: string;
  deletedCategory?: PhotoCategory;
  error?: string;
}

/**
 * Elimina una fotografía del catálogo y de cualquier serie en la que estuviera incluida.
 */
export async function deleteWork(
  photoId: string,
  customGithubToken?: string
): Promise<DeleteResult> {
  await syncCatalogFromGithub(customGithubToken);
  const index = inMemoryWorks.findIndex((w) => w.id === photoId);
  if (index === -1) {
    return {
      ok: false,
      persistedToDisk: false,
      persistedToGit: false,
      message: "La fotografía ya no existe en el catálogo.",
      deletedId: photoId,
    };
  }

  const [removed] = inMemoryWorks.splice(index, 1);
  for (const series of inMemorySeries) {
    if (series.photoIds.includes(photoId)) {
      series.photoIds = series.photoIds.filter((id) => id !== photoId);
    }
  }
  ensureValidSeriesCovers();
  const redirectEntry = syncCatalogRedirects({
    retiredPortfolioPairs: [[removed.slug, removed.category]],
  });

  const fullSource = generateWorksTsSource();
  const diskRes = writeWorksToLocalDisk(fullSource);
  const filesToCommit: GithubFileEntry[] = [
    { path: "data/works.ts", content: fullSource, encoding: "utf-8" },
    ...(redirectEntry ? [redirectEntry] : []),
  ];

  const gitResult = await commitFilesToGithub(
    `Editorial: eliminación de obra "${removed.title}" [${removed.id}]`,
    filesToCommit,
    customGithubToken
  );

  let message: string;
  if (gitResult.ok) {
    message = `"${removed.title}" eliminada del catálogo.`;
  } else if (diskRes.ok) {
    message = `"${removed.title}" eliminada de data/works.ts (entorno local).`;
  } else {
    message = `"${removed.title}" eliminada solo en sesión: falta conectar GitHub.`;
  }

  return {
    ok: true,
    persistedToDisk: diskRes.ok,
    persistedToGit: gitResult.ok,
    message,
    deletedId: photoId,
    deletedSlug: removed.slug,
    deletedCategory: removed.category,
    error: diskRes.error,
  };
}

export interface BulkWorksParams {
  ids: string[];
  actionType:
    | "addToSeries"
    | "removeFromSeries"
    | "setCategory"
    | "setPrints"
    | "setFeatured"
    | "delete";
  targetSeriesSlug?: string;
  targetCategory?: PhotoCategory;
  printsValue?: boolean;
  featuredValue?: boolean;
}

/**
 * Realiza operaciones por lote sobre múltiples fotografías a la vez:
 * asignación a colecciones, cambio de categoría, activación de venta, destacado o borrado múltiple.
 */
export async function bulkUpdateWorks(
  params: BulkWorksParams,
  customGithubToken?: string
): Promise<{
  ok: boolean;
  persistedToDisk: boolean;
  persistedToGit: boolean;
  updatedCount: number;
  message: string;
}> {
  await syncCatalogFromGithub(customGithubToken);
  const targetIds = new Set(params.ids);
  let updatedCount = 0;
  let commitMessage = "";
  const retiredPortfolioPairs: [string, string][] = [];

  if (params.actionType === "delete") {
    const toDelete = inMemoryWorks.filter((w) => targetIds.has(w.id));
    updatedCount = toDelete.length;
    for (const w of toDelete) {
      retiredPortfolioPairs.push([w.slug, w.category]);
    }
    for (let i = inMemoryWorks.length - 1; i >= 0; i--) {
      if (targetIds.has(inMemoryWorks[i].id)) {
        inMemoryWorks.splice(i, 1);
      }
    }
    for (const s of inMemorySeries) {
      s.photoIds = s.photoIds.filter((id) => !targetIds.has(id));
    }
    ensureValidSeriesCovers();
    syncAllPhotosSeriesTags();
    commitMessage = `Editorial: eliminación en lote de ${updatedCount} fotografías`;
  } else if (params.actionType === "addToSeries" && params.targetSeriesSlug) {
    const series = inMemorySeries.find(
      (s) => s.slug === params.targetSeriesSlug || s.id === params.targetSeriesSlug
    );
    if (!series) {
      return {
        ok: false,
        persistedToDisk: false,
        persistedToGit: false,
        updatedCount: 0,
        message: "La colección seleccionada no existe.",
      };
    }
    for (const id of params.ids) {
      if (inMemoryWorks.some((w) => w.id === id) && !series.photoIds.includes(id)) {
        series.photoIds.push(id);
        updatedCount++;
      }
    }
    ensureValidSeriesCovers();
    syncAllPhotosSeriesTags();
    commitMessage = `Editorial: ${updatedCount} obras añadidas a la colección "${series.title}"`;
  } else if (params.actionType === "removeFromSeries" && params.targetSeriesSlug) {
    const series = inMemorySeries.find(
      (s) => s.slug === params.targetSeriesSlug || s.id === params.targetSeriesSlug
    );
    if (!series) {
      return {
        ok: false,
        persistedToDisk: false,
        persistedToGit: false,
        updatedCount: 0,
        message: "La colección seleccionada no existe.",
      };
    }
    const initialLen = series.photoIds.length;
    series.photoIds = series.photoIds.filter((id) => !targetIds.has(id));
    updatedCount = initialLen - series.photoIds.length;
    ensureValidSeriesCovers();
    syncAllPhotosSeriesTags();
    commitMessage = `Editorial: ${updatedCount} obras retiradas de la colección "${series.title}"`;
  } else if (params.actionType === "setCategory" && params.targetCategory) {
    for (const w of inMemoryWorks) {
      if (targetIds.has(w.id)) {
        w.category = params.targetCategory;
        const sanitized = sanitizePhotoForCategory(w);
        Object.assign(w, sanitized);
        updatedCount++;
      }
    }
    const catLabel = CATEGORY_METADATA[params.targetCategory]?.title || params.targetCategory;
    commitMessage = `Editorial: cambio de categoría a ${catLabel} en ${updatedCount} obras`;
  } else if (params.actionType === "setPrints") {
    const val = Boolean(params.printsValue);
    for (const w of inMemoryWorks) {
      if (targetIds.has(w.id)) {
        w.prints = val;
        updatedCount++;
      }
    }
    commitMessage = `Editorial: venta Fine Art ${val ? "activada" : "pausada"} en ${updatedCount} obras`;
  } else if (params.actionType === "setFeatured") {
    const val = Boolean(params.featuredValue);
    for (const w of inMemoryWorks) {
      if (targetIds.has(w.id)) {
        w.featured = val;
        if (!val) delete w.featuredOrder;
        updatedCount++;
      }
    }
    commitMessage = `Editorial: estado portada ${val ? "activado" : "desactivado"} en ${updatedCount} obras`;
  }

  const redirectEntry = syncCatalogRedirects({ retiredPortfolioPairs });
  const fullSource = generateWorksTsSource();
  const diskRes = writeWorksToLocalDisk(fullSource);
  const filesToCommit: GithubFileEntry[] = [
    { path: "data/works.ts", content: fullSource, encoding: "utf-8" },
    ...(redirectEntry ? [redirectEntry] : []),
  ];
  const gitResult = await commitFilesToGithub(
    commitMessage || `Editorial: actualización en lote de ${updatedCount} fotografías`,
    filesToCommit,
    customGithubToken
  );

  return {
    ok: true,
    persistedToDisk: diskRes.ok,
    persistedToGit: gitResult.ok,
    updatedCount,
    message: `${updatedCount} fotografías actualizadas con éxito.`,
  };
}

/**
 * Actualiza de forma ágil las colecciones a las que pertenece una fotografía concreta.
 */
export async function setPhotoSeries(
  photoId: string,
  seriesSlugs: string[],
  customGithubToken?: string
): Promise<{
  ok: boolean;
  persistedToDisk: boolean;
  persistedToGit: boolean;
  message: string;
}> {
  await syncCatalogFromGithub(customGithubToken);
  const photo = inMemoryWorks.find((w) => w.id === photoId);
  if (!photo) {
    return { ok: false, persistedToDisk: false, persistedToGit: false, message: "Obra no encontrada." };
  }
  const slugSet = new Set(seriesSlugs);
  for (const s of inMemorySeries) {
    const shouldBeIn = slugSet.has(s.slug) || slugSet.has(s.id);
    const currentlyIn = s.photoIds.includes(photoId);
    if (shouldBeIn && !currentlyIn) {
      s.photoIds.push(photoId);
    } else if (!shouldBeIn && currentlyIn) {
      s.photoIds = s.photoIds.filter((id) => id !== photoId);
    }
  }
  ensureValidSeriesCovers();
  syncAllPhotosSeriesTags();

  const fullSource = generateWorksTsSource();
  const diskRes = writeWorksToLocalDisk(fullSource);
  const gitResult = await commitFilesToGithub(
    `Editorial: colecciones actualizadas para "${photo.title}" [${photo.id}]`,
    [{ path: "data/works.ts", content: fullSource, encoding: "utf-8" }],
    customGithubToken
  );

  return {
    ok: true,
    persistedToDisk: diskRes.ok,
    persistedToGit: gitResult.ok,
    message: `Colecciones de "${photo.title}" actualizadas.`,
  };
}

export interface SoldEditionUpdate {
  photoId: string;
  title: string;
  slug: string;
  editionSold: number;
  editionTotal: number;
  justSoldOut: boolean;
}

function extractExportedJsonArray(tsSource: string, exportName: string): string | null {
  const declRe = new RegExp(`export\\s+const\\s+${exportName}\\b[^=]*=\\s*\\[`);
  const match = declRe.exec(tsSource);
  if (!match) return null;

  const startIdx = match.index + match[0].length - 1;
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = startIdx; i < tsSource.length; i++) {
    const ch = tsSource[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "[") {
      depth += 1;
    } else if (ch === "]") {
      depth -= 1;
      if (depth === 0) {
        return tsSource.slice(startIdx, i + 1);
      }
    }
  }
  return null;
}

/** Extrae `SERIES` y `WORKS` desde la fuente fresca en GitHub `main` para no pisar ediciones del Admin. */
export function parseWorksTsSource(
  tsSource: string
): { series: Project[]; works: Photo[] } | null {
  const seriesJson = extractExportedJsonArray(tsSource, "SERIES");
  const worksJson = extractExportedJsonArray(tsSource, "WORKS");
  if (!seriesJson || !worksJson) return null;

  try {
    const series = JSON.parse(seriesJson);
    const works = JSON.parse(worksJson);
    if (!Array.isArray(series) || !Array.isArray(works)) return null;
    return { series: series as Project[], works: works as Photo[] };
  } catch {
    return null;
  }
}

function applyEditionIncrements(
  worksList: Photo[],
  qtyByPhotoId: Map<string, number>
): SoldEditionUpdate[] {
  const updates: SoldEditionUpdate[] = [];
  for (const work of worksList) {
    const qty = qtyByPhotoId.get(work.id) ?? 0;
    if (qty <= 0 || !work.pricing) continue;
    const prevSold = Math.max(0, Math.floor(work.pricing.editionSold ?? 0));
    const total = Math.max(1, Math.floor(work.pricing.editionTotal ?? 25));
    const nextSold = prevSold + qty;
    work.pricing = {
      ...work.pricing,
      editionSold: nextSold,
    };
    updates.push({
      photoId: work.id,
      title: work.title,
      slug: work.slug,
      editionSold: nextSold,
      editionTotal: total,
      justSoldOut: prevSold < total && nextSold >= total,
    });
  }
  return updates;
}

async function fetchLatestWorksTsFromGithub(githubToken: string): Promise<string | null> {
  const repoOwner = process.env.GITHUB_REPO_OWNER || "creatorcurro19";
  const repoName = process.env.GITHUB_REPO_NAME || "javier-photography";
  const baseApi = `https://api.github.com/repos/${repoOwner}/${repoName}`;
  const baseHeaders = {
    Authorization: `Bearer ${githubToken}`,
    "User-Agent": "JavierEspinosa-AdminPanel",
  };

  try {
    // 1. Resolver el SHA más reciente de main para evitar cualquier caché de borde en ref=main
    let refParam = "main";
    try {
      const refRes = await fetch(`${baseApi}/git/ref/heads/main`, {
        headers: { ...baseHeaders, Accept: "application/vnd.github+json" },
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
      if (refRes.ok) {
        const refData = await refRes.json();
        if (typeof refData?.object?.sha === "string" && refData.object.sha.length > 0) {
          refParam = refData.object.sha;
        }
      }
    } catch {
      // Fallback a ref=main si falla la resolución previa del SHA
    }

    const res = await fetch(`${baseApi}/contents/data/works.ts?ref=${encodeURIComponent(refParam)}`, {
      headers: {
        ...baseHeaders,
        Accept: "application/vnd.github.raw+json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

/**
 * Hidrata `inMemoryWorks` e `inMemorySeries` desde el último commit real de GitHub `main`.
 * Evita que una instancia serverless fría o con caché obsoleta pise ediciones previas de `/admin`.
 */
export async function syncCatalogFromGithub(customGithubToken?: string): Promise<boolean> {
  const githubToken = customGithubToken?.trim() || process.env.GITHUB_TOKEN?.trim();
  if (!githubToken) return false;

  const remoteSource = await fetchLatestWorksTsFromGithub(githubToken);
  if (!remoteSource) return false;

  const parsed = parseWorksTsSource(remoteSource);
  if (!parsed) return false;

  inMemoryWorks.length = 0;
  for (const w of parsed.works) {
    inMemoryWorks.push({ ...w });
  }
  inMemorySeries.length = 0;
  for (const s of parsed.series) {
    inMemorySeries.push({
      ...s,
      statement: [...(s.statement ?? [])],
      photoIds: [...(s.photoIds ?? [])],
    });
  }
  return true;
}

/**
 * Incrementa automáticamente `editionSold` tras un pago confirmado en Stripe.
 * Cuando `GITHUB_TOKEN` está configurado, lee el archivo más reciente de `main` y reintenta en caso
 * de colisión de commit para no sobrescribir nunca cambios recientes hechos desde `/admin`.
 */
export async function incrementEditionsSold(
  orderId: string,
  items: ReadonlyArray<{ photoId: string; quantity: number }>,
  options?: { skipDiskWrite?: boolean }
): Promise<{
  updatedWorks: SoldEditionUpdate[];
  persistedToGit: boolean;
  persistedToDisk: boolean;
}> {
  const qtyByPhotoId = new Map<string, number>();
  let totalUnits = 0;
  for (const item of items) {
    const id = typeof item.photoId === "string" ? item.photoId.trim() : "";
    if (!id || !Number.isInteger(item.quantity) || item.quantity <= 0) continue;
    qtyByPhotoId.set(id, (qtyByPhotoId.get(id) ?? 0) + item.quantity);
    totalUnits += item.quantity;
  }

  if (qtyByPhotoId.size === 0) {
    return { updatedWorks: [], persistedToGit: false, persistedToDisk: false };
  }

  let updatedWorks = applyEditionIncrements(inMemoryWorks, qtyByPhotoId);
  let persistedToDisk = false;
  let persistedToGit = false;

  const githubToken = process.env.GITHUB_TOKEN?.trim();
  if (githubToken) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const freshSource = await fetchLatestWorksTsFromGithub(githubToken);
      const parsed = freshSource ? parseWorksTsSource(freshSource) : null;
      if (!parsed) {
        console.warn(
          "[works-updater] No se pudo leer data/works.ts fresco desde GitHub main; reintentando sin pisar cambios del Admin."
        );
        if (attempt < 2) {
          await new Promise((r) => setTimeout(r, 250));
          continue;
        }
        break;
      }

      updatedWorks = applyEditionIncrements(parsed.works, qtyByPhotoId);
      // Sincroniza también memoria local por si la misma instancia atiende más consultas.
      const freshMap = new Map(updatedWorks.map((u) => [u.photoId, u.editionSold]));
      for (const w of inMemoryWorks) {
        const sold = freshMap.get(w.id);
        if (typeof sold === "number" && w.pricing) {
          w.pricing = { ...w.pricing, editionSold: sold };
        }
      }

      if (updatedWorks.length === 0) break;

      const nextSource = generateWorksTsSource(parsed.works, parsed.series);
      if (attempt === 0 && !options?.skipDiskWrite) {
        persistedToDisk = writeWorksToLocalDisk(nextSource).ok;
      }

      const gitRes = await commitFilesToGithub(
        `chore(inventory): pedido ${orderId} (+${totalUnits} ${totalUnits === 1 ? "copia vendida" : "copias vendidas"})`,
        [{ path: "data/works.ts", content: nextSource, encoding: "utf-8" }],
        githubToken
      );

      if (gitRes.ok) {
        persistedToGit = true;
        break;
      }
      if (!gitRes.conflict) break;
      await new Promise((r) => setTimeout(r, 250));
    }
  } else if (!options?.skipDiskWrite && updatedWorks.length > 0) {
    persistedToDisk = writeWorksToLocalDisk(generateWorksTsSource()).ok;
  }

  return { updatedWorks, persistedToGit, persistedToDisk };
}
