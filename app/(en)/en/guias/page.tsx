import type { Metadata } from "next";
import GuidesIndexContent from "@/components/guides/GuidesIndexContent";
import JsonLd from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/metadata";
import { generateBreadcrumbSchema } from "@/lib/schema";

export const metadata: Metadata = buildPageMetadata({
  lang: "en",
  title: "Fine Art Print Sizing, Framing & Collector Guides | JARAL",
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

  return (
    <>
      <JsonLd data={breadcrumb} />
      <GuidesIndexContent />
    </>
  );
}
