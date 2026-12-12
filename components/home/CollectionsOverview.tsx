"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import ChillReveal from "@/components/ui/ChillReveal";
import Container from "@/components/ui/Container";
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
      className="relative overflow-hidden bg-[#0B0C0E] py-14 sm:py-20 border-t border-white/[0.08] scroll-mt-20"
      aria-label={t("Colecciones de fotografía", "Photography collections")}
    >
      <Container className="relative z-10">
        <ChillReveal className="flex flex-col justify-between gap-4 pb-5 border-b border-white/[0.08] sm:flex-row sm:items-end">
          <h2 className="font-serif text-2xl sm:text-4xl font-light text-[#EBE7DF] tracking-tight">
            {t("Colecciones", "Collections")}
          </h2>

          <Link
            href="/portfolio"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs text-[#A39E93] underline underline-offset-4 decoration-white/25 transition hover:text-[#EBE7DF] hover:decoration-[#C5A880]"
          >
            <span>{t(`Ver todo el archivo (${totalPhotos})`, `Full archive (${totalPhotos})`)}</span>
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
                  <div className={`relative w-full overflow-hidden bg-[#121316] ${wing.aspectClass}`}>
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
                    <h3 className="font-serif text-lg sm:text-xl font-light text-[#F7F4EE] transition-colors group-hover:text-[#C5A880]">
                      {title}
                    </h3>
                    <span className="shrink-0 font-mono text-[11px] text-[#8E8A80]">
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
