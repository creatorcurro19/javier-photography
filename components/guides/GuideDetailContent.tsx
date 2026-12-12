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
            <p className="font-mono text-xs text-[#C5A880]">
              {isEn ? guide.badgeEn : guide.badgeEs}
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-light leading-tight text-[#F7F4EE]">
              {isEn ? guide.titleEn : guide.titleEs}
            </h1>
            <p className="mt-4 text-sm sm:text-base font-light leading-relaxed text-[#D4CEC3]">
              {isEn ? guide.introEn : guide.introEs}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href="/prints"
                className="inline-flex min-h-[44px] items-center border border-[#C5A880] bg-[#C5A880] px-6 py-2.5 text-xs uppercase tracking-[0.18em] font-medium text-[#0B0C0E] transition hover:bg-[#EBE7DF] hover:border-[#EBE7DF]"
              >
                {t("Ver tienda completa →", `Shop all ${PRINT_EDITIONS_COUNT} prints →`)}
              </Link>
              <Link
                href="/regalar"
                className="inline-flex min-h-[44px] items-center border border-white/25 px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-[#EBE7DF] transition hover:border-white hover:text-white"
              >
                {t("Tarjeta regalo", "Fine Art Gift Card")}
              </Link>
              <Link
                href="/servicios/copias-fine-art-coleccionismo"
                className="inline-flex min-h-[44px] items-center text-xs text-[#A39E93] underline underline-offset-4 decoration-white/25 transition hover:text-[#C5A880] hover:decoration-[#C5A880]"
              >
                {t("Proyectos de interiorismo", "Collector & Interior Advisory")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#121316]">
              <Image
                src={guide.coverImage}
                alt={isEn ? guide.titleEn : guide.titleEs}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </div>
        </header>

        {/* Consejos clave abiertos sobre lienzo */}
        <section className="mt-14 border-t border-white/[0.08] pt-10">
          <h2 className="font-serif text-2xl font-light text-[#F7F4EE]">
            {t("Criterio de taller y escala", "Gallery recommendations")}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-3">
            {guide.tips.map((tip) => (
              <div
                key={tip.titleEs}
                className="border-t border-white/[0.12] pt-4 space-y-2"
              >
                <h3 className="font-serif text-lg font-light text-[#F7F4EE]">
                  {isEn ? tip.titleEn : tip.titleEs}
                </h3>
                <p className="text-xs sm:text-sm font-light leading-relaxed text-[#A39E93]">
                  {isEn ? tip.bodyEn : tip.bodyEs}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Selección de obras recomendadas */}
        <section className="mt-14 border-t border-white/[0.08] pt-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="font-serif text-2xl sm:text-3xl font-light text-[#F7F4EE]">
              {t("Obras recomendadas para esta guía", "Recommended Prints for This Guide")}
            </h2>
            <Link
              href="/prints"
              className="text-xs text-[#A39E93] underline underline-offset-4 decoration-white/25 hover:text-[#EBE7DF] transition"
            >
              {t("Ver todas las láminas →", "View all prints →")}
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {curatedPhotos.map((rawPhoto) => {
              const photo = getLocalizedPhoto(rawPhoto, lang);
              const baseEur = rawPhoto.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice;
              return (
                <div
                  key={photo.id}
                  className="group flex flex-col justify-between"
                >
                  <div>
                    <Link
                      href={`/portfolio/${photo.slug}`}
                      className="relative block aspect-[4/3] w-full overflow-hidden bg-[#121316]"
                    >
                      <Image
                        src={photo.image}
                        alt={photo.alt}
                        fill
                        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw"
                        className="object-cover transition duration-700 group-hover:scale-[1.02]"
                      />
                    </Link>
                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-lg font-light text-[#F7F4EE]">
                        <Link href={`/portfolio/${photo.slug}`} className="hover:text-[#C5A880]">
                          {photo.title}
                        </Link>
                      </h3>
                      <span className="shrink-0 font-serif text-sm text-[#C5A880]">
                        {t("Desde", "From")} {formatFull(baseEur)}
                      </span>
                    </div>
                    {photo.location && (
                      <p className="mt-0.5 text-xs text-[#8E8A80]">{photo.location}</p>
                    )}
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5">
                    <Link
                      href={`/portfolio/${photo.slug}#adquirir-copia`}
                      className="text-xs text-[#8E8A80] underline underline-offset-4 decoration-white/20 hover:text-white transition"
                    >
                      {t("Probar en pared", "Wall preview")}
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
            <h2 className="font-serif text-2xl font-light text-[#F7F4EE]">
              {t("Preguntas frecuentes", "Frequently Asked Questions")}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-2 md:grid-cols-2">
              {guide.faqs.map((faq) => (
                <div
                  key={faq.qEs}
                  className="border-b border-white/[0.08] py-4"
                >
                  <h3 className="font-serif text-base text-[#F7F4EE]">
                    {isEn ? faq.qEn : faq.qEs}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm font-light leading-relaxed text-[#A39E93]">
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
