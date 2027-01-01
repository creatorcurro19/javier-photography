"use client";

import { useState } from "react";
import Container from "@/components/ui/Container";
import JaralEmblem from "@/components/ui/JaralEmblem";
import { AndalusianCornerOrnaments } from "@/components/ui/AndalusianMotif";
import Link from "@/components/ui/LocalizedLink";
import { getGiftCardFaqs, PRINT_EDITIONS_COUNT } from "@/data/gift-card";
import { trackEvent } from "@/lib/analytics";
import { useCurrency } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n";
import { useClientSearchParamsString } from "@/lib/url-search";

const GIFT_TIERS = [
  {
    amountEur: 120,
    noteEs: "Saldo libre aplicable a cualquier obra y formato",
    noteEn: "Flexible credit toward any artwork and print size",
  },
  {
    amountEur: 210,
    noteEs: "Saldo libre · Incluye envío asegurado gratis al canjear",
    noteEn: "Flexible credit · Qualifies for free insured shipping",
  },
  {
    amountEur: 350,
    noteEs: "Saldo amplio para gran formato o varias láminas",
    noteEn: "Generous credit for large prints or multiple editions",
  },
  {
    amountEur: 500,
    noteEs: "Saldo coleccionista para gran formato o conjunto",
    noteEn: "Collector credit for statement prints or wall sets",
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

  const [amountEur, setAmountEur] = useState<number>(210);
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
      <div className="min-h-screen bg-[#F4F0E8] pt-28 pb-20 text-[#161614] print:bg-white print:pt-8 print:text-neutral-900">
        <Container className="max-w-2xl">
          <div className="text-center print:hidden">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
              ✓ {t("Tarjeta Regalo Activada", "Gift Card Activated")}
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[#161614]">
              {t("Tu Tarjeta Regalo está lista", "Your Fine Art Gift Voucher is Ready")}
            </h1>
            <p className="mt-2 text-sm text-[#5E5A51]">
              {t(
                "También hemos enviado el código activo por correo electrónico. Puedes imprimir o guardar este vale regalo en PDF para entregarlo en mano.",
                "We have also emailed the active code. You can print or save this gift voucher as a PDF to present in person."
              )}
            </p>
          </div>

          {/* Vale regalo imprimible */}
          <article className="mt-8 relative overflow-hidden border border-[#DFD8CA] bg-white p-8 sm:p-12 text-center shadow-sm print:border-neutral-800 print:bg-white print:shadow-none">
            <AndalusianCornerOrnaments className="text-[#8C5A3C]/45" />
            <div className="pointer-events-none absolute inset-3 border border-[#DFD8CA] print:border-neutral-300" />
            <div className="relative z-10 flex flex-col items-center">
              <JaralEmblem className="h-12 w-12 text-[#161614]" />
              <p className="mt-4 font-serif text-2xl tracking-[0.16em] text-[#161614] print:text-neutral-900">
                JARAL
              </p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C] print:text-neutral-600">
                {t("Vale Regalo Fine Art", "Fine Art Gift Voucher")}
              </p>

              <p className="mt-7 font-serif text-4xl sm:text-5xl font-normal text-[#161614] print:text-neutral-900">
                {confirmedAmt} {confirmedCur}
              </p>

              <div className="mt-6 space-y-1 text-sm text-[#4E4A42] print:text-neutral-800">
                <p>
                  <span className="text-xs uppercase tracking-[0.1em] text-[#6B665D] print:text-neutral-500">
                    {t("Para:", "For:")}{" "}
                  </span>
                  <strong className="font-serif text-lg font-normal text-[#161614] print:text-neutral-900">
                    {confirmedTo}
                  </strong>
                </p>
                <p>
                  <span className="text-xs uppercase tracking-[0.1em] text-[#6B665D] print:text-neutral-500">
                    {t("De parte de:", "From:")}{" "}
                  </span>
                  <span>{confirmedFrom}</span>
                </p>
              </div>

              {confirmedMsg && (
                <blockquote className="mt-5 max-w-md border-l-2 border-[#8C5A3C] pl-4 text-left font-serif italic text-sm text-[#34312C] print:text-neutral-700">
                  «{confirmedMsg}»
                </blockquote>
              )}

              <div className="mt-7 border border-[#DFD8CA] bg-[#FAF7F2] px-6 py-4 print:border-neutral-400 print:bg-neutral-50">
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#8C5A3C] print:text-neutral-600">
                  {t("Código de Canje (Stripe Checkout)", "Redemption Code (Stripe Checkout)")}
                </p>
                <p className="mt-1.5 font-mono text-xl sm:text-2xl font-semibold tracking-[0.18em] text-[#161614] print:text-neutral-900">
                  {confirmedCode}
                </p>
              </div>

              <p className="mt-6 max-w-md text-xs leading-relaxed text-[#6B665D] print:text-neutral-600">
                {t(
                  "Canjeable en www.jaraleditions.com/prints durante 12 meses en cualquier lámina Fine Art de edición limitada.",
                  "Redeemable at www.jaraleditions.com/en/prints for 12 months toward any limited-edition Fine Art print."
                )}
              </p>
            </div>
          </article>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="bg-[#161614] px-7 py-3 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] cursor-pointer"
            >
              {t("Imprimir / Guardar PDF", "Print / Save PDF")}
            </button>
            <Link
              href="/prints"
              className="border border-[#D5CDBA] bg-[#FAF7F2] px-6 py-3 text-sm font-medium text-[#161614] transition hover:border-[#161614]"
            >
              {t("Explorar Láminas →", "Browse Prints →")}
            </Link>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F0E8] pt-28 pb-20 text-[#161614]">
      <Container>
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
            {t("Regalar una foto sin adivinar la medida", "Gift a print without guessing the size")}
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-normal text-[#161614]">
            {t("Tarjeta regalo", "Fine Art gift card")}
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5E5A51]">
            {t(
              "Si sabes que le gusta la fotografía pero no sabes qué tamaño cabe en su pared ni qué tema prefiere, regálale el vale. En cuanto pagas tienes el código personal activo por un año y un PDF por si lo quieres imprimir y dar en mano.",
              "When you know someone would love a print but aren't sure what fits their wall, send a gift card. Right after checkout you get a 12-month personal code and a printable PDF."
            )}
          </p>
        </div>

        {regaloStatus === "cancelado" && (
          <div className="mt-6 border border-[#8C5A3C]/40 bg-[#FAF7F2] p-4 text-xs font-medium text-[#8C5A3C]">
            {t(
              "El pago no se completó. Puedes ajustar el importe o intentarlo de nuevo cuando quieras.",
              "Payment was cancelled. You can adjust the details or try again anytime."
            )}
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Vista previa interactiva en vivo */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
            <div className="relative overflow-hidden border border-[#DFD8CA] bg-white p-7 sm:p-8 shadow-sm">
              <AndalusianCornerOrnaments className="text-[#8C5A3C]/40" />
              <div className="pointer-events-none absolute inset-2.5 border border-[#EEEAE0]" />
              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <JaralEmblem className="h-9 w-9 text-[#161614]" />
                    <div>
                      <p className="font-serif text-base tracking-[0.16em] text-[#161614] leading-none">
                        JARAL
                      </p>
                      <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
                        {t("Tarjeta Regalo", "Gift Card")}
                      </p>
                    </div>
                  </div>
                  <span className="font-serif text-2xl sm:text-3xl font-normal text-[#8C5A3C]">
                    {formatShort(amountEur)}
                  </span>
                </div>

                <div className="border-y border-[#EEEAE0] py-4 space-y-1.5">
                  <p className="text-xs text-[#6B665D]">
                    {t("Para:", "For:")}{" "}
                    <span className="font-serif text-base text-[#161614]">
                      {recipientName.trim() || t("Nombre del destinatario", "Recipient name")}
                    </span>
                  </p>
                  <p className="text-xs text-[#6B665D]">
                    {t("De:", "From:")}{" "}
                    <span className="font-medium text-[#4E4A42]">
                      {senderName.trim() || t("Tu nombre", "Your name")}
                    </span>
                  </p>
                  {message.trim() && (
                    <p className="pt-2 font-serif italic text-xs leading-relaxed text-[#5E5A51]">
                      «{message.trim()}»
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] font-medium text-[#6B665D]">
                  <span>{t("Papel algodón Fine Art", "Cotton Archival Paper")}</span>
                  <span className="text-[#8C5A3C]">{t("Válida 12 meses", "Valid 12 months")}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-[#DDD6C8] pt-4 space-y-1.5 text-xs text-[#5E5A51]">
              <p>
                {t(
                  "Código personal listo nada más pagar",
                  "Personal code activated right after payment"
                )}
              </p>
              <p>
                {t(
                  "Vale en PDF listo para imprimir o mandar por correo",
                  "Printable PDF voucher ready right away"
                )}
              </p>
              <p>
                {t(
                  `Válida durante un año para cualquiera de las ${PRINT_EDITIONS_COUNT} láminas`,
                  `Valid for 12 months across all ${PRINT_EDITIONS_COUNT} prints`
                )}
              </p>
            </div>
          </div>

          {/* Formulario de configuración */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 border border-[#DDD6C8] bg-[#FAF7F2] p-6 sm:p-8 space-y-6"
          >
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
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
                      className={`border p-4 text-left transition cursor-pointer ${
                        selected
                          ? "border-[#161614] bg-white shadow-sm ring-1 ring-[#161614]"
                          : "border-[#D5CDBA] bg-white/70 hover:border-[#8C5A3C]"
                      }`}
                    >
                      <span className="block font-serif text-2xl font-normal text-[#161614]">
                        {formatFull(tier.amountEur)}
                      </span>
                      <span className="mt-1 block text-xs text-[#6B665D]">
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
                  className="block text-xs font-medium uppercase tracking-[0.1em] text-[#5E5A51]"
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
                  className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-sm text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="gift-sender"
                  className="block text-xs font-medium uppercase tracking-[0.1em] text-[#5E5A51]"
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
                  className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-sm text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="gift-recipient-email"
                className="block text-xs font-medium uppercase tracking-[0.1em] text-[#5E5A51]"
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
                className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-sm text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gift-message"
                className="block text-xs font-medium uppercase tracking-[0.1em] text-[#5E5A51]"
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
                className="mt-1.5 w-full border border-[#D5CDBA] bg-white px-3.5 py-2.5 text-sm text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
              />
            </div>

            {error && <p className="text-xs font-medium text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] bg-[#161614] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] disabled:opacity-60 cursor-pointer"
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
        <section className="mt-16 border-t border-[#DDD6C8] pt-12">
          <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#161614]">
            {t(
              "Cómo funciona en tres pasos",
              "Gift limited-edition Fine Art photography in three simple steps"
            )}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="border-t border-[#DDD6C8] pt-4 space-y-2">
              <h3 className="font-serif text-lg font-normal text-[#161614]">
                {t("Configura importe y dedicatoria", "Choose value & dedication")}
              </h3>
              <p className="text-sm leading-relaxed text-[#5E5A51]">
                {t(
                  "Elige entre 120 €, 210 €, 350 € o 500 € (también en USD o GBP), personaliza el mensaje y decide si quieres enviarla directo a su email o entregar el vale en mano. El importe funciona como saldo íntegro aplicable a cualquier lámina y tamaño.",
                  "Pick 120, 210, 350, or 500 EUR equivalents in EUR, USD, or GBP, add your note, and choose direct recipient email delivery or printable hand delivery. The full value applies as flexible credit toward any edition and size."
                )}
              </p>
            </div>
            <div className="border-t border-[#DDD6C8] pt-4 space-y-2">
              <h3 className="font-serif text-lg font-normal text-[#161614]">
                {t("Activación inmediata en Stripe", "Instant Stripe code & PDF")}
              </h3>
              <p className="text-sm leading-relaxed text-[#5E5A51]">
                {t(
                  "Al confirmarse el pago se genera automáticamente el código único JARAL-GIFT-XXXXXX con validez de 12 meses y el vale listo para imprimir.",
                  "Right after payment completes, your unique 12-month JARAL-GIFT-XXXXXX redemption code activates automatically alongside a printable gallery PDF voucher."
                )}
              </p>
            </div>
            <div className="border-t border-[#DDD6C8] pt-4 space-y-2">
              <h3 className="font-serif text-lg font-normal text-[#161614]">
                {t("Prueba en pared y envío en tubo rígido", "Preview on wall & insured dispatch")}
              </h3>
              <p className="text-sm leading-relaxed text-[#5E5A51]">
                {t(
                  `La persona entra en la web, elige entre las ${PRINT_EDITIONS_COUNT} láminas, las prueba con una foto de su propia pared y la recibe en tubo duro en su casa.`,
                  `Your recipient browses all ${PRINT_EDITIONS_COUNT} editions, tries them over a photo of their own wall, and receives the print unframed in a tough protective tube.`
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Preguntas frecuentes de Tarjeta Regalo (sincronizadas con FAQPage Schema) */}
        <section className="mt-14 border-t border-[#DDD6C8] pt-12">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <h2 className="font-serif text-2xl font-normal text-[#161614]">
              {t("Validez, envíos y canje", "Validity, Shipping & Redemption")}
            </h2>
            <Link
              href="/prints"
              className="text-xs font-medium text-[#8C5A3C] underline underline-offset-4 decoration-[#D5CDBA] hover:text-[#161614] transition"
            >
              {t(
                `Ver las ${PRINT_EDITIONS_COUNT} láminas de edición limitada →`,
                `Explore all ${PRINT_EDITIONS_COUNT} limited prints →`
              )}
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-3">
            {giftFaqs.map((faq) => (
              <details
                key={faq.q}
                open
                className="border-b border-[#DDD6C8] py-4"
              >
                <summary className="cursor-pointer list-none font-serif text-base font-normal text-[#161614]">
                  {faq.q}
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-[#5E5A51]">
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
