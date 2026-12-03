import { Suspense } from "react";
import type { Metadata } from "next";
import GiftCardPageContent from "@/components/gift/GiftCardPageContent";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  lang: "en",
  title: "Fine Art Digital Gift Card | JARAL",
  description:
    "Gift a signed limited-edition Fine Art photography print on 100% cotton Hahnemühle paper. Instant Stripe redemption code + printable gallery certificate valid 12 months.",
  path: "/regalar",
  image: "/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg",
});

export default function GiftCardEnPage() {
  return (
    <Suspense fallback={null}>
      <GiftCardPageContent />
    </Suspense>
  );
}
