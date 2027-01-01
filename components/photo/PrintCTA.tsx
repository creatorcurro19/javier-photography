"use client";

import { useState } from "react";
import Link from "@/components/ui/LocalizedLink";
import { AndalusianCornerOrnaments } from "@/components/ui/AndalusianMotif";
import { PAGOS_ACTIVOS } from "@/data/site-config";
import type { Photo } from "@/types/photo";
import { getFormatsForPhoto, addToCart } from "@/lib/cart";
import {
  FREE_INTL_SHIPPING_THRESHOLD_EUR,
  getFirstDisabledFormatReason,
  getHighestEnabledFormatId,
  type PrintFormat,
} from "@/types/cart";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { useCurrency } from "@/lib/currency";
import { formatEditionLabel, getEditionAvailability } from "@/lib/edition";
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
  const rawSelectedFormatId = controlledFormatId ?? internalFormatId;
  const selectedFormatId = formats[rawSelectedFormatId].disabled
    ? getHighestEnabledFormatId(formats)
    : rawSelectedFormatId;
  const setSelectedFormatId = (id: PrintFormat["id"]) => {
    if (formats[id].disabled) return;
    setInternalFormatId(id);
    onSelectFormat?.(id);
  };
  const [added, setAdded] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [buyError, setBuyError] = useState("");

  const currentFormat = formats[selectedFormatId];
  const disabledFormatReason = getFirstDisabledFormatReason(formats);
  const unitPrice = currentFormat.price;
  const qualifiesFreeUs = unitPrice >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
  const edition = getEditionAvailability(rawPhoto);

  const handleAddToCart = () => {
    if (edition.isSoldOut || currentFormat.disabled) return;
    setBuyError("");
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
    if (edition.isSoldOut || currentFormat.disabled) return;
    setBuyError("");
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
      setCheckingOut(true);
      const res = await startExpressStripeCheckout({
        items: [cartItem],
        lang,
        currency,
        estimatedTotal: convert(unitPrice),
      });
      setCheckingOut(false);
      if (res.redirected) return;
      if (res.error) {
        setBuyError(res.error);
        return;
      }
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
                "No vendo fotos de carreras en abierto para no pasar por encima de pilotos, equipos y patrocinadores. Si corres en ese coche, estás en la asistencia o eres de prensa, escríbeme con el dorsal y te paso el archivo en grande o una copia impresa.",
                "I don't sell rally photos openly to the public out of respect for drivers, teams, and sponsors. If you drive the car, work in the service crew, or cover the race for press, write with the car number for a full-size file or print."
              )
            : isExhibitionOnly
              ? t(
                  "Esta foto está aquí para verla en la web, pero no la tengo puesta en venta.",
                  "This photograph is part of my portfolio on the site and isn't up for sale."
                )
              : t(
                  "Esta foto no está en la tienda directa, pero si te interesa en papel o para publicarla, escríbeme y lo vemos.",
                  "This photo isn't in the direct shop, though if you'd like a print or want to publish it, write to me directly."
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
                  ? t("Ver otras fotos que sí están en venta", "See photos available as prints")
                  : t("Trato directo conmigo", "Direct inquiry")}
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
                    ? t("Solicitar como piloto o prensa →", "Request as driver or press →")
                    : t("Escribirme por esta foto →", "Write about this photo →")}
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
              ? formatEditionLabel(edition, lang)
              : `${formatEditionLabel(edition, lang)} · ${t("Papel algodón mate", "Matte archival cotton paper")}`}
          </p>
          <h2
            id="print-heading"
            className="mt-1 font-serif text-3xl font-normal text-[#161614]"
          >
            {PAGOS_ACTIVOS
              ? t("Llévatela en papel", "Get this in print")
              : t("Pedir esta copia", "Request this print")}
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
                  {isDisabled ? t("No disponible", "Unavailable") : formatShort(fmt.price)}
                  {!isDisabled && currency !== "eur" && (
                    <span className={`ml-1.5 text-xs ${isSelected ? "text-[#B5AEA1]" : "text-[#6B665D]"}`}>
                      {currency.toUpperCase()}
                    </span>
                  )}
                </span>
                <span className={`mt-1 text-[11px] ${isSelected ? "text-[#DDD6C8]" : "text-[#5E5A51]"}`}>
                  {isDisabled ? t("Supera el formato máximo", "Exceeds max format") : fmt.dimensions}
                </span>
                {!isDisabled && (
                  <span className={`mt-0.5 text-[11px] ${isSelected ? "text-[#B5AEA1]" : "text-[#6B665D]"}`}>
                    {fmt.imageDimensions}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {disabledFormatReason && (
          <p className="border-l-2 border-[#8C5A3C]/50 pl-3.5 py-1 text-xs leading-relaxed text-[#5E5A51]">
            {disabledFormatReason}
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
      {buyError && (
        <div role="alert" className="mt-4 border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-800">
          {buyError}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#E7E0D3] pt-4 sm:grid-cols-3 text-xs text-[#6B665D]">
        <p>
          {t(
            "Fuera de Canarias, los impuestos (IVA) y la gestión de aduana se pagan al recibir.",
            "Outside the Canary Islands, local VAT/import taxes and customs clearance are paid upon delivery."
          )}
        </p>
        <p>
          {t(
            "14 días para desistir (devolución a cargo del comprador) · Garantía legal de 3 años. ",
            "14-day withdrawal right (buyer pays return shipping) · 3-year legal warranty. "
          )}
          <Link
            href="/desistimiento"
            className="underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#161614]"
          >
            {t("Desistir aquí", "Withdraw here")}
          </Link>
        </p>
        <p>
          {isEn
            ? "Uncropped print with white archival borders · Ships unframed in rigid tube"
            : "Sin recortar la imagen · Margen blanco perimetral listo para enmarcar"}
        </p>
      </div>
    </section>
  );
}
