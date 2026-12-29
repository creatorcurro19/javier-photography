"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import {
  computeBundleSummary,
  computeShippingCost,
  FREE_INTL_SHIPPING_THRESHOLD_EUR,
  getShippingZones,
  SHIPPING_ZONES,
  type CartItem,
  type CartOrder,
  type OrderCustomer,
  type ShippingZoneId,
} from "@/types/cart";
import { clearCart } from "@/lib/cart";
import { PAGOS_ACTIVOS, SITE_CONFIG } from "@/data/site-config";
import { BASE_PRINT_FORMATS, formatPaperDimensions } from "@/data/formatos";
import { WORKS_EN } from "@/data/works-en";
import { trackEvent } from "@/lib/analytics";
import { useLanguage } from "@/lib/i18n";
import { AndalusianMicroCenefa } from "@/components/ui/AndalusianMotif";
import { useCurrency } from "@/lib/currency";
import { startExpressStripeCheckout } from "@/lib/express-checkout";

interface CheckoutModalProps {
  items: CartItem[];
  subtotal: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (orderId: string) => void;
}

function createClientOrderId(): string {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `JE-${new Date().getFullYear()}-${randomSuffix}`;
}

export default function CheckoutModal({
  items,
  subtotal,
  isOpen,
  onClose,
  onSuccess,
}: CheckoutModalProps) {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const { currency, format, formatValue, convert } = useCurrency(lang);
  const [customer, setCustomer] = useState<OrderCustomer>({
    nombre: "",
    email: "",
    telefono: "",
    direccion: "",
    ciudad: "",
    estado: "",
    codigoPostal: "",
    pais: isEn ? "United States" : "España",
    notas: "",
  });

  const [shippingZone, setShippingZone] = useState<ShippingZoneId>(
    isEn ? "internacional" : "canarias"
  );
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "transferencia">(
    PAGOS_ACTIVOS ? "stripe" : "transferencia"
  );
  const [loading, setLoading] = useState(false);
  const [expressLoading, setExpressLoading] = useState(false);
  const [error, setError] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const localizedZones = getShippingZones(lang);
  const currentZone = localizedZones[shippingZone] ?? SHIPPING_ZONES[shippingZone];
  const bundle = computeBundleSummary(items);
  const shippingCost = computeShippingCost(shippingZone, subtotal);
  const totalAmount = bundle.netSubtotal + shippingCost;
  const remainingForFreeEur = Math.max(0, FREE_INTL_SHIPPING_THRESHOLD_EUR - subtotal);
  const displaySubtotal = convert(subtotal);
  const displayNet = convert(bundle.netSubtotal);
  const displayDiscount = bundle.hasBundleDiscount ? Math.max(0, displaySubtotal - displayNet) : 0;
  const displayShipping = convert(shippingCost);
  const displayTotal = displayNet + displayShipping;
  const isUsOrCa = /united states|usa|\bus\b|canada/i.test(customer.pais);

  const fmtMoney = (eur: number, withCode = false) => format(eur, withCode);

  const handleExpressStripe = async () => {
    setError("");
    setExpressLoading(true);
    const res = await startExpressStripeCheckout({
      items,
      lang,
      currency,
      estimatedTotal: convert(totalAmount),
    });
    setExpressLoading(false);
    if (res.error) setError(res.error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!privacyAccepted) {
      setError(
        t(
          "Debe aceptar la política de privacidad para tramitar el pedido.",
          "Please accept the privacy policy to complete your order."
        )
      );
      return;
    }

    const trimmedCustomer: OrderCustomer = {
      ...customer,
      nombre: customer.nombre.trim(),
      email: customer.email.trim(),
      telefono: customer.telefono.trim(),
      direccion: customer.direccion.trim(),
      ciudad: customer.ciudad.trim(),
      estado: (customer.estado ?? "").trim() || undefined,
      codigoPostal: customer.codigoPostal.trim(),
      pais: customer.pais.trim(),
      notas: (customer.notas ?? "").trim() || undefined,
    };

    if (
      !trimmedCustomer.nombre ||
      !trimmedCustomer.email ||
      !trimmedCustomer.direccion ||
      !trimmedCustomer.ciudad ||
      !trimmedCustomer.codigoPostal ||
      (isUsOrCa && !trimmedCustomer.estado)
    ) {
      setError(
        t(
          "Por favor complete los campos obligatorios marcados con asterisco (*).",
          "Please complete all required shipping fields marked with an asterisk (*)."
        )
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedCustomer.email)) {
      setError(
        t(
          "Por favor indique una dirección de correo electrónico válida.",
          "Please enter a valid email address."
        )
      );
      return;
    }

    setLoading(true);

    const orderId = createClientOrderId();

    const orderPayload: CartOrder = {
      orderId,
      customer: trimmedCustomer,
      items,
      subtotal,
      shippingZone,
      shippingCost,
      total: totalAmount,
      createdAt: new Date().toISOString(),
    };

    try {
      if (paymentMethod === "stripe") {
        const checkoutRes = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...orderPayload, lang, currency }),
        }).catch(() => null);

        const checkoutData = checkoutRes
          ? await checkoutRes.json().catch(() => null)
          : null;

        if (!checkoutRes) {
          setError(
            t(
              "Error de conexión con la pasarela de pago. Inténtalo de nuevo o elige transferencia bancaria.",
              "Connection error starting checkout. Please try again or switch to reservation."
            )
          );
          return;
        }

        if (!checkoutRes.ok || checkoutData?.ok === false) {
          setError(
            checkoutData?.error ??
              t(
                "No pudimos iniciar el pago con tarjeta. Revisa los datos o elige transferencia bancaria.",
                "Could not start card checkout. Please check your order details or switch to reservation."
              )
          );
          return;
        }

        if (checkoutData?.mode === "stripe" && checkoutData?.url) {
          trackEvent("checkout_iniciado", {
            modo: "stripe",
            importe: convert(totalAmount),
            divisa: currency.toUpperCase(),
          });
          window.location.assign(checkoutData.url);
          return;
        }
      }

      const orderRes = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...orderPayload, lang }),
      }).catch(() => null);
      const orderData = orderRes ? await orderRes.json().catch(() => null) : null;

      if (orderRes?.status === 400) {
        setError(
          orderData?.error ??
            t("Revisa los datos del pedido.", "Please check your order details.")
        );
        return;
      }

      if (!orderData?.ok) {
        const mail = orderData?.destinationEmail ?? SITE_CONFIG.contactEmail;
        setError(
          t(
            `No hemos podido registrar el pedido automáticamente. Tu cesta se conserva: escríbenos a ${mail} indicando la referencia ${orderId}.`,
            `We could not register the order automatically. Your bag is saved: email ${mail} quoting reference ${orderId}.`
          )
        );
        return;
      }

      trackEvent("checkout_iniciado", {
        modo: "reserva",
        importe: convert(totalAmount),
        divisa: currency.toUpperCase(),
      });
      clearCart();
      onSuccess(orderId);
    } catch {
      setError(
        t(
          "Error de conexión. Tu cesta se conserva; inténtalo de nuevo en unos segundos.",
          "Connection error. Your bag is saved; please try again in a few seconds."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
      className="fixed inset-0 z-[130] flex items-center justify-center p-3 sm:p-6 bg-[#121210]/70 backdrop-blur-md"
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[#DDD6C8] bg-[#F4F0E8] p-5 sm:p-10 text-[#161614] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-5">
          <div>
            <p className="text-xs font-medium text-[#8C5A3C]">
              {PAGOS_ACTIVOS
                ? t("Pago seguro cifrado · Stripe", "Encrypted secure checkout · Stripe")
                : t("Tramitación de adquisición", "Fine Art print order")}
            </p>
            <h2 id="checkout-title" className="mt-1 font-serif text-2xl sm:text-3xl font-normal text-[#161614]">
              {PAGOS_ACTIVOS
                ? t("Finalizar compra Fine Art", "Secure checkout")
                : t("Reserva de obra Fine Art", "Fine Art print request")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#6B665D] hover:text-[#161614] transition cursor-pointer"
            aria-label={t("Cerrar modal", "Close modal")}
          >
            ✕
          </button>
        </div>

        <AndalusianMicroCenefa className="mb-1 text-[#8C5A3C]" />

        {/* Express 1-Tap Checkout Shortcut when Stripe is Active */}
        {PAGOS_ACTIVOS && (
          <div className="mt-5 border border-[#8C5A3C]/35 bg-[#FAF7F2] p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#8C5A3C]">
                  {t("Pago exprés en 1 clic", "1-Tap Express Checkout")}
                </p>
                <p className="mt-0.5 text-xs text-[#5E5A51] font-light">
                  {t(
                    "Paga al instante con Apple Pay, Google Pay o tarjeta sin rellenar este formulario.",
                    "Pay instantly with Apple Pay, Google Pay, Link, or Card — Stripe autofills your US shipping address."
                  )}
                </p>
              </div>
              <button
                type="button"
                disabled={expressLoading}
                onClick={handleExpressStripe}
                className="shrink-0 bg-[#161614] px-5 py-2.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] disabled:opacity-60 cursor-pointer"
              >
                {expressLoading
                  ? t("Abriendo Stripe...", "Opening Stripe...")
                  : t("Apple Pay / Tarjeta →", "Express Checkout →")}
              </button>
            </div>
          </div>
        )}

        {/* Selected Artworks Quick Summary */}
        <div className="mt-5 border border-[#DDD6C8] bg-[#FAF7F2] p-4">
          <p className="text-xs font-medium text-[#5E5A51] mb-3">
            {t(`Obras en la cesta (${items.length})`, `Prints in bag (${items.length})`)}
          </p>
          <div className="space-y-2.5 max-h-40 overflow-y-auto no-scrollbar">
            {items.map((item) => {
              const displayTitle = isEn
                ? WORKS_EN[item.slug]?.title ?? WORKS_EN[item.photoId]?.title ?? item.title
                : item.title;
              const formatSpec = BASE_PRINT_FORMATS[item.format.id];
              const displayFormat = isEn && formatSpec ? formatSpec.nameEn : item.format.name;
              const displayDims = formatPaperDimensions(item.format.dimensions, lang);

              return (
                <div key={item.id} className="flex items-center justify-between text-xs font-light">
                  <div className="flex items-center gap-3 truncate pr-4">
                    <div className="relative h-10 shrink-0 overflow-hidden bg-white p-0.5 border border-[#DDD6C8]">
                      <Image
                        src={item.image}
                        alt={displayTitle}
                        width={item.width ?? 72}
                        height={item.height ?? 72}
                        sizes="72px"
                        quality={75}
                        className={
                          item.width && item.height
                            ? "block h-full w-auto"
                            : "block h-full w-auto max-w-[52px] object-contain"
                        }
                      />
                    </div>
                    <div className="truncate">
                      <p className="text-[#161614] font-serif text-sm truncate">{displayTitle}</p>
                      <p className="text-[11px] text-[#6B665D]">
                        {displayFormat} ({displayDims}) · {t("Tubo rígido", "Rigid tube")} ({item.quantity}×)
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#161614] shrink-0">
                    {fmtMoney(item.totalPrice)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Selector de Zona de Envío */}
          <div className="mt-4 border-t border-[#DDD6C8] pt-3">
            <label className="block text-xs font-medium text-[#8C5A3C] mb-2">
              {t("Destino de envío asegurado en tubo rígido:", "Insured rigid tube shipping destination:")}
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(Object.keys(localizedZones) as ShippingZoneId[]).map((zId) => {
                const z = localizedZones[zId];
                const effectiveCost = computeShippingCost(zId, subtotal);
                const active = shippingZone === zId;
                return (
                  <button
                    key={zId}
                    type="button"
                    onClick={() => setShippingZone(zId)}
                    className={`border p-2.5 text-left text-xs transition cursor-pointer ${
                      active
                        ? "border-[#161614] bg-[#161614] text-[#FAF7F2]"
                        : "border-[#DDD6C8] bg-white text-[#5E5A51] hover:border-[#161614] hover:text-[#161614]"
                    }`}
                  >
                    <span className={`block font-medium ${active ? "text-[#FAF7F2]" : "text-[#161614]"}`}>
                      {z.label}
                    </span>
                    <span className={`block mt-0.5 ${active ? "text-[#E2B99C]" : "text-[#8C5A3C]"}`}>
                      {t("Envío:", "Shipping:")}{" "}
                      {effectiveCost === 0
                        ? t("GRATIS (Incluido)", "FREE (Included)")
                        : `+${fmtMoney(effectiveCost)}`}
                    </span>
                    <span className={`block mt-0.5 text-[11px] ${active ? "text-[#B5AEA1]" : "text-[#6B665D]"}`}>
                      {z.deliveryDays}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] text-[#6B665D]">
              {currentZone.taxNote}
            </p>
            {remainingForFreeEur > 0 && shippingZone !== "canarias" && (
              <p className="mt-1 text-[11px] font-medium text-[#8C5A3C]">
                {t(
                  `Consejo: pedidos desde ${fmtMoney(FREE_INTL_SHIPPING_THRESHOLD_EUR)} tienen envío asegurado GRATIS.`,
                  `Tip: Orders over ${fmtMoney(FREE_INTL_SHIPPING_THRESHOLD_EUR, true)} unlock FREE Insured Worldwide Shipping.`
                )}
              </p>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#DDD6C8] space-y-1 text-xs">
            <div className="flex items-center justify-between text-[#5E5A51]">
              <span>{t("Subtotal copias Fine Art:", "Fine Art prints subtotal:")}</span>
              <span>{formatValue(displaySubtotal)}</span>
            </div>
            {bundle.hasBundleDiscount && (
              <div className="flex items-center justify-between font-medium text-emerald-700">
                <span>{t("Pack Coleccionista (-15 %):", "Collector Set (-15%):")}</span>
                <span>−{formatValue(displayDiscount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-[#5E5A51]">
              <span>{t(`Envío asegurado (${currentZone.label}):`, `Insured shipping (${currentZone.label}):`)}</span>
              <span className={shippingCost === 0 ? "text-[#8C5A3C] font-medium" : ""}>
                {shippingCost === 0 ? t("GRATIS", "FREE") : formatValue(displayShipping)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-1.5 text-sm">
              <span className="font-serif text-base text-[#161614]">{t("Total:", "Order total:")}</span>
              <span className="text-[#161614] font-semibold">
                {formatValue(displayTotal, true)}
              </span>
            </div>
            {isEn && (
              <p className="pt-1 text-[11px] text-[#6B665D]">
                Billed natively in {currency.toUpperCase()} via Stripe. Promo &amp; gift card codes supported on next step.
              </p>
            )}
          </div>
        </div>

        {/* Customer Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {error && (
            <div className="border border-red-400 bg-red-50 p-3 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="checkout-nombre" className="block text-xs font-medium text-[#5E5A51]">
                {t("Nombre y Apellidos", "Full Name")} <span className="text-[#8C5A3C]">*</span>
              </label>
              <input
                id="checkout-nombre"
                type="text"
                autoComplete="name"
                required
                value={customer.nombre}
                onChange={(e) => setCustomer({ ...customer, nombre: e.target.value })}
                placeholder={t("Ej. Carmen Rodríguez", "e.g. Alex Morgan")}
                className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="checkout-email" className="block text-xs font-medium text-[#5E5A51]">
                {t("Correo Electrónico", "Email Address")} <span className="text-[#8C5A3C]">*</span>
              </label>
              <input
                id="checkout-email"
                type="email"
                autoComplete="email"
                required
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                placeholder={t("tu@correo.com", "you@example.com")}
                className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="checkout-tel" className="block text-xs font-medium text-[#5E5A51]">
                {t("Teléfono (para courier)", "Phone (for courier tracking)")}{" "}
                <span className="text-[#6B665D] font-normal">{t("(Opcional)", "(Optional)")}</span>
              </label>
              <input
                id="checkout-tel"
                type="tel"
                autoComplete="tel"
                value={customer.telefono}
                onChange={(e) => setCustomer({ ...customer, telefono: e.target.value })}
                placeholder={t("+34 600 000 000", "+1 (555) 234-5678")}
                className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="checkout-pais" className="block text-xs font-medium text-[#5E5A51]">
                {t("País de Entrega", "Country")} <span className="text-[#8C5A3C]">*</span>
              </label>
              <input
                id="checkout-pais"
                type="text"
                autoComplete="country-name"
                required
                value={customer.pais}
                onChange={(e) => setCustomer({ ...customer, pais: e.target.value })}
                placeholder={t("España", "United States")}
                className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="checkout-dir" className="block text-xs font-medium text-[#5E5A51]">
              {t("Dirección de Entrega", "Street Address")} <span className="text-[#8C5A3C]">*</span>
            </label>
            <input
              id="checkout-dir"
              type="text"
              autoComplete="street-address"
              required
              value={customer.direccion}
              onChange={(e) => setCustomer({ ...customer, direccion: e.target.value })}
              placeholder={t("Calle, número, piso, puerta", "Street address, Apt / Suite")}
              className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="checkout-ciudad" className="block text-xs font-medium text-[#5E5A51]">
                {t("Ciudad", "City")} <span className="text-[#8C5A3C]">*</span>
              </label>
              <input
                id="checkout-ciudad"
                type="text"
                autoComplete="address-level2"
                required
                value={customer.ciudad}
                onChange={(e) => setCustomer({ ...customer, ciudad: e.target.value })}
                placeholder={t("Ej. Madrid / Tenerife", "e.g. New York / Austin")}
                className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="checkout-estado" className="block text-xs font-medium text-[#5E5A51]">
                {t("Provincia / Estado", "State / Province")}{" "}
                {isUsOrCa ? <span className="text-[#8C5A3C]">*</span> : null}
              </label>
              <input
                id="checkout-estado"
                type="text"
                autoComplete="address-level1"
                required={isUsOrCa}
                value={customer.estado ?? ""}
                onChange={(e) => setCustomer({ ...customer, estado: e.target.value })}
                placeholder={t("Ej. S/C de Tenerife", "e.g. NY / CA / TX")}
                className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="checkout-cp" className="block text-xs font-medium text-[#5E5A51]">
                {t("Código Postal", "ZIP / Postal Code")} <span className="text-[#8C5A3C]">*</span>
              </label>
              <input
                id="checkout-cp"
                type="text"
                autoComplete="postal-code"
                required
                value={customer.codigoPostal}
                onChange={(e) => setCustomer({ ...customer, codigoPostal: e.target.value })}
                placeholder={t("38400", "10001")}
                className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="checkout-notas" className="block text-xs font-medium text-[#5E5A51]">
              {t(
                "Dedicatoria o notas de entrega (opcional)",
                "Optional dedication or delivery note"
              )}
            </label>
            <textarea
              id="checkout-notas"
              rows={2}
              value={customer.notas}
              onChange={(e) => setCustomer({ ...customer, notas: e.target.value })}
              placeholder={t("Instrucciones para la entrega o dedicatoria...", "Optional note for Javier or courier instructions...")}
              className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
            />
          </div>

          {/* Modalidad de Pago */}
          <div className="border border-[#DDD6C8] bg-[#FAF7F2] p-4 space-y-3">
            <p className="text-xs font-medium text-[#8C5A3C]">
              {t("Modalidad de pago", "Payment method")}
            </p>

            {PAGOS_ACTIVOS && (
              <label
                className={`flex items-start gap-3 p-3 border cursor-pointer transition ${
                  paymentMethod === "stripe"
                    ? "border-[#161614] bg-white text-[#161614]"
                    : "border-[#DDD6C8] bg-[#F4F0E8] text-[#5E5A51] hover:border-[#161614]"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="stripe"
                  checked={paymentMethod === "stripe"}
                  onChange={() => setPaymentMethod("stripe")}
                  className="mt-1 accent-[#8C5A3C]"
                />
                <div className="flex-1 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-medium text-[#161614]">
                      {t("Tarjeta de crédito / débito, Apple Pay, Google Pay", "Credit / Debit Card, Apple Pay, Google Pay")}
                    </span>
                    <span className="text-[11px] font-medium text-[#8C5A3C] border border-[#8C5A3C]/30 px-1.5 py-0.5">
                      {t("Pago Online Cifrado", `Stripe SSL · ${currency.toUpperCase()}`)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#5E5A51] leading-relaxed">
                    {t(
                      "Pago seguro instantáneo con tarjeta y códigos promocionales en la pasarela de Stripe. Sin recargos adicionales.",
                      `Instant encrypted ${currency.toUpperCase()} checkout via Stripe with Visa, Mastercard, Amex, Apple Pay, Google Pay & promo codes.`
                    )}
                  </p>
                </div>
              </label>
            )}

            {(!isEn || !PAGOS_ACTIVOS) && (
              <label
                className={`flex items-start gap-3 p-3 border cursor-pointer transition ${
                  paymentMethod === "transferencia"
                    ? "border-[#161614] bg-white text-[#161614]"
                    : "border-[#DDD6C8] bg-[#F4F0E8] text-[#5E5A51] hover:border-[#161614]"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="transferencia"
                  checked={paymentMethod === "transferencia"}
                  onChange={() => setPaymentMethod("transferencia")}
                  className="mt-1 accent-[#8C5A3C]"
                />
                <div className="flex-1 text-xs">
                  <span className="font-medium text-[#161614]">
                    {t("Transferencia bancaria / Factura proforma", "Studio invoice / Reservation")}
                  </span>
                  <p className="mt-1 text-[11px] text-[#5E5A51] leading-relaxed">
                    {t(
                      "Te remitiremos los datos bancarios (IBAN) por correo electrónico tras validar la disponibilidad de la tirada.",
                      "We will email a secure payment link or trade invoice within 24 hours."
                    )}
                  </p>
                </div>
              </label>
            )}
          </div>

          <div className="flex items-start gap-2.5 pt-1">
            <input
              id="checkout-privacidad"
              type="checkbox"
              required
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              className="mt-1 h-3.5 w-3.5 accent-[#8C5A3C]"
            />
            <label htmlFor="checkout-privacidad" className="text-xs text-[#5E5A51] font-light leading-relaxed">
              {t("Acepto la ", "I accept the ")}
              <Link href="/legal#privacidad" target="_blank" className="font-medium text-[#161614] underline decoration-[#D5CDBA] hover:text-[#8C5A3C]">
                {t("Política de Privacidad", "Privacy Policy")}
              </Link>
              {t(
                " y he sido informado/a del derecho de desistimiento de 14 días naturales (el envío de devolución corre a cargo del comprador; reembolso con envío estándar de ida en 14 días máx.) y de la garantía legal de 3 años. ",
                " and acknowledge the 14-calendar-day right of withdrawal (buyer pays return shipping; refund including standard outbound shipping within 14 days max) and 3-year legal warranty. "
              )}
              <Link href="/desistimiento" target="_blank" className="font-medium text-[#161614] underline decoration-[#D5CDBA] hover:text-[#8C5A3C]">
                {t("Desistir del contrato aquí", "Withdrawal form")}
              </Link>
            </label>
          </div>

          <div className="mt-6 pt-4 border-t border-[#DDD6C8] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-[#6B665D] text-center sm:text-left">
              <span>
                {PAGOS_ACTIVOS && paymentMethod === "stripe"
                  ? t("Pasarela cifrada SSL 256 bits", "256-bit SSL encrypted · Insured rigid-tube delivery")
                  : t("Pago seguro tras confirmación", "Secure payment after studio confirmation")}
              </span>
              <span className="block text-[11px] text-[#6B665D]">
                {PAGOS_ACTIVOS && paymentMethod === "stripe"
                  ? "Apple Pay · Google Pay · Visa · Mastercard · Amex"
                  : t("Transferencia bancaria / Enlace verificado", "Secure payment link / Studio invoice")}
              </span>
            </div>

            <button
              type="submit"
              disabled={loading || !privacyAccepted}
              className="w-full sm:w-auto shrink-0 whitespace-nowrap inline-flex items-center justify-center bg-[#161614] px-7 py-3.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] disabled:opacity-50 cursor-pointer"
            >
              {loading
                ? t("Procesando...", "Processing...")
                : paymentMethod === "stripe"
                ? t(
                    `Pagar ${fmtMoney(totalAmount, true)} →`,
                    `Pay ${fmtMoney(totalAmount, true)} →`
                  )
                : t(
                    `Confirmar Reserva (${fmtMoney(totalAmount, true)}) →`,
                    `Confirm Order (${fmtMoney(totalAmount, true)}) →`
                  )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
