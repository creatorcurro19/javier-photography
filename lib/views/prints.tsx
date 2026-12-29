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
        ? "Numbered limited prints (12–30 copies) on matte archival cotton paper, shipped unframed in a rigid tube. Free delivery over $229 + 14-day withdrawal."
        : "Láminas numeradas (12 a 30 copias) en papel algodón Fine Art mate, enviadas en tubo rígido sin marco. Envío gratis desde 210 € y 14 días de desistimiento.",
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
            a: `${plazos.copias} Orders over $229 USD (€210) include FREE insured rigid tube air shipping worldwide; orders under $229 ship for a flat ~$32 USD.`,
          },
          {
            q: "How are prints packaged, and what is your return and warranty policy?",
            a: "Each sheet ships rolled in acid-free archival tissue inside a crush-proof 3–4 mm protective rigid tube. You have 14 calendar days from delivery to exercise your right of withdrawal (buyer pays return shipping; refund including standard outbound shipping within 14 days max after receiving the print or proof of return shipment). Every print includes a 3-year legal warranty. If a tube arrives damaged, we recommend sharing photos within 48 hours to speed up resolution—never as a hard deadline.",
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
            a: `${plazos.copias} Envío en tubo rígido: Gratis en Canarias, 18 € Península, 29 € Europa y EE. UU. — y GRATIS en cualquier pedido a partir de 210 €.`,
          },
          {
            q: "¿Cómo se protege la lámina y cuál es la política de devoluciones y garantía?",
            a: "Viaja sin marco, en papel seda libre de ácido dentro de un tubo rígido (3–4 mm). Dispones de 14 días naturales desde la entrega para desistir del contrato (la devolución corre a cargo del comprador; reembolsamos incluyendo el envío estándar de ida en 14 días como máximo tras recibir la lámina o la prueba de envío) y garantía legal de 3 años. Ante daños en el transporte, recomendamos avisar en 48 h con fotos para agilizar la gestión (nunca como límite legal).",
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
