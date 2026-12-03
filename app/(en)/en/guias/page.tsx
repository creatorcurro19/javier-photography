import type { Metadata } from "next";
import GuidesIndexContent from "@/components/guides/GuidesIndexContent";
import JsonLd from "@/components/seo/JsonLd";
import { COLLECTOR_GUIDES } from "@/data/collector-guides";
import { buildPageMetadata } from "@/lib/metadata";
import {
  generateBreadcrumbSchema,
  generateCollectionListSchema,
} from "@/lib/schema";

export const metadata: Metadata = buildPageMetadata({
  lang: "en",
  title: "Wall Art Sizing, Framing & Collector Guides | JARAL",
  description:
    "Practical collector guides on wall art proportions above a sofa, museum framing for unframed cotton prints, 600mm wildlife photography, and volcanic landscapes.",
  path: "/guias",
  image: "/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg",
});

export default function GuidesEnPage() {
  const breadcrumb = generateBreadcrumbSchema(
    [
      { name: "Home", path: "/" },
      { name: "Collector Guides", path: "/guias" },
    ],
    "en"
  );

  const collection = generateCollectionListSchema({
    name: "Fine Art Collector Guides — JARAL",
    description:
      "Practical collector guides on wall art proportions above a sofa, glare-free museum framing, 600mm wildlife photography, and volcanic minimalism.",
    path: "/guias",
    lang: "en",
    items: COLLECTOR_GUIDES.map((g) => ({
      name: g.titleEn,
      path: `/guias/${g.slug}`,
      image: g.coverImage,
    })),
  });

  return (
    <>
      <JsonLd data={[collection, breadcrumb]} />
      <GuidesIndexContent />
    </>
  );
}
