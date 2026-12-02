"use client";

import Container from "@/components/ui/Container";
import { useLanguage } from "@/lib/i18n";

export default function GalleryTrustStrip() {
  const { t } = useLanguage();

  const items = [
    {
      label: t("Papel de Museo", "Museum-Grade Paper"),
      detail: t("Hahnemühle 100% Algodón 308g (ISO 9706)", "100% Cotton Hahnemühle 308g (ISO 9706)"),
    },
    {
      label: t("Edición Estrictamente Limitada", "Strictly Limited Editions"),
      detail: t("12 a 30 ejemplares firmados y numerados", "12–30 hand-signed & numbered prints"),
    },
    {
      label: t("Envío Asegurado a EE. UU. y UE", "Insured US & Global Delivery"),
      detail: t("Gratis desde 220 € · Tubo rígido 3–4 mm", "Free US shipping over $240 · 12–20 business days"),
    },
    {
      label: t("Garantía Total de Coleccionista", "100% Collector Guarantee"),
      detail: t("Reposición gratuita por daño en tránsito", "Free damage replacement · 30-day returns"),
    },
  ];

  return (
    <section
      aria-label={t("Garantías de galería Fine Art", "Fine Art gallery credentials")}
      className="border-y border-white/[0.08] bg-[#101114] py-6 sm:py-7"
    >
      <Container>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {items.map((item) => (
            <div key={item.label} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#C5A880]/45 bg-[#C5A880]/10 font-mono text-[10px] text-[#C5A880]"
              >
                ✓
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#EBE7DF]">
                  {item.label}
                </p>
                <p className="mt-0.5 text-xs font-light text-[#A39E93]">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
