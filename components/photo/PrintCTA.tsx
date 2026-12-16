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
        className="relative border border-[#DDD6C8] bg-[#FAF7F2] p-8 sm:p-10 text-[#161614] transition-colors scroll-mt-24"
      >
        <AndalusianCornerOrnaments className="text-[#8C5A3C]/40" />
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-medium text-[#8C5A3C]">
            {isMotorsport
              ? t("Archivo Motorsport · Solicitud para equipos y prensa", "Motorsport Archive · Teams & press request")
              : isExhibitionOnly
                ? t("Archivo documental · Exhibición en portfolio", "Documentary Archive · Portfolio exhibition")
                : t("Archivo documental · Consulta directa", "Documentary Archive · Direct inquiry")}
          </span>
          <span className="border border-[#DDD6C8] bg-white px-2.5 py-0.5 text-xs text-[#5E5A51]">
            {isMotorsport
              ? t("Uso editorial / Equipos", "Editorial / Team Use")
              : isExhibitionOnly
                ? t("Solo archivo visual", "Portfolio showcase only")
                : t("Edición no disponible online", "Private collector inquiry")}
          </span>
        </div>

        <h2
          id="archive-heading"
          className="mt-3 font-serif text-3xl sm:text-4xl font-normal text-[#161614]"
        >
          {isMotorsport
            ? t("Prensa, pilotos y escuderías", "Press, drivers & rally teams")
            : isExhibitionOnly
              ? t("Obra exclusiva de archivo documental", "Documentary portfolio archive work")
              : t("Consulta y copia privada de autor", "Private print & archive inquiry")}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#5E5A51] font-light">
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

        <div className="mt-8 pt-6 border-t border-[#DDD6C8] flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs text-[#6B665D] block">
              {isExhibitionOnly
                ? t("Colección", "Collection")
                : t("Modalidad de cesión", "Access type")}
            </span>
            <span className="font-serif text-xl text-[#161614]">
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
                className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#161614] px-6 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
              >
                <span>{t("Ver láminas disponibles →", "Shop limited prints →")}</span>
              </Link>
            ) : (
              <Link
                href={`/contact?motivo=${isMotorsport ? "rally" : "print"}&obra=${encodeURIComponent(photo.title)}`}
                rel="nofollow"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 bg-[#161614] px-6 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
              >
                <span>
                  {isMotorsport
                    ? t("Solicitar como piloto / prensa →", "Request as driver / press →")
                    : t("Contactar con Javier →", "Contact studio →")}
                </span>
              </Link>
            )}
            <Link
              href={isExhibitionOnly ? `/portfolio/${photo.category}` : "/servicios"}
              className="inline-flex min-h-[44px] items-center justify-center border border-[#D5CDBA] bg-white px-5 py-3 text-xs font-medium text-[#161614] transition hover:border-[#161614]"
            >
              {isExhibitionOnly
                ? t("Volver a la colección", "Back to collection")
                : t("Encargos y coberturas", "Commissions & coverage")}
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
      className="relative border-t border-[#DDD6C8] pt-8 text-[#161614] transition-colors scroll-mt-24"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[#8C5A3C]">
            {edition.isSoldOut
              ? t(
                  `Edición agotada (${edition.total}/${edition.total})`,
                  `Sold out edition (${edition.total}/${edition.total})`
                )
              : t(
                  `Edición limitada · Quedan ${edition.remaining} de ${edition.total} · Papel Fine Art profesional`,
                  `Limited edition · ${edition.remaining} of ${edition.total} remaining · Archival Fine Art paper`
                )}
          </p>
          <h2
            id="print-heading"
            className="mt-1 font-serif text-3xl font-normal text-[#161614]"
          >
            {PAGOS_ACTIVOS
              ? t("Comprar esta lámina", "Collect this Limited Print")
              : t("Solicitar esta copia", "Request this Print")}
          </h2>
        </div>
        <span className="text-xs font-medium text-[#5E5A51]">
          {isEn
            ? qualifiesFreeUs
              ? "✓ FREE Insured Air Shipping Included"
              : `Insured Shipping (${formatShort(29)}) · Free over ${formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR)}`
            : `Sin enmarcar · Envío en tubo rígido · Gratis en Canarias y +${formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR)}`}
        </span>
      </div>

      {/* Selector Interactivo de Formatos */}
      <div className="mt-6 space-y-3">
        <label className="block text-xs font-medium text-[#5E5A51]">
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
                    ? "cursor-not-allowed border-[#E7E0D3] bg-[#F4F0E8] text-[#A9A296] opacity-55"
                    : isSelected
                    ? "border-[#161614] bg-[#161614] text-[#FAF7F2]"
                    : "border-[#DDD6C8] bg-[#FAF7F2] text-[#161614] hover:border-[#161614]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span
                    className={`text-xs font-medium ${
                      isSelected ? "text-[#E2B99C]" : "text-[#8C5A3C]"
                    }`}
                  >
                    {fmt.name}
                  </span>
                  {freeUsTag ? (
                    <span className={`text-[11px] font-medium ${isSelected ? "text-[#FAF7F2]" : "text-[#8C5A3C]"}`}>
                      Free US Ship
                    </span>
                  ) : (
                    <span className={`text-xs ${isSelected ? "text-[#DDD6C8]" : "text-[#6B665D]"}`}>
                      {fmt.dimensions}
                    </span>
                  )}
                </div>
                <span className="mt-2 whitespace-nowrap font-serif text-2xl font-normal">
                  {formatShort(fmt.price)}
                  {currency !== "eur" && (
                    <span className={`ml-1.5 text-xs ${isSelected ? "text-[#B5AEA1]" : "text-[#6B665D]"}`}>
                      {currency.toUpperCase()}
                    </span>
                  )}
                </span>
                <span className={`mt-1 text-[11px] ${isSelected ? "text-[#DDD6C8]" : "text-[#5E5A51]"}`}>
                  {fmt.dimensions}
                </span>
                <span className={`mt-0.5 text-[11px] ${isSelected ? "text-[#B5AEA1]" : "text-[#6B665D]"}`}>
                  {fmt.imageDimensions}
                </span>
              </button>
            );
          })}
        </div>

        {formats.coleccion.disabled && formats.coleccion.disabledReason && (
          <p className="border-l-2 border-[#8C5A3C]/50 pl-3.5 py-1 text-xs leading-relaxed text-[#5E5A51]">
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

      {/* Total & Acciones de Compra Directa */}
      <div className="mt-6 pt-5 border-t border-[#DDD6C8] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs text-[#6B665D] block">
            {t(
              `Total (${currentFormat.dimensions} · sin enmarcar)`,
              `Total (${currentFormat.dimensions} · unframed archival print)`
            )}
          </span>
          <span className="whitespace-nowrap font-serif text-3xl font-normal text-[#161614]">
            {formatFull(unitPrice)}
            {currency !== "eur" && (
              <span className="ml-2 text-xs text-[#6B665D]">
                (€{unitPrice})
              </span>
            )}
          </span>
          <span className="mt-0.5 block text-xs font-medium text-[#8C5A3C]">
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
              className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#D5CDBA] bg-[#FAF7F2] px-7 py-3 text-xs font-medium text-[#161614] transition hover:border-[#161614]"
            >
              <span>{t("Edición agotada · Consultar prueba de artista →", "Sold Out · Inquire Artist Proof →")}</span>
            </Link>
          ) : PAGOS_ACTIVOS ? (
            <>
              <button
                type="button"
                disabled={checkingOut}
                onClick={handleBuyDirectly}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#161614] px-7 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] disabled:opacity-60 cursor-pointer"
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
                className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#D5CDBA] bg-[#FAF7F2] px-5 py-3 text-xs font-medium text-[#161614] transition hover:border-[#161614] cursor-pointer"
              >
                <span>{added ? t("En cesta ✓", "Added ✓") : t("+ Añadir a la cesta", "+ Add to Bag")}</span>
              </button>
            </>
          ) : (
            <Link
              href={`/contact?motivo=print&obra=${encodeURIComponent(photo.title)}&formato=${encodeURIComponent(`${currentFormat.name} (${currentFormat.dimensions} · ${formatFull(unitPrice)})`)}`}
              rel="nofollow"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#161614] px-7 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
            >
              <span>{t("Solicitar esta copia", "Request this print")}</span>
              <span>→</span>
            </Link>
          )}
        </div>
      </div>

      {/* Collector Guarantees */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#E7E0D3] pt-4 sm:grid-cols-3 text-xs text-[#6B665D]">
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
