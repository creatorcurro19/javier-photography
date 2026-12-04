"use client";

import Container from "@/components/ui/Container";
import { useLanguage } from "@/lib/i18n";

export default function GalleryTrustStrip() {
  const { t } = useLanguage();

  const items = [
    t("Algodón Hahnemühle 308g", "Hahnemühle 308g Cotton"),
    t("Edición limitada 12–30 firmada", "Signed Ed. of 12–30"),
    t("Certificado de Autenticidad", "Signed Certificate (COA)"),
    t("Envío mundial gratis +220 €", "Free Insured US Delivery $240+"),
  ];

  return (
    <section
      aria-label={t("Garantías de galería Fine Art", "Fine Art gallery credentials")}
      className="border-y border-white/[0.06] bg-[#0B0C0E] py-4"
    >
      <Container>
        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-center font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#A39E93]">
          {items.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span aria-hidden="true" className="text-[#C5A880]">·</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
