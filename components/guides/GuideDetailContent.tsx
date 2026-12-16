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
    <article className="min-h-screen bg-[#F4F0E8] pt-24 pb-16 text-[#161614]">
      <Container>
        <nav
          aria-label={t("Miga de pan", "Breadcrumb")}
          className="flex flex-wrap items-center gap-2 text-xs text-[#6B665D]"
        >
          <Link href="/" className="hover:text-[#161614] transition">
            {t("Inicio", "Home")}
          </Link>
          <span className="text-[#CBC3B5]">/</span>
          <Link href="/guias" className="hover:text-[#161614] transition">
            {t("Guías Fine Art", "Collector Guides")}
          </Link>
          <span className="text-[#CBC3B5]">/</span>
          <span className="font-medium text-[#161614] truncate">{isEn ? guide.titleEn : guide.titleEs}</span>
        </nav>

        <header className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-[#8C5A3C]">
              {isEn ? guide.badgeEn : guide.badgeEs}
            </p>
            <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-normal leading-tight text-[#161614]">
              {isEn ? guide.titleEn : guide.titleEs}
            </h1>
            <p className="mt-4 text-sm sm:text-base font-light leading-relaxed text-[#5E5A51]">
              {isEn ? guide.introEn : guide.introEs}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                href="/prints"
                className="inline-flex min-h-[44px] items-center bg-[#161614] px-6 py-2.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
              >
                {t("Ver tienda completa →", `Shop all ${PRINT_EDITIONS_COUNT} prints →`)}
              </Link>
              <Link
                href="/regalar"
                className="inline-flex min-h-[44px] items-center border border-[#D5CDBA] bg-[#FAF7F2] px-5 py-2.5 text-xs font-medium text-[#161614] transition hover:border-[#161614]"
              >
                {t("Tarjeta regalo", "Fine Art gift card")}
              </Link>
              <Link
                href="/servicios/copias-fine-art-coleccionismo"
                className="inline-flex min-h-[44px] items-center text-xs font-medium text-[#5E5A51] underline underline-offset-4 decoration-[#B5AEA1] transition hover:text-[#8C5A3C]"
              >
                {t("Proyectos de interiorismo", "Collector & interior advisory")}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#DFD8CA] bg-white p-3 shadow-sm">
              <div className="relative h-full w-full overflow-hidden bg-[#EAE4D8]">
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
          </div>
        </header>

        <section className="mt-14 border-t border-[#DDD6C8] pt-10">
          <h2 className="font-serif text-3xl font-normal text-[#161614]">
            {t("Criterio de taller y escala", "Gallery recommendations")}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-3">
            {guide.tips.map((tip) => (
              <div
                key={tip.titleEs}
                className="border-t border-[#DDD6C8] pt-4 space-y-2"
              >
                <h3 className="font-serif text-xl font-normal text-[#161614]">
                  {isEn ? tip.titleEn : tip.titleEs}
                </h3>
                <p className="text-xs sm:text-sm font-light leading-relaxed text-[#5E5A51]">
                  {isEn ? tip.bodyEn : tip.bodyEs}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14 border-t border-[#DDD6C8] pt-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#161614]">
              {t("Obras recomendadas para esta guía", "Recommended prints for this guide")}
            </h2>
            <Link
              href="/prints"
              className="text-xs font-medium text-[#161614] underline underline-offset-4 decoration-[#B5AEA1] hover:text-[#8C5A3C] transition"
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
                      className="block w-full bg-white border border-[#DFD8CA] p-3 shadow-sm"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE4D8]">
                        <Image
                          src={photo.image}
                          alt={photo.alt}
                          fill
                          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw"
                          className="object-cover transition duration-700 group-hover:scale-[1.02]"
                        />
                      </div>
                    </Link>
                    <div className="mt-3 flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-xl font-normal text-[#161614]">
                        <Link href={`/portfolio/${photo.slug}`} className="hover:text-[#8C5A3C]">
                          {photo.title}
                        </Link>
                      </h3>
                      <span className="shrink-0 font-serif text-base font-medium text-[#161614]">
                        {t("Desde", "From")} {formatFull(baseEur)}
                      </span>
                    </div>
                    {photo.location && (
                      <p className="mt-0.5 text-xs text-[#6B665D]">{photo.location}</p>
                    )}
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#E7E0D3] pt-2.5">
                    <Link
                      href={`/portfolio/${photo.slug}#adquirir-copia`}
                      className="text-xs text-[#5E5A51] underline underline-offset-4 decoration-[#D5CDBA] hover:text-[#161614] transition"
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

        {guide.faqs.length > 0 && (
          <section className="mt-14 border-t border-[#DDD6C8] pt-10">
            <h2 className="font-serif text-2xl font-normal text-[#161614]">
              {t("Preguntas frecuentes", "Frequently Asked Questions")}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-2 md:grid-cols-2">
              {guide.faqs.map((faq) => (
                <div
                  key={faq.qEs}
                  className="border-b border-[#DDD6C8] py-4"
                >
                  <h3 className="font-serif text-lg text-[#161614]">
                    {isEn ? faq.qEn : faq.qEs}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm font-light leading-relaxed text-[#5E5A51]">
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
