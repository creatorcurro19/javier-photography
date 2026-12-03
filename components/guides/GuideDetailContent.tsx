"use client";

import Image from "next/image";
import PrintCardAction from "@/components/cart/PrintCardAction";
import CollectorSignup from "@/components/ui/CollectorSignup";
import Container from "@/components/ui/Container";
import Link from "@/components/ui/LocalizedLink";
import type { CollectorGuide } from "@/data/collector-guides";
import { BASE_PRINT_FORMATS } from "@/data/formatos";
import { PRINT_EDITIONS_COUNT } from "@/data/gift-card";
import { useCurrency } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import type { Photo } from "@/types/photo";

interface GuideDetailContentProps {
  guide: CollectorGuide;
  curatedPhotos: Photo[];
}

export default function GuideDetailContent({
  guide,
  curatedPhotos,
}: GuideDetailContentProps) {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const { formatFull } = useCurrency(lang);

  return (
    <article className="min-h-screen bg-[#0B0C0E] pt-24 pb-16 text-[#EBE7DF]">
      <Container>
        {/* Breadcrumb */}
        <nav
          aria-label={t("Miga de pan", "Breadcrumb")}
          className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#A39E93]"
        >
          <Link href="/" className="hover:text-white transition">
            {t("Inicio", "Home")}
          </Link>
          <span className="text-white/25">/</span>
          <Link href="/guias" className="hover:text-white transition">
            {t("Guías Fine Art", "Collector Guides")}
          </Link>
          <span className="text-white/25">/</span>
          <span className="text-[#EBE7DF] truncate">{isEn ? guide.titleEn : guide.titleEs}</span>
        </nav>

        {/* Cabecera */}
        <header className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#C5A880]">
              {isEn ? guide.badgeEn : guide.badgeEs}
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-light leading-tight text-[#F7F4EE]">
              {isEn ? guide.titleEn : guide.titleEs}
            </h1>
            <p className="mt-4 text-sm sm:text-base font-light leading-relaxed text-[#D4CEC3]">
              {isEn ? guide.introEn : guide.introEs}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/prints"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#C5A880] bg-[#C5A880] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] font-semibold text-[#0B0C0E] transition hover:bg-white hover:border-white"
              >
                {t("Ver tienda completa →", `Shop all ${PRINT_EDITIONS_COUNT} prints →`)}
              </Link>
              <Link
                href="/regalar"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-white/20 bg-[#151618] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.18em] text-[#EBE7DF] transition hover:border-[#C5A880] hover:text-white"
              >
                {t("Tarjeta Regalo Fine Art", "Fine Art Gift Card")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/10 bg-[#141519] shadow-2xl">
              <Image
                src={guide.coverImage}
                alt={isEn ? guide.titleEn : guide.titleEs}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </div>
        </header>

        {/* Consejos clave */}
        <section className="mt-14 border-t border-white/[0.08] pt-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C5A880]">
            {t("Claves de Galería", "Gallery Recommendations")}
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {guide.tips.map((tip, idx) => (
              <div
                key={tip.titleEs}
                className="rounded-xl border border-white/[0.08] bg-[#141519] p-5 space-y-2"
              >
                <span className="font-mono text-[10px] text-[#C5A880]">0{idx + 1}</span>
                <h2 className="font-serif text-lg font-light text-[#F7F4EE]">
                  {isEn ? tip.titleEn : tip.titleEs}
                </h2>
                <p className="text-xs font-light leading-relaxed text-[#A39E93]">
                  {isEn ? tip.bodyEn : tip.bodyEs}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Selección de obras recomendadas */}
        <section className="mt-14 border-t border-white/[0.08] pt-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C5A880]">
                {t("Selección Curatorial · -15 % en 2+ obras", "Curated Works · 15% Off 2+ Prints")}
              </p>
              <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-light text-[#F7F4EE]">
                {t("Obras recomendadas para esta guía", "Recommended Prints for This Guide")}
              </h2>
            </div>
            <Link
              href="/prints"
              className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5A880] hover:text-white transition"
            >
              {t("Ver todas las láminas →", "View all prints →")}
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {curatedPhotos.map((rawPhoto) => {
              const photo = getLocalizedPhoto(rawPhoto, lang);
              const baseEur = rawPhoto.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice;
              return (
                <div
                  key={photo.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-lg border border-white/[0.08] bg-[#151618] transition hover:border-[#C5A880]/55"
                >
                  <div>
                    <Link
                      href={`/portfolio/${photo.slug}`}
                      className="relative block aspect-[4/3] w-full overflow-hidden bg-[#0B0C0E]"
                    >
                      <Image
                        src={photo.image}
                        alt={photo.alt}
                        fill
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </Link>
                    <div className="p-5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-serif text-lg font-light text-[#F7F4EE]">
                          <Link href={`/portfolio/${photo.slug}`} className="hover:underline underline-offset-4">
                            {photo.title}
                          </Link>
                        </h3>
                        <span className="shrink-0 font-mono text-xs text-[#C5A880]">
                          {t("Desde", "From")} {formatFull(baseEur)}
                        </span>
                      </div>
                      {photo.location && (
                        <p className="mt-1 font-mono text-[10px] text-[#8E8A80]">{photo.location}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] bg-[#0B0C0E]/50 px-5 py-3">
                    <Link
                      href={`/portfolio/${photo.slug}#adquirir-copia`}
                      className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A39E93] hover:text-white transition"
                    >
                      {t("Probar en pared →", "Wall preview →")}
                    </Link>
                    <PrintCardAction photo={rawPhoto} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Preguntas frecuentes */}
        {guide.faqs.length > 0 && (
          <section className="mt-14 border-t border-white/[0.08] pt-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C5A880]">
              {t("Preguntas Frecuentes", "Frequently Asked Questions")}
            </p>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {guide.faqs.map((faq) => (
                <div
                  key={faq.qEs}
                  className="rounded-xl border border-white/[0.08] bg-[#141519] p-5"
                >
                  <h3 className="font-serif text-base text-[#F7F4EE]">
                    {isEn ? faq.qEn : faq.qEs}
                  </h3>
                  <p className="mt-2 text-xs font-light leading-relaxed text-[#A39E93]">
                    {isEn ? faq.aEn : faq.aEs}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </Container>

      <div className="mt-14">
        <CollectorSignup compact />
      </div>
    </article>
  );
}
