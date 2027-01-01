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
import { formatEditionLabel, getEditionAvailability } from "@/lib/edition";
import {
  FREE_INTL_SHIPPING_THRESHOLD_EUR,
  getFirstDisabledFormatReason,
  getHighestEnabledFormatId,
  type PrintFormat,
} from "@/types/cart";
import { CATEGORY_METADATA, type Photo, type PhotoCategory } from "@/types/photo";

const CATEGORY_EDITORIAL_CONTEXT: Record<
  PhotoCategory,
  {
    journalHref: string;
    journalLabelEs: string;
    journalLabelEn: string;
    guideHref: string;
    guideLabelEs: string;
    guideLabelEn: string;
    serviceHref: string;
    serviceLabelEs: string;
    serviceLabelEn: string;
  }
> = {
  "fauna-naturaleza": {
    journalHref: "/cuaderno/observacion-fauna-600mm",
    journalLabelEs: "Cuaderno: Fauna a 600mm en luz natural",
    journalLabelEn: "Journal: 600mm Wildlife in Natural Light",
    guideHref: "/guias/laminas-fauna-salvaje-salon",
    guideLabelEs: "Guía: Láminas de fauna para salón",
    guideLabelEn: "Guide: Wildlife Prints for Interiors",
    serviceHref: "/servicios/licencias-fotografia-fauna-naturaleza",
    serviceLabelEs: "Licencias editoriales de fauna",
    serviceLabelEn: "Wildlife Image Licensing",
  },
  "paisajes-documental": {
    journalHref: "/cuaderno/luz-y-bruma-en-tenerife",
    journalLabelEs: "Cuaderno: Luz de alba en Teide y Anaga",
    journalLabelEn: "Journal: Dawn Light from Teide to Anaga",
    guideHref: "/guias/fotografia-volcanica-minimalista",
    guideLabelEs: "Guía: Paisajes volcánicos y desierto",
    guideLabelEn: "Guide: Volcanic & Desert Minimalism",
    serviceHref: "/servicios/copias-fine-art-coleccionismo",
    serviceLabelEs: "Interiorismo y coleccionismo Fine Art",
    serviceLabelEn: "Interiors & Collector Editions",
  },
  "coches-rally": {
    journalHref: "/cuaderno/tramo-y-asistencia-rally-historico",
    journalLabelEs: "Cuaderno: Tramo y asistencia en rally histórico",
    journalLabelEn: "Journal: Classic Rally Stage & Paddock",
    guideHref: "/projects/trazadas-rally",
    guideLabelEs: "Serie: Trazadas y Paddock",
    guideLabelEn: "Series: Racing Lines & Paddock",
    serviceHref: "/servicios/fotografo-rally-motorsport",
    serviceLabelEs: "Encargos de rally y motorsport",
    serviceLabelEn: "Rally & Motorsport Commissions",
  },
  "arquitectura-urbana": {
    journalHref: "/cuaderno/geometria-silencio-arquitectura",
    journalLabelEs: "Cuaderno: Geometría y silencio en arquitectura",
    journalLabelEn: "Journal: Geometry & Silence in Architecture",
    guideHref: "/guias/fotografia-arquitectura-luz-natural-interiores",
    guideLabelEs: "Guía: Láminas de arquitectura en pared",
    guideLabelEn: "Guide: Architectural Prints for Walls",
    serviceHref: "/servicios/fotografo-arquitectura-espacio-urbano",
    serviceLabelEs: "Fotografía de arquitectura y espacios",
    serviceLabelEn: "Architecture & Space Commissions",
  },
  "viajes-cultura": {
    journalHref: "/cuaderno/oficios-y-calle-luz-natural",
    journalLabelEs: "Cuaderno: Oficios y mercados en luz natural",
    journalLabelEn: "Journal: Crafts & Markets in Natural Light",
    guideHref: "/guias/papel-fine-art-edicion-limitada",
    guideLabelEs: "Guía: Papel Fine Art y edición limitada",
    guideLabelEn: "Guide: Archival Fine Art Paper & Editions",
    serviceHref: "/servicios/proyectos-documentales-fotografia-editorial",
    serviceLabelEs: "Reportajes documentales y editorial",
    serviceLabelEn: "Documentary & Editorial Commissions",
  },
};

