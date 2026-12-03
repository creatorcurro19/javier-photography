import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GuideDetailContent from "@/components/guides/GuideDetailContent";
import JsonLd from "@/components/seo/JsonLd";
import { COLLECTOR_GUIDES, getCollectorGuideBySlug, type CollectorGuide } from "@/data/collector-guides";
import { PHOTO_COLOR_PALETTES } from "@/data/photo-palettes";
import { buildPageMetadata } from "@/lib/metadata";
import { getPrintablePhotos } from "@/lib/photos";
import {
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateGuideArticleSchema,
} from "@/lib/schema";
import type { Photo } from "@/types/photo";

function resolveGuidePhotos(guide: CollectorGuide): Photo[] {
  const printable = getPrintablePhotos();
  const preferred: Photo[] = [];
  if (guide.filter.preferredSlugs) {
    for (const slug of guide.filter.preferredSlugs) {
      const hit = printable.find((p) => p.slug === slug);
      if (hit) preferred.push(hit);
    }
  }
  const rest = printable.filter((p) => {
    if (preferred.some((pref) => pref.id === p.id)) return false;
    if (guide.filter.category && p.category !== guide.filter.category) return false;
    if (guide.filter.orientation === "landscape" && p.width < p.height) return false;
    if (guide.filter.orientation === "portrait" && p.height <= p.width) return false;
    if (guide.filter.colorTone) {
      const tones = PHOTO_COLOR_PALETTES[p.slug] ?? [];
      if (!tones.includes(guide.filter.colorTone)) return false;
    }
    return true;
  });
  return [...preferred, ...rest].slice(0, 9);
}

export function generateStaticParams() {
  return COLLECTOR_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getCollectorGuideBySlug(slug);
  if (!guide) return {};
  return buildPageMetadata({
    lang: "en",
    title: guide.seoTitleEn,
    description: guide.seoDescriptionEn,
    path: `/guias/${guide.slug}`,
    image: guide.coverImage,
  });
}

export default async function GuideDetailEnPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getCollectorGuideBySlug(slug);
  if (!guide) notFound();

  const curated = resolveGuidePhotos(guide);
  const breadcrumb = generateBreadcrumbSchema(
    [
      { name: "Home", path: "/" },
      { name: "Collector Guides", path: "/guias" },
      { name: guide.titleEn, path: `/guias/${guide.slug}` },
    ],
    "en"
  );
  const faqSchema = generateFAQSchema(
    guide.faqs.map((f) => ({ q: f.qEn, a: f.aEn }))
  );

  const articleSchema = generateGuideArticleSchema({
    slug: guide.slug,
    headline: guide.titleEn,
    description: guide.seoDescriptionEn,
    image: guide.coverImage,
    lang: "en",
  });

  return (
    <>
      <JsonLd data={[articleSchema, breadcrumb, faqSchema]} />
      <GuideDetailContent guide={guide} curatedPhotos={curated} />
    </>
  );
}
