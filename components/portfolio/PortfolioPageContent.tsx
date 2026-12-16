"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import CategoryNav from "@/components/portfolio/CategoryNav";
import ExhibitionGallery from "@/components/portfolio/ExhibitionGallery";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { useClientSearchParam } from "@/lib/url-search";
import { CATEGORY_METADATA, type Photo, type PhotoCategory } from "@/types/photo";

interface CategoryBucket {
  category: PhotoCategory;
  photos: Photo[];
}

interface PortfolioPageContentProps {
  photos: Photo[];
  buckets: CategoryBucket[];
}

export default function PortfolioPageContent({
  photos,
  buckets,
}: PortfolioPageContentProps) {
  const { lang, t } = useLanguage();
  const urlQuery = useClientSearchParam("q");
  const [manualQuery, setManualQuery] = useState<string | null>(null);
  const searchQuery = manualQuery ?? urlQuery;

  // Debounce URL sync so Safari/WebKit never exceeds its history.replaceState rate limit while typing.
  useEffect(() => {
    if (manualQuery === null) return;
    const timer = window.setTimeout(() => {
      const url = new URL(window.location.href);
      if (manualQuery.trim()) {
        url.searchParams.set("q", manualQuery);
      } else {
        url.searchParams.delete("q");
      }
      const nextUrl = `${url.pathname}${url.search}`;
      if (`${window.location.pathname}${window.location.search}` === nextUrl) return;
      try {
        window.history.replaceState(null, "", nextUrl);
        window.dispatchEvent(new Event("jaral-url-change"));
      } catch {
        // Safari limita replaceState a 100 llamadas / 10s
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [manualQuery]);

  const displayedPhotos = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    if (!needle) return photos;
    return photos.filter((raw) => {
      const p = getLocalizedPhoto(raw, lang);
      const haystack = [
        p.title,
        p.description,
        p.alt,
        p.location,
        p.country,
        p.category,
        ...(p.keywords ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [photos, searchQuery, lang]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-28 pb-24 text-[#161614]">
      <Container className="relative z-10">
        <header className="max-w-3xl">
          <p className="text-xs font-medium text-[#8C5A3C]">
            {t("Galería fotográfica", "Photography gallery")} · {photos.length}{" "}
            {t("fotos", "photos")}
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-normal tracking-tight text-[#161614]">
            {t("Todas las fotos", "All photos")}
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5E5A51] font-light">
            {t(
              "Elige un tema abajo, busca por lugar o especie, o toca cualquier foto para abrir su ficha completa.",
              "Choose a theme below, search by place or subject, or select any photograph to open its full sheet."
            )}
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C5A3C]"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setManualQuery(e.target.value);
                }}
                aria-label={t(
                  "Buscar fotografías por título, lugar o etiqueta",
                  "Search photographs by title, location, or keyword"
                )}
                placeholder={t(
                  "Buscar por lugar, especie o equipo (ej. Tenerife, Teide, 600mm, Rally…)",
                  "Search by location, subject, or lens (e.g. Tenerife, Wildlife, 600mm, Rally…)"
                )}
                className="w-full border-b border-[#BFB7A9] bg-transparent py-2.5 pl-9 pr-20 font-sans text-sm text-[#161614] placeholder-[#8A8378] transition focus:border-[#8C5A3C] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setManualQuery(null);
                    try {
                      window.history.replaceState(null, "", window.location.pathname);
                      window.dispatchEvent(new Event("jaral-url-change"));
                    } catch {
                      // Safari rate limit guard
                    }
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 border border-[#D5CDBA] bg-[#FAF7F2] px-2.5 py-1 text-xs font-medium text-[#161614] hover:border-[#161614] transition cursor-pointer"
                >
                  {t("Limpiar", "Clear")}
                </button>
              )}
            </div>
            {searchQuery && (
              <span className="shrink-0 text-xs text-[#6B665D]">
                {displayedPhotos.length}{" "}
                {displayedPhotos.length === 1
                  ? t("resultado", "result")
                  : t("resultados", "results")}
              </span>
            )}
          </div>
        </header>

        <div className="mt-6">
          <CategoryNav
            categories={buckets.map((b) => ({
              category: b.category,
              count: b.photos.length,
            }))}
          />
        </div>

        <div className="mt-8">
          <ExhibitionGallery photos={displayedPhotos} />
        </div>

        <section
          aria-label={t(
            "Índice completo del archivo catalogado",
            "Complete index of the cataloged archive"
          )}
          className="mt-14 border-t border-[#DDD6C8] pt-8"
        >
          <details className="group">
            <summary className="flex cursor-pointer list-none flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium text-[#8C5A3C]">
                  {t(
                    `Archivo fotográfico completo (${photos.length} obras)`,
                    `Complete photographic archive (${photos.length} works)`
                  )}
                </p>
                <h2 className="mt-1 font-serif text-2xl font-normal text-[#161614]">
                  {t(
                    "Índice completo del archivo por disciplina",
                    "Complete archive index by discipline"
                  )}
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 border border-[#D5CDBA] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#161614] transition group-hover:border-[#161614]">
                <span>
                  {t(
                    `Desplegar catálogo (${photos.length} obras)`,
                    `Expand catalog (${photos.length} works)`
                  )}
                </span>
                <span className="text-[#8C5A3C] transition group-open:rotate-45">+</span>
              </span>
            </summary>

            <div className="mt-8 grid grid-cols-1 gap-10 border-t border-[#DDD6C8] pt-8 md:grid-cols-2 lg:grid-cols-3">
              {buckets.map(({ category, photos: catPhotos }) => {
                const info = CATEGORY_METADATA[category];
                return (
                  <div key={category} className="space-y-3">
                    <div className="border-b border-[#DDD6C8] pb-2">
                      <Link
                        href={`/portfolio/${category}`}
                        className="font-serif text-lg font-normal text-[#161614] hover:text-[#8C5A3C] transition"
                      >
                        {lang === "en" ? info.titleEn : info.title} ({catPhotos.length})
                      </Link>
                      <p className="text-xs text-[#6B665D]">
                        {lang === "en" ? info.title : info.titleEn}
                      </p>
                    </div>
                    <ul className="space-y-1.5 text-xs">
                      {catPhotos.map((raw) => {
                        const p = getLocalizedPhoto(raw, lang);
                        return (
                          <li key={p.id} className="flex items-baseline justify-between gap-2">
                            <Link
                              href={`/portfolio/${p.slug}`}
                              className="truncate text-[#5E5A51] hover:text-[#8C5A3C] transition"
                            >
                              {p.title}
                            </Link>
                            <span className="shrink-0 text-[11px] text-[#8A8378]">
                              {p.location?.split(",")[0]} · {p.focalLength}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </details>
        </section>
      </Container>
    </div>
  );
}
