"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import type { Photo } from "@/types/photo";
import { getFormatsForPhoto, addToCart } from "@/lib/cart";
import { PAGOS_ACTIVOS } from "@/data/site-config";
import { FREE_INTL_SHIPPING_THRESHOLD_EUR, type PrintFormat } from "@/types/cart";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { AndalusianStarMark } from "@/components/ui/AndalusianMotif";
import { useCurrency } from "@/lib/currency";
import { getEditionAvailability } from "@/lib/photos";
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
  const [selectedFormatId, setSelectedFormatId] = useState<PrintFormat["id"]>(() =>
    formats.galeria.disabled ? "estudio" : "galeria"
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);

  if (!isOpen || typeof document === "undefined") return null;

  const isEn = lang === "en";
  const canonicalFormat = getFormatsForPhoto(rawPhoto, "es")[selectedFormatId];
  const currentFormat = formats[selectedFormatId];
  const unitPrice = currentFormat.price;
  const totalPrice = unitPrice * quantity;
  const qualifiesFreeUsShipping = totalPrice >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
  const edition = getEditionAvailability(rawPhoto);
  const shortPaper = rawPhoto.pricing?.paper.includes("Baritado")
    ? t("Papel Baritado 340g · ISO 9706", "Baryta Satin Paper 340g · ISO 9706")
    : t("Papel 100% Algodón 308g · ISO 9706", "100% Cotton Hahnemühle 308g · ISO 9706");

  const handleAdd = () => {
    if (edition.isSoldOut) return;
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
      quantity,
    });

    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 500);
  };

  const handleBuyNow = async () => {
    if (edition.isSoldOut) return;
    const cartItem = addToCart({
      photoId: rawPhoto.id,
      slug: rawPhoto.slug,
      title: rawPhoto.title,
      image: rawPhoto.image,
      width: rawPhoto.width,
      height: rawPhoto.height,
      category: rawPhoto.category,
      format: canonicalFormat,
      framed: false,
      quantity,
    });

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
    }

    onClose();
    window.dispatchEvent(new Event("open-checkout-direct"));
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/85 backdrop-blur-md"
    >
      <div className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl border border-[#C5A880]/30 bg-[#0E1012] shadow-2xl">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#151719] text-[#A39E93] hover:text-white transition cursor-pointer"
          aria-label={t("Cerrar configurador", "Close configurator")}
        >
          ✕
        </button>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 pt-5 pb-4 sm:px-8 sm:pt-7">
          {/* Header Preview */}
          <div className="flex items-start gap-3.5 border-b border-white/[0.08] pb-4 pr-10">
            <div className="relative h-16 sm:h-20 shrink-0 overflow-hidden rounded-lg bg-[#151618] border border-white/10 shadow-md">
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
              <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[#C5A880]">
                <AndalusianStarMark className="h-2.5 w-2.5 shrink-0 text-[#C5A880]" />
                <span className="truncate">
                  {t(
                    `Ed. Limitada (${edition.remaining}/${edition.total} disp.)`,
                    `Limited Ed. (${edition.remaining}/${edition.total} left)`
                  )}
                </span>
              </div>
              <h3 id="modal-title" className="mt-1 font-serif text-lg sm:text-xl font-light text-[#EBE7DF] truncate">
                {photo.title}
              </h3>
              <p className="mt-0.5 font-mono text-[10px] text-[#8E8A80]">
                {shortPaper}
              </p>
            </div>
          </div>

          {/* Format Selector */}
          <div className="mt-4 space-y-2.5">
            <label className="block font-mono text-[10px] uppercase tracking-[0.25em] text-[#C5A880]">
              {t("Seleccione Formato de Impresión:", "Choose Print Size:")}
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
                    className={`flex flex-col justify-between rounded-lg border p-3 text-left transition cursor-pointer ${
                      isDisabled
                        ? "cursor-not-allowed border-white/[0.04] bg-[#111214] opacity-45"
                        : isSelected
                        ? "border-[#C5A880] bg-[#C5A880]/15 text-[#EBE7DF] ring-1 ring-[#C5A880]"
                        : "border-white/[0.08] bg-[#151719] text-[#A39E93] hover:border-white/30 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[9px] uppercase tracking-wider text-[#C5A880]">
                        {fmt.name.replace("Formato ", "").replace(" Format", "")}{" "}
                        {isDisabled ? t("(No disp.)", "(N/A)") : ""}
                      </span>
                      {freeShipTag && (
                        <span className="rounded bg-[#C5A880]/20 px-1.5 py-0.5 font-mono text-[8px] uppercase text-[#E5D3B3]">
                          Free US Ship
                        </span>
                      )}
                    </div>
                    <span className="mt-1 whitespace-nowrap font-serif text-lg font-light text-[#EBE7DF]">
                      {formatShort(fmt.price)}
                    </span>
                    <span className="mt-0.5 font-mono text-[9px] text-[#A39E93]">
                      {fmt.dimensions}
                    </span>
                    <span className="mt-0.5 font-mono text-[8.5px] text-[#8E8A80]">
                      {fmt.imageDimensions}
                    </span>
                  </button>
                );
              })}
            </div>
            {formats.coleccion.disabled && (
              <p className="mt-2 rounded border border-[#C5A880]/30 bg-black/50 p-2.5 font-mono text-[10px] leading-relaxed text-[#E5D3B3]">
                {formats.coleccion.disabledReason}
              </p>
            )}
          </div>

          {/* Archival & Delivery Guarantee */}
          <div className="mt-4 rounded-lg border border-white/[0.08] bg-[#151719] p-3 text-xs space-y-1">
            <p className="font-medium text-[#EBE7DF]">
              {isEn
                ? qualifiesFreeUsShipping
                  ? "✓ Includes FREE Insured Air Shipping (12–20 business days)"
                  : `Insured Air Shipping (${formatShort(29)}) · Free over ${formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR)}`
                : `Impresión Fine Art sin enmarcar · Envío gratis Canarias y +${formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR)}`}
            </p>
            <p className="text-[11px] text-[#8E8A80] font-light leading-relaxed">
              {t(
                "Impresa y firmada a mano en 7–10 días laborables con Certificado de Autenticidad numerado y reposición gratuita por daño en tránsito.",
                "Printed & hand-signed in 7–10 business days with signed Certificate of Authenticity, 30-day returns & 100% free replacement if damaged in transit."
              )}
            </p>
          </div>
        </div>

        {/* Sticky Quantity & CTA Footer (Always visible on Mobile!) */}
        <div className="shrink-0 border-t border-white/[0.1] bg-[#0B0C0E] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#8E8A80]">
                {t("Cant.:", "Qty:")}
              </span>
              <div className="flex items-center rounded border border-white/10 bg-[#151719]">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-2.5 py-1 font-mono text-xs text-[#8E8A80] hover:text-white cursor-pointer"
                  aria-label={t("Reducir cantidad", "Decrease quantity")}
                >
                  -
                </button>
                <span className="px-2 font-mono text-xs text-[#EBE7DF]">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-2.5 py-1 font-mono text-xs text-[#8E8A80] hover:text-white cursor-pointer"
                  aria-label={t("Aumentar cantidad", "Increase quantity")}
                >
                  +
                </button>
              </div>
            </div>

            <div className="text-right">
              <span className="font-mono text-[9px] uppercase tracking-wider text-[#8E8A80] block">
                {t("Total Selección", "Total")}
              </span>
              <span className="whitespace-nowrap font-serif text-2xl font-light text-[#EBE7DF]">
                {formatFull(totalPrice)}
              </span>
            </div>
          </div>

          <div className="mt-3.5 flex flex-col gap-2">
            {PAGOS_ACTIVOS ? (
              <>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={checkingOut}
                    onClick={handleBuyNow}
                    className="w-full rounded-lg border border-[#C5A880] bg-[#C5A880] py-3 font-mono text-xs uppercase tracking-[0.18em] text-[#0B0C0E] font-semibold transition hover:bg-white hover:border-white disabled:opacity-60 cursor-pointer"
                  >
                    {checkingOut
                      ? t("Abriendo pago seguro...", "Opening Checkout...")
                      : t("Comprar ahora →", "Buy Now · Card / Apple Pay →")}
                  </button>
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={added || checkingOut}
                    className="w-full rounded-lg border border-white/20 bg-[#151719] py-3 font-mono text-xs uppercase tracking-[0.18em] text-[#EBE7DF] font-medium transition hover:border-[#C5A880] hover:text-white disabled:opacity-50 cursor-pointer"
                  >
                    {added
                      ? t("✓ En la Cesta", "✓ Added to Bag")
                      : t("+ Añadir a Cesta", "+ Add to Bag")}
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5 text-[10px] font-mono text-[#8E8A80]">
                  <span>{t("Pago cifrado Stripe · Apple Pay · Tarjeta", "Stripe SSL · Apple Pay · Google Pay · Card")}</span>
                  <Link
                    href={`/contact?motivo=print&obra=${encodeURIComponent(photo.title)}&formato=${encodeURIComponent(`${currentFormat.name} (${currentFormat.dimensions})`)}`}
                    onClick={onClose}
                    className="text-[#C5A880] underline underline-offset-2 hover:text-white shrink-0"
                  >
                    {t("¿Medida especial?", "Custom size?")}
                  </Link>
                </div>
              </>
            ) : (
              <Link
                href={`/contact?motivo=print&obra=${encodeURIComponent(photo.title)}&formato=${encodeURIComponent(`${currentFormat.name} (${currentFormat.dimensions} · ${formatFull(unitPrice)})`)}`}
                onClick={onClose}
                className="w-full rounded-lg border border-[#C5A880] bg-[#C5A880] py-3 text-center font-mono text-xs uppercase tracking-[0.2em] text-[#0B0C0E] font-semibold transition hover:bg-white hover:border-white"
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
