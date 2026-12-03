"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import { SITE_SETTINGS } from "@/data/site-config";
import { useLanguage } from "@/lib/i18n";

export default function CraftAndArtistSection() {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";

  const craftSteps = [
    {
      num: "01",
      title: t("Impresión Giclée de Museo", "Museum Giclée Craft"),
      desc: isEn
        ? "Printed on demand on 100% cotton Hahnemühle Photo Rag® 308 gsm or Canson Baryta 340 gsm using 12-pigment archival inks rated for 100+ years without fading."
        : "Impresión bajo pedido en laboratorio Fine Art sobre papel 100% algodón Hahnemühle Photo Rag® 308g o baritado 340g con tintas pigmentadas ISO 9706.",
    },
    {
      num: "02",
      title: t("Firma Manuscrita y Certificado", "Hand-Signed & Numbered"),
      desc: isEn
        ? "Every edition is strictly capped (12–30 prints total, never reprinted). Each sheet is inspected, signed in pencil, and paired with a numbered Certificate of Authenticity."
        : "Cada edición está limitada a 12–30 ejemplares numerados, revisados personalmente y firmados a lápiz con Certificado de Autenticidad incluido.",
    },
    {
      num: "03",
      title: t("Envío Asegurado y Enmarcado Fácil", "Insured US Delivery & Easy Framing"),
      desc: isEn
        ? "Rolled in acid-free tissue inside a crush-proof 3–4 mm rigid tube (12–20 business days to the US, FREE over $240). The archival white border fits standard frames (IKEA 50×70 / 70×100 cm, Framebridge, or custom)."
        : "Envuelta en papel tisú libre de ácido dentro de un tubo rígido de alta densidad (3–4 mm) con seguimiento asegurado y reposición 100% gratuita ante cualquier daño.",
    },
  ];

  const miniFaq = isEn
    ? [
        {
          q: "How long does shipping to the United States take?",
          a: "Each print is crafted, color-proofed, and hand-signed in 7–10 business days, then dispatched via tracked insured air mail arriving in the US within 12–20 business days. Orders over $240 USD ship FREE.",
        },
        {
          q: "What if my print arrives damaged in transit?",
          a: "Simply email a photo of the damaged tube or print within 48 hours of delivery and a brand-new certified replacement is printed and dispatched to you at zero cost.",
        },
        {
          q: "How easy is it to frame an unframed print in the US?",
          a: "Very easy. Prints include a crisp 3–5 cm (1.2–2 in) archival white border so you can frame them immediately without extra matting—compatible with standard off-the-shelf IKEA US frames (50×70 cm / 70×100 cm) or online services like Framebridge.",
        },
      ]
    : [
        {
          q: "¿Cuánto tarda en llegar mi copia Fine Art?",
          a: "Imprimimos, revisamos el color y firmamos cada obra en 7–10 días laborables. El envío asegurado tarda 3–6 días en Canarias, 6–10 días en Península, 10–14 días en Europa y 12–20 días laborables a EE. UU.",
        },
        {
          q: "¿Qué ocurre si el tubo sufre algún golpe en el transporte?",
          a: "Todas las entregas viajan aseguradas. Si llegara algún daño visible, solo tienes que enviarnos una foto en 48 h y te enviamos un nuevo ejemplar certificado sin coste alguno.",
        },
        {
          q: "¿Las láminas vienen enmarcadas?",
          a: "Se entregan sin marco con margen blanco de conservación (3 a 5 cm) para evitar roturas de cristal y permitirte elegir el marco exacto que mejor encaje con tu espacio.",
        },
      ];

  return (
    <section
      aria-label={t("Proceso artesanal y garantía", "Print craft and collector guarantee")}
      className="border-t border-white/[0.08] bg-[#101114] py-14 sm:py-20"
    >
      <Container>
        {/* 1. Craft & Guarantees */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#C5A880]">
              {t("JARAL · Del Estudio a Tu Pared", "JARAL · From Studio to Wall")}
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-light text-[#F7F4EE] leading-tight">
              {t(
                "Calidad de museo, sin intermediarios",
                "Gallery craftsmanship, direct from the artist"
              )}
            </h2>
            <p className="mt-4 text-sm font-light leading-relaxed text-[#A39E93]">
              {isEn
                ? "Born in Despeñaperros, the wild mountain pass of Sierra Morena (Jaén, Andalusia), and based in Tenerife, I founded JARAL to publish natural-light Fine Art editions—never AI, never staged. Every print is inspected, numbered, and signed by Javier Espinosa before it reaches your wall."
                : "Nacido en Despeñaperros (Sierra Morena, Jaén) y afincado en Tenerife, fundé JARAL para publicar fotografía real con luz natural y respeto documental. Cada edición limitada pasa por mis manos antes de numerarse y firmarse."}
            </p>

            {SITE_SETTINGS.showAuthorPortrait && SITE_SETTINGS.authorPortraitUrl && (
              <div className="mt-5 flex items-center gap-3.5 rounded-lg border border-white/[0.08] bg-[#151618]/85 p-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-1 ring-[#C5A880]/45">
                  <Image
                    src={SITE_SETTINGS.authorPortraitUrl}
                    alt={t("Javier Espinosa — Fundador de JARAL", "Javier Espinosa — Founder of JARAL")}
                    fill
                    sizes="56px"
                    className="object-cover object-[center_42%]"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-base font-light text-[#F7F4EE]">
                    Javier Espinosa
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C5A880]">
                    {t("Fotógrafo y Editor · Tenerife", "Photographer & Printmaker · Tenerife")}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/prints"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#C5A880] bg-[#C5A880] px-6 py-2.5 font-mono text-xs uppercase tracking-[0.2em] font-semibold text-[#0B0C0E] transition hover:bg-white hover:border-white"
              >
                <span>{t("Explorar Tienda", "Shop Editions")}</span>
                <span>→</span>
              </Link>
              <Link
                href="/about"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/20 bg-[#151618] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[#EBE7DF] transition hover:border-[#C5A880] hover:text-white"
              >
                <span>{t("Conocer al autor", "Meet Javier")}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {craftSteps.map((step) => (
              <div
                key={step.num}
                className="flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#151618] p-5"
              >
                <div>
                  <span className="font-mono text-xs tracking-[0.25em] text-[#C5A880]">
                    {step.num}
                  </span>
                  <h3 className="mt-2 font-serif text-lg font-light text-[#F7F4EE]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs font-light leading-relaxed text-[#A39E93]">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Quick Collector FAQ */}
        <div className="mt-14 border-t border-white/[0.08] pt-10">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C5A880]">
                {t("Compra Sin Dudas", "Collector Questions")}
              </p>
              <h3 className="mt-1 font-serif text-2xl font-light text-[#EBE7DF]">
                {t("Envío, enmarcado y garantías", "US Shipping, Framing & Guarantees")}
              </h3>
            </div>
            <Link
              href="/condiciones"
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#A39E93] hover:text-[#C5A880] transition"
            >
              {t("Ver políticas completas →", "Full shipping & returns →")}
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {miniFaq.map((item) => (
              <div
                key={item.q}
                className="rounded-lg border border-white/[0.08] bg-[#0B0C0E]/70 p-5"
              >
                <h4 className="font-serif text-base font-normal text-[#F7F4EE]">
                  {item.q}
                </h4>
                <p className="mt-2 text-xs font-light leading-relaxed text-[#A39E93]">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
