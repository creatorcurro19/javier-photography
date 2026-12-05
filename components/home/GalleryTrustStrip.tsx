"use client";

import Container from "@/components/ui/Container";
import { useLanguage } from "@/lib/i18n";

export default function GalleryTrustStrip() {
  const { t } = useLanguage();

  const items = [
    t("Papel Fine Art profesional de archivo", "Archival Fine Art Paper"),
    t("Ediciones limitadas de 12 a 30 copias", "Limited editions of 12–30"),
    t("Reproducción calibrada de autor", "Calibrated tonal reproduction"),
    t("Envío en tubo rígido asegurado", "Insured rigid-tube delivery"),
  ];

  return (
    <section
      aria-label={t("Especificaciones de impresión", "Print specifications")}
      className="border-y border-white/[0.08] bg-[#0B0C0E] py-3.5"
    >
      <Container>
        <ul className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-[#8E8A80]">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
