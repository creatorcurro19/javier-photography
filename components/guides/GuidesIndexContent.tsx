"use client";

import Image from "next/image";
import Container from "@/components/ui/Container";
import Link from "@/components/ui/LocalizedLink";
import { COLLECTOR_GUIDES } from "@/data/collector-guides";
import { useLanguage } from "@/lib/i18n";

export default function GuidesIndexContent() {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";

  return (
    <div className="min-h-screen bg-[#0B0C0E] pt-28 pb-20 text-[#EBE7DF]">
      <Container>
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C5A880]">
            {t("JARAL · Guías de Coleccionismo e Interiorismo", "JARAL · Collector & Interior Guides")}
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-light text-[#F7F4EE]">
            {t("Cómo elegir, combinar y enmarcar obra Fine Art", "Choosing, Pairing & Framing Fine Art Prints")}
          </h1>
          <p className="mt-3 text-sm sm:text-base font-light leading-relaxed text-[#A39E93]">
            {t(
              "Selecciones curatoriales y guías prácticas de escala real, enmarcado de museo y paletas cromáticas para acertar a la primera con tu pared.",
              "Curated print selections and practical guides covering sofa proportions, museum framing, and natural-light color palettes."
            )}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {COLLECTOR_GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guias/${guide.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#141519] transition hover:border-[#C5A880]/55"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0B0C0E]">
                <Image
                  src={guide.coverImage}
                  alt={isEn ? guide.titleEn : guide.titleEs}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                <span className="absolute left-3.5 top-3.5 rounded border border-[#C5A880]/40 bg-[#0B0C0E]/85 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-[#C5A880] backdrop-blur-sm">
                  {isEn ? guide.badgeEn : guide.badgeEs}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h2 className="font-serif text-2xl font-light text-[#F7F4EE] group-hover:text-white">
                    {isEn ? guide.titleEn : guide.titleEs}
                  </h2>
                  <p className="mt-2.5 text-xs sm:text-sm font-light leading-relaxed text-[#A39E93]">
                    {isEn ? guide.introEn : guide.introEs}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#C5A880] group-hover:text-white transition">
                  {t("Leer guía y ver obras →", "Read guide & shop works →")}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </div>
  );
}
