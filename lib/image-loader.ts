import type { ImageLoaderProps } from "next/image";

const LOCAL_OPTIMIZABLE_RE = /^\/images\/.+\.(jpe?g|png)$/i;

/**
 * Loader estático personalizado para next/image.
 * Sirve las versiones WebP pregeneradas en build (`/_opt/480/...`, `/_opt/800/...` y `/_opt/1920/...`)
 * directamente desde la CDN estática de Vercel, con 0 Image Transformations en runtime.
 */
export default function jaralImageLoader({ src, width }: ImageLoaderProps): string {
  // Mantener intactos blobs/data URLs, SVG, URLs externas o rutas con query string dinámico (ej. /admin)
  if (!src || !src.startsWith("/images/") || src.includes("?")) {
    return src;
  }

  if (!LOCAL_OPTIMIZABLE_RE.test(src)) {
    return src;
  }

  const bucket = width <= 512 ? "480" : width <= 828 ? "800" : "1920";
  const webpPath = src.replace(/\.(jpe?g|png)$/i, ".webp");
  return `/_opt/${bucket}${webpPath}`;
}
