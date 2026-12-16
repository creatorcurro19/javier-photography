"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import PrintCardAction from "@/components/cart/PrintCardAction";
import { useLanguage } from "@/lib/i18n";
import type { CollectorFavoriteItem } from "@/lib/home-data";

export default function CollectorFavorites({
  items,
  totalPrintableCount,
}: {
  items: CollectorFavoriteItem[];
  totalPrintableCount: number;
}) {
  const { t } = useLanguage();

  if (items.length === 0) return null;

  return (
    <section
      id="collector-favorites"
      aria-label={t("Obras clave del estudio", "Collector Favorites")}
      className="bg-[#F4F0E8] py-16 sm:py-24 text-[#161614]"
    >
      <Container>
        <div className="flex flex-col justify-between gap-4 pb-5 border-b border-[#DDD6C8] sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-[#8C5A3C] mb-1.5">
              {t("Ediciones sobre papel algodón", "Cotton archival editions")}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#161614] tracking-tight">
              {t("Obras recientes listas para pared", "Selected Print Editions")}
            </h2>
          </div>

          <Link
            href="/prints"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 text-xs font-medium text-[#161614] underline underline-offset-4 decoration-[#B5AEA1] transition hover:text-[#8C5A3C] hover:decoration-[#8C5A3C]"
          >
            <span>
              {t(
                `Ver las ${totalPrintableCount} láminas disponibles`,
                `Browse all ${totalPrintableCount} prints`
              )}
            </span>
            <span>→</span>
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ rawPhoto, title, alt, location }) => (
            <article
              key={rawPhoto.id}
              data-track-photo={rawPhoto.slug}
              className="group flex flex-col"
            >
              <Link
                href={`/portfolio/${rawPhoto.slug}`}
                className="block bg-white border border-[#DFD8CA] p-3 shadow-[0_8px_24px_rgba(22,22,20,0.05)] transition-shadow duration-300 group-hover:shadow-[0_14px_32px_rgba(22,22,20,0.09)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE4D8]">
                  <Image
                    src={rawPhoto.image}
                    alt={alt}
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw"
                    quality={85}
                    className="object-cover transition duration-700 ease-out group-hover:scale-[1.02]"
                  />
                </div>
              </Link>

              <div className="mt-3.5 flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-serif text-xl font-normal text-[#161614]">
                    <Link
                      href={`/portfolio/${rawPhoto.slug}`}
                      className="transition hover:text-[#8C5A3C]"
                    >
                      {title}
                    </Link>
                  </h3>
                  {location && (
                    <p className="mt-0.5 truncate text-xs text-[#6B665D]">
                      {location}
                    </p>
                  )}
                </div>

                <PrintCardAction photo={rawPhoto} />
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
