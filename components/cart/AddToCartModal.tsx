"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import type { Photo } from "@/types/photo";
import { getFormatsForPhoto, addToCart } from "@/lib/cart";
import { PAGOS_ACTIVOS } from "@/data/site-config";
import {
  FREE_INTL_SHIPPING_THRESHOLD_EUR,
  getFirstDisabledFormatReason,
  getHighestEnabledFormatId,
  type PrintFormat,
} from "@/types/cart";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { AndalusianStarMark } from "@/components/ui/AndalusianMotif";
import { useCurrency } from "@/lib/currency";
import { formatEditionLabel, getEditionAvailability } from "@/lib/edition";
import { startExpressStripeCheckout } from "@/lib/express-checkout";

interface AddToCartModalProps {
  photo: Photo;
  isOpen: boolean;
  onClose: () => void;
}

export default function AddToCartModal({
  photo: rawPhoto,
  isOpen,
  onClose,
}: AddToCartModalProps) {
  const { lang, t } = useLanguage();
  const { currency, formatFull, formatShort, convert } = useCurrency(lang);
  const photo = getLocalizedPhoto(rawPhoto, lang);
  const formats = getFormatsForPhoto(rawPhoto, lang);
  const [rawSelectedFormatId, setSelectedFormatId] = useState<PrintFormat["id"]>("estudio");
  const selectedFormatId = formats[rawSelectedFormatId].disabled
    ? getHighestEnabledFormatId(formats)
    : rawSelectedFormatId;
  const disabledFormatReason = getFirstDisabledFormatReason(formats);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [buyError, setBuyError] = useState("");

  if (!isOpen || typeof document === "undefined") return null;

  const isEn = lang === "en";
  const canonicalFormat = getFormatsForPhoto(rawPhoto, "es")[selectedFormatId];
  const currentFormat = formats[selectedFormatId];
  const edition = getEditionAvailability(rawPhoto);
  const maxQty = Math.min(10, Math.max(1, edition.remaining));
  const clampedQty = Math.min(quantity, maxQty);
  const unitPrice = currentFormat.price;
  const totalPrice = unitPrice * clampedQty;
  const qualifiesFreeUsShipping = totalPrice >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
  const shortPaper = t("Papel algodón Fine Art mate · Archivo", "Matte Archival Cotton Paper");

  const handleAdd = () => {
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
      format: canonicalFormat,
      framed: false,
      quantity: clampedQty,
    });

    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 500);
  };

  const handleBuyNow = async () => {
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
        format: canonicalFormat,
        framed: false,
        quantity: clampedQty,
      },
      { openDrawer: false }
    );

    if (PAGOS_ACTIVOS) {
      setCheckingOut(true);
      const result = await startExpressStripeCheckout({
        items: [cartItem],
        lang,
        currency,
        estimatedTotal: convert(totalPrice),
      });
      setCheckingOut(false);
      if (result.redirected) return;
      if (result.error) {
        setBuyError(result.error);
        return;
      }
    }

    onClose();
    window.dispatchEvent(new Event("open-checkout-direct"));
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#121210]/70 backdrop-blur-md"
    >
      <div className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl sm:rounded-xl border border-[#DDD6C8] bg-[#F4F0E8] text-[#161614] shadow-2xl">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD6C8] bg-[#FAF7F2] text-[#6B665D] hover:text-[#161614] hover:border-[#161614] transition cursor-pointer"
          aria-label={t("Cerrar configurador", "Close configurator")}
        >
          ✕
        </button>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 pt-5 pb-4 sm:px-8 sm:pt-7">
          {/* Header Preview */}
          <div className="flex items-start gap-3.5 border-b border-[#DDD6C8] pb-4 pr-10">
            <div className="relative h-16 sm:h-20 shrink-0 overflow-hidden bg-white p-1 border border-[#DDD6C8] shadow-sm">
              <Image
                src={photo.image}
                alt={photo.alt}
                width={rawPhoto.width}
                height={rawPhoto.height}
                sizes="120px"
                quality={75}
                className="block h-full w-auto"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#8C5A3C]">
                <AndalusianStarMark className="h-3 w-3 shrink-0 text-[#8C5A3C]" />
                <span className="truncate">
                  {formatEditionLabel(edition, lang, "compact")}
                </span>
              </div>
              <h3 id="modal-title" className="mt-1 font-serif text-xl sm:text-2xl font-normal text-[#161614] truncate">
                {photo.title}
              </h3>
              <p className="mt-0.5 text-xs text-[#6B665D]">
                {shortPaper}
              </p>
            </div>
          </div>

          {/* Format Selector */}
          <div className="mt-4 space-y-2.5">
            <label className="block text-xs font-medium text-[#5E5A51]">
              {t("Elige formato de impresión:", "Choose print size:")}
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(Object.keys(formats) as Array<PrintFormat["id"]>).map((fmtKey) => {
                const fmt = formats[fmtKey];
                const isSelected = selectedFormatId === fmtKey;
                const isDisabled = Boolean(fmt.disabled);
                const freeShipTag =
                  isEn && fmt.price >= FREE_INTL_SHIPPING_THRESHOLD_EUR && !isDisabled;

                return (
                  <button
                    key={fmtKey}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => !isDisabled && setSelectedFormatId(fmtKey)}
                    className={`flex flex-col justify-between border p-3 text-left transition cursor-pointer ${
                      isDisabled
                        ? "cursor-not-allowed border-[#E7E0D3] bg-[#F4F0E8] text-[#A9A296] opacity-55"
                        : isSelected
                        ? "border-[#161614] bg-[#161614] text-[#FAF7F2]"
                        : "border-[#DDD6C8] bg-[#FAF7F2] text-[#161614] hover:border-[#161614]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[11px] font-medium ${
                          isSelected ? "text-[#E2B99C]" : "text-[#8C5A3C]"
                        }`}
                      >
                        {fmt.name.replace("Formato ", "").replace(" Format", "")}{" "}
                        {isDisabled ? t("(No disp.)", "(N/A)") : ""}
                      </span>
                      {freeShipTag && (
                        <span
                          className={`px-1.5 py-0.5 text-[9px] font-medium ${
                            isSelected
                              ? "bg-white/15 text-[#FAF7F2]"
                              : "bg-[#8C5A3C]/10 text-[#8C5A3C]"
                          }`}
                        >
                          Free Ship
                        </span>
                      )}
                    </div>
                    <span className="mt-1 whitespace-nowrap font-serif text-xl font-normal">
                      {isDisabled ? t("No disp.", "N/A") : formatShort(fmt.price)}
                    </span>
                    <span
                      className={`mt-0.5 text-[11px] ${
                        isSelected ? "text-[#DDD6C8]" : "text-[#5E5A51]"
                      }`}
                    >
                      {isDisabled ? t("Supera el máx.", "Exceeds max") : fmt.dimensions}
                    </span>
                    {!isDisabled && (
                      <span
                        className={`mt-0.5 text-[10px] ${
                          isSelected ? "text-[#B5AEA1]" : "text-[#6B665D]"
                        }`}
                      >
                        {fmt.imageDimensions}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {disabledFormatReason && (
              <p className="mt-2 border border-[#DDD6C8] bg-[#FAF7F2] p-2.5 text-xs leading-relaxed text-[#5E5A51]">
                {disabledFormatReason}
              </p>
            )}
          </div>

          {/* Archival & Delivery Guarantee */}
          <div className="mt-4 border border-[#DDD6C8] bg-[#FAF7F2] p-3 text-xs space-y-1">
            <p className="font-medium text-[#161614]">
              {isEn
                ? qualifiesFreeUsShipping
                  ? "✓ Includes FREE Insured Air Shipping (12–25 business days indicative)"
                  : `Insured Air Shipping (${formatShort(29)}) · Free over ${formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR)}`
                : `Impresión Fine Art sin enmarcar · Envío gratis Canarias y +${formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR)}`}
            </p>
            <p className="text-[11px] text-[#5E5A51] font-light leading-relaxed">
              {t(
                "Fuera de Canarias, los impuestos (IVA) y la gestión de aduana se pagan al recibir. Impresa bajo pedido en 7–10 días laborables sobre papel algodón mate. Tienes 14 días naturales de desistimiento desde la entrega (devolución a cargo del comprador) y garantía legal de 3 años.",
                "Outside the Canary Islands, local VAT/import taxes and customs clearance are paid upon delivery. Printed to order in 7–10 business days on matte cotton paper. 14-calendar-day withdrawal right (buyer pays return shipping) and 3-year legal warranty."
              )}
            </p>
          </div>
        </div>

        {/* Sticky Quantity & CTA Footer */}
        <div className="shrink-0 border-t border-[#DDD6C8] bg-[#FAF7F2] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-5">
          {!edition.isSoldOut && (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#6B665D]">
                  {t("Cantidad:", "Qty:")}
                </span>
                <div className="flex items-center border border-[#D5CDBA] bg-white">
                  <button
                    type="button"
                    disabled={clampedQty <= 1}
                    onClick={() => {
                      setBuyError("");
                      setQuantity(Math.max(1, clampedQty - 1));
                    }}
                    className="px-2.5 py-1 text-xs text-[#5E5A51] hover:text-[#161614] disabled:opacity-40 cursor-pointer"
                    aria-label={t("Reducir cantidad", "Decrease quantity")}
                  >
                    -
                  </button>
                  <span className="px-2 text-xs font-medium text-[#161614]">{clampedQty}</span>
                  <button
                    type="button"
                    disabled={clampedQty >= maxQty}
                    onClick={() => {
                      setBuyError("");
                      setQuantity(Math.min(maxQty, clampedQty + 1));
                    }}
                    className="px-2.5 py-1 text-xs text-[#5E5A51] hover:text-[#161614] disabled:opacity-40 cursor-pointer"
                    aria-label={t("Aumentar cantidad", "Increase quantity")}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[11px] text-[#6B665D] block">
                  {t("Total selección", "Total")}
                </span>
                <span className="whitespace-nowrap font-serif text-2xl font-normal text-[#161614]">
                  {formatFull(totalPrice)}
                </span>
              </div>
            </div>
          )}

          {buyError && (
            <div role="alert" className="mt-3 border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
              {buyError}
            </div>
          )}

          <div className="mt-3.5 flex flex-col gap-2">
            {edition.isSoldOut ? (
              <Link
                href={`/contact?motivo=print&obra=${encodeURIComponent(photo.title)}`}
                rel="nofollow"
                onClick={onClose}
                className="w-full border border-[#D5CDBA] bg-white py-3 text-center text-xs font-medium text-[#161614] transition hover:border-[#161614]"
              >
                {t("Edición agotada · Consultar prueba de artista →", "Sold out · Inquire artist proof →")}
              </Link>
            ) : PAGOS_ACTIVOS ? (
              <>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={checkingOut}
                    onClick={handleBuyNow}
                    className="w-full bg-[#161614] py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] disabled:opacity-60 cursor-pointer"
                  >
                    {checkingOut
                      ? t("Abriendo pago seguro...", "Opening Checkout...")
                      : t("Comprar ahora →", "Buy Now · Card / Apple Pay →")}
                  </button>
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={added || checkingOut}
                    className="w-full border border-[#D5CDBA] bg-white py-3 text-xs font-medium text-[#161614] transition hover:border-[#161614] disabled:opacity-50 cursor-pointer"
                  >
                    {added
                      ? t("✓ En la cesta", "✓ Added to bag")
                      : t("+ Añadir a la cesta", "+ Add to bag")}
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] text-[#6B665D]">
                  <span>{t("Pago cifrado Stripe · Apple Pay · Tarjeta", "Stripe SSL · Apple Pay · Google Pay · Card")}</span>
                  <Link
                    href={`/contact?motivo=print&obra=${encodeURIComponent(photo.title)}&formato=${encodeURIComponent(`${currentFormat.name} (${currentFormat.dimensions})`)}`}
                    rel="nofollow"
                    onClick={onClose}
                    className="font-medium text-[#8C5A3C] underline underline-offset-2 hover:text-[#161614] shrink-0"
                  >
                    {t("¿Medida especial?", "Custom size?")}
                  </Link>
                </div>
              </>
            ) : (
              <Link
                href={`/contact?motivo=print&obra=${encodeURIComponent(photo.title)}&formato=${encodeURIComponent(`${currentFormat.name} (${currentFormat.dimensions} · ${formatFull(unitPrice)})`)}`}
                rel="nofollow"
                onClick={onClose}
                className="w-full bg-[#161614] py-3 text-center text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
              >
                {t("Solicitar esta copia →", "Request this print →")}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
