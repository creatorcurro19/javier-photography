"use client";

import { useState } from "react";
import Container from "@/components/ui/Container";
import JaralEmblem from "@/components/ui/JaralEmblem";
import Link from "@/components/ui/LocalizedLink";
import { getGiftCardFaqs, PRINT_EDITIONS_COUNT } from "@/data/gift-card";
import { trackEvent } from "@/lib/analytics";
import { useCurrency } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n";
import { useClientSearchParamsString } from "@/lib/url-search";

const GIFT_TIERS = [
  {
    amountEur: 100,
    noteEs: "Ideal para Formato Estudio (30 × 40 cm)",
    noteEn: "Ideal for Studio Format (12 × 16 in)",
  },
  {
    amountEur: 200,
    noteEs: "Ideal para Formato Galería (50 × 70 cm)",
    noteEn: "Ideal for Gallery Format (20 × 28 in)",
  },
  {
    amountEur: 350,
    noteEs: "Gran Colección o Díptico + Envío Gratis",
    noteEn: "Collector Format or Diptych + Free Shipping",
  },
  {
    amountEur: 500,
    noteEs: "Gran Formato o Tríptico Coleccionista",
    noteEn: "Statement Large Format or Triptych",
  },
] as const;

export default function GiftCardPageContent() {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const { currency, formatFull, formatShort } = useCurrency(lang);
  const rawSearch = useClientSearchParamsString();
  const searchParams = new URLSearchParams(rawSearch);
  const giftFaqs = getGiftCardFaqs(lang);

  const regaloStatus = searchParams.get("regalo");
  const confirmedCode = searchParams.get("code") || "";
  const confirmedAmt = searchParams.get("amt") || "";
  const confirmedCur = searchParams.get("cur") || currency.toUpperCase();
  const confirmedTo = searchParams.get("to") || "";
  const confirmedFrom = searchParams.get("from") || "";
  const confirmedMsg = searchParams.get("msg") || "";

  const [amountEur, setAmountEur] = useState<number>(200);
  const [recipientName, setRecipientName] = useState("");
  const [senderName, setSenderName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!recipientName.trim() || !senderName.trim()) {
      setError(
        t(
          "Por favor indica el nombre de quien recibe y el tuyo.",
          "Please enter both recipient and sender names."
        )
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/gift-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountEur,
          currency,
          lang,
          recipientName: recipientName.trim(),
          senderName: senderName.trim(),
          recipientEmail: recipientEmail.trim() || undefined,
          message: message.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.url) {
        trackEvent("checkout_iniciado", {
          modo: "gift-card",
          importe: amountEur,
          divisa: currency.toUpperCase(),
        });
        window.location.href = data.url;
        return;
      }
      setError(
        data?.error ||
          t(
            "No pudimos iniciar el pago de la tarjeta regalo. Inténtalo de nuevo.",
            "We couldn't start gift card checkout. Please try again."
          )
      );
    } catch {
      setError(t("Error de conexión. Inténtalo de nuevo.", "Connection error. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  if (regaloStatus === "confirmado" && confirmedCode) {
    return (
      <div className="min-h-screen bg-[#0B0C0E] pt-28 pb-20 text-[#EBE7DF] print:bg-white print:pt-8 print:text-neutral-900">
        <Container className="max-w-2xl">
          <div className="text-center print:hidden">
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C5A880]">
              ✓ {t("Tarjeta Regalo Activada", "Gift Card Activated")}
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-light text-[#F7F4EE]">
              {t("Tu Certificado Regalo está listo", "Your Fine Art Gift Certificate is Ready")}
            </h1>
            <p className="mt-2 text-sm text-[#A39E93] font-light">
              {t(
                "También hemos enviado el código activo por correo electrónico. Puedes imprimir o guardar este certificado en PDF para entregarlo en mano.",
                "We have also emailed the active code. You can print or save this luxury certificate as a PDF to present in person."
              )}
            </p>
          </div>

          {/* Certificado imprimible de lujo */}
          <article className="mt-8 relative overflow-hidden rounded-xl border border-[#C5A880]/55 bg-[#121317] p-8 sm:p-12 text-center shadow-2xl print:border-neutral-800 print:bg-white print:shadow-none">
            <div className="pointer-events-none absolute inset-3 border border-[#C5A880]/20 print:border-neutral-300" />
            <div className="relative z-10 flex flex-col items-center">
              <JaralEmblem className="h-12 w-12 rounded-xl ring-1 ring-[#C5A880]/45" />
              <p className="mt-4 font-serif text-2xl tracking-[0.34em] text-[#F7F4EE] print:text-neutral-900">
                JARAL
              </p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.28em] text-[#C5A880] print:text-neutral-600">
                {t("Certificado de Regalo Fine Art", "Fine Art Gift Certificate")}
              </p>

              <p className="mt-7 font-serif text-4xl sm:text-5xl font-light text-[#F7F4EE] print:text-neutral-900">
                {confirmedAmt} {confirmedCur}
              </p>

              <div className="mt-6 space-y-1 text-sm text-[#D4CEC3] print:text-neutral-800">
                <p>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#A39E93] print:text-neutral-500">
                    {t("Para:", "For:")}{" "}
                  </span>
                  <strong className="font-serif text-lg font-normal text-[#F7F4EE] print:text-neutral-900">
                    {confirmedTo}
                  </strong>
                </p>
                <p>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#A39E93] print:text-neutral-500">
                    {t("De parte de:", "From:")}{" "}
                  </span>
                  <span>{confirmedFrom}</span>
                </p>
              </div>

              {confirmedMsg && (
                <blockquote className="mt-5 max-w-md border-l-2 border-[#C5A880] pl-4 text-left font-serif italic text-sm text-[#EBE7DF]/90 print:text-neutral-700">
                  «{confirmedMsg}»
                </blockquote>
              )}

              <div className="mt-7 rounded-lg border border-[#C5A880]/45 bg-[#0B0C0E] px-6 py-4 print:border-neutral-400 print:bg-neutral-50">
                <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-[#C5A880] print:text-neutral-600">
                  {t("Código de Canje (Stripe Checkout)", "Redemption Code (Stripe Checkout)")}
                </p>
                <p className="mt-1.5 font-mono text-xl sm:text-2xl font-semibold tracking-[0.22em] text-[#F7F4EE] print:text-neutral-900">
                  {confirmedCode}
                </p>
              </div>

              <p className="mt-6 max-w-md font-mono text-[10px] leading-relaxed text-[#8E8A80] print:text-neutral-600">
                {t(
                  "Canjeable en www.jaraleditions.com/prints durante 12 meses en cualquier lámina de edición limitada firmada sobre papel algodón Hahnemühle 308g.",
                  "Redeemable at www.jaraleditions.com/en/prints for 12 months toward any signed limited-edition cotton Hahnemühle Fine Art print."
                )}
              </p>
            </div>
          </article>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-lg border border-[#C5A880] bg-[#C5A880] px-7 py-3 font-mono text-xs uppercase tracking-[0.2em] font-semibold text-[#0B0C0E] transition hover:bg-white hover:border-white cursor-pointer"
            >
              {t("Imprimir / Guardar PDF", "Print / Save PDF")}
            </button>
            <Link
              href="/prints"
              className="rounded-lg border border-white/20 bg-[#151618] px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-[#EBE7DF] transition hover:border-[#C5A880] hover:text-white"
            >
              {t("Explorar Láminas →", "Browse Prints →")}
            </Link>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0C0E] pt-28 pb-20 text-[#EBE7DF]">
      <Container>
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C5A880]">
            {t("JARAL · Regalar Arte de Autor", "JARAL · Gift Fine Art")}
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-light text-[#F7F4EE]">
            {t("Tarjeta Regalo Fine Art", "Fine Art Digital Gift Card")}
          </h1>
          <p className="mt-3 text-sm sm:text-base font-light leading-relaxed text-[#A39E93]">
            {t(
              "¿Quieres regalar una fotografía de edición limitada pero prefieres que la otra persona elija su obra y tamaño exactos? Recibirás un código único activo al instante y un certificado imprimible de lujo válido 12 meses.",
              "Want to gift a signed limited-edition photograph while letting them choose their favorite frame and wall size? Receive an instant active code plus a printable gallery gift certificate valid for 12 months."
            )}
          </p>
        </div>

        {regaloStatus === "cancelado" && (
          <div className="mt-6 rounded-lg border border-amber-500/35 bg-amber-500/10 p-4 font-mono text-xs text-amber-200">
            {t(
              "El pago no se completó. Puedes ajustar el importe o intentarlo de nuevo cuando quieras.",
              "Payment was cancelled. You can adjust the details or try again anytime."
            )}
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Vista previa interactiva en vivo */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
            <div className="relative overflow-hidden rounded-xl border border-[#C5A880]/45 bg-gradient-to-br from-[#16171C] via-[#101115] to-[#0B0C0E] p-7 sm:p-8 shadow-2xl">
              <div className="pointer-events-none absolute inset-2.5 rounded-lg border border-[#C5A880]/15" />
              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <JaralEmblem className="h-9 w-9 rounded-lg ring-1 ring-[#C5A880]/40" />
                    <div>
                      <p className="font-serif text-base tracking-[0.3em] text-[#F7F4EE] leading-none">
                        JARAL
                      </p>
                      <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.22em] text-[#C5A880]">
                        {t("Tarjeta Regalo", "Gift Card")}
                      </p>
                    </div>
                  </div>
                  <span className="font-serif text-2xl sm:text-3xl font-light text-[#C5A880]">
                    {formatShort(amountEur)}
                  </span>
                </div>

                <div className="border-y border-white/[0.08] py-4 space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E8A80]">
                    {t("Para:", "For:")}{" "}
                    <span className="font-serif text-base normal-case tracking-normal text-[#F7F4EE]">
                      {recipientName.trim() || t("Nombre del destinatario", "Recipient name")}
                    </span>
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8E8A80]">
                    {t("De:", "From:")}{" "}
                    <span className="text-[#D4CEC3]">
                      {senderName.trim() || t("Tu nombre", "Your name")}
                    </span>
                  </p>
                  {message.trim() && (
                    <p className="pt-2 font-serif italic text-xs leading-relaxed text-[#E5D3B3]">
                      «{message.trim()}»
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-[#8E8A80]">
                  <span>Hahnemühle 308g · COA</span>
                  <span className="text-[#C5A880]">{t("Válida 12 meses", "Valid 12 months")}</span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-white/[0.08] bg-[#141519] p-4 space-y-1.5 font-mono text-[10px] text-[#A39E93]">
              <p>
                <span className="text-[#C5A880]">✓</span>{" "}
                {t(
                  "Código único activado al instante en Stripe Checkout",
                  "Unique redemption code activated instantly at Stripe Checkout"
                )}
              </p>
              <p>
                <span className="text-[#C5A880]">✓</span>{" "}
                {t(
                  "Certificado PDF listo para imprimir o reenviar por email",
                  "Printable PDF gift certificate ready immediately after payment"
                )}
              </p>
              <p>
                <span className="text-[#C5A880]">✓</span>{" "}
                {t(
                  `Válida para las ${PRINT_EDITIONS_COUNT} láminas firmadas y envío mundial`,
                  `Valid across all ${PRINT_EDITIONS_COUNT} signed prints with worldwide shipping`
                )}
              </p>
            </div>
          </div>

          {/* Formulario de configuración */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-xl border border-white/[0.08] bg-[#141519] p-6 sm:p-8 space-y-6"
          >
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.24em] text-[#C5A880]">
                {t("1. Elige el importe del regalo", "1. Choose gift value")}
              </label>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {GIFT_TIERS.map((tier) => {
                  const selected = amountEur === tier.amountEur;
                  return (
                    <button
                      key={tier.amountEur}
                      type="button"
                      onClick={() => setAmountEur(tier.amountEur)}
                      className={`rounded-lg border p-4 text-left transition cursor-pointer ${
                        selected
                          ? "border-[#C5A880] bg-[#C5A880]/15 ring-1 ring-[#C5A880]/60"
                          : "border-white/[0.08] bg-[#0B0C0E]/60 hover:border-white/30"
                      }`}
                    >
                      <span className="block font-serif text-2xl font-light text-[#F7F4EE]">
                        {formatFull(tier.amountEur)}
                      </span>
                      <span className="mt-1 block font-mono text-[10px] text-[#A39E93]">
                        {isEn ? tier.noteEn : tier.noteEs}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="gift-recipient"
                  className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#A39E93]"
                >
                  {t("Para (nombre) *", "Recipient name *")}
                </label>
                <input
                  id="gift-recipient"
                  type="text"
                  required
                  maxLength={80}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder={t("Ej. Laura Martínez", "e.g. Sarah Collins")}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#EBE7DF] placeholder-[#8E8A80]/60 focus:border-[#C5A880] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="gift-sender"
                  className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#A39E93]"
                >
                  {t("De parte de (tu nombre) *", "From (your name) *")}
                </label>
                <input
                  id="gift-sender"
                  type="text"
                  required
                  maxLength={80}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder={t("Ej. Carlos", "e.g. Alex")}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#EBE7DF] placeholder-[#8E8A80]/60 focus:border-[#C5A880] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="gift-recipient-email"
                className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#A39E93]"
              >
                {t(
                  "Email del destinatario (opcional — déjalo vacío si prefieres entregársela tú)",
                  "Recipient email (optional — leave blank if you prefer to deliver it yourself)"
                )}
              </label>
              <input
                id="gift-recipient-email"
                type="email"
                maxLength={140}
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="destinatario@correo.com"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#EBE7DF] placeholder-[#8E8A80]/60 focus:border-[#C5A880] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gift-message"
                className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#A39E93]"
              >
                {t("Dedicatoria personal (opcional)", "Personal dedication (optional)")}
              </label>
              <textarea
                id="gift-message"
                rows={3}
                maxLength={240}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t(
                  "Ej. Para que elijas la fotografía que quieras colgar en tu nueva casa.",
                  "e.g. Pick your favorite piece for your new home!"
                )}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-[#EBE7DF] placeholder-[#8E8A80]/60 focus:border-[#C5A880] focus:outline-none"
              />
            </div>

            {error && <p className="font-mono text-xs text-red-300">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-lg border border-[#C5A880] bg-[#C5A880] px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] font-semibold text-[#0B0C0E] transition hover:bg-white hover:border-white disabled:opacity-60 cursor-pointer"
            >
              {loading
                ? t("Abriendo Stripe...", "Opening Secure Checkout...")
                : t(
                    `Comprar Tarjeta Regalo (${formatFull(amountEur)}) →`,
                    `Purchase Gift Card (${formatFull(amountEur)}) →`
                  )}
            </button>
          </form>
        </div>

        {/* Cómo funciona (3 pasos claros + autoridad documental para SEO y conversión) */}
        <section className="mt-16 border-t border-white/[0.08] pt-12">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C5A880]">
            {t("Cómo funciona", "How It Works")}
          </p>
          <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-light text-[#F7F4EE]">
            {t(
              "Un regalo de galería en tres pasos sencillos",
              "Gift signed Fine Art photography in three simple steps"
            )}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-white/[0.08] bg-[#141519] p-5 space-y-2">
              <span className="font-mono text-[10px] text-[#C5A880]">01</span>
              <h3 className="font-serif text-lg text-[#F7F4EE]">
                {t("Configura importe y dedicatoria", "Choose value & dedication")}
              </h3>
              <p className="text-xs font-light leading-relaxed text-[#A39E93]">
                {t(
                  "Elige entre 100 €, 200 €, 350 € o 500 € (también en USD o GBP), personaliza el mensaje y decide si quieres enviarla directo a su email o entregar el certificado en mano.",
                  "Pick 100, 200, 350, or 500 EUR equivalents in EUR, USD, or GBP, add your note, and choose direct recipient email delivery or printable hand delivery."
                )}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#141519] p-5 space-y-2">
              <span className="font-mono text-[10px] text-[#C5A880]">02</span>
              <h3 className="font-serif text-lg text-[#F7F4EE]">
                {t("Activación inmediata en Stripe", "Instant Stripe code & PDF")}
              </h3>
              <p className="text-xs font-light leading-relaxed text-[#A39E93]">
                {t(
                  "Al confirmarse el pago se genera automáticamente el código único JARAL-GIFT-XXXXXX con validez de 12 meses y el certificado listo para imprimir.",
                  "Right after payment completes, your unique 12-month JARAL-GIFT-XXXXXX redemption code activates automatically alongside a printable gallery PDF certificate."
                )}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#141519] p-5 space-y-2">
              <span className="font-mono text-[10px] text-[#C5A880]">03</span>
              <h3 className="font-serif text-lg text-[#F7F4EE]">
                {t("Prueba en pared y envío en tubo rígido", "Preview on wall & insured dispatch")}
              </h3>
              <p className="text-xs font-light leading-relaxed text-[#A39E93]">
                {t(
                  `El destinatario explora las ${PRINT_EDITIONS_COUNT} láminas, las prueba en una foto de su propia pared y recibe su obra firmada a lápiz sobre Hahnemühle Photo Rag 308g.`,
                  `Your recipient explores all ${PRINT_EDITIONS_COUNT} limited editions, previews artwork on a photo of their own room, and receives their hand-signed cotton rag print in a rigid tube.`
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Preguntas frecuentes de Tarjeta Regalo (sincronizadas con FAQPage Schema) */}
        <section className="mt-14 border-t border-white/[0.08] pt-12">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C5A880]">
                {t("Dudas Frecuentes", "Gift Card FAQ")}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-light text-[#F7F4EE]">
                {t("Validez, envíos y canje", "Validity, Shipping & Redemption")}
              </h2>
            </div>
            <Link
              href="/prints"
              className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5A880] hover:text-white transition"
            >
              {t(
                `Ver las ${PRINT_EDITIONS_COUNT} láminas firmadas →`,
                `Explore all ${PRINT_EDITIONS_COUNT} limited prints →`
              )}
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {giftFaqs.map((faq) => (
              <details
                key={faq.q}
                open
                className="rounded-xl border border-white/[0.08] bg-[#141519] p-5"
              >
                <summary className="cursor-pointer list-none font-serif text-base text-[#F7F4EE]">
                  {faq.q}
                </summary>
                <p className="mt-2.5 text-xs font-light leading-relaxed text-[#A39E93]">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </Container>
    </div>
  );
}
