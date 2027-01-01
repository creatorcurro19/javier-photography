"use client";

import { Suspense, useState } from "react";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import CollectorSignup from "@/components/ui/CollectorSignup";
import CuratedWallSetsSection from "@/components/prints/CuratedWallSetsSection";
import DirectPrintsCatalog from "@/components/prints/DirectPrintsCatalog";
import PaymentFeedback from "@/components/prints/PaymentFeedback";
import RealPrintSection from "@/components/prints/RealPrintSection";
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
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-24 sm:pt-28 pb-16 text-[#161614]">
      <Container className="relative z-10">
        <Suspense fallback={null}>
          <PaymentFeedback />
        </Suspense>

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#8C5A3C]">
              {PAGOS_ACTIVOS
                ? t(
                    `−15 % si te llevas 2 o más · Envío gratis en Canarias y desde ${freeThresholdLabel}`,
                    `15% off 2+ prints · Free shipping over ${freeThresholdLabel}`
                  )
                : t(
                    "Copias bajo pedido · Envío gratis en Canarias",
                    `Limited prints · Free shipping over ${freeThresholdLabel}`
                  )}
            </p>
            <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-normal tracking-tight text-[#161614]">
              {t("Láminas en papel algodón", "Cotton archival prints")}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#5E5A51] font-light">
              {isEn
                ? "Pick a photograph and size. Each print is made to order in 7–10 business days and ships unframed in a tough protective tube (indicative 10–20 days Europe / 12–25 days US, incl. customs buffer). Take two or more and 15% comes off automatically in your bag."
                : "Elige foto y tamaño. Se imprimen de una en una cuando haces el pedido y salen en tubo duro, sin marco. Si compras dos o más, el 15 % baja solo en la cesta."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-end">
            <Link
              href="/regalar"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center bg-[#161614] px-5 py-2.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
            >
              <span>{t("Regalar una lámina", "Gift a print")}</span>
            </Link>
            <button
              type="button"
              onClick={() => setGuideOpen((prev) => !prev)}
              aria-expanded={guideOpen}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 border border-[#D5CDBA] bg-[#FAF7F2] px-4 py-2.5 text-xs font-medium text-[#161614] transition hover:border-[#161614] cursor-pointer"
            >
              <span>{t("Medidas y envíos", "Sizes & delivery")}</span>
              <span className="text-[#8C5A3C]">{guideOpen ? "−" : "+"}</span>
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-[#DDD6C8] py-3 text-xs text-[#5E5A51]">
          <span className="font-medium text-[#8C5A3C]">
            {t("Pack de 2 o más: −15 %", "2+ prints: 15% off")}
          </span>
          <span className="hidden sm:inline text-[#CBC3B5]" aria-hidden="true">·</span>
          <span>
            {isEn
              ? `Free Insured US Shipping over ${freeThresholdLabel} (${formatShort(29)} under)`
              : `Envío gratis desde ${freeThresholdLabel} (Canarias 0 €)`}
          </span>
          <span className="hidden sm:inline text-[#CBC3B5]" aria-hidden="true">·</span>
          <span>
            {t(
              "14 días de desistimiento (devolución a cargo del comprador)",
              "14-day withdrawal right (buyer pays return shipping)"
            )}
          </span>
          <span className="hidden sm:inline text-[#CBC3B5]" aria-hidden="true">·</span>
          <span>
            {t("Garantía legal de 3 años", "3-year legal warranty")}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#6B665D]">
          <a
            href="#sets"
            className="inline-flex min-h-[28px] items-center font-medium text-[#8C5A3C] underline decoration-[#8C5A3C]/40 underline-offset-4 hover:text-[#161614] hover:decoration-[#161614]"
          >
            {t("Dípticos y Trípticos (−15 %) ↓", "Gallery Wall Sets (15% Off) ↓")}
          </a>
          <Link
            href="/guias/guia-tamanos-sobre-sofa"
            className="inline-flex min-h-[28px] items-center underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#161614] hover:decoration-[#8C5A3C]"
          >
            {t("Cómo elegir tamaño sobre sofá", "Sofa & wall sizing guide")}
          </Link>
          <Link
            href="/guias/como-enmarcar-lamina-fine-art"
            className="inline-flex min-h-[28px] items-center underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#161614] hover:decoration-[#8C5A3C]"
          >
            {t("Cómo enmarcar sin cristal roto", "Framing an unframed print")}
          </Link>
          <Link
            href="/guias"
            className="inline-flex min-h-[28px] items-center font-medium text-[#161614] hover:text-[#8C5A3C]"
          >
            {t("Guías →", "Guides →")}
          </Link>
        </div>

        {guideOpen && (
          <div className="mt-6 border-y border-[#DDD6C8] bg-[#FAF7F2] px-5 py-6 space-y-5">
            <div className="divide-y divide-[#E7E0D3] md:hidden">
              {PRINT_FORMAT_ORDER.map((id) => {
                const spec = BASE_PRINT_FORMATS[id];
                const mancha = computeManchaDimensions(spec.dimensions, id, lang);
                const range = priceRanges[id];
                return (
                  <div key={id} className="py-3.5 first:pt-0 last:pb-0 space-y-1 text-xs">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-serif text-base text-[#161614]">
                        {isEn ? spec.nameEn : spec.name}
                      </span>
                      <span className="text-[#8C5A3C] font-medium">
                        {formatRange(range.min, range.max)}
                      </span>
                    </div>
                    <p className="text-xs text-[#5E5A51]">
                      {t("Papel:", "Paper:")} {formatPaperDimensions(spec.dimensions, lang)}
                    </p>
                    <p className="text-[11px] text-[#6B665D]">{mancha.label}</p>
                    <p className="text-[11px] text-[#6B665D]">{plazos.tabla}</p>
                  </div>
                );
              })}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#DDD6C8] text-[#6B665D]">
                  <tr>
                    <th className="py-2.5 pr-4 font-medium">{t("Formato", "Format")}</th>
                    <th className="px-4 py-2.5 font-medium">{t("Papel", "Paper size")}</th>
                    <th className="px-4 py-2.5 font-medium">{t("Mancha de imagen", "Image area")}</th>
                    <th className="px-4 py-2.5 font-medium">{t("Precio", "Price")}</th>
                    <th className="py-2.5 pl-4 font-medium">{t("Entrega", "Delivery")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E0D3] text-[#5E5A51]">
                  {PRINT_FORMAT_ORDER.map((id) => {
                    const spec = BASE_PRINT_FORMATS[id];
                    const mancha = computeManchaDimensions(spec.dimensions, id, lang);
                    const range = priceRanges[id];
                    return (
                      <tr key={id}>
                        <td className="py-2.5 pr-4 font-serif text-sm text-[#161614]">
                          {isEn ? spec.nameEn : spec.name}
                        </td>
                        <td className="px-4 py-2.5">{formatPaperDimensions(spec.dimensions, lang)}</td>
                        <td className="px-4 py-2.5">{mancha.label}</td>
                        <td className="px-4 py-2.5 font-medium text-[#8C5A3C] whitespace-nowrap">
                          {formatRange(range.min, range.max)}
                        </td>
                        <td className="py-2.5 pl-4 text-[#6B665D]">{plazos.tabla}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[#DDD6C8] pt-4 sm:grid-cols-2 text-xs text-[#5E5A51] font-light">
              <p>
                <strong className="text-[#161614] font-medium">
                  {t("Envíos asegurados:", "US & Worldwide Shipping:")}
                </strong>{" "}
                {isEn
                  ? `FREE Insured Air Shipping on orders over ${freeThresholdLabel} (Gallery & Grand Collection qualify automatically). Flat ${formatShort(29)} under ${freeThresholdLabel}. Outside the Canary Islands, local VAT/import taxes and customs clearance are paid upon delivery.`
                  : `Canarias 0 € · Península 18 € · Europa y EE. UU. 29 € · Envío asegurado GRATIS en pedidos desde ${freeThresholdLabel}. Fuera de Canarias, los impuestos (IVA) y la gestión de aduana se pagan al recibir.`}
              </p>
              <p>
                <strong className="text-[#161614] font-medium">
                  {t("Enmarcado:", "Framing:")}
                </strong>{" "}
                {isEn
                  ? "Every print includes a 3–5 cm (1.2–2 in) archival white border ready for off-the-shelf IKEA US frames (50×70 / 70×100 cm) or online US custom framers like Framebridge—zero glass breakage risk in transit."
                  : "Cada lámina incluye margen blanco perimetral de 3–5 cm listo para enmarcar sin riesgo de cristal roto (compatible con marcos estándar 50×70 y 70×100 cm)."}
              </p>
            </div>
          </div>
        )}

        <CuratedWallSetsSection allPhotos={printable} />

        <RealPrintSection />

        <DirectPrintsCatalog allPhotos={printable} />

        {faqs.length > 0 && (
          <section
            aria-labelledby="prints-faq-heading"
            className="mt-20 border-t border-[#DDD6C8] pt-14"
          >
            <div className="max-w-2xl">
              <h2
                id="prints-faq-heading"
                className="font-serif text-3xl font-normal text-[#161614]"
              >
                {t(
                  "Preguntas frecuentes sobre envío, papel y enmarcado",
                  "US Shipping, Framing & Paper FAQ"
                )}
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-2 md:grid-cols-2">
              {faqs.map((item) => (
                <details
                  key={item.q}
                  open
                  className="group border-b border-[#DDD6C8] py-5"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-lg text-[#161614]">
                    <span>{item.q}</span>
                    <span className="text-sm text-[#8C5A3C] transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2.5 text-xs sm:text-sm font-light leading-relaxed text-[#5E5A51]">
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
