"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import type { Photo, PhotoCategory } from "@/types/photo";
import { CATEGORY_METADATA, PHOTO_CATEGORIES } from "@/types/photo";
import { BASE_PRINT_FORMATS } from "@/data/formatos";
import {
  COLOR_TONE_OPTIONS,
  PHOTO_COLOR_PALETTES,
  type PhotoColorTone,
} from "@/data/photo-palettes";
import PrintCardAction from "@/components/cart/PrintCardAction";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { useCurrency } from "@/lib/currency";
import { useClientSearchParam } from "@/lib/url-search";

interface DirectPrintsCatalogProps {
  allPhotos: Photo[];
}

type SortMode = "curated" | "price-asc" | "price-desc";
type OrientationFilter = "all" | "landscape" | "portrait";

const INITIAL_BATCH = 24;

export default function DirectPrintsCatalog({
  allPhotos,
}: DirectPrintsCatalogProps) {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const { currency, formatFull } = useCurrency(lang);
  const urlObraParam = useClientSearchParam("obra");

  const [activeCategory, setActiveCategory] = useState<PhotoCategory | "all">("all");
  const [orientationFilter, setOrientationFilter] = useState<OrientationFilter>("all");
  const [colorFilter, setColorFilter] = useState<PhotoColorTone | "all">("all");
  const [manualQuery, setManualQuery] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("curated");
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);

  const searchQuery = manualQuery ?? urlObraParam;

  // Solo mostrar disciplinas que realmente tienen copias disponibles en tienda (evita callejón sin salida de 0 resultados)
  const printableCategories = useMemo(
    () => PHOTO_CATEGORIES.filter((cat) => allPhotos.some((p) => p.category === cat)),
    [allPhotos]
  );

  const orientationCounts = useMemo(() => {
    const inCategory =
      activeCategory === "all"
        ? allPhotos
        : allPhotos.filter((p) => p.category === activeCategory);
    let landscape = 0;
    let portrait = 0;
    for (const p of inCategory) {
      if (p.width >= p.height) landscape += 1;
      else portrait += 1;
    }
    return { landscape, portrait };
  }, [allPhotos, activeCategory]);

  const filteredPhotos = useMemo(() => {
    const base = allPhotos.filter((p) => {
      if (activeCategory !== "all" && p.category !== activeCategory) return false;
      if (orientationFilter === "landscape" && p.width < p.height) return false;
      if (orientationFilter === "portrait" && p.height <= p.width) return false;
      if (colorFilter !== "all") {
        const tones = PHOTO_COLOR_PALETTES[p.slug] ?? [];
        if (!tones.includes(colorFilter)) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const pEn = getLocalizedPhoto(p, "en");
        const haystack = `${p.title} ${p.location ?? ""} ${p.description} ${pEn.title} ${pEn.location ?? ""} ${pEn.description} ${p.keywords.join(" ")}`.toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });

    if (sortMode === "price-asc") {
      return [...base].sort(
        (a, b) =>
          (a.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice) -
          (b.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice)
      );
    }
    if (sortMode === "price-desc") {
      return [...base].sort(
        (a, b) =>
          (b.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice) -
          (a.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice)
      );
    }
    return base;
  }, [allPhotos, activeCategory, orientationFilter, colorFilter, searchQuery, sortMode]);

  const visiblePhotos = useMemo(
    () => filteredPhotos.slice(0, visibleCount),
    [filteredPhotos, visibleCount]
  );

  return (
    <div id="catalogo-fine-art" className="mt-6 scroll-mt-24 text-[#161614]">
      {/* Barra de Filtro abierta y lineal sobre papel algodón */}
      <div className="flex flex-col gap-4 border-y border-[#DDD6C8] py-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setVisibleCount(INITIAL_BATCH);
            }}
            className={`inline-flex min-h-[28px] items-center border-b-2 pb-1 text-xs font-medium transition cursor-pointer ${
              activeCategory === "all"
                ? "border-[#8C5A3C] text-[#161614]"
                : "border-transparent text-[#6B665D] hover:text-[#161614]"
            }`}
          >
            {t(`Todas (${allPhotos.length})`, `All (${allPhotos.length})`)}
          </button>
          {printableCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setActiveCategory(cat);
                setVisibleCount(INITIAL_BATCH);
              }}
              className={`inline-flex min-h-[28px] items-center border-b-2 pb-1 text-xs font-medium transition cursor-pointer ${
                activeCategory === cat
                  ? "border-[#8C5A3C] text-[#161614]"
                  : "border-transparent text-[#6B665D] hover:text-[#161614]"
              }`}
            >
              {isEn ? CATEGORY_METADATA[cat].titleEn : CATEGORY_METADATA[cat].title}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E7E0D3] pt-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <div
              role="group"
              aria-label={t("Filtrar por orientación", "Filter by orientation")}
              className="flex items-center gap-3 text-xs"
            >
              {(
                [
                  { id: "all", labelEs: "Todas", labelEn: "All" },
                  {
                    id: "landscape",
                    labelEs: `Horizontal (${orientationCounts.landscape})`,
                    labelEn: `Landscape (${orientationCounts.landscape})`,
                  },
                  {
                    id: "portrait",
                    labelEs: `Vertical (${orientationCounts.portrait})`,
                    labelEn: `Portrait (${orientationCounts.portrait})`,
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setOrientationFilter(opt.id);
                    setVisibleCount(INITIAL_BATCH);
                  }}
                  className={`inline-flex min-h-[28px] items-center border-b pb-0.5 transition cursor-pointer ${
                    orientationFilter === opt.id
                      ? "border-[#8C5A3C] font-medium text-[#161614]"
                      : "border-transparent text-[#6B665D] hover:text-[#161614]"
                  }`}
                >
                  {t(opt.labelEs, opt.labelEn)}
                </button>
              ))}
            </div>

            <span className="hidden sm:inline text-[#CBC3B5]">|</span>

            <div
              role="group"
              aria-label={t("Filtrar por paleta de color", "Filter by color palette")}
              className="flex flex-wrap items-center gap-2.5"
            >
              <span className="text-xs text-[#6B665D]">
                {t("Tono:", "Tone:")}
              </span>
              <button
                type="button"
                onClick={() => {
                  setColorFilter("all");
                  setVisibleCount(INITIAL_BATCH);
                }}
                className={`inline-flex min-h-[28px] items-center border-b pb-0.5 text-xs transition cursor-pointer ${
                  colorFilter === "all"
                    ? "border-[#8C5A3C] font-medium text-[#161614]"
                    : "border-transparent text-[#6B665D] hover:text-[#161614]"
                }`}
              >
                {t("Todos", "All")}
              </button>
              {COLOR_TONE_OPTIONS.map((tone) => {
                const isSelected = colorFilter === tone.id;
                const label = isEn ? tone.labelEn : tone.labelEs;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    title={label}
                    aria-label={label}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setColorFilter(isSelected ? "all" : tone.id);
                      setVisibleCount(INITIAL_BATCH);
                    }}
                    className={`inline-flex min-h-[28px] min-w-[28px] items-center justify-center gap-1.5 border-b pb-0.5 px-1 text-xs transition cursor-pointer ${
                      isSelected
                        ? "border-[#8C5A3C] font-medium text-[#161614]"
                        : "border-transparent text-[#6B665D] hover:text-[#161614]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: tone.swatch }}
                      className="h-2.5 w-2.5 rounded-full ring-1 ring-black/20"
                    />
                    <span className="hidden xl:inline">{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
              <label htmlFor="prints-sort" className="text-xs text-[#6B665D]">
                {t("Orden:", "Sort:")}
              </label>
              <select
                id="prints-sort"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="min-w-0 max-w-full border-b border-[#BFB7A9] bg-transparent px-1 py-1 text-xs font-medium text-[#161614] focus:border-[#8C5A3C] focus:outline-none"
              >
                <option value="curated" className="bg-[#FAF7F2] text-[#161614]">
                  {t("Selección Coleccionista", "Collector Favorites")}
                </option>
                <option value="price-asc" className="bg-[#FAF7F2] text-[#161614]">
                  {t("Precio: menor a mayor", "Price: Low to High")}
                </option>
                <option value="price-desc" className="bg-[#FAF7F2] text-[#161614]">
                  {t("Precio: mayor a menor", "Price: High to Low")}
                </option>
              </select>
            </div>
          </div>

          <div className="relative w-full shrink-0 lg:w-64">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setManualQuery(e.target.value);
                setVisibleCount(INITIAL_BATCH);
              }}
              placeholder={t("Buscar obra o lugar...", "Search prints or places...")}
              aria-label={t("Buscar obra para comprar copia Fine Art", "Search artwork to order Fine Art print")}
              className="w-full border-b border-[#BFB7A9] bg-transparent px-1 py-1.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setManualQuery("");
                  setVisibleCount(INITIAL_BATCH);
                }}
                className="absolute right-1 top-1/2 -translate-y-1/2 text-xs text-[#6B665D] hover:text-[#161614] cursor-pointer"
                aria-label={t("Limpiar búsqueda", "Clear search")}
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Cuadrícula con paspartú cálido blanco */}
      {visiblePhotos.length === 0 ? (
        <div className="mt-12 border-t border-[#DDD6C8] py-12 text-center max-w-xl mx-auto">
          <h3 className="font-serif text-xl text-[#161614]">
            {t(
              "No hay obras disponibles con este criterio",
              "No artworks match this search criteria"
            )}
          </h3>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setOrientationFilter("all");
              setColorFilter("all");
              setManualQuery("");
              setVisibleCount(INITIAL_BATCH);
            }}
            className="mt-5 border border-[#D5CDBA] bg-[#FAF7F2] px-5 py-2 text-xs font-medium text-[#161614] hover:border-[#161614] transition cursor-pointer"
          >
            {t("Restablecer filtros →", "Reset filters →")}
          </button>
        </div>
      ) : (
        <div className="mt-10 columns-1 gap-8 sm:columns-2 lg:columns-3">
          {visiblePhotos.map((rawPhoto, photoIdx) => {
            const photo = getLocalizedPhoto(rawPhoto, lang);
            const catMeta = CATEGORY_METADATA[photo.category];
            const baseEur = photo.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice;
            const edTotal = photo.pricing?.editionTotal ?? 25;

            return (
              <div
                key={photo.id}
                data-track-photo={photo.slug}
                className="group mb-10 flex break-inside-avoid flex-col"
              >
                <Link
                  href={`/portfolio/${photo.slug}`}
                  className="block w-full bg-white border border-[#DFD8CA] p-3 shadow-[0_8px_22px_rgba(22,22,20,0.05)] transition-shadow duration-300 group-hover:shadow-[0_14px_30px_rgba(22,22,20,0.09)]"
                >
                  <div className="relative w-full overflow-hidden bg-[#EAE4D8]">
                    <Image
                      src={photo.image}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading={photoIdx < 3 ? "eager" : "lazy"}
                      fetchPriority={photoIdx === 0 ? "high" : undefined}
                      placeholder="blur"
                      blurDataURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNicgaGVpZ2h0PScxMCc+PHJlY3Qgd2lkdGg9JzE2JyBoZWlnaHQ9JzEwJyBmaWxsPSclMjNFQUU0RDgnLz48L3N2Zz4="
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 420px"
                      quality={85}
                      className="h-auto w-full transition duration-700 group-hover:scale-[1.02]"
                    />
                  </div>
                </Link>

                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl font-normal text-[#161614] transition group-hover:text-[#8C5A3C]">
                      <Link href={`/portfolio/${photo.slug}`} className="hover:text-[#8C5A3C]">
                        {photo.title}
                      </Link>
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6B665D]">
                      {(isEn ? catMeta?.titleEn : catMeta?.title) ?? photo.category}
                      {" · "}
                      {t(`Ed. ${edTotal}`, `Ed. of ${edTotal}`)}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="block whitespace-nowrap font-serif text-lg font-medium text-[#161614]">
                      {t("Desde", "From")} {formatFull(baseEur)}
                    </span>
                    {currency !== "eur" && (
                      <span className="block whitespace-nowrap text-[11px] text-[#6B665D]">
                        (€{baseEur})
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[#E7E0D3] pt-2.5">
                  <Link
                    href={`/portfolio/${photo.slug}#adquirir-copia`}
                    className="text-xs text-[#5E5A51] underline underline-offset-4 decoration-[#D5CDBA] transition hover:text-[#161614]"
                  >
                    {t("Ver en pared", "View on wall")}
                  </Link>
                  <PrintCardAction photo={rawPhoto} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filteredPhotos.length > visibleCount && (
        <div className="mt-10 flex flex-col items-center justify-center gap-3">
          <p className="text-xs text-[#6B665D]">
            {t(
              `Mostrando ${visiblePhotos.length} de ${filteredPhotos.length} láminas disponibles`,
              `Showing ${visiblePhotos.length} of ${filteredPhotos.length} limited-edition prints`
            )}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + INITIAL_BATCH)}
              className="bg-[#161614] px-7 py-2.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] cursor-pointer"
            >
              {t("Ver más láminas", "Load more prints")}
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount(filteredPhotos.length)}
              className="border border-[#D5CDBA] bg-[#FAF7F2] px-6 py-2.5 text-xs font-medium text-[#161614] transition hover:border-[#161614] cursor-pointer"
            >
              {t(`Ver las ${filteredPhotos.length}`, `View all ${filteredPhotos.length}`)}
            </button>
          </div>
        </div>
      )}

      <div className="mt-16 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#DDD6C8] pt-8">
        <div>
          <p className="font-serif text-xl text-[#161614]">
            {t("Archivo Rally Histórico · Solicitud Privada", "Historic Rally Archive · Private Inquiry")}
          </p>
          <p className="mt-1 text-xs font-light text-[#5E5A51]">
            {t(
              "¿Buscas una fotografía de competición o rally clásico? Pilotos, equipos y prensa pueden solicitar copias o licencias directamente.",
              "Looking for Classic & Historic Rally photographs? Drivers, teams, and collectors can request bespoke prints or licensing directly."
            )}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link
            href="/portfolio/coches-rally"
            className="border border-[#D5CDBA] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#161614] transition hover:border-[#161614]"
          >
            {t("Ver archivo Rally", "View Rally Archive")}
          </Link>
          <Link
            href="/contact?motivo=rally"
            rel="nofollow"
            className="bg-[#161614] px-4 py-2 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
          >
            {t("Solicitar →", "Inquire →")}
          </Link>
        </div>
      </div>

      <details className="mt-8 border-t border-[#DDD6C8] pt-6">
        <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-serif text-lg text-[#161614]">
              {t(`Índice completo de ediciones (${allPhotos.length})`, `Complete print edition index (${allPhotos.length})`)}
            </p>
            <p className="mt-0.5 text-xs font-light text-[#6B665D]">
              {t(
                "Acceso directo por título, colección y precio base a las fichas con vista en pared a escala.",
                "Direct index by title, collection, and starting price to every limited edition sheet."
              )}
            </p>
          </div>
          <span className="text-xs font-medium text-[#8C5A3C] underline underline-offset-4 decoration-[#D5CDBA]">
            {t("Desplegar listado +", "Expand list +")}
          </span>
        </summary>

        <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 border-t border-[#DDD6C8] pt-6 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          {allPhotos.map((raw) => {
            const p = getLocalizedPhoto(raw, lang);
            const priceEur = raw.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice;
            return (
              <li key={raw.id} className="flex items-baseline justify-between gap-2 border-b border-[#E7E0D3] pb-1.5">
                <Link
                  href={`/portfolio/${raw.slug}`}
                  className="truncate text-[#5E5A51] hover:text-[#8C5A3C] transition"
                >
                  {p.title}
                </Link>
                <span className="shrink-0 text-xs font-medium text-[#161614]">
                  {formatFull(priceEur)}
                </span>
              </li>
            );
          })}
        </ul>
      </details>
    </div>
  );
}
