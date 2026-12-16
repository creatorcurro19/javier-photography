"use client";

import Container from "@/components/ui/Container";
import { useLanguage } from "@/lib/i18n";

export default function GalleryTrustStrip() {
  const { t } = useLanguage();

  const items = [
    t("Papel algodón de museo", "Archival cotton paper"),
    t("Máximo 12 a 30 copias por foto", "Strictly 12 to 30 copies per photo"),
    t("Sin cristal, en tubo rígido", "Unframed, shipped in a rigid tube"),
    t("Impresión bajo pedido · Sin devoluciones salvo daño en tránsito", "Printed to order · Final sale (covered only if damaged in transit)"),
  ];

  return (
    <section
      aria-label={t("Especificaciones de impresión", "Print specifications")}
      className="border-y border-[#DDD6C8] bg-[#FAF7F2] py-3.5"
    >
      <Container>
        <ul className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-[#5E5A51]">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
