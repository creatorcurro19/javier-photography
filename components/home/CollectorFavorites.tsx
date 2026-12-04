"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import PrintCardAction from "@/components/cart/PrintCardAction";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { getCollectorFavoritePrints, getPrintablePhotos } from "@/lib/photos";

const ALL_PRINTABLE_COUNT = getPrintablePhotos().length;
const FAVORITES = getCollectorFavoritePrints(6);

export default function CollectorFavorites() {
  const { lang, t } = useLanguage();

  if (FAVORITES.length === 0) return null;

  return (
    <section
      id="collector-favorites"
      aria-label={t("Obras clave del estudio", "Collector Favorites")}
      className="bg-[#0B0C0E] py-16 sm:py-24"
    >
      <Container>
        <div className="flex flex-col justify-between gap-4 pb-5 border-b border-white/[0.08] sm:flex-row sm:items-end">
          <h2 className="font-serif text-2xl sm:text-4xl font-light text-[#EBE7DF] tracking-tight">
            {t("Obras clave para pared", "Selected Print Editions")}
          </h2>

          <Link
            href="/prints"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 text-xs text-[#A39E93] underline underline-offset-4 decoration-white/25 transition hover:text-[#EBE7DF] hover:decoration-[#C5A880]"
          >
            <span>
              {t(
                `Ver las ${ALL_PRINTABLE_COUNT} láminas disponibles`,
                `Browse all ${ALL_PRINTABLE_COUNT} prints`
              )}
            </span>
            <span>→</span>
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {FAVORITES.map((rawPhoto) => {
            const photo = getLocalizedPhoto(rawPhoto, lang);

            return (
              <article key={photo.id} className="group flex flex-col">
                <Link
                  href={`/portfolio/${photo.slug}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-[#121316]"
                >
                  <Image
                    src={photo.image}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw"
                    quality={85}
                    className="object-cover transition duration-700 ease-out group-hover:scale-[1.02]"
                  />
                </Link>

                <div className="mt-3.5 flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-serif text-lg sm:text-xl font-light text-[#F7F4EE]">
                      <Link
                        href={`/portfolio/${photo.slug}`}
                        className="transition hover:text-[#C5A880]"
                      >
                        {photo.title}
                      </Link>
                    </h3>
                    {photo.location && (
                      <p className="mt-0.5 truncate text-xs text-[#8E8A80]">
                        {photo.location}
                      </p>
                    )}
                  </div>

                  <PrintCardAction photo={rawPhoto} />
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
