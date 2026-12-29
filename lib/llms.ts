import { COLLECTOR_GUIDES } from "@/data/collector-guides";
import { CURATED_WALL_SETS } from "@/data/curated-sets";
import { BASE_PRINT_FORMATS, getFormatPriceRanges } from "@/data/formatos";
import { SERVICE_LANDINGS } from "@/data/service-landings";
import { SERVICE_LANDINGS_EN } from "@/data/service-landings-en";
import { CUADERNO_POSTS, SITE_CONFIG } from "@/data/site-config";
import { DEFAULT_EUR_USD_RATE, eurToUsd } from "@/lib/fx-constants";
import { getLocalizedPhoto, getLocalizedProject } from "@/lib/i18n-works";
import { SITE_URL } from "@/lib/metadata";
import {
  getAllPhotos,
  getAllProjects,
  getEditionAvailability,
  getPhotosByCategory,
  getPrintablePhotos,
  PHOTO_CATEGORIES,
} from "@/lib/photos";
import { CATEGORY_METADATA } from "@/types/photo";

export function buildLlmsSummary(): string {
  const allPhotos = getAllPhotos();
  const printable = getPrintablePhotos();
  const series = getAllProjects();
  const ranges = getFormatPriceRanges(printable);
  const minUsd = eurToUsd(ranges.estudio.min, DEFAULT_EUR_USD_RATE);
  const maxUsd = eurToUsd(ranges.coleccion.max, DEFAULT_EUR_USD_RATE);
  const publishedPosts = CUADERNO_POSTS.filter((p) => p.status === "publicado");

  const lines: string[] = [
    `# JARAL — Fine Art Editions by Javier Espinosa`,
    ``,
    `> Independent natural-light photography and limited print shop by Spanish photographer Javier Espinosa Martínez (born in Despeñaperros / Jaén, based in Puerto de la Cruz, Tenerife, Canary Islands).`,
    ``,
    `## About JARAL`,
    `JARAL produces numbered limited-edition prints on matte archival cotton paper (285–310 gsm). All photographs are taken strictly in natural light—no wildlife bait, no flash on animals, and no studio strobes on architectural spaces. Every print edition is capped at ${ranges.estudio.editionMin}–${ranges.estudio.editionMax} copies and ships unframed and insured worldwide in a crush-proof rigid protective tube.`,
    ``,
    `- [Official Website (English / US)](${SITE_URL}/en): Main gallery and limited-edition print shop`,
    `- [Official Website (Spanish / ES)](${SITE_URL}): Galería principal y tienda en español`,
    `- [Author Bio & Artistic Statement](${SITE_URL}/en/about): Natural-light practice between Jaén, Tenerife, and Morocco`,
    `- [Contact & Studio Inquiries](${SITE_URL}/en/contact): Direct studio inquiries (${SITE_CONFIG.contactEmail})`,
    `- [Instagram (Estudio / JARAL)](${SITE_CONFIG.social.instagram})`,
    `- [Instagram Fauna (@Javier.roots)](${SITE_CONFIG.social.instagramFauna})`,
    `- [Pinterest](${SITE_CONFIG.social.pinterest})`,
    `- [Saatchi Art](${SITE_CONFIG.social.saatchi})`,
    `- [Getty Images / iStock](${SITE_CONFIG.social.getty})`,
    ``,
    `## Collections & Live Catalog (${allPhotos.length} Works · ${printable.length} Print Editions · ${series.length} Monograph Series)`,
    ...PHOTO_CATEGORIES.map((cat) => {
      const meta = CATEGORY_METADATA[cat];
      const count = getPhotosByCategory(cat).length;
      return `- [${meta.titleEn} / ${meta.title} (${count} works)](${SITE_URL}/en/portfolio/${cat})`;
    }),
    `- [Selected Works Showcase](${SITE_URL}/en/selected-work): Curated overview of flagship works`,
    ``,
    `## Print Editions, Pricing & Collector Policies`,
    `- [Buy Fine Art Prints (EN)](${SITE_URL}/en/prints): Direct online catalog (€${ranges.estudio.min}–€${ranges.coleccion.max} / ~$${minUsd}–$${maxUsd} USD)`,
    `- [Comprar Láminas Fine Art (ES)](${SITE_URL}/prints): Catálogo directo de ediciones limitadas`,
    `- [Digital Gift Cards (12-month validity)](${SITE_URL}/en/regalar): Gift certificates redeemable on any fine art print`,
    `- [Shipping, Returns & 3-Year Warranty Terms](${SITE_URL}/en/condiciones): 7–10 business days production · 14-day right of withdrawal (buyer pays return shipping; refund incl. standard outbound shipping within 14 days max) · 3-year legal warranty · Free worldwide insured shipping over €210 ($229 USD)`,
    `- [Right of Withdrawal Form](${SITE_URL}/en/desistimiento): Online two-step withdrawal request with timestamped acknowledgment & EU model withdrawal form`,
    `- Print formats: Studio (${BASE_PRINT_FORMATS.estudio.dimensions}), Gallery (${BASE_PRINT_FORMATS.galeria.dimensions}), and Grand Collection (${BASE_PRINT_FORMATS.coleccion.dimensions}) · Automatic 15% discount on 2+ prints`,
    ``,
    `## Curated Wall Sets (${CURATED_WALL_SETS.length} Diptychs & Triptychs · Automatic 15% Off)`,
    ...CURATED_WALL_SETS.map(
      (s) =>
        `- [${s.titleEn} (${s.titleEs} · ${s.kind})](${SITE_URL}/en/prints#${s.id}): ${s.descriptionEn}`
    ),
    ``,
    `## Collector Guides (${COLLECTOR_GUIDES.length} Bilingual Guides)`,
    ...COLLECTOR_GUIDES.map(
      (g) => `- [${g.titleEn}](${SITE_URL}/en/guias/${g.slug}) ([ES](${SITE_URL}/guias/${g.slug}))`
    ),
    ``,
    `## Field Journal (${publishedPosts.length} Published Articles)`,
    ...publishedPosts.map(
      (p) =>
        `- [${p.en?.title || p.title}](${SITE_URL}/en/cuaderno/${p.slug}) ([ES](${SITE_URL}/cuaderno/${p.slug}))`
    ),
    ``,
    `## Commissions & Rights-Managed Licensing`,
    `- [Rights-Managed Image Licensing (32.5 MP 16-bit TIFF)](${SITE_URL}/en/licensing): Editorial, architectural, and commercial licensing`,
    ...SERVICE_LANDINGS.map((s) => {
      const enTitle = SERVICE_LANDINGS_EN[s.slug]?.title || s.title;
      return `- [${enTitle}](${SITE_URL}/en/servicios/${s.slug})`;
    }),
    `- [Author & Press Dossier](${SITE_URL}/en/dossier): Bio, awards, and publication archive`,
    ``,
    `## Full Machine-Readable Indexes`,
    `- [Complete Work Catalog Index (Markdown)](${SITE_URL}/llms-full.txt)`,
    `- [XML Sitemap (ES + EN hreflang)](${SITE_URL}/sitemap.xml)`,
    `- [Google Image Sitemap](${SITE_URL}/image-sitemap.xml)`,
    `- [Google Shopping / Merchant Feed (USD)](${SITE_URL}/catalog-feed.xml)`,
    `- [OpenAI Product Discovery Feed (JSONL)](${SITE_URL}/openai-feed.jsonl)`,
    `- [Media RSS Feed](${SITE_URL}/feed.xml)`,
  ];

  return `${lines.join("\n")}\n`;
}

