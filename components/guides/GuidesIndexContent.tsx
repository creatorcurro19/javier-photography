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
    <div className="min-h-screen bg-[#F4F0E8] pt-28 pb-20 text-[#161614]">
      <Container>
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-[#8C5A3C]">
            {t("Guías de compra y enmarcado", "Sizing & framing guides")}
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-normal text-[#161614]">
            {t("Cómo elegir, combinar y enmarcar cada copia", "Choosing, Pairing & Framing Fine Art Prints")}
          </h1>
          <p className="mt-3 text-sm sm:text-base font-light leading-relaxed text-[#5E5A51]">
            {t(
              "Recomendaciones reales de escala sobre pared, paletas de luz natural y enmarcado sin cristal para acertar con tu lámina.",
              "Practical print selections and guides covering sofa proportions, museum framing, and natural-light color palettes."
            )}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 border-t border-[#DDD6C8] pt-10 md:grid-cols-2">
          {COLLECTOR_GUIDES.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guias/${guide.slug}`}
              className="group flex flex-col"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#DFD8CA] bg-white p-2 shadow-sm">
                <div className="relative h-full w-full overflow-hidden bg-[#EAE4D8]">
                  <Image
                    src={guide.coverImage}
                    alt={isEn ? guide.titleEn : guide.titleEs}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.02]"
                  />
                </div>
              </div>
              <div className="mt-4 flex flex-1 flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#8C5A3C]">
                    {isEn ? guide.badgeEn : guide.badgeEs}
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-normal text-[#161614] group-hover:text-[#8C5A3C] transition-colors">
                    {isEn ? guide.titleEn : guide.titleEs}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm font-light leading-relaxed text-[#5E5A51]">
                    {isEn ? guide.introEn : guide.introEs}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#161614] underline underline-offset-4 decoration-[#B5AEA1] group-hover:text-[#8C5A3C] group-hover:decoration-[#8C5A3C] transition">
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
