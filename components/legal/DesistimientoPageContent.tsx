"use client";

import { useState } from "react";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import {
  AndalusianCenefa,
  AndalusianPageBackdrop,
} from "@/components/ui/AndalusianMotif";
import { SITE_CONFIG } from "@/data/site-config";
import { useLanguage } from "@/lib/i18n";

type Step = "form" | "confirm" | "done";

interface ReceiptData {
  withdrawalId: string;
  recordedAt: string;
  recordedAtLabel: string;
  acknowledgmentEmailSent: boolean;
  destinationEmail: string;
}

export default function DesistimientoPageContent() {
  const { lang, t, href } = useLanguage();
  const [step, setStep] = useState<Step>("form");
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [orderRef, setOrderRef] = useState("");
  const [obra, setObra] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [address, setAddress] = useState("");
  const [reason, setReason] = useState("");
  const [returnCostAccepted, setReturnCostAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);

  const handleReviewStep = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!nombre.trim() || !email.trim() || !orderRef.trim() || !obra.trim()) {
      setError(
        t(
          "Por favor completa los campos obligatorios marcados con asterisco (*).",
          "Please fill in all required fields marked with an asterisk (*)."
        )
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(
        t(
          "Por favor introduce un correo electrónico válido.",
          "Please enter a valid email address."
        )
      );
      return;
    }
    if (!returnCostAccepted) {
      setError(
        t(
          "Confirma que comprendes que el envío de devolución corre a cargo del comprador.",
          "Please confirm that return shipping costs are borne by the buyer."
        )
      );
      return;
    }
    setStep("confirm");
  };

  const handleConfirmWithdrawal = async () => {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/withdrawal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          confirmed: true,
          nombre: nombre.trim(),
          email: email.trim(),
          orderRef: orderRef.trim(),
          obra: obra.trim(),
          deliveryDate: deliveryDate.trim(),
          address: address.trim(),
          reason: reason.trim(),
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | ({ ok: true } & ReceiptData)
        | { ok: false; error?: string }
        | null;

      if (!res.ok || !data || !data.ok) {
        setError(
          (data && !data.ok && data.error) ||
            t(
              `No hemos podido registrar la solicitud. Escríbenos directamente a ${SITE_CONFIG.contactEmail}.`,
              `Could not register your request. Please email ${SITE_CONFIG.contactEmail} directly.`
            )
        );
        return;
      }

      setReceipt({
        withdrawalId: data.withdrawalId,
        recordedAt: data.recordedAt,
        recordedAtLabel: data.recordedAtLabel,
        acknowledgmentEmailSent: data.acknowledgmentEmailSent,
        destinationEmail: data.destinationEmail,
      });
      setStep("done");
    } catch {
      setError(
        t(
          `Error de conexión. También puedes ejercer el desistimiento escribiendo a ${SITE_CONFIG.contactEmail}.`,
          `Connection error. You can also withdraw by emailing ${SITE_CONFIG.contactEmail}.`
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-36 pb-28 text-[#161614]">
      <AndalusianPageBackdrop variant="laceria" />
      <Container className="relative z-10">
        <div className="mx-auto max-w-4xl">
          <header className="pb-8">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
              {t(
                "Derecho de Desistimiento · 14 días naturales",
                "Right of Withdrawal · 14 Calendar Days"
              )}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-normal text-[#161614] sm:text-5xl">
              {t("Desistir del contrato", "Withdraw from contract")}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#5E5A51]">
              {t(
                "Tienes derecho a desistir de tu compra sin necesidad de justificación en un plazo de 14 días naturales desde la entrega de la lámina. El coste directo de devolución corre a cargo del comprador. Reembolsaremos el importe pagado, incluido el envío estándar de ida, en un plazo máximo de 14 días naturales desde que recibamos la lámina devuelta o la prueba de envío de la devolución, lo que ocurra primero.",
                "You have the right to withdraw from your purchase without giving any reason within 14 calendar days from delivery. The direct cost of returning the print is paid by the buyer. We will refund your payment, including standard outbound shipping, within 14 calendar days maximum after receiving the returned print or proof of return shipment, whichever happens first."
              )}
            </p>
          </header>

          <AndalusianCenefa variant="estrella" className="text-[#8C5A3C]" />

          {/* Summary facts */}
          <div className="mt-10 grid grid-cols-1 gap-4 border border-[#DDD6C8] bg-[#FAF7F2] p-6 sm:grid-cols-3 text-xs">
            <div>
              <p className="font-medium uppercase tracking-[0.1em] text-[#8C5A3C]">
                {t("Plazo", "Window")}
              </p>
              <p className="mt-1.5 text-[#161614] font-medium">
                {t("14 días naturales desde la entrega", "14 calendar days from delivery")}
              </p>
            </div>
            <div>
              <p className="font-medium uppercase tracking-[0.1em] text-[#8C5A3C]">
                {t("Gastos de devolución", "Return shipping")}
              </p>
              <p className="mt-1.5 text-[#161614] font-medium">
                {t("A cargo del comprador", "Paid by the buyer")}
              </p>
            </div>
            <div>
              <p className="font-medium uppercase tracking-[0.1em] text-[#8C5A3C]">
                {t("Reembolso máximo", "Refund deadline")}
              </p>
              <p className="mt-1.5 text-[#161614] font-medium">
                {t(
                  "14 días (incluye envío estándar de ida)",
                  "14 days max (incl. standard outbound shipping)"
                )}
              </p>
            </div>
          </div>

          {/* Interactive 2-step Withdrawal Flow */}
          <section
            id="formulario-online"
            className="mt-10 border border-[#DDD6C8] bg-[#FAF7F2] p-6 sm:p-10"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDD6C8] pb-4">
              <h2 className="font-serif text-2xl font-normal text-[#161614]">
                {step === "form"
                  ? t("Paso 1 · Solicitud de desistimiento", "Step 1 · Withdrawal request")
                  : step === "confirm"
                    ? t("Paso 2 · Confirmar desistimiento", "Step 2 · Confirm withdrawal")
                    : t("Acuse de recibo registrado", "Acknowledgment recorded")}
              </h2>
              <span className="text-xs text-[#6B665D]">
                {step === "form"
                  ? "1 / 2"
                  : step === "confirm"
                    ? "2 / 2"
                    : t("Completado", "Completed")}
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 border border-red-400 bg-red-50 p-3.5 text-xs font-medium text-red-800"
              >
                {error}
              </div>
            )}

            {step === "form" && (
              <form onSubmit={handleReviewStep} className="mt-6 space-y-4" noValidate>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="des-nombre" className="block text-xs font-medium text-[#5E5A51]">
                      {t("Nombre y apellidos", "Full name")} <span className="text-[#8C5A3C]">*</span>
                    </label>
                    <input
                      id="des-nombre"
                      type="text"
                      required
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder={t("Ej. Carmen Rodríguez", "e.g. Alex Morgan")}
                      className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="des-email" className="block text-xs font-medium text-[#5E5A51]">
                      {t("Correo electrónico del pedido", "Order email address")}{" "}
                      <span className="text-[#8C5A3C]">*</span>
                    </label>
                    <input
                      id="des-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t("tu@correo.com", "you@example.com")}
                      className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="des-order" className="block text-xs font-medium text-[#5E5A51]">
                      {t("Referencia del pedido", "Order reference")}{" "}
                      <span className="text-[#8C5A3C]">*</span>
                    </label>
                    <input
                      id="des-order"
                      type="text"
                      required
                      value={orderRef}
                      onChange={(e) => setOrderRef(e.target.value)}
                      placeholder="JE-2026-12345"
                      className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="des-date" className="block text-xs font-medium text-[#5E5A51]">
                      {t("Fecha de recepción / entrega", "Delivery date received")}{" "}
                      <span className="font-normal text-[#6B665D]">{t("(opcional)", "(optional)")}</span>
                    </label>
                    <input
                      id="des-date"
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] focus:border-[#8C5A3C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="des-obra" className="block text-xs font-medium text-[#5E5A51]">
                    {t("Obra(s) y formato que deseas devolver", "Artwork(s) and format to return")}{" "}
                    <span className="text-[#8C5A3C]">*</span>
                  </label>
                  <input
                    id="des-obra"
                    type="text"
                    required
                    value={obra}
                    onChange={(e) => setObra(e.target.value)}
                    placeholder={t(
                      "Ej. Herrerillo en contraluz dorado · Formato Galería",
                      "e.g. Blue Tit in Golden Backlight · Gallery Format"
                    )}
                    className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="des-address" className="block text-xs font-medium text-[#5E5A51]">
                    {t("Domicilio del consumidor (opcional)", "Buyer address (optional)")}
                  </label>
                  <input
                    id="des-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t("Calle, CP, ciudad, país", "Street, ZIP, city, country")}
                    className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="des-reason" className="block text-xs font-medium text-[#5E5A51]">
                    {t("Observaciones (opcional — no es necesario indicar motivo)", "Notes (optional — no reason required)")}
                  </label>
                  <textarea
                    id="des-reason"
                    rows={2}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2 text-xs text-[#161614] focus:border-[#8C5A3C] focus:outline-none"
                  />
                </div>

                <div className="flex items-start gap-2.5 pt-1">
                  <input
                    id="des-ack"
                    type="checkbox"
                    checked={returnCostAccepted}
                    onChange={(e) => setReturnCostAccepted(e.target.checked)}
                    className="mt-1 h-3.5 w-3.5 accent-[#8C5A3C]"
                  />
                  <label htmlFor="des-ack" className="text-xs leading-relaxed text-[#5E5A51]">
                    {t(
                      "Entiendo que disponiendo de 14 días naturales desde la entrega, el coste del envío de devolución corre a cargo del comprador y el reembolso (con el envío estándar de ida) se realizará en un máximo de 14 días tras recibir la lámina o la prueba de envío.",
                      "I understand that return shipping costs are paid by the buyer and that the refund (including standard outbound shipping) will be issued within 14 days max after receiving the print or proof of return shipment."
                    )}
                  </label>
                </div>

                <div className="pt-3">
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] items-center justify-center bg-[#161614] px-7 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] cursor-pointer"
                  >
                    {t("Desistir del contrato aquí →", "Withdraw from contract here →")}
                  </button>
                </div>
              </form>
            )}

            {step === "confirm" && (
              <div className="mt-6 space-y-5">
                <p className="text-xs leading-relaxed text-[#4E4A42]">
                  {t(
                    "Revisa los datos de tu declaración antes de confirmar definitivamente:",
                    "Review your withdrawal declaration below before confirming:"
                  )}
                </p>

                <div className="border border-[#DDD6C8] bg-white p-5 text-xs leading-relaxed text-[#161614] space-y-2">
                  <p className="font-serif text-base">
                    {t(
                      "«Por la presente le comunico que desisto de mi contrato de venta del siguiente bien:»",
                      "\"I hereby give notice that I withdraw from my contract of sale of the following good:\""
                    )}
                  </p>
                  <p>
                    <strong className="font-medium">{t("Nombre:", "Name:")}</strong> {nombre}
                  </p>
                  <p>
                    <strong className="font-medium">{t("Correo:", "Email:")}</strong> {email}
                  </p>
                  <p>
                    <strong className="font-medium">{t("Referencia de pedido:", "Order reference:")}</strong>{" "}
                    {orderRef}
                  </p>
                  <p>
                    <strong className="font-medium">{t("Obra / producto:", "Item:")}</strong> {obra}
                  </p>
                  {deliveryDate && (
                    <p>
                      <strong className="font-medium">{t("Fecha de entrega:", "Delivery date:")}</strong>{" "}
                      {deliveryDate}
                    </p>
                  )}
                  {address && (
                    <p>
                      <strong className="font-medium">{t("Domicilio:", "Address:")}</strong> {address}
                    </p>
                  )}
                  {reason && (
                    <p>
                      <strong className="font-medium">{t("Notas:", "Notes:")}</strong> {reason}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleConfirmWithdrawal}
                    className="inline-flex min-h-[46px] items-center justify-center bg-[#161614] px-7 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting
                      ? t("Registrando solicitud...", "Submitting request...")
                      : t("Confirmar desistimiento", "Confirm withdrawal")}
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setStep("form")}
                    className="inline-flex min-h-[46px] items-center justify-center border border-[#D5CDBA] bg-white px-5 py-3 text-xs font-medium text-[#161614] transition hover:border-[#161614] cursor-pointer"
                  >
                    {t("← Modificar datos", "← Edit details")}
                  </button>
                </div>
              </div>
            )}

            {step === "done" && receipt && (
              <div className="mt-6 space-y-5">
                <div className="border border-emerald-700/30 bg-emerald-50/70 p-5 text-xs text-[#161614] space-y-2">
                  <p className="font-semibold text-emerald-900">
                    {t(
                      "Desistimiento registrado correctamente",
                      "Withdrawal request registered"
                    )}
                  </p>
                  <p>
                    <strong className="font-medium">{t("Referencia de acuse:", "Acknowledgment ID:")}</strong>{" "}
                    <span className="font-mono font-semibold">{receipt.withdrawalId}</span>
                  </p>
                  <p>
                    <strong className="font-medium">{t("Fecha y hora de recepción:", "Date & time received:")}</strong>{" "}
                    {receipt.recordedAtLabel}
                  </p>
                  <p>
                    <strong className="font-medium">{t("Pedido:", "Order reference:")}</strong> {orderRef}
                  </p>
                  <p className="pt-1 text-[#4E4A42]">
                    {receipt.acknowledgmentEmailSent
                      ? t(
                          `Hemos enviado un acuse de recibo con fecha y hora a ${email}.`,
                          `We have emailed a timestamped acknowledgment to ${email}.`
                        )
                      : t(
                          `Guarda o imprime este justificante con fecha y hora. El envío automático de copia por correo a ${email} no está disponible en este momento; si necesitas confirmación adicional, escríbenos a ${receipt.destinationEmail} citando ${receipt.withdrawalId}.`,
                          `Please save or print this timestamped receipt. Automated email confirmation to ${email} could not be dispatched from this environment; if you need an email copy, write to ${receipt.destinationEmail} quoting ${receipt.withdrawalId}.`
                        )}
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-[44px] items-center border border-[#D5CDBA] bg-white px-5 py-2.5 text-xs font-medium text-[#161614] hover:border-[#161614] cursor-pointer"
                  >
                    {t("Imprimir / guardar acuse", "Print / save receipt")}
                  </button>
                  <Link
                    href={href("/prints")}
                    className="inline-flex min-h-[44px] items-center bg-[#161614] px-5 py-2.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#8C5A3C]"
                  >
                    {t("Volver a la tienda", "Back to print shop")}
                  </Link>
                </div>
              </div>
            )}
          </section>

          {/* Official EU Model Withdrawal Form */}
          <section
            id="formulario-modelo"
            className="mt-12 space-y-4 border-t border-[#DDD6C8] pt-10 text-sm leading-relaxed text-[#4E4A42]"
          >
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
              {t(
                "Formulario modelo de desistimiento (Anexo I.B · RDL 1/2007)",
                "Model Withdrawal Form (Annex I.B · Directive 2011/83/EU)"
              )}
            </h2>
            <p className="text-xs text-[#5E5A51]">
              {t(
                "Solo debes cumplimentar y enviar este formulario si deseas desistir del contrato (por correo electrónico o utilizando el botón superior).",
                "Complete and return this form only if you wish to withdraw from the contract (by email or using the online flow above)."
              )}
            </p>
            <div className="border border-dashed border-[#B5AEA1] bg-[#FAF7F2] p-6 text-xs leading-relaxed text-[#161614] space-y-2.5">
              <p>
                <strong>{t("A la atención de:", "To:")}</strong> Javier Espinosa Martínez (JARAL) ·
                Cruz Roja 2, 38400 Puerto de la Cruz, Santa Cruz de Tenerife, {t("España", "Spain")} ·{" "}
                <a
                  href="tel:+34680285548"
                  className="underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#8C5A3C]"
                >
                  +34 680 285 548
                </a>{" "}
                ·{" "}
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#8C5A3C]"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
                <span className="block text-[11px] text-[#6B665D]">
                  {t(
                    "(Avísanos por correo antes de enviar el tubo para confirmar la recepción y agilizar la inspección.)",
                    "(Please email us before posting the return tube so we can track receipt and speed up inspection.)"
                  )}
                </span>
              </p>
              <p>
                {t(
                  "Por la presente le comunico/comunicamos (*) que desisto de mi/desistimos de nuestro (*) contrato de venta del siguiente bien (*):",
                  "I/We (*) hereby give notice that I/We (*) withdraw from my/our (*) contract of sale of the following goods (*):"
                )}
              </p>
              <p>— {t("Referencia del pedido:", "Order reference:")} ____________________________</p>
              <p>— {t("Obra(s) y formato:", "Artwork(s) and format:")} ____________________________</p>
              <p>— {t("Pedido el / recibido el (*):", "Ordered on (*) / received on (*):")} ____________________________</p>
              <p>— {t("Nombre del consumidor y usuario:", "Name of consumer(s):")}</p>
              <p>— {t("Domicilio del consumidor y usuario:", "Address of consumer(s):")}</p>
              <p>— {t("Firma del consumidor y usuario (solo si se presenta en papel):", "Signature of consumer(s) (only if this form is notified on paper):")}</p>
              <p>— {t("Fecha:", "Date:")} ____________________________</p>
              <p className="text-[11px] text-[#6B665D]">
                {t("(*) Táchese lo que no proceda.", "(*) Delete as appropriate.")}
              </p>
            </div>
          </section>

          <div className="mt-12 border-t border-[#DDD6C8] pt-8 text-xs text-[#5E5A51] space-y-2">
            <p>
              <strong className="text-[#161614]">
                {t("Garantía legal de 3 años:", "3-year legal warranty:")}
              </strong>{" "}
              {t(
                "Todas las láminas cuentan con la garantía legal de conformidad de 3 años desde la entrega frente a defectos de fabricación o impresión. Si observas daños de transporte, recomendamos avisar en las primeras 48 horas con fotos del tubo y la lámina para agilizar la gestión (es únicamente una recomendación y no limita tus derechos legales).",
                "All prints carry the statutory 3-year legal conformity warranty from delivery against manufacturing or printing defects. If you notice transit damage, we recommend notifying us within 48 hours with photos of the tube and print to speed up resolution (this is a recommendation only and never limits your statutory rights)."
              )}
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-4 border-t border-[#DDD6C8] pt-8">
            <Link
              href={href("/condiciones")}
              className="inline-flex min-h-[44px] items-center border border-[#D5CDBA] bg-[#FAF7F2] px-6 py-3 text-sm font-medium text-[#161614] transition hover:border-[#161614]"
            >
              {t("← Ver Condiciones de Compra", "← Back to Terms & Conditions")}
            </Link>
            <Link
              href={href("/prints")}
              className="inline-flex min-h-[44px] items-center bg-[#161614] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
            >
              {t("Ir a la tienda", "Go to print shop")}
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
