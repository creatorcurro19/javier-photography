"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { trackEvent } from "@/lib/analytics";
import { clearCart, getCart } from "@/lib/cart";
import { AndalusianCornerOrnaments } from "@/components/ui/AndalusianMotif";
import { useLanguage } from "@/lib/i18n";

export default function PaymentFeedback() {
  const { lang, t, href } = useLanguage();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pago = searchParams.get("pago");
  const ref = searchParams.get("ref");
  const amtParam = searchParams.get("amt");
  const curParam = searchParams.get("cur");

  // El aviso se deriva de la URL; solo guardamos si el usuario lo ha cerrado.
  const [dismissed, setDismissed] = useState(false);
  const visible = !dismissed && (pago === "confirmado" || pago === "cancelado");

  // Efecto con sistema externo (localStorage del carrito + analítica de compra):
  // registra una única conversión de compra por referencia y vacía la cesta tras pago confirmado.
  useEffect(() => {
    if (pago !== "confirmado") return;
    const dedupeKey = `jaral_purchase_tracked:${ref || "latest"}`;
    const alreadyTracked =
      typeof window !== "undefined" && window.sessionStorage.getItem(dedupeKey) === "1";

    if (!alreadyTracked) {
      const parsedAmt = amtParam ? Number(amtParam) : NaN;
      const cartSubtotal = getCart().reduce((acc, item) => acc + item.totalPrice, 0);
      const amount =
        Number.isFinite(parsedAmt) && parsedAmt > 0
          ? parsedAmt
          : cartSubtotal > 0
            ? cartSubtotal
            : null;
      const currency =
        curParam && /^[A-Z]{3}$/.test(curParam)
          ? curParam
          : lang === "en"
            ? "USD"
            : "EUR";

      trackEvent("compra_confirmada", {
        referencia: ref || "sin-ref",
        divisa: currency,
        ...(amount !== null ? { importe: amount } : {}),
      });

      try {
        window.sessionStorage.setItem(dedupeKey, "1");
      } catch {
        // Ignorar en navegación privada estricta
      }
    }

    clearCart();
  }, [pago, ref, amtParam, curParam, lang]);

  const handleDismiss = () => {
    setDismissed(true);
    // Limpiar searchParams de la URL de forma limpia
    router.replace(href("/prints"), { scroll: false });
  };

  if (!visible || !pago) return null;

  if (pago === "confirmado") {
    return (
      <aside
        aria-label={t("Confirmación de pago de adquisición Fine Art", "Fine Art print payment confirmation")}
        className="fixed inset-0 z-[140] flex items-center justify-center p-4 bg-[#121210]/75 backdrop-blur-md animate-fadeIn"
      >
        <div className="relative w-full max-w-xl border border-[#DDD6C8] bg-[#F4F0E8] p-6 sm:p-10 text-center text-[#161614] shadow-2xl">
          <AndalusianCornerOrnaments className="text-[#8C5A3C]/40" />
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#8C5A3C]/35 bg-[#8C5A3C]/10 text-[#8C5A3C]">
            <svg
              className="h-7 w-7"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.75"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>

          <p className="mt-5 text-xs font-medium text-[#8C5A3C]">
            {t("Adquisición de obra Fine Art", "Fine Art print acquisition")}
          </p>

          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-normal text-[#161614]">
            {t("¡Pago confirmado con éxito!", "Payment successfully confirmed!")}
          </h2>

          {ref && (
            <div className="mt-4 inline-block border border-[#DDD6C8] bg-[#FAF7F2] px-4 py-1.5 text-xs text-[#161614]">
              {t("Referencia:", "Reference:")} <span className="font-semibold text-[#8C5A3C]">{ref}</span>
            </div>
          )}

          <div className="mt-6 space-y-3 text-left text-xs sm:text-sm text-[#5E5A51] leading-relaxed border-t border-[#DDD6C8] pt-5">
            <p>
              {t(
                "Hemos recibido tu abono de forma segura. Javier Espinosa Martínez ha recibido los detalles del encargo.",
                "We have safely received your payment. Javier Espinosa Martínez has received your print order details."
              )}
            </p>
            <div className="space-y-1.5 bg-[#FAF7F2] p-3.5 border border-[#DDD6C8] text-xs">
              <p className="text-[#8C5A3C] font-medium">
                {t("Próximos pasos:", "Next steps:")}
              </p>
              <p>
                1. <strong className="text-[#161614]">{t("Impresión profesional:", "Fine Art Printing:")}</strong>{" "}
                {t(
                  "Copia producida bajo demanda en papel algodón Fine Art mate de archivo.",
                  "Printed to order on matte archival cotton paper."
                )}
              </p>
              <p>
                2. <strong className="text-[#161614]">{t("Control y embalaje:", "Inspection & Packaging:")}</strong>{" "}
                {t(
                  "Revisión individual de color y numeración de edición limitada.",
                  "Color inspection and limited-edition numbering."
                )}
              </p>
              <p>
                3. <strong className="text-[#161614]">{t("Envío asegurado:", "Insured Dispatch:")}</strong>{" "}
                {t(
                  "Protección en papel seda libre de ácido y tubo rígido de alta densidad (3-4 mm). Recibirás el localizador en tu correo.",
                  "Wrapped in acid-free tissue inside a high-density 3–4 mm rigid tube. Tracking details will arrive by email."
                )}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="border border-[#D5CDBA] bg-[#FAF7F2] px-6 py-3 text-xs font-medium text-[#161614] transition hover:border-[#161614] cursor-pointer"
            >
              {t("Guardar resguardo (PDF)", "Save receipt (PDF)")}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="bg-[#161614] px-8 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] cursor-pointer"
            >
              {t("Explorar catálogo de obras", "Explore print catalog")}
            </button>
          </div>
        </div>
      </aside>
    );
  }

  // pago === "cancelado"
  return (
    <aside
      aria-label={t("Aviso de pago cancelado", "Cancelled payment notice")}
      className="relative z-30 mb-8 border border-[#8C5A3C]/40 bg-[#FAF7F2] p-4 sm:p-5 text-[#161614]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="text-lg text-[#8C5A3C]">!</span>
          <div>
            <p className="font-medium text-sm text-[#161614]">
              {t("El proceso de pago no fue completado", "The payment process was not completed")}
            </p>
            <p className="text-xs text-[#5E5A51] mt-0.5">
              {t(
                "Tus obras seleccionadas se mantienen en tu cesta por si deseas reintentarlo con otra tarjeta o tramitar la reserva por transferencia bancaria.",
                "Your selected prints remain saved in your bag in case you want to retry or reserve by bank transfer."
              )}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          className="self-end sm:self-auto px-3 py-1.5 text-xs font-medium border border-[#D5CDBA] bg-white text-[#161614] hover:border-[#161614] transition cursor-pointer"
        >
          {t("Entendido", "Got it")}
        </button>
      </div>
    </aside>
  );
}
