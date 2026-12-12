import type { Metadata } from "next";
import PrintsPageContent from "@/components/prints/PrintsPageContent";
import JsonLd from "@/components/seo/JsonLd";
import { getFormatPriceRanges } from "@/data/formatos";
import { getPlazos } from "@/data/plazos";
import type { SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { buildPageMetadata } from "@/lib/metadata";
import { getPrintablePhotos } from "@/lib/photos";
import {
  generateBreadcrumbSchema,
  generateCollectionListSchema,
  generateFAQSchema,
  generatePrintsCatalogOfferSchema,
} from "@/lib/schema";

export function getPrintsMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Buy Limited Edition Fine Art Prints | JARAL"
        : "Comprar Láminas Fine Art de Edición Limitada | JARAL",
    description:
      lang === "en"
        ? "Numbered limited edition Fine Art prints (ed. of 25) on archival Fine Art paper. Insured US delivery (free over $240) + 10% welcome code."
        : "Láminas Fine Art de edición limitada (ed. 25) en papel Fine Art profesional de archivo. Envío asegurado gratis desde 220 € · 10% bienvenida.",
    path: "/prints",
    image: "/images/portfolio/fauna-naturaleza/despliegue-de-alas-en-la-cresta.jpg",
  });
}

export function PrintsView({ lang }: { lang: SiteLang }) {
  const printable = getPrintablePhotos();
  const priceRanges = getFormatPriceRanges(printable);
  const plazos = getPlazos(lang);
  const printsCatalogSchema = generateCollectionListSchema({
    name: lang === "en" ? "Limited Edition Fine Art Prints" : "Catálogo de Láminas Fine Art",
    description:
      lang === "en"
        ? "Numbered limited edition Fine Art photography prints on professional archival Fine Art paper."
        : "Ediciones limitadas y numeradas en papel Fine Art profesional de archivo.",
    path: "/prints",
    lang,
    items: printable.slice(0, 24).map((raw) => {
      const p = getLocalizedPhoto(raw, lang);
      return {
        name: p.title,
        path: `/portfolio/${p.slug}`,
        image: p.image,
      };
    }),
  });

  const printFaqs =
    lang === "en"
      ? [
          {
            q: "How long does shipping to the United States take, and how much is it?",
            a: `${plazos.copias} Orders over $240 USD (most Gallery & Grand Collection sizes, or any 2+ prints) include FREE insured rigid tube air shipping to the US; orders under $240 ship for a flat ~$32 USD.`,
          },
          {
            q: "How are prints packaged, and what if mine arrives damaged?",
            a: "Every print ships unframed, rolled in acid-free archival tissue inside a crush-proof 3–4 mm protective rigid tube. All shipments are 100% insured—if your tube or print arrives damaged, email a photo within 48 hours for a free replacement.",
          },
          {
            q: "How do I frame an unframed print in the US?",
            a: "Each photograph includes a 3–5 cm (1.2–2 in) archival white border so you can frame it cleanly with or without a mat. Our standard 50×70 cm and 70×100 cm sizes fit off-the-shelf US IKEA Lomviken/Ribba frames, and custom US online framers like Framebridge handle every size effortlessly.",
          },
          {
            q: "Are editions truly limited and numbered?",
            a: "Yes. Every work is strictly capped at 12 to 30 numbered prints on professional archival Fine Art paper.",
          },
        ]
      : [
          {
            q: "¿Cuál es el plazo de producción y coste de envío?",
            a: `${plazos.copias} Envío en tubo rígido: Gratis en Canarias, 18 € Península, 29 € Europa y EE. UU. — y GRATIS en cualquier pedido a partir de 220 €.`,
          },
          {
            q: "¿Cómo se protege la lámina y qué ocurre si sufre daños en tránsito?",
            a: "Todas las fotografías se entregan sin marco, envueltas en papel seda libre de ácido dentro de un tubo rígido de alta densidad (3–4 mm). Si sufriera cualquier daño en el transporte, te enviamos un nuevo ejemplar de reposición sin coste.",
          },
          {
            q: "¿Por qué cada fotografía tiene un precio y soporte específico?",
            a: "Cada obra se valora según la complejidad de la captura, la tirada máxima (12 a 30 ejemplares) y su impresión en papel Fine Art profesional de archivo.",
          },
          {
            q: "¿Cómo se controla la numeración de cada edición limitada?",
            a: "Cada obra tiene una tirada cerrada de entre 12 y 30 ejemplares numerados dentro de su serie.",
          },
        ];

  return (
    <>
      <JsonLd
        data={[
          printsCatalogSchema,
          generatePrintsCatalogOfferSchema(lang, priceRanges, printable.length),
          generateFAQSchema(printFaqs),
          generateBreadcrumbSchema(
            [
              { name: lang === "en" ? "Home" : "Inicio", path: "/" },
              {
                name: lang === "en" ? "Fine Art Prints" : "Copias Fine Art",
                path: "/prints",
              },
            ],
            lang
          ),
        ]}
      />
      <PrintsPageContent printable={printable} priceRanges={priceRanges} faqs={printFaqs} />
    </>
  );
}
