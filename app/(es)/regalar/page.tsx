import type { Metadata } from "next";
import GiftCardPageContent from "@/components/gift/GiftCardPageContent";
import JsonLd from "@/components/seo/JsonLd";
import { getGiftCardFaqs, GIFT_CARD_TIERS_EUR } from "@/data/gift-card";
import { buildPageMetadata } from "@/lib/metadata";
import {
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateGiftCardProductSchema,
} from "@/lib/schema";

export const metadata: Metadata = buildPageMetadata({
  lang: "es",
  title: "Tarjeta Regalo de Fotografía Fine Art | JARAL",
  description:
    "Regala una lámina Fine Art de edición limitada en papel profesional de archivo. Código digital inmediato y vale imprimible válido 12 meses.",
  path: "/regalar",
  image: "/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg",
});

export default function RegalarPage() {
  const faqs = getGiftCardFaqs("es");
  const productSchema = generateGiftCardProductSchema("es", GIFT_CARD_TIERS_EUR);
  const faqSchema = generateFAQSchema(faqs);
  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Inicio", path: "/" },
      { name: "Tarjeta Regalo Fine Art", path: "/regalar" },
    ],
    "es"
  );

  return (
    <>
      <JsonLd data={[productSchema, faqSchema, breadcrumbSchema]} />
      <GiftCardPageContent />
    </>
  );
}