interface PhotoDetailContentProps {
  rawPhoto: Photo;
  categoryPhotos: Photo[];
  relatedPhotos: Photo[];
  prev?: Photo;
  next?: Photo;
  totalInCat: number;
}

export default function PhotoDetailContent({
  rawPhoto,
  categoryPhotos,
  relatedPhotos,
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
  const [rawSelectedFormatId, setRawSelectedFormatId] = useState<PrintFormat["id"]>("estudio");
  const selectedFormatId = formats[rawSelectedFormatId].disabled
    ? getHighestEnabledFormatId(formats)
    : rawSelectedFormatId;
  const setSelectedFormatId = (id: PrintFormat["id"]) => {
    if (formats[id].disabled) return;
    setRawSelectedFormatId(id);
  };
  const [quickAdded, setQuickAdded] = useState(false);
  const [quickCheckingOut, setQuickCheckingOut] = useState(false);
  const [quickBuyError, setQuickBuyError] = useState("");

  const selectedFormat = formats[selectedFormatId];
  const disabledFormatReason = getFirstDisabledFormatReason(formats);
  const selectedPriceEur = selectedFormat.price;
  const qualifiesFreeIntl = selectedPriceEur >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
  const edition = getEditionAvailability(rawPhoto);

  const handleQuickAddToBag = () => {
    if (edition.isSoldOut || selectedFormat.disabled) return;
    setQuickBuyError("");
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
    if (edition.isSoldOut || selectedFormat.disabled) return;
    setQuickBuyError("");
    const cartItem = addToCart(
      {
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
      },
      { openDrawer: false }
    );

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
      if (res.error) {
        setQuickBuyError(res.error);
        return;
      }
    }

    window.dispatchEvent(new Event("open-checkout-direct"));
  };

  return (
    <article className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pb-36 lg:pb-28 text-[#161614]">
      <PhotoKeyboardNav prevSlug={prev?.slug} nextSlug={next?.slug} />
      <MobilePhotoActionBar photo={rawPhoto} />

      {/* Breadcrumb Bar */}
      <div className="relative z-10 pt-20 border-b border-[#DDD6C8] bg-[#FAF7F2]/90 backdrop-blur-md">
        <Container className="py-3.5">
          <nav
            aria-label={t("Miga de pan", "Breadcrumb")}
            className="flex items-center gap-2 text-xs text-[#6B665D]"
          >
            <Link href="/" className="hover:text-[#161614] transition">
              {t("Inicio", "Home")}
            </Link>
            <span className="text-[#CBC3B5]">/</span>
            <Link href="/portfolio" className="hover:text-[#161614] transition">
              {t("Fotos", "Photos")}
            </Link>
            <span className="text-[#CBC3B5]">/</span>
            <Link
              href={`/portfolio/${rawPhoto.category}`}
              className="hover:text-[#161614] transition"
            >
              {categoryTitle}
            </Link>
            <span className="text-[#CBC3B5]">/</span>
            <span className="font-medium text-[#161614] truncate">{photo.title}</span>
          </nav>
        </Container>
      </div>

      {/* Above-the-fold Gallery Layout */}
      <Container className="relative z-10 pt-6 lg:pt-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <PhotoHero photo={rawPhoto} categoryPhotos={categoryPhotos} />
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <PhotoMeta photo={rawPhoto} />

            {rawPhoto.prints ? (
              <div className="border-t border-[#DDD6C8] pt-5 space-y-5">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-medium text-[#8C5A3C]">
                        {formatEditionLabel(edition, lang)}
                      </p>
                      {edition.isLowStock && (
                        <span className="border border-[#8C5A3C]/40 bg-[#8C5A3C]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#8C5A3C]">
                          {t("Últimas copias", "Final prints")}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-serif text-3xl font-normal text-[#161614]">
                      {formatFull(selectedPriceEur)}
                      {currency !== "eur" && (
                        <span className="ml-1.5 text-xs text-[#6B665D]">
                          (€{selectedPriceEur})
                        </span>
                      )}
                    </p>
                  </div>
                  <span className="text-xs text-[#6B665D]">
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
                        className={`flex flex-col border px-2.5 py-2 text-left transition ${
                          isDisabled
                            ? "cursor-not-allowed border-[#E7E0D3] bg-[#F4F0E8] text-[#A9A296] opacity-55"
                            : isSelected
                            ? "border-[#161614] bg-[#161614] text-[#FAF7F2] cursor-pointer"
                            : "border-[#DDD6C8] bg-[#FAF7F2] text-[#5E5A51] hover:border-[#161614] hover:text-[#161614] cursor-pointer"
                        }`}
                      >
                        <span
                          className={`text-[11px] font-medium truncate ${
                            isSelected ? "text-[#E2B99C]" : "text-[#8C5A3C]"
                          }`}
                        >
                          {shortLabel}
                        </span>
                        <span className="mt-0.5 font-serif text-lg font-normal whitespace-nowrap">
                          {fmt.disabled ? t("No disp.", "N/A") : formatShort(fmt.price)}
                        </span>
                        <span
                          className={`text-[10px] truncate ${
                            isSelected ? "text-[#B5AEA1]" : "text-[#6B665D]"
                          }`}
                        >
                          {fmt.disabled ? t("Máx. superado", "Max exceeded") : fmt.dimensions}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {disabledFormatReason && (
                  <p className="text-xs leading-relaxed text-[#5E5A51]">
                    {disabledFormatReason}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  {edition.isSoldOut ? (
                    <Link
                      href={`/contact?motivo=print&obra=${encodeURIComponent(photo.title)}`}
                      rel="nofollow"
                      className="w-full inline-flex min-h-[44px] items-center justify-center border border-[#D5CDBA] bg-[#FAF7F2] px-4 py-2.5 text-xs font-medium text-[#161614] transition hover:border-[#161614]"
                    >
                      {t("Edición agotada · Consultar prueba de artista →", "Edition sold out · Inquire Artist Proof →")}
                    </Link>
                  ) : PAGOS_ACTIVOS ? (
                    <>
                      <button
                        type="button"
                        disabled={quickCheckingOut}
                        onClick={handleQuickBuyNow}
                        className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 bg-[#161614] px-4 py-2.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] disabled:opacity-60 cursor-pointer"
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
                        className="inline-flex min-h-[44px] items-center justify-center border border-[#D5CDBA] bg-[#FAF7F2] px-4 py-2.5 text-xs font-medium text-[#161614] transition hover:border-[#161614] cursor-pointer"
                      >
                        {quickAdded ? t("En cesta ✓", "Added ✓") : t("+ Cesta", "+ Bag")}
                      </button>
                    </>
                  ) : (
                    <Link
                      href={`/contact?motivo=print&obra=${encodeURIComponent(photo.title)}&formato=${encodeURIComponent(`${selectedFormat.name} (${selectedFormat.dimensions})`)}`}
                      rel="nofollow"
                      className="w-full inline-flex min-h-[44px] items-center justify-center bg-[#161614] px-4 py-2.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
                    >
                      {t("Solicitar esta copia →", "Request this print →")}
                    </Link>
                  )}
                </div>

                <div className="space-y-1.5 border-t border-[#DDD6C8] pt-3 text-xs text-[#5E5A51]">
                  {quickBuyError && (
                    <div role="alert" className="mb-2 border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                      {quickBuyError}
                    </div>
                  )}
                  <p className="font-medium text-[#8C5A3C]">
                    {t("Díptico / Tríptico: −15 % automático al llevar 2 o más láminas", "Collector Set: automatic 15% off when ordering 2+ prints")}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      {isEn
                        ? qualifiesFreeIntl
                          ? "Free insured worldwide shipping included"
                          : `Free shipping over ${formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR)}`
                        : qualifiesFreeIntl
                        ? "Envío asegurado gratis incluido · Tubo rígido"
                        : `Gratis en Canarias y +${formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR)}`}
                    </span>
                    <a
                      href="#adquirir-copia"
                      className="font-medium text-[#161614] underline underline-offset-4 decoration-[#B5AEA1] hover:text-[#8C5A3C]"
                    >
                      {t("Probar en pared ↓", "Preview on wall ↓")}
                    </a>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#6B665D]">
                    {t(
                      "Fuera de Canarias, los impuestos (IVA) y la gestión de aduana se pagan al recibir.",
                      "Outside the Canary Islands, local VAT/import taxes and customs clearance are paid upon delivery."
                    )}
                  </p>
                </div>
              </div>
            ) : (
              <div className="border-t border-[#DDD6C8] pt-5 flex items-center justify-between gap-3">
                <p className="text-xs text-[#5E5A51]">
                  {t("Obra de archivo · Solicitud directa", "Archive work · Direct studio inquiry")}
                </p>
                <a
                  href="#adquirir-copia"
                  className="shrink-0 border border-[#D5CDBA] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#161614] hover:border-[#161614] transition"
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
          <div className="flex items-center justify-between gap-4 text-xs">
            {prevLoc ? (
              <Link
                href={`/portfolio/${prevLoc.slug}`}
                className="group flex flex-col items-start gap-1 text-[#6B665D] hover:text-[#161614] transition"
              >
                <span className="text-xs text-[#6B665D] group-hover:text-[#8C5A3C]">
                  {t("← Anterior", "← Previous")}
                </span>
                <span className="font-serif text-lg text-[#161614] group-hover:text-[#8C5A3C] truncate max-w-[180px] sm:max-w-xs">
                  {prevLoc.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            <Link
              href={`/portfolio/${rawPhoto.category}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#6B665D] hover:text-[#161614] transition"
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
                className="group flex flex-col items-end gap-1 text-[#6B665D] hover:text-[#161614] transition text-right"
              >
                <span className="text-xs text-[#6B665D] group-hover:text-[#8C5A3C]">
                  {t("Siguiente →", "Next →")}
                </span>
                <span className="font-serif text-lg text-[#161614] group-hover:text-[#8C5A3C] truncate max-w-[180px] sm:max-w-xs">
                  {nextLoc.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
          </div>
        </nav>

        {/* Contexto editorial, guías y encargo relacionados */}
        {(() => {
          const ctx = CATEGORY_EDITORIAL_CONTEXT[rawPhoto.category];
          return (
            <aside
              aria-label={t("Lecturas y guías relacionadas", "Related journal & collector guides")}
              className="border-t border-[#DDD6C8] pt-6"
            >
              <p className="text-xs font-medium text-[#6B665D]">
                {t("Contexto y coleccionismo relacionado", "Related journal & collector context")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <Link
                  href={ctx.journalHref}
                  className="inline-flex items-center border border-[#DDD6C8] bg-[#FAF7F2] px-3.5 py-2 text-xs font-medium text-[#161614] transition hover:border-[#161614] hover:text-[#8C5A3C]"
                >
                  {t(ctx.journalLabelEs, ctx.journalLabelEn)} →
                </Link>
                <Link
                  href={ctx.guideHref}
                  className="inline-flex items-center border border-[#DDD6C8] bg-[#FAF7F2] px-3.5 py-2 text-xs font-medium text-[#161614] transition hover:border-[#161614] hover:text-[#8C5A3C]"
                >
                  {t(ctx.guideLabelEs, ctx.guideLabelEn)} →
                </Link>
                <Link
                  href={ctx.serviceHref}
                  className="inline-flex items-center border border-[#DDD6C8] bg-[#FAF7F2] px-3.5 py-2 text-xs font-medium text-[#161614] transition hover:border-[#161614] hover:text-[#8C5A3C]"
                >
                  {t(ctx.serviceLabelEs, ctx.serviceLabelEn)} →
                </Link>
                {rawPhoto.prints && rawPhoto.category !== "paisajes-documental" && (
                  <Link
                    href="/servicios/copias-fine-art-coleccionismo"
                    className="inline-flex items-center border border-[#DDD6C8] bg-[#FAF7F2] px-3.5 py-2 text-xs text-[#5E5A51] transition hover:border-[#161614] hover:text-[#161614]"
                  >
                    {t("Interiorismo y coleccionistas", "Interiors & Collector Advisory")} →
                  </Link>
                )}
              </div>
            </aside>
          );
        })()}

        <ChillReveal delayMs={100}>
          <RelatedPhotos photo={rawPhoto} related={relatedPhotos} />
        </ChillReveal>
      </Container>
    </article>
  );
}
