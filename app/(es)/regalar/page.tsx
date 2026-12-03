import { Suspense } from "react";
import type { Metadata } from "next";
import GiftCardPageContent from "@/components/gift/GiftCardPageContent";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  lang: "es",
  title: "Tarjeta Regalo Fine Art | JARAL",
  description:
    "Regala una lámina Fine Art firmada y numerada sobre papel algodón Hahnemühle 308g. Código digital inmediato y certificado imprimible válido 12 meses.",
  path: "/regalar",
  image: "/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg",
});

export default function RegalarPage() {
  return (
    <Suspense fallback={null}>
      <GiftCardPageContent />
    </Suspense>
  );
}
