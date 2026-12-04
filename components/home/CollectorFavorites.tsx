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
      aria-label={t("Obras más coleccionadas", "Collector Favorites")}
      className="bg-[#0B0C0E] py-16 sm:py-22"
    >
      <Container>
        <div className="flex flex-col justify-between gap-4 pb-6 border-b border-white/[0.08] md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C5A880]">
              {t("Ediciones Limitadas", "Signature Prints")}
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-light text-[#EBE7DF] tracking-tight">
              {t("Obras clave del estudio", "Selected Collector Editions")}
            </h2>
          </div>

          <Link
            href="/prints"
            className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#C5A880] transition-colors hover:text-white"
          >
            <span>
              {t(
                `Ver las ${ALL_PRINTABLE_COUNT} láminas`,
                `Shop all ${ALL_PRINTABLE_COUNT} prints`
              )}
            </span>
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {FAVORITES.map((rawPhoto) => {
            const photo = getLocalizedPhoto(rawPhoto, lang);

            return (
              <article key={photo.id} className="group flex flex-col">
                <Link
                  href={`/portfolio/${photo.slug}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden border border-white/[0.08] bg-[#151618] transition-colors group-hover:border-[#C5A880]/50"
                >
                  <Image
                    src={photo.image}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw"
                    quality={85}
                    className="object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="mt-4 flex items-center justify-between gap-3">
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
                      <p className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-[0.16em] text-[#8E8A80]">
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
