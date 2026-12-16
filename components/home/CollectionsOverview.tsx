"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import ChillReveal from "@/components/ui/ChillReveal";
import Container from "@/components/ui/Container";
import { AndalusianStarMark } from "@/components/ui/AndalusianMotif";
import { CATEGORY_METADATA } from "@/types/photo";
import { useLanguage } from "@/lib/i18n";
import type { CollectionOverviewItem } from "@/lib/home-data";

export default function CollectionsOverview({
  collections,
  totalPhotos,
}: {
  collections: CollectionOverviewItem[];
  totalPhotos: number;
}) {
  const { lang, t } = useLanguage();

  return (
    <section
      id="colecciones"
      className="relative overflow-hidden bg-[#FAF7F2] py-16 sm:py-22 border-t border-[#DDD6C8] text-[#161614] scroll-mt-20"
      aria-label={t("Colecciones de fotografía", "Photography collections")}
    >
      <Container className="relative z-10">
        <ChillReveal className="flex flex-col justify-between gap-4 pb-5 border-b border-[#DDD6C8] sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium text-[#8C5A3C] mb-1.5">
              <AndalusianStarMark className="h-2.5 w-2.5 text-[#8C5A3C]/70" />
              <span>{t("Por temas", "By subject")}</span>
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#161614] tracking-tight">
              {t("El archivo completo", "The archive")}
            </h2>
          </div>

          <Link
            href="/portfolio"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-[#161614] underline underline-offset-4 decoration-[#B5AEA1] transition hover:text-[#8C5A3C] hover:decoration-[#8C5A3C]"
          >
            <span>{t(`Las ${totalPhotos} fotos`, `All ${totalPhotos} photos`)}</span>
            <span>→</span>
          </Link>
        </ChillReveal>

        <div className="mt-10 grid grid-cols-1 gap-x-7 gap-y-10 lg:grid-cols-12">
          {collections.map((wing, index) => {
            const info = CATEGORY_METADATA[wing.category];
            const title = lang === "en" ? info.titleEn : info.title;

            return (
              <ChillReveal
                key={wing.category}
                delayMs={(index % 3) * 70}
                className={wing.colSpanClass}
              >
                <Link
                  href={`/portfolio/${wing.category}`}
                  className="group block"
                >
                  <div className={`relative w-full overflow-hidden border border-[#DDD6C8] bg-[#EAE4D8] ${wing.aspectClass}`}>
                    <Image
                      src={wing.coverImage}
                      alt={title}
                      fill
                      sizes={
                        wing.colSpanClass.includes("col-span-6")
                          ? "(max-width: 1024px) 100vw, 50vw"
                          : "(max-width: 1024px) 100vw, 33vw"
                      }
                      quality={85}
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-3">
                    <h3 className="font-serif text-xl font-normal text-[#161614] transition-colors group-hover:text-[#8C5A3C]">
                      {title}
                    </h3>
                    <span className="shrink-0 text-xs text-[#6B665D]">
                      {wing.count} {t("fotos", "works")} →
                    </span>
                  </div>
                </Link>
              </ChillReveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
