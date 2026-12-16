"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import ChillReveal from "@/components/ui/ChillReveal";
import Container from "@/components/ui/Container";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { getAllPhotos, getFeaturedPhotos } from "@/lib/photos";
import { CATEGORY_METADATA, type Photo } from "@/types/photo";

const EXCLUDED_SLUGS = new Set([
  "mar-de-dunas-al-ocaso",
  "cumbre-nevada-al-alba",
  "mirada-del-lince-boreal",
  "cuervo-canario-ante-las-cumbres",
  "el-oficio-y-la-chispa",
]);

function pickCuratedStrip(): Photo[] {
  const featured = getFeaturedPhotos().filter((p) => !EXCLUDED_SLUGS.has(p.slug));
  const pool = featured.length >= 6 ? featured : [...featured, ...getAllPhotos()];
  const seen = new Set<string>();
  const picked: Photo[] = [];

  for (const photo of pool) {
    if (seen.has(photo.slug) || EXCLUDED_SLUGS.has(photo.slug)) continue;
    seen.add(photo.slug);
    picked.push(photo);
    if (picked.length === 8) break;
  }

  return picked;
}

const CURATED_STRIP = pickCuratedStrip();

export default function SelectedFilmstrip() {
  const { lang, t } = useLanguage();
  if (CURATED_STRIP.length === 0) return null;

  const loopFrames = [...CURATED_STRIP, ...CURATED_STRIP];

  return (
    <section
      className="relative overflow-hidden border-t border-[#DDD6C8] bg-[#F4F0E8] py-12 sm:py-16 text-[#161614]"
      aria-label={t("Cinta curatorial de archivo", "Curated archive filmstrip")}
    >
      <Container>
        <ChillReveal className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#8C5A3C]">
              {t("Paseo visual · Archivo", "Visual Drift · Archive")}
            </p>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-normal text-[#161614] tracking-tight">
              {t("Obras destacadas en tirada limitada", "Selected limited edition frames")}
            </h2>
          </div>

          <Link
            href="/selected-work"
            className="group inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[#161614] transition-colors hover:text-[#8C5A3C]"
          >
            <span>{t("Sala seleccionada", "Selected room")}</span>
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </ChillReveal>
      </Container>

      <ChillReveal delayMs={120} className="relative mt-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-24 bg-gradient-to-r from-[#F4F0E8] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-24 bg-gradient-to-l from-[#F4F0E8] to-transparent"
        />

        <div className="group/marquee overflow-x-auto no-scrollbar sm:overflow-hidden">
          <div className="flex w-max items-stretch gap-4 sm:gap-5 px-4 sm:px-0 animate-[gallery-drift_68s_linear_infinite] group-hover/marquee:[animation-play-state:paused] motion-reduce:animate-none">
            {loopFrames.map((rawPhoto, idx) => {
              const photo = getLocalizedPhoto(rawPhoto, lang);
              const cat = CATEGORY_METADATA[rawPhoto.category];
              const catLabel = cat ? (lang === "en" ? cat.titleEn : cat.title) : "";
              const isClone = idx >= CURATED_STRIP.length;

              return (
                <Link
                  key={`${rawPhoto.slug}-${idx}`}
                  href={`/portfolio/${rawPhoto.slug}`}
                  tabIndex={isClone ? -1 : undefined}
                  aria-hidden={isClone || undefined}
                  className="group relative flex flex-col shrink-0 overflow-hidden border border-[#DFD8CA] bg-white p-2.5 shadow-sm transition-all duration-500 hover:border-[#8C5A3C]"
                >
                  <div className="relative overflow-hidden bg-[#EAE4D8]">
                    <Image
                      src={rawPhoto.image}
                      alt={`${photo.title} — ${catLabel} · JARAL`}
                      width={rawPhoto.width}
                      height={rawPhoto.height}
                      loading="eager"
                      sizes="(max-width: 640px) 340px, 420px"
                      quality={75}
                      className="block h-[210px] sm:h-[260px] w-auto transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="flex w-0 min-w-full items-center justify-between gap-2 pt-2.5">
                    <div className="min-w-0">
                      <p className="truncate font-serif text-[15px] font-normal text-[#161614] group-hover:text-[#8C5A3C] transition-colors">
                        {photo.title}
                      </p>
                      <p className="truncate text-[11px] text-[#6B665D]">
                        {catLabel}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-[#6B665D] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#8C5A3C]">
                      →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </ChillReveal>
    </section>
  );
}
