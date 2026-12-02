import { NextResponse } from "next/server";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { SITE_URL } from "@/lib/metadata";
import { getAllPhotos, getPhotosByCategory, PHOTO_CATEGORIES } from "@/lib/photos";
import { CATEGORY_METADATA, type PhotoCategory } from "@/types/photo";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const PIN_KEYWORDS_BY_CAT: Record<PhotoCategory, string> = {
  "fauna-naturaleza": "Wildlife Fine Art Print · 600mm Natural Light Wall Art",
  "paisajes-documental": "Volcanic & Desert Landscape Fine Art Print · Wall Art",
  "coches-rally": "Classic Rally & Vintage Motorsport Fine Art Print · Wall Art",
  "arquitectura-urbana": "Architecture & Heritage Fine Art Print · Wall Art",
  "viajes-cultura": "Documentary & Craft Fine Art Photography Print · Wall Art",
};

function getPubDate(year: number | undefined, index: number): string {
  const safeYear =
    year && Number.isFinite(year) ? Math.min(Math.max(Math.trunc(year), 2020), 2026) : 2026;
  const ts = Date.UTC(safeYear, 11, 2, 20, 0, 0) - index * 3_600_000;
  return new Date(ts).toUTCString();
}

/**
 * Feeds RSS 2.0 + Media RSS en inglés optimizados para Pinterest Business Auto-Publish:
 * - /pinterest-rss/all.xml
 * - /pinterest-rss/fauna-naturaleza.xml
 * - /pinterest-rss/coches-rally.xml
 * - /pinterest-rss/paisajes-documental.xml
 * - /pinterest-rss/arquitectura-urbana.xml
 * - /pinterest-rss/viajes-cultura.xml
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ category: string }> }
) {
  const { category: rawParam } = await context.params;
  const normalized = rawParam.replace(/\.xml$/i, "").toLowerCase();

  const isAll = normalized === "all";
  const isValidCategory = (PHOTO_CATEGORIES as readonly string[]).includes(normalized);

  if (!isAll && !isValidCategory) {
    return NextResponse.json({ error: "Feed category not found." }, { status: 404 });
  }

  const rawPhotos = isAll
    ? getAllPhotos()
    : getPhotosByCategory(normalized as PhotoCategory);

  const feedTitle = isAll
    ? "JARAL — Limited Edition Fine Art Photography Prints"
    : `JARAL — ${CATEGORY_METADATA[normalized as PhotoCategory].titleEn} Fine Art Prints`;
  const feedLink = isAll
    ? `${SITE_URL}/en/prints`
    : `${SITE_URL}/en/portfolio/${normalized}`;
  const selfUrl = `${SITE_URL}/pinterest-rss/${normalized}.xml`;

  const itemsXml = rawPhotos
    .map((raw, index) => {
      const photo = getLocalizedPhoto(raw, "en");
      const url = `${SITE_URL}/en/portfolio/${photo.slug}`;
      const imgUrl = `${SITE_URL}${photo.image}`;
      const loc = photo.location
        ? `${photo.location}${photo.country && !photo.location.includes(photo.country) ? `, ${photo.country}` : ""}`
        : "Tenerife, Canary Islands";
      const suffix = PIN_KEYWORDS_BY_CAT[photo.category];
      const editionTotal = photo.pricing?.editionTotal ?? 25;
      const pinTitle = photo.prints
        ? `${photo.title} — ${suffix}`
        : `${photo.title} — ${CATEGORY_METADATA[photo.category].titleEn} Photography | JARAL`;
      const pinDesc = photo.prints
        ? `${photo.description} Photographed in ${loc} (${photo.camera} · ${photo.focalLength}). Signed & numbered limited edition of ${editionTotal} on 100% cotton Hahnemühle Photo Rag 308g archival paper with COA. Insured worldwide & US shipping. Use code COLLECTOR10 for 10% off your first print at JARAL.`
        : `${photo.description} Photographed in ${loc} (${photo.camera} · ${photo.focalLength}). Original motorsport & documentary photography archive by Javier Espinosa (JARAL) — collector print inquiries & editorial licensing available at jaraleditions.com.`;

      return `    <item>
      <title>${escapeXml(pinTitle)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${getPubDate(photo.year, index)}</pubDate>
      <description><![CDATA[<p><img src="${imgUrl}" alt="${escapeXml(pinTitle)}" /></p><p>${escapeXml(pinDesc)}</p>]]></description>
      <enclosure url="${escapeXml(imgUrl)}" type="image/jpeg" length="1500000" />
      <media:content url="${escapeXml(imgUrl)}" type="image/jpeg" medium="image" width="${photo.width}" height="${photo.height}">
        <media:title>${escapeXml(pinTitle)}</media:title>
        <media:description>${escapeXml(pinDesc)}</media:description>
      </media:content>
    </item>`;
    })
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
     xmlns:atom="http://www.w3.org/2005/Atom"
     xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(feedTitle)}</title>
    <link>${escapeXml(feedLink)}</link>
    <description>Signed limited-edition Fine Art photography prints by Javier Espinosa (JARAL) on 100% cotton Hahnemühle Photo Rag 308g paper, shipped insured to the US &amp; worldwide.</description>
    <language>en-US</language>
    <lastBuildDate>Wed, 02 Dec 2026 23:30:00 GMT</lastBuildDate>
    <atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
