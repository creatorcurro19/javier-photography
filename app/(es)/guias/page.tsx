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
  lang: "es",
  title: "Guías de Coleccionismo, Tamaños y Enmarcado Fine Art | JARAL",
  description:
    "Guías prácticas de tamaños sobre sofá, cómo enmarcar láminas Fine Art sin marco y selecciones curadas de fauna salvaje 600mm y paisajes volcánicos.",
  path: "/guias",
  image: "/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg",
});

export default function GuiasPage() {
  const breadcrumb = generateBreadcrumbSchema(
    [
      { name: "Inicio", path: "/" },
      { name: "Guías Fine Art", path: "/guias" },
    ],
    "es"
  );

  const collection = generateCollectionListSchema({
    name: "Guías de Coleccionismo Fine Art — JARAL",
    description:
      "Guías prácticas sobre proporciones de láminas sobre sofá, enmarcado de museo sin reflejos, fotografía de fauna 600mm y paisajes volcánicos.",
    path: "/guias",
    lang: "es",
    items: COLLECTOR_GUIDES.map((g) => ({
      name: g.titleEs,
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
