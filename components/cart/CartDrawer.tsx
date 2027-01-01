"use client";

import { useState, useEffect, useMemo, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import {
  removeFromCart,
  updateQuantity,
  getCartSummary,
  clearCart,
  subscribeCart,
  getCartSnapshot,
  getCartServerSnapshot,
} from "@/lib/cart";

const CheckoutModal = dynamic(() => import("@/components/cart/CheckoutModal"), {
  ssr: false,
});
import {
  AndalusianMicroCenefa,
  AndalusianStarMark,
} from "@/components/ui/AndalusianMotif";
import { BASE_PRINT_FORMATS, formatPaperDimensions } from "@/data/formatos";
import { PAGOS_ACTIVOS } from "@/data/site-config";
import type { WorkTranslationEn } from "@/data/works-en";
import { useLanguage } from "@/lib/i18n";
import { useCurrency } from "@/lib/currency";
import { startExpressStripeCheckout } from "@/lib/express-checkout";
import {
  computeBundleSummary,
  FREE_INTL_SHIPPING_THRESHOLD_EUR,
} from "@/types/cart";

export default function CartDrawer() {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const { currency, formatShort, formatValue, convert } = useCurrency(lang);
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot, getCartServerSnapshot);
  const [isOpen, setIsOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [expressLoading, setExpressLoading] = useState(false);
  const [expressError, setExpressError] = useState("");
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [enWorks, setEnWorks] = useState<Record<string, WorkTranslationEn> | null>(null);

  useEffect(() => {
    if (!isEn || items.length === 0 || enWorks) return;
    let active = true;
    import("@/data/works-en").then((mod) => {
      if (active) setEnWorks(mod.WORKS_EN);
    });
    return () => {
      active = false;
    };
  }, [isEn, items.length, enWorks]);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    const handleDirectCheckout = () => {
      setIsOpen(true);
      setCheckoutOpen(true);
    };
    window.addEventListener("open-cart-drawer", handleOpen);
    window.addEventListener("open-checkout-direct", handleDirectCheckout);
    return () => {
      window.removeEventListener("open-cart-drawer", handleOpen);
      window.removeEventListener("open-checkout-direct", handleDirectCheckout);
    };
  }, []);

  useEffect(() => {
    if (isOpen || checkoutOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, checkoutOpen]);

  const { subtotal, totalItems } = useMemo(() => getCartSummary(items), [items]);
  const bundle = useMemo(() => computeBundleSummary(items), [items]);
  const qualifiesFreeUs = subtotal >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
  const remainingForFreeEur = Math.max(0, FREE_INTL_SHIPPING_THRESHOLD_EUR - subtotal);
  const displaySubtotal = convert(subtotal);
  const displayNet = convert(bundle.netSubtotal);
  const displayDiscount = bundle.hasBundleDiscount ? Math.max(0, displaySubtotal - displayNet) : 0;
  const displayShipping = isEn && !qualifiesFreeUs ? convert(29) : 0;
  const displayTotal = displayNet + displayShipping;

  const handleCheckoutSuccess = (orderId: string) => {
    setCheckoutOpen(false);
    setConfirmedOrderId(orderId);
  };

  const handleProceedCheckout = async () => {
    setExpressError("");
    if (PAGOS_ACTIVOS) {
      setExpressLoading(true);
      const res = await startExpressStripeCheckout({
        items,
        lang,
        currency,
        estimatedTotal: convert(bundle.netSubtotal),
      });
      setExpressLoading(false);
      if (res.redirected) return;
      if (res.error) {
        setExpressError(res.error);
        return;
      }
    }
    setCheckoutOpen(true);
  };

  return (
    <>
      {/* Slide-over Backdrop */}
      {isOpen && (
        <div
          role="presentation"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[100] bg-[#121210]/65 backdrop-blur-sm transition-opacity duration-300"
        />
      )}

      {/* Slide-over Panel */}
      <aside
        aria-label={t("Cesta de Colección Fine Art", "Fine Art Collector Bag")}
        aria-hidden={!isOpen}
        className={`fixed inset-y-0 right-0 z-[100] flex w-full max-w-md flex-col border-l border-[#DDD6C8] bg-[#F4F0E8] text-[#161614] shadow-[0_20px_70px_rgba(22,22,20,0.28)] transition-all duration-500 ease-out select-none ${
          isOpen
            ? "translate-x-0 visible"
            : "translate-x-full invisible pointer-events-none"
        }`}
      >
        {/* Drawer Header */}
        <header className="flex h-20 items-center justify-between px-6 sm:px-8">
          <div className="flex items-center gap-2.5">
            <AndalusianStarMark className="h-4 w-4 text-[#8C5A3C]" />
            <span className="font-serif text-xl font-normal text-[#161614]">
              {t("Tu selección", "Collector Bag")}
            </span>
            <span className="rounded-full border border-[#DDD6C8] bg-[#FAF7F2] px-2.5 py-0.5 text-xs font-medium text-[#8C5A3C]">
              {totalItems} {totalItems === 1 ? t("obra", "print") : t("obras", "prints")}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label={t("Cerrar cesta", "Close bag")}
            className="p-2 text-[#6B665D] transition hover:text-[#161614] cursor-pointer"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>
        <AndalusianMicroCenefa className="text-[#DDD6C8]" />

        {/* Confirmation Screen */}
        {confirmedOrderId ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center overflow-y-auto">
            <div className="mx-auto flex h-14 w-14 items-center justify-center border border-[#DDD6C8] bg-[#FAF7F2] text-[#8C5A3C]">
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="mt-5 font-serif text-2xl font-normal text-[#161614]">
              {t("Pedido registrado", "Order registered")}
            </h3>
            <p className="mt-2 text-xs text-[#6B665D]">
              {t("Referencia:", "Reference:")}{" "}
              <span className="font-semibold text-[#161614]">{confirmedOrderId}</span>
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[#5E5A51] font-light max-w-xs">
              {t(
                "Se ha enviado la solicitud a ",
                "Your order request has been sent to "
              )}
              <strong className="font-medium text-[#161614]">Javier Espinosa Martínez</strong>.{" "}
              {t(
                "Recibirás confirmación y seguimiento de laboratorio en menos de 24 horas.",
                "You will receive studio confirmation and insured tracking details within 24 hours."
              )}
            </p>

            <div className="mt-8 space-y-3 w-full">
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrderId(null);
                  setIsOpen(false);
                }}
                className="w-full bg-[#161614] py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] cursor-pointer"
              >
                {t("Volver a la galería", "Return to gallery")}
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          /* Empty State */
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center border border-[#DDD6C8] bg-[#FAF7F2] text-[#6B665D]">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <h3 className="mt-4 font-serif text-xl font-normal text-[#161614]">
              {t("Tu cesta está vacía", "Your bag is empty")}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#5E5A51] font-light max-w-xs">
              {t(
                "Elige la foto que más te guste y el tamaño. Si pasas de 210 € no pagas envío a Península, Europa ni EE. UU.",
                "Pick any print and size you like. Orders over $229 USD (€210) ship free in a tough protective tube."
              )}
            </p>
            <Link
              href="/prints"
              onClick={() => setIsOpen(false)}
              className="mt-6 inline-flex bg-[#161614] px-6 py-2.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
            >
              {t("Ver las láminas →", "See all prints →")}
            </Link>
          </div>
        ) : (
          /* Item List */
          <>
            <div className="border-b border-[#DDD6C8] bg-[#FAF7F2] px-6 py-3 sm:px-8 text-xs space-y-1">
              {bundle.hasBundleDiscount ? (
                <p className="font-medium text-emerald-700">
                  {t(
                    `Pack Coleccionista activo: ahorras ${formatValue(displayDiscount)} (−15 % automático en 2+ obras)`,
                    `Collector Set unlocked: saving ${formatValue(displayDiscount)} (15% off 2+ prints)`
                  )}
                </p>
              ) : (
                <p className="font-medium text-[#8C5A3C]">
                  {t(
                    "Añade 1 obra más (Díptico / Tríptico) y ahorra un 15 % automático",
                    "Add 1 more print (Diptych / Triptych) to unlock 15% off automatically"
                  )}
                </p>
              )}
              {qualifiesFreeUs ? (
                <p className="text-[#5E5A51]">
                  {t(
                    "Tu pedido incluye envío asegurado gratis en tubo rígido",
                    "Unlocked: FREE Insured Worldwide Air Shipping"
                  )}
                </p>
              ) : (
                <p className="text-[#6B665D]">
                  {t(
                    `Añade ${formatShort(remainingForFreeEur)} más para envío asegurado GRATIS (Península, UE y EE. UU.)`,
                    `Add ${formatShort(remainingForFreeEur)} more for FREE Insured Worldwide Shipping`
                  )}
                </p>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 space-y-4 no-scrollbar">
              {items.map((item) => {
                const displayTitle = isEn
                  ? enWorks?.[item.slug]?.title ?? enWorks?.[item.photoId]?.title ?? item.title
                  : item.title;
                const formatSpec = BASE_PRINT_FORMATS[item.format.id];
                const displayFormatName = isEn && formatSpec ? formatSpec.nameEn : item.format.name;
                const displayDims = formatPaperDimensions(item.format.dimensions, lang);

                return (
                  <div
                    key={item.id}
                    className="flex gap-4 border border-[#DDD6C8] bg-[#FAF7F2] p-4 transition hover:border-[#B5AEA1]"
                  >
                    <Link
                      href={`/portfolio/${item.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="relative h-20 shrink-0 overflow-hidden bg-white p-1 border border-[#DDD6C8]"
                    >
                      <Image
                        src={item.image}
                        alt={displayTitle}
                        width={item.width ?? 120}
                        height={item.height ?? 120}
                        sizes="120px"
                        className={
                          item.width && item.height
                            ? "block h-full w-auto"
                            : "block h-full w-auto max-w-[96px] object-contain"
                        }
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-serif text-base font-normal text-[#161614] truncate">
                            <Link
                              href={`/portfolio/${item.slug}`}
                              onClick={() => setIsOpen(false)}
                              className="hover:text-[#8C5A3C]"
                            >
                              {displayTitle}
                            </Link>
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={t(`Eliminar ${displayTitle} de la cesta`, `Remove ${displayTitle} from bag`)}
                            className="text-xs text-[#6B665D] hover:text-[#161614] transition cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>

                        <p className="mt-0.5 text-xs text-[#6B665D]">
                          {displayFormatName} · {displayDims}
                        </p>

                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <span className="text-[11px] text-[#5E5A51] border border-[#DDD6C8] bg-white px-1.5 py-0.5">
                            {t("Papel Fine Art", "Archival Paper")}
                          </span>
                          <span className="text-[11px] font-medium text-[#8C5A3C] border border-[#8C5A3C]/30 bg-[#8C5A3C]/5 px-1.5 py-0.5">
                            {t("Tubo rígido", "Rigid tube")}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-[#E7E0D3] pt-2">
                        <div className="flex items-center border border-[#D5CDBA] bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-2 py-0.5 text-xs text-[#5E5A51] hover:text-[#161614] transition cursor-pointer"
                            aria-label={t("Reducir cantidad", "Decrease quantity")}
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-medium text-[#161614]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="px-2 py-0.5 text-xs text-[#5E5A51] hover:text-[#161614] transition cursor-pointer"
                            aria-label={t("Aumentar cantidad", "Increase quantity")}
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right text-xs">
                          <span className="block font-semibold text-[#161614]">
                            {formatShort(item.totalPrice)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="border border-[#DDD6C8] bg-[#FAF7F2] p-4 text-xs text-[#5E5A51] space-y-1.5 font-light">
                <p>
                  {t(
                    "Ediciones limitadas numeradas sobre papel algodón Fine Art mate de archivo.",
                    "Numbered limited editions on matte archival cotton paper."
                  )}
                </p>
                <p>
                  {t(
                    "Impresión en 7–10 días laborables · Plazos orientativos con margen de aduanas (DUA). El IGIC aplicable en Canarias e impuestos/aranceles de importación en destino corren a cargo del cliente.",
                    "Printed in 7–10 business days · Indicative transit with customs buffer (10–20d Europe, 12–25d US). Applicable IGIC and destination taxes/duties are paid by the buyer."
                  )}
                </p>
                <p>
                  {t(
                    "14 días naturales de desistimiento desde la entrega (envío de devolución a cargo del comprador; reembolso con envío estándar de ida en 14 días máx.) y garantía legal de 3 años. ",
                    "14-calendar-day withdrawal right from delivery (buyer pays return shipping; refund including standard outbound shipping within 14 days max) and 3-year legal warranty. "
                  )}
                  <Link
                    href="/desistimiento"
                    onClick={() => setIsOpen(false)}
                    className="font-medium text-[#161614] underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#8C5A3C]"
                  >
                    {t("Desistir del contrato aquí", "Withdraw here")}
                  </Link>
                </p>
              </div>
            </div>

            {/* Drawer Footer & Checkout Action */}
            <footer className="border-t border-[#DDD6C8] bg-[#FAF7F2] p-6 sm:p-8 space-y-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between text-[#5E5A51]">
                  <span>{t("Subtotal de obra:", "Prints subtotal:")}</span>
                  <span>{formatValue(displaySubtotal, true)}</span>
                </div>
                {bundle.hasBundleDiscount && (
                  <div className="flex items-center justify-between font-medium text-emerald-700">
                    <span>{t("Pack Coleccionista (-15 %):", "Collector Set (-15%):")}</span>
                    <span>−{formatValue(displayDiscount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-[#5E5A51]">
                  <span>{t("Embalaje en tubo rígido:", "Rigid tube packaging:")}</span>
                  <span className="text-[#161614]">{t("Incluido", "Included")}</span>
                </div>
                <div className="flex items-center justify-between text-[#5E5A51]">
                  <span>{t("Envío asegurado:", "Insured shipping:")}</span>
                  <span className={qualifiesFreeUs ? "text-[#8C5A3C] font-semibold" : "text-[#161614]"}>
                    {qualifiesFreeUs
                      ? t("GRATIS", "FREE")
                      : isEn
                      ? formatValue(displayShipping)
                      : t("Según destino", "Calculated at checkout")}
                  </span>
                </div>
                <div className="border-t border-[#DDD6C8] pt-2.5 flex items-center justify-between text-sm">
                  <span className="text-[#161614] font-serif text-lg">{t("Total estimado:", "Estimated total:")}</span>
                  <div className="text-right">
                    <span className="text-base font-semibold text-[#161614]">
                      {formatValue(displayTotal, true)}
                    </span>
                    <span className="block text-[11px] text-[#8C5A3C]">
                      {bundle.hasBundleDiscount
                        ? t(
                            `Cobro seguro en ${currency.toUpperCase()} · −15 % Pack aplicado`,
                            `Billed in ${currency.toUpperCase()} · 15% Set discount applied`
                          )
                        : t(
                            `Pago seguro ${currency.toUpperCase()} · Acepta códigos promocionales`,
                            `Billed natively in ${currency.toUpperCase()} · Promo codes supported`
                          )}
                    </span>
                  </div>
                </div>
              </div>

              {expressError && (
                <div role="alert" className="border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
                  {expressError}
                </div>
              )}

              <p className="text-[11px] leading-relaxed text-[#6B665D]">
                {t(
                  "Envío desde Tenerife: fuera de Canarias, los impuestos (IVA) y la gestión de aduana se pagan al recibir.",
                  "Ships from the Canary Islands: outside the Canary Islands, local VAT/import taxes and customs clearance are paid upon delivery."
                )}
              </p>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  disabled={expressLoading}
                  onClick={handleProceedCheckout}
                  className="w-full bg-[#161614] py-3.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] disabled:opacity-60 cursor-pointer"
                >
                  {expressLoading
                    ? t("Abriendo Stripe...", "Opening Secure Checkout...")
                    : PAGOS_ACTIVOS
                    ? t("Pagar · Tarjeta / Apple Pay →", "Secure Checkout · Card / Apple Pay →")
                    : t("Tramitar Reserva →", "Request Print Order →")}
                </button>

                {PAGOS_ACTIVOS && !isEn && (
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="w-full py-1 text-xs text-[#5E5A51] underline underline-offset-4 hover:text-[#161614] transition cursor-pointer"
                  >
                    ¿Prefieres transferencia bancaria o factura?
                  </button>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => clearCart()}
                    className="text-xs text-[#6B665D] hover:text-red-700 transition cursor-pointer"
                  >
                    {t("Vaciar cesta", "Clear bag")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="text-xs text-[#6B665D] hover:text-[#161614] transition cursor-pointer"
                  >
                    {t("Seguir explorando", "Continue browsing")}
                  </button>
                </div>
              </div>
            </footer>
          </>
        )}
      </aside>

      {/* Checkout Modal (lazy mounted when opened to keep WORKS_EN off initial bundle) */}
      {checkoutOpen && (
        <CheckoutModal
          key={`open-${lang}`}
          items={items}
          subtotal={subtotal}
          isOpen={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          onSuccess={handleCheckoutSuccess}
        />
      )}
    </>
  );
}
