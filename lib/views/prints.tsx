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
        ? "Numbered limited prints (12–30 copies) on matte archival cotton paper, shipped unframed in a rigid tube. Free delivery over $240 + 10% welcome code."
        : "Láminas numeradas (12 a 30 copias) en papel algodón Fine Art mate, enviadas en tubo rígido sin marco. Envío gratis desde 220 € y 10% de bienvenida.",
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
        ? "Numbered limited edition prints on matte archival cotton paper."
        : "Láminas numeradas de edición limitada en papel algodón Fine Art mate.",
    path: "/prints",
    lang,
    items: printable.map((raw) => {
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
            a: "Every print is made to order and final sale (no returns or size exchanges once printed). Each sheet ships rolled in acid-free archival tissue inside a crush-proof 3–4 mm protective rigid tube. All shipments are insured—if both the tube and print suffer verified transit damage, email clear photos within 48 hours of delivery for a replacement print.",
          },
          {
            q: "How do I frame an unframed print in the US?",
            a: "Each photograph includes a 3–5 cm (1.2–2 in) archival white border so you can frame it cleanly with or without a mat. Our standard 50×70 cm and 70×100 cm sizes fit off-the-shelf US IKEA Lomviken/Ribba frames, and custom US online framers like Framebridge handle every size effortlessly.",
          },
          {
            q: "Are editions truly limited and numbered?",
            a: "Yes. Every work is strictly capped at 12 to 30 numbered prints on matte archival cotton paper.",
          },
        ]
      : [
          {
            q: "¿Cuál es el plazo de producción y coste de envío?",
            a: `${plazos.copias} Envío en tubo rígido: Gratis en Canarias, 18 € Península, 29 € Europa y EE. UU. — y GRATIS en cualquier pedido a partir de 220 €.`,
          },
          {
            q: "¿Cómo se protege la lámina y qué ocurre si sufre daños en tránsito?",
            a: "Cada copia se imprime bajo pedido y es venta final (sin devoluciones ni cambios de tamaño). Viaja sin marco, en papel seda libre de ácido dentro de un tubo rígido (3–4 mm). Si el tubo y la lámina sufrieran daños físicos en el transporte, envíanos fotos claras en 48 horas para emitir una reposición.",
          },
          {
            q: "¿Por qué cada fotografía tiene un precio y soporte específico?",
            a: "El precio depende de la tirada máxima (12 a 30 copias) y del papel algodón mate de archivo en el que se imprime.",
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
