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
          <h1 className="font-serif text-3xl sm:text-5xl font-light text-[#F7F4EE]">
            {t("Cómo elegir, combinar y enmarcar cada copia", "Choosing, Pairing & Framing Fine Art Prints")}
          </h1>
          <p className="mt-3 text-sm sm:text-base font-light leading-relaxed text-[#A39E93]">
            {t(
              "Recomendaciones reales de escala sobre pared, paletas de luz natural y enmarcado sin cristal para acertar con tu lámina.",
              "Practical print selections and guides covering sofa proportions, museum framing, and natural-light color palettes."
            )}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 border-t border-white/[0.08] pt-10 md:grid-cols-2">
          {COLLECTOR_GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guias/${guide.slug}`}
              className="group flex flex-col"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#121316]">
                <Image
                  src={guide.coverImage}
                  alt={isEn ? guide.titleEn : guide.titleEs}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition duration-700 group-hover:scale-[1.02]"
                />
              </div>
              <div className="mt-4 flex flex-1 flex-col justify-between">
                <div>
                  <p className="font-mono text-[11px] text-[#C5A880]">
                    {isEn ? guide.badgeEn : guide.badgeEs}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-light text-[#F7F4EE] group-hover:text-white">
                    {isEn ? guide.titleEn : guide.titleEs}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm font-light leading-relaxed text-[#A39E93]">
                    {isEn ? guide.introEn : guide.introEs}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#EBE7DF] underline underline-offset-4 decoration-white/25 group-hover:text-[#C5A880] group-hover:decoration-[#C5A880] transition">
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
