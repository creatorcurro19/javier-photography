"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import ChillReveal from "@/components/ui/ChillReveal";
import Container from "@/components/ui/Container";
import { PHOTO_CATEGORIES, CATEGORY_METADATA, type Photo } from "@/types/photo";
import { getAllPhotos, getPhotosByCategory } from "@/lib/photos";
import { useLanguage } from "@/lib/i18n";

interface CuratedWing {
  category: (typeof PHOTO_CATEGORIES)[number];
  aspectClass: string;
  colSpanClass: string;
}

const WINGS_CONFIG: CuratedWing[] = [
  {
    category: "paisajes-documental",
    aspectClass: "aspect-[16/10]",
    colSpanClass: "lg:col-span-6",
  },
  {
    category: "fauna-naturaleza",
    aspectClass: "aspect-[16/10]",
    colSpanClass: "lg:col-span-6",
  },
  {
    category: "coches-rally",
    aspectClass: "aspect-[3/2]",
    colSpanClass: "lg:col-span-4",
  },
  {
    category: "arquitectura-urbana",
    aspectClass: "aspect-[3/2]",
    colSpanClass: "lg:col-span-4",
  },
  {
    category: "viajes-cultura",
    aspectClass: "aspect-[3/2]",
    colSpanClass: "lg:col-span-4",
  },
];

const HERO_SLUGS = new Set([
  "mar-de-dunas-al-ocaso",
  "cumbre-nevada-al-alba",
  "mirada-del-lince-boreal",
  "cuervo-canario-ante-las-cumbres",
  "el-oficio-y-la-chispa",
]);

function pickWingCover(catPhotos: Photo[]): Photo | undefined {
  const customCover = catPhotos.find((p) => p.categoryCover);
  if (customCover) return customCover;

  const horizontal = catPhotos.filter((p) => p.width >= p.height);
  return (
    horizontal.find((p) => p.featured && !p.heroOrder && !HERO_SLUGS.has(p.slug)) ??
    horizontal.find((p) => !p.heroOrder && !HERO_SLUGS.has(p.slug)) ??
    horizontal[0] ??
    catPhotos[0]
  );
}

export default function CollectionsOverview() {
  const { lang, t } = useLanguage();
  const totalPhotos = getAllPhotos().length;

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
          {WINGS_CONFIG.map((wing, index) => {
            const info = CATEGORY_METADATA[wing.category];
            const catPhotos = getPhotosByCategory(wing.category);
            const count = catPhotos.length;
            const pickedCover = pickWingCover(catPhotos);
            const validCover = pickedCover?.image ?? info.coverImage;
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
                  aria-label={t(`${title} (${count} obras)`, `${title} (${count} works)`)}
                >
                  <div className={`relative w-full overflow-hidden bg-[#121316] ${wing.aspectClass}`}>
                    <Image
                      src={validCover}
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
                      {count} {t("fotos", "works")} →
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
