"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import type { Photo, PhotoCategory } from "@/types/photo";
import { CATEGORY_METADATA } from "@/types/photo";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";

const FILTER_TABS: { id: "all" | PhotoCategory; labelEs: string; labelEn: string }[] = [
  { id: "all", labelEs: "Todas las Notas", labelEn: "All Notes" },
  { id: "fauna-naturaleza", labelEs: "Fauna & 600mm", labelEn: "Wildlife & 600mm" },
  { id: "paisajes-documental", labelEs: "Paisajes & Territorio", labelEn: "Landscapes & Territory" },
  { id: "coches-rally", labelEs: "Coches & Rally", labelEn: "Cars & Rally" },
  { id: "arquitectura-urbana", labelEs: "Arquitectura", labelEn: "Architecture" },
  { id: "viajes-cultura", labelEs: "Documental", labelEn: "Documentary" },
];

export default function FieldJournalExplorer({ stories }: { stories: Photo[] }) {
  const { lang, t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<"all" | PhotoCategory>("all");
  const [viewMode, setViewMode] = useState<"editorial" | "lighttable">("editorial");

  const filtered = useMemo(() => {
    if (activeCategory === "all") return stories;
    return stories.filter((s) => s.category === activeCategory);
  }, [stories, activeCategory]);

  return (
    <div className="mt-10 text-[#161614]">
      {/* Interactive Filter & View Mode Toolbar */}
      <div className="flex flex-col justify-between gap-4 border-y border-[#DDD6C8] bg-[#FAF7F2] px-5 py-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-1 -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap">
          {FILTER_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`shrink-0 px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-[#161614] text-[#FAF7F2]"
                    : "border border-transparent text-[#5E5A51] hover:border-[#DDD6C8] hover:text-[#161614]"
                }`}
              >
                {lang === "en" ? tab.labelEn : tab.labelEs}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          <span className="text-xs text-[#6B665D]">
            {filtered.length} {t("anotaciones", "entries")}
          </span>
          <div className="flex border border-[#D5CDBA] bg-white">
            <button
              type="button"
              onClick={() => setViewMode("editorial")}
              className={`px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                viewMode === "editorial"
                  ? "bg-[#161614] text-[#FAF7F2]"
                  : "text-[#5E5A51] hover:text-[#161614]"
              }`}
            >
              {t("Editorial", "Editorial")}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("lighttable")}
              className={`px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                viewMode === "lighttable"
                  ? "bg-[#161614] text-[#FAF7F2]"
                  : "text-[#5E5A51] hover:text-[#161614]"
              }`}
            >
              {t("Mesa de luz", "Light table")}
            </button>
          </div>
        </div>
      </div>

      {/* View Mode 1: Editorial Spreads */}
      {viewMode === "editorial" ? (
        <div className="mt-14 space-y-20">
          {filtered.map((rawPhoto, index) => {
            const photo = getLocalizedPhoto(rawPhoto, lang);
            const catMeta = CATEGORY_METADATA[photo.category];
            const catTitle = lang === "en" ? catMeta?.titleEn : catMeta?.title;
            return (
            <article
              key={photo.id}
              className="grid grid-cols-1 items-center gap-12 border-b border-[#DDD6C8] pb-16 lg:grid-cols-12 lg:gap-16"
            >
              {/* Image side */}
              <div
                className={`lg:col-span-7 ${
                  index % 2 === 1 ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <Link
                  href={`/portfolio/${photo.slug}`}
                  className="group relative mx-auto block w-fit max-w-full overflow-hidden border border-[#DFD8CA] bg-white p-3 shadow-sm"
                >
                  <Image
                    src={photo.image}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    quality={85}
                    className="h-auto max-h-[76vh] w-auto max-w-full transition duration-700 group-hover:scale-[1.02]"
                  />
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#6B665D]">
                    <span className="font-medium text-[#8C5A3C]">
                      {t("Nota", "Note")} #{String(index + 1).padStart(2, "0")} · {catTitle}
                    </span>
                  </div>
                </Link>
              </div>

              {/* Story Narrative side */}
              <div
                className={`lg:col-span-5 ${
                  index % 2 === 1 ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B665D]">
                  {photo.location ? (
                    <>
                      <span>{photo.location}</span>
                      <span>·</span>
                    </>
                  ) : null}
                  <span>{photo.year}</span>
                </div>

                <h2 className="mt-2.5 font-serif text-3xl font-normal text-[#161614] sm:text-4xl">
                  <Link
                    href={`/portfolio/${photo.slug}`}
                    className="transition hover:text-[#8C5A3C]"
                  >
                    {photo.title}
                  </Link>
                </h2>

                <blockquote className="mt-5 border-l-2 border-[#8C5A3C]/50 pl-5 text-sm font-light leading-relaxed text-[#5E5A51] sm:text-base sm:leading-7">
                  {photo.story}
                </blockquote>

                <div className="mt-6 grid grid-cols-4 gap-2 border border-[#DDD6C8] bg-[#FAF7F2] p-4 text-xs">
                  <div>
                    <span className="block text-[11px] text-[#6B665D]">
                      {t("Focal", "Focal")}
                    </span>
                    <span className="font-medium text-[#161614]">{photo.focalLength}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#6B665D]">
                      {t("Apertura", "Aperture")}
                    </span>
                    <span className="font-medium text-[#161614]">{photo.aperture}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#6B665D]">
                      {t("Velocidad", "Shutter")}
                    </span>
                    <span className="font-medium text-[#161614]">{photo.shutter}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#6B665D]">
                      {t("ISO", "ISO")}
                    </span>
                    <span className="font-medium text-[#161614]">ISO {photo.iso}</span>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <Link
                    href={`/portfolio/${photo.slug}`}
                    className="inline-flex bg-[#161614] px-6 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
                  >
                    {t("Inspeccionar obra", "Inspect work")}
                  </Link>
                  {photo.prints && (
                    <Link
                      href={`/prints?obra=${encodeURIComponent(photo.title)}`}
                      rel="nofollow"
                      className="text-xs font-medium text-[#5E5A51] underline underline-offset-4 decoration-[#D5CDBA] transition hover:text-[#8C5A3C]"
                    >
                      {t("Adquirir lámina Fine Art →", "Collect Fine Art print →")}
                    </Link>
                  )}
                </div>
              </div>
            </article>
            );
          })}
        </div>
      ) : (
        /* View Mode 2: Contact Sheet / Light Table */
        <div className="mt-12 columns-1 gap-6 sm:columns-2 lg:columns-3">
          {filtered.map((rawPhoto, index) => {
            const photo = getLocalizedPhoto(rawPhoto, lang);
            return (
            <Link
              key={photo.id}
              href={`/portfolio/${photo.slug}`}
              className="group mb-6 flex break-inside-avoid flex-col justify-between border border-[#DDD6C8] bg-[#FAF7F2] p-5 transition hover:border-[#8C5A3C]"
            >
              <div>
                <div className="mb-3 flex items-center justify-between text-xs text-[#6B665D]">
                  <span className="font-medium text-[#8C5A3C]">{t("Nota", "Note")} #{String(index + 1).padStart(2, "0")}</span>
                  <span>
                    {photo.focalLength} · {photo.shutter}
                  </span>
                </div>

                <div className="relative w-full overflow-hidden bg-white border border-[#DFD8CA] p-2">
                  <Image
                    src={photo.image}
                    alt={photo.alt}
                    width={rawPhoto.width}
                    height={rawPhoto.height}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    quality={85}
                    className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <h3 className="mt-4 font-serif text-xl text-[#161614] group-hover:text-[#8C5A3C]">
                  {photo.title}
                </h3>
                {photo.location && (
                  <p className="mt-0.5 text-xs text-[#6B665D]">
                    {photo.location}
                  </p>
                )}
                <p className="mt-3 line-clamp-3 text-xs font-light leading-relaxed text-[#5E5A51]">
                  {photo.story}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E7E0D3] pt-3 text-xs font-medium text-[#5E5A51] group-hover:text-[#161614]">
                <span>{t("Abrir ficha y EXIF", "Open sheet & EXIF")}</span>
                <span>→</span>
              </div>
            </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
