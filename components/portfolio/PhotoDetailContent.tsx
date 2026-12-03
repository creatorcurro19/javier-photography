"use client";

import { useState } from "react";
import Link from "@/components/ui/LocalizedLink";
import ChillReveal from "@/components/ui/ChillReveal";
import Container from "@/components/ui/Container";
import PhotoHero from "@/components/photo/PhotoHero";
import PhotoKeyboardNav from "@/components/photo/PhotoKeyboardNav";
import PhotoMeta from "@/components/photo/PhotoMeta";
import MobilePhotoActionBar from "@/components/photo/MobilePhotoActionBar";
import PrintCTA from "@/components/photo/PrintCTA";
import RelatedPhotos from "@/components/photo/RelatedPhotos";
import { PAGOS_ACTIVOS } from "@/data/site-config";
import { addToCart, getFormatsForPhoto } from "@/lib/cart";
import { useCurrency } from "@/lib/currency";
import { startExpressStripeCheckout } from "@/lib/express-checkout";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { getEditionAvailability } from "@/lib/photos";
import { FREE_INTL_SHIPPING_THRESHOLD_EUR, type PrintFormat } from "@/types/cart";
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
  const { currency, formatFull, formatShort, convert } = useCurrency(lang);
  const photo = getLocalizedPhoto(rawPhoto, lang);
  const prevLoc = prev ? getLocalizedPhoto(prev, lang) : undefined;
  const nextLoc = next ? getLocalizedPhoto(next, lang) : undefined;
  const categoryInfo = CATEGORY_METADATA[rawPhoto.category];
  const categoryTitle = categoryInfo
    ? isEn
      ? categoryInfo.titleEn
      : categoryInfo.title
    : rawPhoto.category;
  const formats = getFormatsForPhoto(rawPhoto, lang);
  const [selectedFormatId, setSelectedFormatId] = useState<PrintFormat["id"]>(() =>
    formats.galeria.disabled ? "estudio" : "galeria"
  );
  const [quickAdded, setQuickAdded] = useState(false);
  const [quickCheckingOut, setQuickCheckingOut] = useState(false);

  const selectedFormat = formats[selectedFormatId];
  const selectedPriceEur = selectedFormat.price;
  const qualifiesFreeIntl = selectedPriceEur >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
  const edition = getEditionAvailability(rawPhoto);

  const handleQuickAddToBag = () => {
    if (edition.isSoldOut) return;
    addToCart({
      photoId: rawPhoto.id,
      slug: rawPhoto.slug,
      title: rawPhoto.title,
      image: rawPhoto.image,
      width: rawPhoto.width,
      height: rawPhoto.height,
      category: rawPhoto.category,
      format: getFormatsForPhoto(rawPhoto, "es")[selectedFormatId],
      framed: false,
      quantity: 1,
    });
    setQuickAdded(true);
    setTimeout(() => setQuickAdded(false), 1800);
  };

  const handleQuickBuyNow = async () => {
    if (edition.isSoldOut) return;
    const cartItem = addToCart({
      photoId: rawPhoto.id,
      slug: rawPhoto.slug,
      title: rawPhoto.title,
      image: rawPhoto.image,
      width: rawPhoto.width,
      height: rawPhoto.height,
      category: rawPhoto.category,
      format: getFormatsForPhoto(rawPhoto, "es")[selectedFormatId],
      framed: false,
      quantity: 1,
    });

    if (PAGOS_ACTIVOS) {
      setQuickCheckingOut(true);
      const res = await startExpressStripeCheckout({
        items: [cartItem],
        lang,
        currency,
        estimatedTotal: convert(selectedPriceEur),
      });
      setQuickCheckingOut(false);
      if (res.redirected) return;
    }

    window.dispatchEvent(new Event("open-checkout-direct"));
  };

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

      {/* Above-the-fold Gallery Layout: 2 Columns on Desktop so Title, Size Selector, Price & CTA are immediately visible */}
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
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C5A880]">
                        {edition.isSoldOut
                          ? t(
                              `Edición Agotada (${edition.total}/${edition.total})`,
                              `Edition Sold Out (${edition.total}/${edition.total})`
                            )
                          : t(
                              `Edición Limitada · Quedan ${edition.remaining} de ${edition.total}`,
                              `Signed Edition · ${edition.remaining} of ${edition.total} left`
                            )}
                      </p>
                      {edition.isLowStock && (
                        <span className="rounded border border-amber-400/40 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-amber-200">
                          {t("Últimas copias", "Final prints")}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-serif text-2xl font-light text-[#F7F4EE]">
                      {formatFull(selectedPriceEur)}
                      {currency !== "eur" && (
                        <span className="ml-1.5 font-mono text-[11px] text-[#8E8A80]">
                          (€{selectedPriceEur})
                        </span>
                      )}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#A39E93]">
                    {selectedFormat.dimensions}
                  </span>
                </div>

                {/* Selector directo de tamaños arriba del pliegue */}
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(formats) as Array<PrintFormat["id"]>).map((fmtKey) => {
                    const fmt = formats[fmtKey];
                    const isSelected = selectedFormatId === fmtKey;
                    const isDisabled = Boolean(fmt.disabled) || edition.isSoldOut;
                    const shortLabel = fmt.name
                      .replace("Formato ", "")
                      .replace(" Format", "");

                    return (
                      <button
                        key={fmtKey}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => !isDisabled && setSelectedFormatId(fmtKey)}
                        className={`flex flex-col rounded-lg border px-2.5 py-2 text-left transition ${
                          isDisabled
                            ? "cursor-not-allowed border-white/[0.05] bg-[#0B0C0E]/30 opacity-40"
                            : isSelected
                            ? "border-[#C5A880] bg-[#C5A880]/15 text-[#F7F4EE] ring-1 ring-[#C5A880]/60 cursor-pointer"
                            : "border-white/[0.08] bg-[#0B0C0E]/60 text-[#A39E93] hover:border-white/30 hover:text-white cursor-pointer"
                        }`}
                      >
                        <span className="font-mono text-[9px] uppercase tracking-wider text-[#C5A880] truncate">
                          {shortLabel}
                        </span>
                        <span className="mt-0.5 font-serif text-base font-light text-[#F7F4EE] whitespace-nowrap">
                          {formatShort(fmt.price)}
                        </span>
                        <span className="font-mono text-[9px] text-[#8E8A80] truncate">
                          {fmt.dimensions}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {formats.coleccion.disabled && formats.coleccion.disabledReason && (
                  <p className="font-mono text-[10px] leading-relaxed text-[#A39E93]">
                    {formats.coleccion.disabledReason}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  {edition.isSoldOut ? (
                    <Link
                      href={`/contact?motivo=print&obra=${encodeURIComponent(photo.title)}`}
                      className="w-full inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/20 bg-[#0B0C0E] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#EBE7DF] transition hover:border-[#C5A880] hover:text-white"
                    >
                      {t("Edición agotada · Consultar prueba de artista →", "Edition sold out · Inquire Artist Proof →")}
                    </Link>
                  ) : PAGOS_ACTIVOS ? (
                    <>
                      <button
                        type="button"
                        disabled={quickCheckingOut}
                        onClick={handleQuickBuyNow}
                        className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#C5A880] bg-[#C5A880] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] font-semibold text-[#0B0C0E] transition hover:bg-white hover:border-white disabled:opacity-60 cursor-pointer"
                      >
                        <span>
                          {quickCheckingOut
                            ? t("Abriendo Stripe...", "Opening Checkout...")
                            : t("Comprar ahora →", "Buy Now · Card / Apple Pay →")}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={quickCheckingOut}
                        onClick={handleQuickAddToBag}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/20 bg-[#0B0C0E] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#EBE7DF] transition hover:border-[#C5A880] hover:text-white cursor-pointer"
                      >
                        {quickAdded ? t("✓ En cesta", "✓ Added") : t("+ Cesta", "+ Bag")}
                      </button>
                    </>
                  ) : (
                    <Link
                      href={`/contact?motivo=print&obra=${encodeURIComponent(photo.title)}&formato=${encodeURIComponent(`${selectedFormat.name} (${selectedFormat.dimensions})`)}`}
                      className="w-full inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#C5A880] bg-[#C5A880] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] font-semibold text-[#0B0C0E] transition hover:bg-white hover:border-white"
                    >
                      {t("Solicitar esta copia →", "Request this print →")}
                    </Link>
                  )}
                </div>

                <div className="space-y-1.5 border-t border-white/[0.08] pt-3 font-mono text-[10px] text-[#A39E93]">
                  <p className="text-[#E5D3B3]">
                    ✦ {t("Díptico / Tríptico: -15 % automático al llevar 2 o más láminas", "Collector Set: automatic 15% off when ordering 2+ prints")}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      {isEn
                        ? qualifiesFreeIntl
                          ? "✓ FREE insured worldwide shipping included"
                          : `✓ Free shipping over ${formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR)}`
                        : qualifiesFreeIntl
                        ? "✓ Envío asegurado GRATIS incluido · Tubo rígido"
                        : `✓ Gratis en Canarias y +${formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR)}`}
                    </span>
                    <a
                      href="#adquirir-copia"
                      className="text-[#C5A880] underline underline-offset-4 hover:text-white"
                    >
                      {t("Probar en tu pared ↓", "Preview on your wall ↓")}
                    </a>
                  </div>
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
          <PrintCTA
            photo={rawPhoto}
            selectedFormatId={selectedFormatId}
            onSelectFormat={setSelectedFormatId}
          />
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
