"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import { useSearchParams } from "next/navigation";
import type { Photo, PhotoCategory } from "@/types/photo";
import { CATEGORY_METADATA, PHOTO_CATEGORIES } from "@/types/photo";
import { BASE_PRINT_FORMATS } from "@/data/formatos";
import PrintCardAction from "@/components/cart/PrintCardAction";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { formatUsd, useUsdRate } from "@/lib/currency";

interface DirectPrintsCatalogProps {
  allPhotos: Photo[];
}

type SortMode = "curated" | "price-asc" | "price-desc";

const INITIAL_BATCH = 24;

export default function DirectPrintsCatalog({
  allPhotos,
}: DirectPrintsCatalogProps) {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const usdRate = useUsdRate(isEn);
  const searchParams = useSearchParams();
  const paymentStatus = searchParams.get("pago");
  const paymentRef = searchParams.get("ref");
  const obraParam = searchParams.get("obra") ?? "";

  const [activeCategory, setActiveCategory] = useState<PhotoCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState(obraParam);
  const [sortMode, setSortMode] = useState<SortMode>("curated");
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);

  // Solo mostrar disciplinas que realmente tienen copias disponibles en tienda (evita callejón sin salida de 0 resultados)
  const printableCategories = useMemo(
    () => PHOTO_CATEGORIES.filter((cat) => allPhotos.some((p) => p.category === cat)),
    [allPhotos]
  );

  const filteredPhotos = useMemo(() => {
    const base = allPhotos.filter((p) => {
      if (activeCategory !== "all" && p.category !== activeCategory) return false;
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
  }, [allPhotos, activeCategory, searchQuery, sortMode]);

  const visiblePhotos = useMemo(
    () => filteredPhotos.slice(0, visibleCount),
    [filteredPhotos, visibleCount]
  );

  return (
    <div id="catalogo-fine-art" className="mt-6 scroll-mt-24">
      {/* Banner de Pago Confirmado si vuelve de Stripe */}
      {paymentStatus === "confirmado" && (
        <div className="mb-8 border border-[#C5A880] bg-[#151618] p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-[#C5A880]">
                {t(
                  "✓ Adquisición Confirmada · Venta Directa de Estudio",
                  "✓ Order Confirmed · Direct Studio Edition"
                )}
              </p>
              <h3 className="mt-1.5 font-serif text-2xl font-light text-[#F7F4EE]">
                {t(
                  `Gracias por tu compra directa${paymentRef ? ` (${paymentRef})` : ""}`,
                  `Thank you for collecting${paymentRef ? ` (${paymentRef})` : ""}`
                )}
              </h3>
              <p className="mt-2 text-xs font-light leading-relaxed text-[#A39E93]">
                {t(
                  "Hemos registrado tu pedido en firme. Javier Espinosa supervisará personalmente la prueba de color e impresión sobre papel Hahnemühle Photo Rag® 308g y te enviará el seguimiento del envío asegurado junto al Certificado de Autenticidad numerado.",
                  "Your order is confirmed. Javier Espinosa will personally oversee color proofing and printing on Hahnemühle Photo Rag® 308g cotton paper and email your tracked insured US shipping details within 7–10 business days."
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="shrink-0 border border-[#EBE7DF] bg-[#EBE7DF] px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.24em] font-medium text-[#0B0C0E] transition hover:bg-transparent hover:text-white cursor-pointer"
            >
              {t("Guardar Resguardo (PDF)", "Save Receipt (PDF)")}
            </button>
          </div>
        </div>
      )}

      {/* Barra de Filtro (con wrap limpio sin recortes) + Orden + Buscador */}
      <div className="flex flex-col gap-3 rounded-lg border border-white/[0.08] bg-[#151618]/80 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition cursor-pointer ${
              activeCategory === "all"
                ? "bg-[#EBE7DF] text-[#0B0C0E] font-medium"
                : "border border-white/10 bg-[#0B0C0E] text-[#A39E93] hover:text-white"
            }`}
          >
            {t(`Todas (${allPhotos.length})`, `All Prints (${allPhotos.length})`)}
          </button>
          {printableCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition cursor-pointer ${
                activeCategory === cat
                  ? "bg-[#EBE7DF] text-[#0B0C0E] font-medium"
                  : "border border-white/10 bg-[#0B0C0E] text-[#A39E93] hover:text-white"
              }`}
            >
              {isEn ? CATEGORY_METADATA[cat].titleEn : CATEGORY_METADATA[cat].title}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between border-t border-white/[0.06] pt-3">
          <div className="flex items-center gap-2">
            <label htmlFor="prints-sort" className="font-mono text-[10px] uppercase tracking-wider text-[#8E8A80]">
              {t("Ordenar:", "Sort:")}
            </label>
            <select
              id="prints-sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="border border-white/15 bg-[#0B0C0E] px-3 py-1.5 font-mono text-[11px] text-[#EBE7DF] focus:border-[#C5A880] focus:outline-none"
            >
              <option value="curated" className="bg-[#0B0C0E]">
                {t("Selección Coleccionista", "Collector Favorites")}
              </option>
              <option value="price-asc" className="bg-[#0B0C0E]">
                {t("Precio: menor a mayor", "Price: Low to High")}
              </option>
              <option value="price-desc" className="bg-[#0B0C0E]">
                {t("Precio: mayor a menor", "Price: High to Low")}
              </option>
            </select>
          </div>

          <div className="relative w-full sm:w-72">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("Buscar obra, lugar o especie...", "Search artwork, place, or wildlife...")}
              aria-label={t("Buscar obra para comprar copia Fine Art", "Search artwork to order Fine Art print")}
              className="w-full border border-white/15 bg-[#0B0C0E] px-3.5 py-2 font-mono text-xs text-[#EBE7DF] placeholder-[#8E8A80]/60 focus:border-[#C5A880] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-xs text-[#8E8A80] hover:text-white cursor-pointer"
                aria-label={t("Limpiar búsqueda", "Clear search")}
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Cuadrícula de Obras */}
      {visiblePhotos.length === 0 ? (
        <div className="mt-10 rounded-xl border border-white/10 bg-[#151618] p-8 sm:p-12 text-center max-w-2xl mx-auto">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#C5A880]">
            {t("Sin resultados", "No results")}
          </p>
          <h3 className="mt-2 font-serif text-xl text-[#EBE7DF]">
            {t(
              "No hay obras disponibles con este criterio de búsqueda",
              "No artworks match this search criteria"
            )}
          </h3>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setSearchQuery("");
            }}
            className="mt-5 border border-white/20 bg-[#0B0C0E] px-4 py-2 font-mono text-xs text-[#EBE7DF] hover:border-[#C5A880] transition cursor-pointer"
          >
            {t("Restablecer filtros →", "Reset filters →")}
          </button>
        </div>
      ) : (
        <div className="mt-8 columns-1 gap-7 sm:columns-2 lg:columns-3">
          {visiblePhotos.map((rawPhoto) => {
            const photo = getLocalizedPhoto(rawPhoto, lang);
            const catMeta = CATEGORY_METADATA[photo.category];
            const baseEur = photo.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice;
            const edTotal = photo.pricing?.editionTotal ?? 25;

            return (
              <div
                key={photo.id}
                className="group mb-7 flex break-inside-avoid flex-col justify-between overflow-hidden rounded-lg border border-white/[0.08] bg-[#151618] transition hover:border-[#C5A880]/55"
              >
                <div>
                  <Link
                    href={`/portfolio/${photo.slug}`}
                    className="relative block w-full overflow-hidden bg-[#0B0C0E]"
                  >
                    <Image
                      src={photo.image}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      placeholder="blur"
                      blurDataURL="data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNicgaGVpZ2h0PScxMCc+PHJlY3Qgd2lkdGg9JzE2JyBoZWlnaHQ9JzEwJyBmaWxsPSclMjMxNTE2MTgnLz48L3N2Zz4="
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 420px"
                      quality={85}
                      className="h-auto w-full transition duration-500 group-hover:scale-[1.02]"
                    />
                    <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                      <span className="border border-white/[0.08] bg-[#0B0C0E]/90 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.22em] text-[#EBE7DF] backdrop-blur-sm">
                        {(isEn ? catMeta?.titleEn : catMeta?.title) ?? photo.category}
                      </span>
                      <span className="border border-[#C5A880]/30 bg-[#0B0C0E]/90 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.15em] text-[#C5A880] backdrop-blur-sm">
                        {t(`Ed. ${edTotal}`, `Ed. of ${edTotal}`)}
                      </span>
                    </div>
                  </Link>

                  <div className="p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-serif text-lg sm:text-xl font-light text-[#EBE7DF] transition group-hover:text-white">
                        <Link href={`/portfolio/${photo.slug}`} className="hover:underline underline-offset-4">
                          {photo.title}
                        </Link>
                      </h3>
                      <div className="shrink-0 text-right">
                        <span className="block whitespace-nowrap font-serif text-base text-[#C5A880]">
                          {isEn
                            ? `From ${formatUsd(baseEur, usdRate)}`
                            : `Desde ${baseEur}\u00A0€`}
                        </span>
                        {isEn && (
                          <span className="block whitespace-nowrap font-mono text-[10px] text-[#8E8A80]">
                            (€{baseEur})
                          </span>
                        )}
                      </div>
                    </div>
                    {photo.location && (
                      <p className="mt-1 font-mono text-[10px] text-[#A39E93]">
                        {photo.location}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0B0C0E]/40 px-5 py-3.5">
                  <Link
                    href={`/portfolio/${photo.slug}#adquirir-copia`}
                    className="whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.14em] text-[#A39E93] transition hover:text-[#EBE7DF]"
                  >
                    {t("Ver en pared →", "View on wall →")}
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
          <p className="font-mono text-xs text-[#8E8A80]">
            {t(
              `Mostrando ${visiblePhotos.length} de ${filteredPhotos.length} láminas disponibles`,
              `Showing ${visiblePhotos.length} of ${filteredPhotos.length} limited-edition prints`
            )}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + INITIAL_BATCH)}
              className="rounded-lg border border-[#C5A880] bg-[#C5A880] px-8 py-3 text-xs uppercase font-mono tracking-[0.22em] text-[#0B0C0E] font-semibold transition-all duration-300 hover:bg-white hover:border-white cursor-pointer"
            >
              {t("Ver más láminas", "Load more prints")}
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount(filteredPhotos.length)}
              className="rounded-lg border border-white/20 bg-white/[0.05] px-6 py-3 text-xs uppercase font-mono tracking-[0.22em] text-[#EBE7DF] transition-all duration-300 hover:border-white/40 hover:text-white cursor-pointer"
            >
              {t(`Ver las ${filteredPhotos.length} láminas`, `View all ${filteredPhotos.length} prints`)}
            </button>
          </div>
        </div>
      )}

      {/* Nota discreta para coleccionistas y pilotos de Rally Histórico */}
      <div className="mt-14 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#151618]/60 p-5 sm:p-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#C5A880]">
            {t("Archivo Rally Histórico · Solicitud Privada", "Historic Rally Archive · Private Inquiry")}
          </p>
          <p className="mt-1 text-xs font-light text-[#A39E93]">
            {t(
              "¿Buscas una fotografía de competición o rally clásico? Pilotos, equipos y prensa pueden solicitar copias o licencias directamente.",
              "Looking for Classic & Historic Rally photographs? Drivers, teams, and collectors can request bespoke prints or licensing directly."
            )}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link
            href="/portfolio/coches-rally"
            className="rounded border border-white/15 bg-[#0B0C0E] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#EBE7DF] transition hover:border-[#C5A880]"
          >
            {t("Ver archivo Rally", "View Rally Archive")}
          </Link>
          <Link
            href="/contact?motivo=rally"
            className="rounded border border-[#C5A880]/50 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#C5A880] transition hover:bg-[#C5A880] hover:text-[#0B0C0E]"
          >
            {t("Solicitar →", "Inquire →")}
          </Link>
        </div>
      </div>
    </div>
  );
}
