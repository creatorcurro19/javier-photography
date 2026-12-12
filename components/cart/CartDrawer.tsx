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
  const { currency, formatFull, formatShort, convert } = useCurrency(lang);
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot, getCartServerSnapshot);
  const [isOpen, setIsOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [expressLoading, setExpressLoading] = useState(false);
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

  const handleCheckoutSuccess = (orderId: string) => {
    setCheckoutOpen(false);
    setConfirmedOrderId(orderId);
  };

  const handleProceedCheckout = async () => {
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
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm transition-opacity duration-300"
        />
      )}

      {/* Slide-over Panel */}
      <aside
        aria-label={t("Cesta de Colección Fine Art", "Fine Art Collector Bag")}
        aria-hidden={!isOpen}
        className={`fixed inset-y-0 right-0 z-[100] flex w-full max-w-md flex-col border-l border-white/[0.08] bg-[#0B0C0E] shadow-[0_20px_70px_rgba(0,0,0,0.9)] transition-all duration-500 ease-out select-none ${
          isOpen
            ? "translate-x-0 visible"
            : "translate-x-full invisible pointer-events-none"
        }`}
      >
        {/* Drawer Header */}
        <header className="flex h-20 items-center justify-between px-6 sm:px-8">
          <div className="flex items-center gap-3">
            <AndalusianStarMark className="h-4 w-4 text-[#C5A880]/75" />
            <span className="font-serif text-lg font-light text-[#EBE7DF]">
              {t("Cesta de Colección", "Collector Bag")}
            </span>
            <span className="rounded-full border border-[#C5A880]/30 bg-[#151618] px-2.5 py-0.5 font-mono text-[10px] text-[#C5A880]">
              {totalItems} {totalItems === 1 ? t("obra", "print") : t("obras", "prints")}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label={t("Cerrar cesta", "Close bag")}
            className="p-2 text-[#8E8A80] transition hover:text-white cursor-pointer"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>
        <AndalusianMicroCenefa className="text-[#C5A880]/35" />

        {/* Confirmation Screen */}
        {confirmedOrderId ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center overflow-y-auto">
            <div className="mx-auto flex h-14 w-14 items-center justify-center border border-white/20 bg-white/5 text-[#EBE7DF]">
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="mt-5 font-serif text-2xl font-light text-[#EBE7DF]">
              {t("Pedido Registrado", "Order Registered")}
            </h3>
            <p className="mt-2 font-mono text-xs uppercase tracking-widest text-[#8E8A80]">
              {t("Referencia:", "Reference:")} <span className="text-[#EBE7DF] font-semibold">{confirmedOrderId}</span>
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[#8E8A80] font-light max-w-xs">
              {t(
                "Se ha enviado la solicitud a ",
                "Your order request has been sent to "
              )}
              <strong className="text-[#EBE7DF]">Javier Espinosa Martínez</strong>.{" "}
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
                className="w-full border border-[#EBE7DF] bg-[#EBE7DF] py-3 font-mono text-xs uppercase tracking-[0.25em] text-[#0B0C0E] font-medium transition hover:bg-transparent hover:text-white cursor-pointer"
              >
                {t("Volver a la Galería", "Return to Gallery")}
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          /* Empty State */
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center border border-white/10 bg-[#151618] text-[#8E8A80]">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <h3 className="mt-4 font-serif text-xl font-light text-[#EBE7DF]">
              {t("Tu cesta está vacía", "Your bag is empty")}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#8E8A80] font-light max-w-xs">
              {t(
                "Selecciona una obra en el catálogo para encargar ediciones limitadas en papel Fine Art profesional de archivo.",
                "Choose a limited-edition artwork on professional archival Fine Art paper. Free insured US shipping on orders over $240 USD."
              )}
            </p>
            <Link
              href="/prints"
              onClick={() => setIsOpen(false)}
              className="mt-6 inline-flex border border-[#C5A880] bg-[#C5A880] px-6 py-2.5 font-mono text-xs uppercase tracking-[0.22em] text-[#0B0C0E] font-semibold transition hover:bg-white hover:border-white"
            >
              {t("Explorar Copias Fine Art →", "Shop Limited Prints →")}
            </Link>
          </div>
        ) : (
          /* Item List */
          <>
            {/* Free Insured Shipping + Collector Set (-15%) Progress Bar */}
            <div className="border-b border-white/[0.08] bg-[#151618]/80 px-6 py-3 sm:px-8 font-mono text-[10px] space-y-1.5">
              {bundle.hasBundleDiscount ? (
                <p className="text-emerald-300">
                  {t(
                    `Pack Coleccionista activo: ahorras ${formatShort(bundle.discountEur)} (-15 % automático en 2+ obras)`,
                    `Collector Set unlocked: saving ${formatShort(bundle.discountEur)} (15% off 2+ prints)`
                  )}
                </p>
              ) : (
                <p className="text-[#E5D3B3]">
                  {t(
                    "Añade 1 obra más (Díptico / Tríptico) y ahorra un 15 % automático",
                    "Add 1 more print (Diptych / Triptych) to unlock 15% off automatically"
                  )}
                </p>
              )}
              {qualifiesFreeUs ? (
                <p className="text-[#C5A880]">
                  {t(
                    "Tu pedido incluye envío asegurado gratis en tubo rígido",
                    "Unlocked: FREE Insured Worldwide Air Shipping"
                  )}
                </p>
              ) : (
                <p className="text-[#A39E93]">
                  {t(
                    `Añade ${formatShort(remainingForFreeEur)} más para envío asegurado GRATIS (Península, UE y EE. UU.)`,
                    `Add ${formatShort(remainingForFreeEur)} more for FREE Insured Worldwide Shipping`
                  )}
                </p>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 space-y-5 no-scrollbar">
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
                    className="flex gap-4 border border-white/[0.06] bg-[#151618]/70 p-4 transition hover:border-white/20"
                  >
                    {/* Thumbnail */}
                    <Link
                      href={`/portfolio/${item.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="relative h-20 shrink-0 overflow-hidden bg-[#0B0C0E] border border-white/10"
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

                    {/* Details */}
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-serif text-sm font-light text-[#EBE7DF] truncate">
                            <Link
                              href={`/portfolio/${item.slug}`}
                              onClick={() => setIsOpen(false)}
                              className="hover:underline underline-offset-4"
                            >
                              {displayTitle}
                            </Link>
                          </h4>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={t(`Eliminar ${displayTitle} de la cesta`, `Remove ${displayTitle} from bag`)}
                            className="text-xs text-[#8E8A80] hover:text-white transition cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>

                        <p className="mt-1 font-mono text-[10px] text-[#8E8A80]">
                          {displayFormatName} · {displayDims}
                        </p>

                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <span className="font-mono text-[9px] uppercase tracking-wider text-[#8E8A80] border border-white/[0.06] bg-black/40 px-1.5 py-0.5">
                            {t("Papel Fine Art", "Archival Paper")}
                          </span>
                          <span className="font-mono text-[9px] uppercase tracking-wider text-[#C5A880] border border-[#C5A880]/25 bg-black/40 px-1.5 py-0.5">
                            {t("Tubo rígido", "Rigid tube")}
                          </span>
                        </div>
                      </div>

                      {/* Quantity & Line Total */}
                      <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2">
                        <div className="flex items-center border border-white/10 bg-[#0B0C0E]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-2 py-0.5 font-mono text-xs text-[#8E8A80] hover:text-white transition cursor-pointer"
                            aria-label={t("Reducir cantidad", "Decrease quantity")}
                          >
                            -
                          </button>
                          <span className="px-2 font-mono text-xs text-[#EBE7DF]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="px-2 py-0.5 font-mono text-xs text-[#8E8A80] hover:text-white transition cursor-pointer"
                            aria-label={t("Aumentar cantidad", "Increase quantity")}
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right font-mono text-xs">
                          <span className="block font-semibold text-[#EBE7DF]">
                            {formatShort(item.totalPrice)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Archival Guarantees */}
              <div className="border border-white/[0.06] bg-[#151618]/30 p-4 text-[11px] text-[#8E8A80] space-y-1.5 font-light">
                <p>
                  {t(
                    "Ediciones limitadas numeradas sobre papel Fine Art profesional de archivo.",
                    "Numbered limited editions on professional archival Fine Art paper."
                  )}
                </p>
                <p>
                  {t(
                    "Impresión en 7–10 días laborables · Envío asegurado con tracking.",
                    "Printed in 7–10 business days · Tracked US air delivery (12–20 days)."
                  )}
                </p>
                <p>
                  {t(
                    "Reposición 100% gratuita ante cualquier daño en tránsito.",
                    "100% free replacement if damaged in transit · 30-day returns."
                  )}
                </p>
              </div>
            </div>

            {/* Drawer Footer & Checkout Action */}
            <footer className="border-t border-white/[0.08] bg-[#151618] p-6 sm:p-8 space-y-4">
              <div className="space-y-1.5 text-xs font-mono">
                <div className="flex items-center justify-between text-[#8E8A80]">
                  <span>{t("Subtotal de obra:", "Prints subtotal:")}</span>
                  <span>{formatFull(subtotal)}</span>
                </div>
                {bundle.hasBundleDiscount && (
                  <div className="flex items-center justify-between text-emerald-300">
                    <span>{t("Pack Coleccionista (-15 %):", "Collector Set (-15%):")}</span>
                    <span>−{formatShort(bundle.discountEur)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-[#8E8A80]">
                  <span>{t("Embalaje en tubo rígido:", "Rigid tube packaging:")}</span>
                  <span className="text-[#EBE7DF]">{t("Incluido", "Included")}</span>
                </div>
                <div className="flex items-center justify-between text-[#8E8A80]">
                  <span>{t("Envío asegurado:", "Insured shipping:")}</span>
                  <span className={qualifiesFreeUs ? "text-[#C5A880] font-semibold" : "text-white/70"}>
                    {qualifiesFreeUs
                      ? t("GRATIS", "FREE")
                      : isEn
                      ? formatShort(29)
                      : t("Según destino", "Calculated at checkout")}
                  </span>
                </div>
                <div className="border-t border-white/[0.08] pt-2 flex items-center justify-between text-sm">
                  <span className="text-[#EBE7DF] uppercase tracking-wider font-serif">{t("Total estimado:", "Estimated total:")}</span>
                  <div className="text-right">
                    <span className="text-base font-semibold text-[#EBE7DF]">
                      {formatFull(
                        bundle.netSubtotal + (isEn && !qualifiesFreeUs ? 29 : 0)
                      )}
                    </span>
                    <span className="block font-mono text-[10px] text-[#C5A880]">
                      {bundle.hasBundleDiscount
                        ? t(
                            `Cobro seguro en ${currency.toUpperCase()} · -15 % Pack aplicado`,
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

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  disabled={expressLoading}
                  onClick={handleProceedCheckout}
                  className="w-full rounded border border-[#C5A880] bg-[#C5A880] py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-[#0B0C0E] font-semibold transition hover:bg-white hover:border-white disabled:opacity-60 cursor-pointer"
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
                    className="w-full py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A39E93] underline underline-offset-4 hover:text-[#EBE7DF] transition cursor-pointer"
                  >
                    ¿Prefieres transferencia bancaria o factura?
                  </button>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => clearCart()}
                    className="font-mono text-[10px] uppercase tracking-wider text-[#8E8A80] hover:text-red-300 transition cursor-pointer"
                  >
                    {t("Vaciar cesta", "Clear bag")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="font-mono text-[10px] uppercase tracking-wider text-[#8E8A80] hover:text-[#EBE7DF] transition cursor-pointer"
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
