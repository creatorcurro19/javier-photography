"use client";

import { useState } from "react";
import Link from "@/components/ui/LocalizedLink";
import { AndalusianCornerOrnaments } from "@/components/ui/AndalusianMotif";
import { PAGOS_ACTIVOS } from "@/data/site-config";
import type { Photo } from "@/types/photo";
import { getFormatsForPhoto, addToCart } from "@/lib/cart";
import { FREE_INTL_SHIPPING_THRESHOLD_EUR, type PrintFormat } from "@/types/cart";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { useCurrency } from "@/lib/currency";
import { getEditionAvailability } from "@/lib/edition";
import { startExpressStripeCheckout } from "@/lib/express-checkout";
import PrintWallPreview from "@/components/photo/PrintWallPreview";

type PrintCTAProps = {
  photo: Photo;
  selectedFormatId?: PrintFormat["id"];
  onSelectFormat?: (id: PrintFormat["id"]) => void;
};

export default function PrintCTA({
  photo: rawPhoto,
  selectedFormatId: controlledFormatId,
  onSelectFormat,
}: PrintCTAProps) {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const { currency, formatFull, formatShort, convert } = useCurrency(lang);
  const photo = getLocalizedPhoto(rawPhoto, lang);
  const formats = getFormatsForPhoto(rawPhoto, lang);
  const [internalFormatId, setInternalFormatId] = useState<PrintFormat["id"]>("estudio");
  const selectedFormatId = controlledFormatId ?? internalFormatId;
  const setSelectedFormatId = (id: PrintFormat["id"]) => {
    setInternalFormatId(id);
    onSelectFormat?.(id);
  };
  const [added, setAdded] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  const currentFormat = formats[selectedFormatId];
  const unitPrice = currentFormat.price;
  const qualifiesFreeUs = unitPrice >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
  const edition = getEditionAvailability(rawPhoto);

  const handleAddToCart = () => {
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

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyDirectly = async () => {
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
      setCheckingOut(true);
      const res = await startExpressStripeCheckout({
        items: [cartItem],
        lang,
        currency,
        estimatedTotal: convert(unitPrice),
      });
      setCheckingOut(false);
      if (res.redirected) return;
    }

    window.dispatchEvent(new Event("open-checkout-direct"));
  };

  if (!photo.prints) {
    const isMotorsport = photo.category === "coches-rally";
    const isExhibitionOnly = !photo.licensing && !isMotorsport;
    return (
      <section
        id="adquirir-copia"
        aria-labelledby="archive-heading"
        className="relative border border-white/[0.12] bg-[#151618]/95 p-8 sm:p-10 transition-colors scroll-mt-24"
      >
        <AndalusianCornerOrnaments className="text-[#C5A880]/40" />
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[10px] font-mono uppercase tracking-[0.35em] text-[#C5A880]">
            {isMotorsport
              ? t("Archivo Motorsport · Solicitud para Equipos y Prensa", "Motorsport Archive · Teams & Press Request")
              : isExhibitionOnly
                ? t("Archivo Documental · Exhibición en Portfolio", "Documentary Archive · Portfolio Exhibition")
                : t("Archivo Documental · Consulta Directa", "Documentary Archive · Direct Inquiry")}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#A39E93] border border-white/15 px-2 py-0.5">
            {isMotorsport
              ? t("Uso Editorial / Equipos", "Editorial / Team Use")
              : isExhibitionOnly
                ? t("Solo archivo visual", "Portfolio showcase only")
                : t("Edición no disponible online", "Private collector inquiry")}
          </span>
        </div>

        <h2
          id="archive-heading"
          className="mt-3 font-serif text-2xl sm:text-3xl font-light text-[#EBE7DF]"
        >
          {isMotorsport
            ? t("Prensa, Pilotos y Escuderías", "Press, Drivers & Rally Teams")
            : isExhibitionOnly
              ? t("Obra Exclusiva de Archivo Documental", "Documentary Portfolio Archive Work")
              : t("Consulta y Copia Privada de Autor", "Private Print & Archive Inquiry")}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#8E8A80] font-light">
          {isMotorsport
            ? t(
                "Para respetar los derechos de imagen de escuderías, patrocinadores y participantes, las imágenes de competición no se comercializan a través de venta abierta al público. Si eres piloto, copiloto, miembro del equipo, organizador o medio acreditado, puedes solicitar archivos máster en alta resolución (TIFF 16-bit / 32,5 MP) o copias de autor para tu escudería o patrocinadores.",
                "To respect the image rights of teams, sponsors, and competitors, motorsport frames are not sold as open public merchandise. If you are a driver, co-driver, team member, organizer, or accredited media, you may request high-resolution master files (16-bit TIFF / 32.5 MP) or Fine Art prints for your crew or sponsors."
              )
            : isExhibitionOnly
              ? t(
                  "Esta escena forma parte exclusivamente del archivo documental del autor para su exhibición en portfolio y no se ofrece para venta de láminas ni cesión comercial.",
                  "This photograph is preserved strictly as part of the photographer's documentary archive for portfolio exhibition and is not offered for commercial print sales or licensing."
                )
              : t(
                  "Esta fotografía forma parte del archivo documental y no cuenta con venta automatizada en cesta. Si deseas adquirir una copia en papel Fine Art profesional o tramitar una cesión particular, contacta directamente con el autor.",
                  "This photograph belongs to the documentary archive and is not listed for automated bag checkout. If you would like to acquire a Fine Art print on archival paper or arrange a private license, contact the studio directly."
                )}
        </p>

        <div className="mt-8 pt-6 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#A39E93] block">
              {isExhibitionOnly
                ? t("Colección", "Collection")
                : t("Modalidad de Cesión", "Access Type")}
            </span>
            <span className="font-serif text-xl text-[#EBE7DF]">
              {isMotorsport
                ? t("Cesión directa a pilotos y prensa", "Direct licensing for crews & press")
                : isExhibitionOnly
                  ? t("Explorar obras disponibles en lámina", "Explore available limited editions")
                  : t("Consulta personalizada", "Tailored inquiry")}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isExhibitionOnly ? (
              <Link
                href="/prints"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#C5A880] bg-[#C5A880] px-6 py-3 font-mono text-xs uppercase tracking-[0.22em] text-[#0B0C0E] font-semibold transition hover:bg-white hover:border-white shadow"
              >
                <span>{t("Ver Láminas Disponibles →", "Shop Limited Prints →")}</span>
              </Link>
            ) : (
              <Link
                href={`/contact?motivo=${isMotorsport ? "rally" : "print"}&obra=${encodeURIComponent(photo.title)}`}
                rel="nofollow"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#C5A880] bg-[#C5A880] px-6 py-3 font-mono text-xs uppercase tracking-[0.22em] text-[#0B0C0E] font-semibold transition hover:bg-white hover:border-white shadow"
              >
                <span>
                  {isMotorsport
                    ? t("Solicitar como Piloto / Prensa →", "Request as Driver / Press →")
                    : t("Contactar con Javier →", "Contact Studio →")}
                </span>
              </Link>
            )}
            <Link
              href={isExhibitionOnly ? `/portfolio/${photo.category}` : "/servicios"}
              className="inline-flex min-h-[44px] items-center justify-center border border-white/20 bg-[#0B0C0E] px-5 py-3 font-mono text-xs uppercase tracking-[0.2em] text-[#EBE7DF] transition hover:border-[#C5A880] hover:text-white"
            >
              {isExhibitionOnly
                ? t("Volver a la colección", "Back to collection")
                : t("Encargos y Coberturas", "Commissions & Coverage")}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="adquirir-copia"
      aria-labelledby="print-heading"
      className="relative border-t border-white/[0.12] pt-8 transition-colors scroll-mt-24"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#C5A880]">
            {edition.isSoldOut
              ? t(
                  `Edición Agotada (${edition.total}/${edition.total})`,
                  `Sold Out Edition (${edition.total}/${edition.total})`
                )
              : t(
                  `Edición Limitada · Quedan ${edition.remaining} de ${edition.total} · Papel Fine Art profesional`,
                  `Limited Edition · ${edition.remaining} of ${edition.total} remaining · Archival Fine Art Paper`
                )}
          </p>
          <h2
            id="print-heading"
            className="mt-1 font-serif text-2xl sm:text-3xl font-light text-[#EBE7DF]"
          >
            {PAGOS_ACTIVOS
              ? t("Comprar esta lámina", "Collect this Limited Print")
              : t("Solicitar esta copia", "Request this Print")}
          </h2>
        </div>
        <span className="font-mono text-xs text-[#C5A880]">
          {isEn
            ? qualifiesFreeUs
              ? "✓ FREE Insured Air Shipping Included"
              : `Insured Shipping (${formatShort(29)}) · Free over ${formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR)}`
            : `Sin enmarcar · Envío en tubo rígido · Gratis en Canarias y +${formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR)}`}
        </span>
      </div>

      {/* Selector Interactivo de Formatos */}
      <div className="mt-6 space-y-3">
        <label className="block font-mono text-xs uppercase tracking-[0.2em] text-[#A39E93]">
          {t("Elige el tamaño:", "Choose size:")}
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(Object.keys(formats) as Array<PrintFormat["id"]>).map((fmtKey) => {
            const fmt = formats[fmtKey];
            const isSelected = selectedFormatId === fmtKey;
            const isDisabled = Boolean(fmt.disabled);
            const freeUsTag = isEn && !isDisabled && fmt.price >= FREE_INTL_SHIPPING_THRESHOLD_EUR;

            return (
              <button
                key={fmtKey}
                type="button"
                disabled={isDisabled}
                onClick={() => !isDisabled && setSelectedFormatId(fmtKey)}
                className={`flex flex-col justify-between border p-4 text-left transition cursor-pointer ${
                  isDisabled
                    ? "cursor-not-allowed border-white/[0.05] opacity-45"
                    : isSelected
                    ? "border-[#C5A880] bg-[#C5A880]/10 text-[#EBE7DF]"
                    : "border-white/[0.1] text-[#A39E93] hover:border-white/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="font-mono text-xs uppercase tracking-wider text-[#A39E93]">
                    {fmt.name}
                  </span>
                  {freeUsTag ? (
                    <span className="font-mono text-[9px] uppercase text-[#C5A880]">
                      Free US Ship
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] text-[#C5A880]">
                      {fmt.dimensions}
                    </span>
                  )}
                </div>
                <span className="mt-2 whitespace-nowrap font-serif text-2xl font-light text-[#EBE7DF]">
                  {formatShort(fmt.price)}
                  {currency !== "eur" && (
                    <span className="ml-1.5 font-mono text-xs text-[#8E8A80]">
                      {currency.toUpperCase()}
                    </span>
                  )}
                </span>
                <span className="mt-1 font-mono text-[10px] text-[#A39E93]">
                  {fmt.dimensions}
                </span>
                <span className="mt-0.5 font-mono text-[10px] text-[#8E8A80]">
                  {fmt.imageDimensions}
                </span>
              </button>
            );
          })}
        </div>

        {formats.coleccion.disabled && formats.coleccion.disabledReason && (
          <p className="border-l border-[#C5A880]/40 pl-3.5 py-1 font-mono text-[11px] leading-relaxed text-[#E5D3B3]">
            {formats.coleccion.disabledReason}
          </p>
        )}

        <PrintWallPreview
          photo={photo}
          formats={formats}
          selectedFormatId={selectedFormatId}
          onSelectFormat={setSelectedFormatId}
          lang={lang}
        />
      </div>

      {/* Total & Acciones de Compra Directa / Express Stripe */}
      <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs text-[#A39E93] block">
            {t(
              `Total (${currentFormat.dimensions} · sin enmarcar)`,
              `Total (${currentFormat.dimensions} · unframed archival print)`
            )}
          </span>
          <span className="whitespace-nowrap font-serif text-3xl font-light text-[#EBE7DF]">
            {formatFull(unitPrice)}
            {currency !== "eur" && (
              <span className="ml-2 font-mono text-xs text-[#8E8A80]">
                (€{unitPrice})
              </span>
            )}
          </span>
          <span className="mt-0.5 block font-mono text-[10px] text-[#C5A880]">
            {isEn
              ? qualifiesFreeUs
                ? `✓ Free Insured Air Shipping · Billed natively in ${currency.toUpperCase()} · 15% off 2+ prints`
                : `Printed & inspected in 7–10 business days · Billed in ${currency.toUpperCase()} · 15% off 2+ prints`
              : `Cobro seguro en ${currency.toUpperCase()} · Ahorra 15 % automático al añadir 2+ láminas`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {edition.isSoldOut ? (
            <Link
              href={`/contact?motivo=print&obra=${encodeURIComponent(photo.title)}`}
              rel="nofollow"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-white/25 px-7 py-3 text-xs uppercase tracking-[0.18em] text-[#EBE7DF] transition hover:border-[#C5A880] hover:text-white"
            >
              <span>{t("Edición agotada · Consultar prueba de artista →", "Sold Out · Inquire Artist Proof →")}</span>
            </Link>
          ) : PAGOS_ACTIVOS ? (
            <>
              <button
                type="button"
                disabled={checkingOut}
                onClick={handleBuyDirectly}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#C5A880] bg-[#C5A880] px-7 py-3 text-xs uppercase tracking-[0.18em] text-[#0B0C0E] font-medium transition hover:bg-[#EBE7DF] hover:border-[#EBE7DF] disabled:opacity-60 cursor-pointer"
              >
                <span>
                  {checkingOut
                    ? t("Abriendo Stripe...", "Opening Checkout...")
                    : t("Comprar ahora", "Buy Now · Card / Apple Pay")}
                </span>
                <span>→</span>
              </button>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={checkingOut}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-white/20 px-5 py-3 text-xs uppercase tracking-[0.18em] text-[#EBE7DF] transition hover:border-white hover:text-white cursor-pointer"
              >
                <span>{added ? t("En cesta", "Added") : t("+ Añadir a la cesta", "+ Add to Bag")}</span>
              </button>
            </>
          ) : (
            <Link
              href={`/contact?motivo=print&obra=${encodeURIComponent(photo.title)}&formato=${encodeURIComponent(`${currentFormat.name} (${currentFormat.dimensions} · ${formatFull(unitPrice)})`)}`}
              rel="nofollow"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#C5A880] bg-[#C5A880] px-7 py-3 text-xs uppercase tracking-[0.18em] text-[#0B0C0E] font-medium transition hover:bg-[#EBE7DF] hover:border-[#EBE7DF]"
            >
              <span>{t("Solicitar esta copia", "Request this print")}</span>
              <span>→</span>
            </Link>
          )}
        </div>
      </div>

      {/* Collector Guarantees & US Framing Tip */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-white/[0.06] pt-4 sm:grid-cols-3 font-mono text-[10px] text-[#A39E93]">
        <p>
          {t("Ediciones limitadas numeradas en papel Fine Art", "Limited numbered editions on archival Fine Art paper")}
        </p>
        <p>
          {t("Reposición 100% gratis por daño en envío", "100% free replacement if damaged in transit")}
        </p>
        <p>
          {isEn
            ? "Easy US framing: 3–5 cm border fits IKEA US / Framebridge"
            : "Margen blanco 3–5 cm listo para enmarcar sin cristal roto"}
        </p>
      </div>
    </section>
  );
}
