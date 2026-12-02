"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import PrintCardAction from "@/components/cart/PrintCardAction";
import { BASE_PRINT_FORMATS } from "@/data/formatos";
import { formatUsd, useUsdRate } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { getCollectorFavoritePrints, getPrintablePhotos } from "@/lib/photos";
import { CATEGORY_METADATA } from "@/types/photo";

const ALL_PRINTABLE_COUNT = getPrintablePhotos().length;
const FAVORITES = getCollectorFavoritePrints(6);

export default function CollectorFavorites() {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const usdRate = useUsdRate(isEn);

  if (FAVORITES.length === 0) return null;

  return (
    <section
      id="collector-favorites"
      aria-label={t("Obras más coleccionadas", "Collector Favorites")}
      className="bg-[#0B0C0E] py-14 sm:py-20"
    >
      <Container>
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#C5A880]">
              {t("Ediciones Más Coleccionadas", "Most Collected Works")}
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-light text-[#EBE7DF] tracking-tight">
              {t("Obras clave listas para tu pared", "Collector Favorites · Signed Limited Editions")}
            </h2>
            <p className="mt-2 text-sm font-light text-[#A39E93]">
              {isEn
                ? "Start with Javier's signature pieces—each printed on museum cotton rag paper, hand-signed, numbered, and shipped insured to the United States."
                : "Selección curatorial de las piezas más representativas del estudio, numeradas y firmadas a mano sobre papel algodón 308g."}
            </p>
          </div>

          <Link
            href="/prints"
            className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#C5A880] transition-colors hover:text-white"
          >
            <span>
              {t(
                `Ver tienda completa (${ALL_PRINTABLE_COUNT} obras)`,
                `Shop all ${ALL_PRINTABLE_COUNT} prints`
              )}
            </span>
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FAVORITES.map((rawPhoto) => {
            const photo = getLocalizedPhoto(rawPhoto, lang);
            const catMeta = CATEGORY_METADATA[photo.category];
            const basePrice = photo.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice;
            const edTotal = photo.pricing?.editionTotal ?? 25;

            return (
              <article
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
                      quality={85}
                      className="object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <span className="rounded border border-white/10 bg-[#0B0C0E]/85 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-[#EBE7DF] backdrop-blur-sm">
                        {isEn ? catMeta?.titleEn : catMeta?.title}
                      </span>
                      <span className="rounded border border-[#C5A880]/35 bg-[#0B0C0E]/85 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.15em] text-[#C5A880] backdrop-blur-sm">
                        {t(`Ed. ${edTotal}`, `Ed. of ${edTotal}`)}
                      </span>
                    </div>
                  </Link>

                  <div className="p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-serif text-xl font-light text-[#F7F4EE] group-hover:text-white">
                        <Link href={`/portfolio/${photo.slug}`} className="hover:underline underline-offset-4">
                          {photo.title}
                        </Link>
                      </h3>
                      <span className="shrink-0 whitespace-nowrap font-mono text-xs text-[#C5A880]">
                        {t("Desde", "From")}{" "}
                        {isEn ? formatUsd(basePrice, usdRate) : `${basePrice} €`}
                      </span>
                    </div>
                    {photo.location && (
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#8E8A80]">
                        {photo.location}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0B0C0E]/50 px-5 py-3.5">
                  <Link
                    href={`/portfolio/${photo.slug}`}
                    className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A39E93] transition hover:text-[#EBE7DF]"
                  >
                    {t("Ver en pared →", "View on wall →")}
                  </Link>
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
