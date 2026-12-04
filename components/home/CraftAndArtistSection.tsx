"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import { SITE_SETTINGS } from "@/data/site-config";
import { useLanguage } from "@/lib/i18n";

export default function CraftAndArtistSection() {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";

  const specs = [
    {
      num: "01",
      title: t("Papel de Museo", "Museum Giclée"),
      desc: t(
        "100 % algodón Hahnemühle Photo Rag 308g con tintas pigmentadas ISO 9706.",
        "100% cotton Hahnemühle Photo Rag 308 gsm, 12-pigment inks rated 100+ years."
      ),
    },
    {
      num: "02",
      title: t("Edición Firmada", "Signed Editions"),
      desc: t(
        "Tiradas cerradas de 12 a 30 copias numeradas a lápiz con certificado.",
        "Strictly limited to 12–30 hand-signed, numbered prints with COA."
      ),
    },
    {
      num: "03",
      title: t("Entrega Segura", "Insured Delivery"),
      desc: t(
        "Tubo rígido con margen blanco de enmarcado y reposición gratuita por daño.",
        "Rigid protective tube with framing border & free transit-damage replacement."
      ),
    },
  ];

  return (
    <section
      aria-label={t("Proceso artesanal y autor", "Print craft and artist")}
      className="border-t border-white/[0.06] bg-[#0F1013] py-16 sm:py-22"
    >
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <div className="flex items-center gap-3.5">
              {SITE_SETTINGS.showAuthorPortrait && SITE_SETTINGS.authorPortraitUrl && (
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full ring-1 ring-[#C5A880]/40">
                  <Image
                    src={SITE_SETTINGS.authorPortraitUrl}
                    alt={t("Javier Espinosa — Fundador de JARAL", "Javier Espinosa — Founder of JARAL")}
                    fill
                    sizes="48px"
                    className="object-cover object-[center_42%]"
                  />
                </div>
              )}
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C5A880]">
                  {t("Javier Espinosa · Tenerife", "Javier Espinosa · Studio")}
                </p>
                <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-light text-[#F7F4EE]">
                  {t("Del estudio a tu pared", "Direct from the artist")}
                </h2>
              </div>
            </div>

            <p className="mt-5 max-w-lg text-sm font-light leading-relaxed text-[#A39E93]">
              {isEn
                ? "Natural-light Fine Art photography between Andalusia and the Canary Islands—never AI, never staged. Every edition is printed on demand, inspected, hand-signed, and shipped worldwide."
                : "Fotografía real de luz natural entre Andalucía y Canarias, sin montajes ni IA. Cada lámina se imprime bajo pedido, se revisa, se firma a mano y viaja asegurada."}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-6">
              <Link
                href="/about"
                className="font-mono text-xs uppercase tracking-[0.2em] text-[#EBE7DF] underline underline-offset-4 decoration-white/25 transition hover:text-[#C5A880] hover:decoration-[#C5A880]"
              >
                {t("Sobre el autor →", "About Javier →")}
              </Link>
              <Link
                href="/guias"
                className="font-mono text-xs uppercase tracking-[0.2em] text-[#A39E93] transition hover:text-[#C5A880]"
              >
                {t("Guía de tamaños y enmarcado →", "Sizing & framing guides →")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {specs.map((item) => (
              <div key={item.num} className="flex items-baseline gap-5 py-4 sm:py-5">
                <span className="shrink-0 font-mono text-[11px] tracking-[0.2em] text-[#C5A880]">
                  {item.num}
                </span>
                <div>
                  <h3 className="font-serif text-lg font-light text-[#F7F4EE]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs font-light leading-relaxed text-[#A39E93]">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
