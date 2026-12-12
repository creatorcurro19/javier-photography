import { COLLECTOR_GUIDES } from "@/data/collector-guides";
import { CUADERNO_POSTS } from "@/data/cuaderno";
import { SERVICE_LANDINGS } from "@/data/service-landings";
import { SITE_SETTINGS } from "@/data/site-config";
import { localizeHref } from "@/lib/i18n-helpers";
import { SITE_URL } from "@/lib/metadata";
import {
  getAllPhotos,
  getAllProjects,
  getFeaturedPhotos,
  getPhotoBySlug,
  getPhotosByCategory,
  getPrintablePhotos,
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
  const featured = getFeaturedPhotos();
  const printable = getPrintablePhotos();
  const publishedPosts = CUADERNO_POSTS.filter((p) => p.status === "publicado");
  const authorPortrait =
    SITE_SETTINGS.showAuthorPortrait && SITE_SETTINGS.authorPortraitUrl
      ? SITE_SETTINGS.authorPortraitUrl
      : "/images/portfolio/hero/hero.jpg";

  const buildEntries = (lang: "es" | "en") => {
    const locFor = (path: string) =>
      lang === "en" ? `${SITE_URL}${localizeHref(path, "en")}` : `${SITE_URL}${path}`;

    return [
      {
        loc: locFor("/"),
        images: Array.from(new Set(featured.slice(0, 6).map((p) => `${SITE_URL}${p.image}`))),
      },
      {
        loc: locFor("/prints"),
        images: printable.map((p) => `${SITE_URL}${p.image}`),
      },
      {
        loc: locFor("/selected-work"),
        images: featured.map((p) => `${SITE_URL}${p.image}`),
      },
      {
        loc: locFor("/about"),
        images: [`${SITE_URL}${authorPortrait}`],
      },
      {
        loc: locFor("/dossier"),
        images: featured.slice(0, 6).map((p) => `${SITE_URL}${p.image}`),
      },
      ...COLLECTOR_GUIDES.map((guide) => ({
        loc: locFor(`/guias/${guide.slug}`),
        images: [`${SITE_URL}${guide.coverImage}`],
      })),
      ...publishedPosts.map((post) => {
        const rel = getPhotoBySlug(post.relatedWorkSlug);
        return {
          loc: locFor(`/cuaderno/${post.slug}`),
          images: [rel ? `${SITE_URL}${rel.image}` : `${SITE_URL}${featured[0].image}`],
        };
      }),
      ...SERVICE_LANDINGS.map((service) => ({
        loc: locFor(`/servicios/${service.slug}`),
        images: [`${SITE_URL}${service.heroImage}`],
      })),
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
