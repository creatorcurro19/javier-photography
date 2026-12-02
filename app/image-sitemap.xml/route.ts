import { localizeHref } from "@/lib/i18n-helpers";
import { SITE_URL } from "@/lib/metadata";
import {
  getAllPhotos,
  getAllProjects,
  getPhotosByCategory,
  getProjectPhotos,
  PHOTO_CATEGORIES,
} from "@/lib/photos";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * Sitemap XML bilingüe (ES + EN/US) dedicado a Google Images (/image-sitemap.xml).
 * Cumple la especificación actual de Google (http://www.google.com/schemas/sitemap-image/1.1)
 * usando únicamente <image:loc> (sin etiquetas deprecadas title/caption/geo_location).
 */
export async function GET() {
  const photos = getAllPhotos();
  const projects = getAllProjects();

  const buildEntries = (lang: "es" | "en") => {
    const locFor = (path: string) =>
      lang === "en" ? `${SITE_URL}${localizeHref(path, "en")}` : `${SITE_URL}${path}`;

    return [
      ...PHOTO_CATEGORIES.map((category) => ({
        loc: locFor(`/portfolio/${category}`),
        images: getPhotosByCategory(category).map((p) => `${SITE_URL}${p.image}`),
      })),
      ...projects.map((project) => ({
        loc: locFor(`/projects/${project.slug}`),
        images: getProjectPhotos(project).map((p) => `${SITE_URL}${p.image}`),
      })),
      ...photos.map((photo) => ({
        loc: locFor(`/portfolio/${photo.slug}`),
        images: [`${SITE_URL}${photo.image}`],
      })),
    ];
  };

  const entries = [...buildEntries("es"), ...buildEntries("en")];

  const urlNodes = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
${entry.images
  .map(
    (imgUrl) => `    <image:image>
      <image:loc>${escapeXml(imgUrl)}</image:loc>
    </image:image>`,
  )
  .join("\n")}
  </url>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlNodes}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
