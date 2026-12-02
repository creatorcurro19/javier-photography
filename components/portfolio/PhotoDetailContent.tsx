"use client";

import Link from "@/components/ui/LocalizedLink";
import ChillReveal from "@/components/ui/ChillReveal";
import Container from "@/components/ui/Container";
import PhotoHero from "@/components/photo/PhotoHero";
import PhotoKeyboardNav from "@/components/photo/PhotoKeyboardNav";
import PhotoMeta from "@/components/photo/PhotoMeta";
import MobilePhotoActionBar from "@/components/photo/MobilePhotoActionBar";
import PrintCTA from "@/components/photo/PrintCTA";
import RelatedPhotos from "@/components/photo/RelatedPhotos";
import PrintCardAction from "@/components/cart/PrintCardAction";
import { BASE_PRINT_FORMATS } from "@/data/formatos";
import { formatUsd, useUsdRate } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { CATEGORY_METADATA, type Photo } from "@/types/photo";

interface PhotoDetailContentProps {
  rawPhoto: Photo;
  categoryPhotos: Photo[];
  prev?: Photo;
  next?: Photo;
  totalInCat: number;
}

export default function PhotoDetailContent({
  rawPhoto,
  categoryPhotos,
  prev,
  next,
  totalInCat,
}: PhotoDetailContentProps) {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const usdRate = useUsdRate(isEn);
  const photo = getLocalizedPhoto(rawPhoto, lang);
  const prevLoc = prev ? getLocalizedPhoto(prev, lang) : undefined;
  const nextLoc = next ? getLocalizedPhoto(next, lang) : undefined;
  const categoryInfo = CATEGORY_METADATA[rawPhoto.category];
  const categoryTitle = categoryInfo
    ? isEn
      ? categoryInfo.titleEn
      : categoryInfo.title
    : rawPhoto.category;
  const baseEur = rawPhoto.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice;
  const editionTotal = rawPhoto.pricing?.editionTotal ?? 25;

  return (
    <article className="relative min-h-screen overflow-hidden bg-[#0B0C0E] pb-36 lg:pb-28 text-[#EBE7DF]">
      <PhotoKeyboardNav prevSlug={prev?.slug} nextSlug={next?.slug} />
      <MobilePhotoActionBar photo={rawPhoto} />

      {/* Breadcrumb Bar */}
      <div className="relative z-10 pt-20 border-b border-white/[0.08] bg-[#0B0C0E]/80 backdrop-blur-md">
        <Container className="py-3.5">
          <nav
            aria-label={t("Miga de pan", "Breadcrumb")}
            className="flex items-center gap-2 text-xs font-mono text-[#A39E93]"
          >
            <Link href="/" className="hover:text-[#EBE7DF] transition">
              {t("Inicio", "Home")}
            </Link>
            <span className="text-white/25">/</span>
            <Link href="/portfolio" className="hover:text-[#EBE7DF] transition">
              {t("Fotos", "Photos")}
            </Link>
            <span className="text-white/25">/</span>
            <Link
              href={`/portfolio/${rawPhoto.category}`}
              className="hover:text-[#EBE7DF] transition"
            >
              {categoryTitle}
            </Link>
            <span className="text-white/25">/</span>
            <span className="text-[#EBE7DF] truncate">{photo.title}</span>
          </nav>
        </Container>
      </div>

      {/* Above-the-fold Gallery Layout: 2 Columns on Desktop so Title, Price & CTA are immediately visible */}
      <Container className="relative z-10 pt-6 lg:pt-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <PhotoHero photo={rawPhoto} categoryPhotos={categoryPhotos} />
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <PhotoMeta photo={rawPhoto} />

            {rawPhoto.prints ? (
              <div className="rounded-xl border border-[#C5A880]/30 bg-[#151618] p-5 space-y-4">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C5A880]">
                      {t(`Edición Limitada de ${editionTotal}`, `Signed Edition of ${editionTotal}`)}
                    </p>
                    <p className="mt-1 font-serif text-2xl font-light text-[#F7F4EE]">
                      {t("Desde", "From")}{" "}
                      {isEn ? formatUsd(baseEur, usdRate) : `${baseEur}\u00A0€`}
                    </p>
                  </div>
                  <PrintCardAction photo={rawPhoto} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3 font-mono text-[10px] text-[#A39E93]">
                  <span>
                    {isEn
                      ? "✓ Free US shipping over $240 · 12–20d delivery"
                      : "✓ Tubo rígido asegurado · Gratis en Canarias y +220 €"}
                  </span>
                  <a
                    href="#adquirir-copia"
                    className="text-[#C5A880] underline underline-offset-4 hover:text-white"
                  >
                    {t("Ver en pared y tamaños ↓", "Wall preview & sizes ↓")}
                  </a>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-white/[0.1] bg-[#151618] p-5 flex items-center justify-between gap-3">
                <p className="font-mono text-[11px] text-[#A39E93]">
                  {t("Obra de archivo · Solicitud directa", "Archive work · Direct studio inquiry")}
                </p>
                <a
                  href="#adquirir-copia"
                  className="shrink-0 rounded border border-[#C5A880] bg-[#C5A880] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] font-semibold text-[#0B0C0E] hover:bg-white hover:border-white transition"
                >
                  {t("Solicitar ↓", "Inquire ↓")}
                </a>
              </div>
            )}
          </div>
        </div>
      </Container>

      <Container className="relative z-10 mt-12 space-y-12">
        <ChillReveal delayMs={60}>
          <PrintCTA photo={rawPhoto} />
        </ChillReveal>

        {/* Adjacent Photo Navigation */}
        <nav
          aria-label={t(
            "Navegación entre obras de la misma colección",
            "Navigation between works in this collection"
          )}
          className="pt-2"
        >
          <div className="flex items-center justify-between gap-4 text-xs font-mono uppercase tracking-[0.2em]">
            {prevLoc ? (
              <Link
                href={`/portfolio/${prevLoc.slug}`}
                className="group flex flex-col items-start gap-1 text-[#8E8A80] hover:text-[#EBE7DF] transition"
              >
                <span className="text-[10px] text-[#8E8A80] group-hover:text-[#EBE7DF]">
                  {t("← Anterior", "← Previous")}
                </span>
                <span className="font-serif text-base normal-case tracking-normal text-[#EBE7DF] group-hover:text-white truncate max-w-[180px] sm:max-w-xs">
                  {prevLoc.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            <Link
              href={`/portfolio/${rawPhoto.category}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-[#8E8A80] hover:text-[#EBE7DF] transition text-xs font-mono"
            >
              <span>
                {t(
                  `Colección ${categoryTitle} (${totalInCat})`,
                  `${categoryTitle} Collection (${totalInCat})`
                )}
              </span>
            </Link>

            {nextLoc ? (
              <Link
                href={`/portfolio/${nextLoc.slug}`}
                className="group flex flex-col items-end gap-1 text-[#8E8A80] hover:text-[#EBE7DF] transition text-right"
              >
                <span className="text-[10px] text-[#8E8A80] group-hover:text-[#EBE7DF]">
                  {t("Siguiente →", "Next →")}
                </span>
                <span className="font-serif text-base normal-case tracking-normal text-[#EBE7DF] group-hover:text-white truncate max-w-[180px] sm:max-w-xs">
                  {nextLoc.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
          </div>
        </nav>

        <ChillReveal delayMs={100}>
          <RelatedPhotos photo={rawPhoto} />
        </ChillReveal>
      </Container>
    </article>
  );
}
