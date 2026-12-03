"use client";

import { Suspense, useState } from "react";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import CollectorSignup from "@/components/ui/CollectorSignup";
import DirectPrintsCatalog from "@/components/prints/DirectPrintsCatalog";
import PaymentFeedback from "@/components/prints/PaymentFeedback";
import { getPlazos } from "@/data/plazos";
import {
  BASE_PRINT_FORMATS,
  PRINT_FORMAT_ORDER,
  computeManchaDimensions,
  formatPaperDimensions,
  type PrintFormatId,
} from "@/data/formatos";
import { PAGOS_ACTIVOS } from "@/data/site-config";
import { useLanguage } from "@/lib/i18n";
import { useCurrency } from "@/lib/currency";
import { FREE_INTL_SHIPPING_THRESHOLD_EUR } from "@/types/cart";
import type { Photo } from "@/types/photo";

interface PrintsPageContentProps {
  printable: Photo[];
  priceRanges: Record<PrintFormatId, { min: number; max: number }>;
  faqs?: { q: string; a: string }[];
}

export default function PrintsPageContent({
  printable,
  priceRanges,
  faqs = [],
}: PrintsPageContentProps) {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const plazos = getPlazos(lang);
  const { formatShort, formatRange } = useCurrency(lang);
  const [guideOpen, setGuideOpen] = useState(false);

  const freeThresholdLabel = formatShort(FREE_INTL_SHIPPING_THRESHOLD_EUR);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0B0C0E] pt-24 sm:pt-28 pb-16 text-[#EBE7DF]">
      <Container className="relative z-10">
        <Suspense fallback={null}>
          <PaymentFeedback />
        </Suspense>

        {/* Cabecera Clara orientada a compra inmediata */}
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#C5A880]">
              {PAGOS_ACTIVOS
                ? t(
                    `Tienda Fine Art · -15 % en 2+ obras · Envío gratis Canarias y +${freeThresholdLabel}`,
                    `Signed Limited Editions · 15% Off 2+ Prints · Free Shipping Over ${freeThresholdLabel}`
                  )
                : t(
                    "Copias Fine Art por encargo · Envío gratis en Canarias",
                    `Limited Fine Art Prints · Free Shipping Over ${freeThresholdLabel}`
                  )}
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-light tracking-tight text-[#EBE7DF]">
              {t("Comprar Láminas Fine Art", "Limited Edition Fine Art Prints")}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#A39E93] font-light">
              {isEn
                ? "Museum-grade 100% cotton Hahnemühle prints, hand-signed and numbered (12–30 editions). Printed in 7–10 business days and shipped unframed in a crush-proof rigid tube to the US (12–20 business days)."
                : "Elige tu fotografía y tamaño (Estudio, Galería o Gran Colección). Impresión bajo pedido en papel 100% algodón Hahnemühle 308g, firmada, numerada y enviada sin marco en tubo rígido asegurado."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start lg:self-end">
            <Link
              href="/regalar"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#C5A880]/40 bg-[#C5A880]/10 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#E5D3B3] transition hover:border-[#C5A880] hover:bg-[#C5A880] hover:text-[#0B0C0E]"
            >
              <span>✦ {t("Tarjeta Regalo", "Gift Card")}</span>
            </Link>
            <button
              type="button"
              onClick={() => setGuideOpen((prev) => !prev)}
              aria-expanded={guideOpen}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#151618] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#EBE7DF] transition hover:border-[#C5A880] hover:text-white cursor-pointer"
            >
              <span>
                {t("Guía de tamaños y envío", "Size & Framing Guide")}
              </span>
              <span className="text-[#C5A880]">{guideOpen ? "▴" : "▾"}</span>
            </button>
          </div>
        </div>

        {/* Barra Compacta de Garantías (No empuja el catálogo fuera del viewport móvil) */}
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-white/[0.08] py-3 font-mono text-[10px] sm:text-[11px] text-[#D4CEC3]">
          <span className="text-[#E5D3B3]">
            <span className="text-[#C5A880]">✦</span>{" "}
            {t("Díptico / Tríptico: -15 % automático (2+ obras)", "Collector Set: Auto 15% off 2+ prints")}
          </span>
          <span>
            <span className="text-[#C5A880]">✓</span>{" "}
            {isEn
              ? `Free Insured US Shipping over ${freeThresholdLabel} (${formatShort(29)} under)`
              : `Envío asegurado gratis desde ${freeThresholdLabel} (Canarias 0 €)`}
          </span>
          <span>
            <span className="text-[#C5A880]">✓</span>{" "}
            {t("Certificado firmado ISO 9706", "Hand-signed COA · ISO 9706")}
          </span>
          <span>
            <span className="text-[#C5A880]">✓</span>{" "}
            {t("Reposición gratis por daño", "100% free damage replacement")}
          </span>
        </div>

        {/* Enlaces contextuales a las Guías Fine Art */}
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[10px] text-[#A39E93]">
          <span className="uppercase tracking-[0.18em] text-[#C5A880]">
            {t("Guías útiles:", "Collector guides:")}
          </span>
          <Link
            href="/guias/guia-tamanos-sobre-sofa"
            className="underline decoration-white/20 underline-offset-4 hover:text-white hover:decoration-[#C5A880]"
          >
            {t("Cómo elegir tamaño sobre sofá", "Sofa & wall sizing guide")}
          </Link>
          <Link
            href="/guias/como-enmarcar-lamina-fine-art"
            className="underline decoration-white/20 underline-offset-4 hover:text-white hover:decoration-[#C5A880]"
          >
            {t("Cómo enmarcar sin cristal roto", "Framing an unframed print")}
          </Link>
          <Link
            href="/guias"
            className="text-[#C5A880] hover:text-white"
          >
            {t("Todas las guías →", "All guides →")}
          </Link>
        </div>

        {/* Guía Desplegable de Formatos (Cards en móvil, tabla en escritorio — sin recortes!) */}
        {guideOpen && (
          <div className="mt-5 rounded-xl border border-[#C5A880]/25 bg-[#141519] p-4 sm:p-6 space-y-4">
            {/* Mobile stacked cards */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {PRINT_FORMAT_ORDER.map((id) => {
                const spec = BASE_PRINT_FORMATS[id];
                const mancha = computeManchaDimensions(spec.dimensions, id, lang);
                const range = priceRanges[id];
                return (
                  <div
                    key={id}
                    className="rounded-lg border border-white/[0.08] bg-[#0B0C0E]/75 p-4 space-y-1.5 font-mono text-xs"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-serif text-base text-[#F7F4EE]">
                        {isEn ? spec.nameEn : spec.name}
                      </span>
                      <span className="text-[#C5A880] font-semibold">
                        {formatRange(range.min, range.max)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#D4CEC3]">
                      {t("Papel:", "Paper:")} {formatPaperDimensions(spec.dimensions, lang)}
                    </p>
                    <p className="text-[10px] text-[#8E8A80]">{mancha.label}</p>
                    <p className="text-[10px] text-[#A39E93]">{plazos.tabla}</p>
                  </div>
                );
              })}
            </div>

            {/* Desktop clean table */}
            <div className="hidden md:block overflow-x-auto border border-white/[0.08] bg-[#0B0C0E]/50">
              <table className="w-full text-left font-mono text-[11px]">
                <thead className="border-b border-white/[0.08] text-[10px] uppercase tracking-[0.2em] text-[#A39E93]">
                  <tr>
                    <th className="px-4 py-2.5 font-normal">{t("Formato", "Format")}</th>
                    <th className="px-4 py-2.5 font-normal">{t("Papel", "Paper Size")}</th>
                    <th className="px-4 py-2.5 font-normal">{t("Mancha de imagen", "Image Area")}</th>
                    <th className="px-4 py-2.5 font-normal">{t("Precio", "Price")}</th>
                    <th className="px-4 py-2.5 font-normal">{t("Entrega", "Delivery")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-[#D4CEC3]">
                  {PRINT_FORMAT_ORDER.map((id) => {
                    const spec = BASE_PRINT_FORMATS[id];
                    const mancha = computeManchaDimensions(spec.dimensions, id, lang);
                    const range = priceRanges[id];
                    return (
                      <tr key={id}>
                        <td className="px-4 py-2.5 text-[#EBE7DF]">
                          {isEn ? spec.nameEn : spec.name}
                        </td>
                        <td className="px-4 py-2.5">{formatPaperDimensions(spec.dimensions, lang)}</td>
                        <td className="px-4 py-2.5">{mancha.label}</td>
                        <td className="px-4 py-2.5 text-[#C5A880] whitespace-nowrap">
                          {formatRange(range.min, range.max)}
                        </td>
                        <td className="px-4 py-2.5 text-[#A39E93]">{plazos.tabla}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs text-[#A39E93] font-light">
              <p>
                <strong className="text-[#EBE7DF] font-medium">
                  {t("Envíos asegurados:", "US & Worldwide Shipping:")}
                </strong>{" "}
                {isEn
                  ? `FREE Insured Air Shipping on orders over ${freeThresholdLabel} (Gallery & Grand Collection qualify automatically). Flat ${formatShort(29)} under ${freeThresholdLabel}. Billed natively via Stripe.`
                  : `Canarias 0 € · Península 18 € · Europa y EE. UU. 29 € · Envío asegurado GRATIS en pedidos desde ${freeThresholdLabel}.`}
              </p>
              <p>
                <strong className="text-[#EBE7DF] font-medium">
                  {t("Consejo de enmarcado:", "Easy US Framing Tip:")}
                </strong>{" "}
                {isEn
                  ? "Every print includes a 3–5 cm (1.2–2 in) archival white border ready for off-the-shelf IKEA US frames (50×70 / 70×100 cm) or online US custom framers like Framebridge—zero glass breakage risk in transit."
                  : "Cada lámina incluye margen blanco perimetral de 3–5 cm listo para enmarcar directamente sin cristal roto en el envío (compatible con marcos estándar 50×70 y 70×100 cm)."}
              </p>
            </div>
          </div>
        )}

        {/* Catálogo de Compra Directa 100% presente en SSR HTML (sin bailout Suspense) */}
        <DirectPrintsCatalog allPhotos={printable} />

        {/* Visible Collector FAQ Accordion (Sincronizado 100% con JSON-LD FAQPage) */}
        {faqs.length > 0 && (
          <section
            aria-labelledby="prints-faq-heading"
            className="mt-20 border-t border-white/[0.08] pt-14"
          >
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#C5A880]">
                {t("Preguntas Frecuentes", "Collector FAQ")}
              </p>
              <h2
                id="prints-faq-heading"
                className="mt-2 font-serif text-3xl font-light text-[#EBE7DF]"
              >
                {t(
                  "Envío, papel de museo y garantía de entrega",
                  "US Shipping, Framing & Authenticity"
                )}
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {faqs.map((item) => (
                <details
                  key={item.q}
                  open
                  className="group rounded-lg border border-white/[0.08] bg-[#151618]/70 p-5 sm:p-6 transition hover:border-[#C5A880]/40"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-lg text-[#F7F4EE]">
                    <span>{item.q}</span>
                    <span className="font-mono text-xs text-[#C5A880] transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-xs sm:text-sm font-light leading-relaxed text-[#A39E93]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}
      </Container>

      <div className="mt-16">
        <CollectorSignup compact />
      </div>
    </div>
  );
}