export function buildLlmsFull(): string {
  const allPhotos = getAllPhotos();
  const printable = getPrintablePhotos();
  const archiveOnly = allPhotos.filter((p) => !p.prints);
  const series = getAllProjects();

  const lines: string[] = [
    buildLlmsSummary().trimEnd(),
    ``,
    `## Monograph Series (${series.length})`,
    ...series.map((s) => {
      const enSeries = getLocalizedProject(s, "en");
      return `- [${enSeries.title} (${s.title})](${SITE_URL}/en/projects/${s.slug}) ([ES](${SITE_URL}/projects/${s.slug})): ${enSeries.location}, ${s.year} · ${enSeries.description}`;
    }),
    ``,
    `## Complete Limited-Edition Print Catalog (${printable.length} Editions)`,
  ];

  for (const raw of printable) {
    const en = getLocalizedPhoto(raw, "en");
    const minEur = raw.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice;
    const minUsd = eurToUsd(minEur, DEFAULT_EUR_USD_RATE);
    const ed = getEditionAvailability(raw);
    const loc = en.location ? ` · ${en.location}` : "";
    const cond =
      raw.category === "fauna-naturaleza" && raw.condiciones && raw.condiciones !== "sin indicar"
        ? ` · ${raw.condiciones === "santuario" ? "Sanctuary" : "Wild"}`
        : "";
    const editionText = ed.isSoldOut
      ? `Sold out (${ed.total}/${ed.total})`
      : ed.sold === 0
      ? `Limited edition of ${ed.total}`
      : `Ed. ${ed.remaining}/${ed.total} left`;
    lines.push(
      `- [${en.title} / ${raw.title}](${SITE_URL}/en/portfolio/${raw.slug}) ([ES](${SITE_URL}/portfolio/${raw.slug})): ${loc.replace(/^ · /, "")}${loc ? " · " : ""}${cond.replace(/^ · /, "")}${cond ? " · " : ""}${editionText} · From €${minEur} (~$${minUsd} USD, max format: ${raw.maxRecommendedFormat}) · ${raw.camera} (${raw.focalLength})`
    );
  }

  if (archiveOnly.length > 0) {
    lines.push(``);
    lines.push(`## Historic Rally & Documentary Archive Works (${archiveOnly.length} Works)`);
    for (const raw of archiveOnly) {
      const en = getLocalizedPhoto(raw, "en");
      const loc = en.location ? ` · ${en.location}` : "";
      lines.push(
        `- [${en.title} / ${raw.title}](${SITE_URL}/en/portfolio/${raw.slug}) ([ES](${SITE_URL}/portfolio/${raw.slug})): ${loc.replace(/^ · /, "")}${loc ? " · " : ""}${raw.camera} (${raw.focalLength}) · ${raw.licensing ? "Editorial/Crew Licensing" : "Exhibition Archive Only"}`
      );
    }
  }

  return `${lines.join("\n")}\n`;
}
