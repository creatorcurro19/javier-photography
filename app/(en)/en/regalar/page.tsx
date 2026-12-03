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
  lang: "en",
  title: "Fine Art Digital Gift Card | JARAL",
  description:
    "Gift a signed limited-edition Fine Art photography print on 100% cotton Hahnemühle paper. Instant Stripe redemption code + printable gallery certificate valid 12 months.",
  path: "/regalar",
  image: "/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg",
});

export default function GiftCardEnPage() {
  const faqs = getGiftCardFaqs("en");
  const productSchema = generateGiftCardProductSchema("en", GIFT_CARD_TIERS_EUR);
  const faqSchema = generateFAQSchema(faqs);
  const breadcrumbSchema = generateBreadcrumbSchema(
    [
      { name: "Home", path: "/" },
      { name: "Fine Art Gift Card", path: "/regalar" },
    ],
    "en"
  );

  return (
    <>
      <JsonLd data={[productSchema, faqSchema, breadcrumbSchema]} />
      <GiftCardPageContent />
    </>
  );
}
