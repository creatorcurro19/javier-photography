"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import type { Photo } from "@/types/photo";
import PrintCardAction from "@/components/cart/PrintCardAction";
import { useLanguage } from "@/lib/i18n";
import { translateCondiciones } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";

const LightboxModal = dynamic(() => import("@/components/ui/LightboxModal"), {
  ssr: false,
});

const PAPER_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNicgaGVpZ2h0PScxMCc+PHJlY3Qgd2lkdGg9JzE2JyBoZWlnaHQ9JzEwJyBmaWxsPSclMjNFQUU0RDgnLz48L3N2Zz4=";

type ExhibitionGalleryProps = {
  photos: Photo[];
  showMeta?: boolean;
};

const INITIAL_BATCH = 24;

export default function ExhibitionGallery({
  photos,
  showMeta = true,
}: ExhibitionGalleryProps) {
  const { lang, t } = useLanguage();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);

  const visiblePhotos = photos.slice(0, visibleCount);

  if (photos.length === 0) {
    return (
      <div className="py-24 text-center">
        <p className="font-serif text-xl text-[#6B665D]">
          {t(
            "No hay fotografías en esta selección en este momento.",
            "No photographs available in this selection at the moment."
          )}
        </p>
      </div>
    );
  }

  const openLightbox = (index: number) => {
    setSelectedIndex(index);
    setLightboxOpen(true);
  };

  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-4 border-b border-[#DDD6C8] pb-4">
        <p className="text-xs text-[#5E5A51]">
          <strong className="text-[#161614] font-medium">{photos.length}</strong>{" "}
          {photos.length === 1 ? t("foto", "photo") : t("fotos", "photos")} ·{" "}
          <span className="text-[#6B665D]">
            {t("Toca cualquier foto para abrir su ficha completa", "Tap any photograph to open its full sheet")}
          </span>
        </p>

        <button
          type="button"
          onClick={() => openLightbox(0)}
          className="shrink-0 inline-flex min-h-[40px] items-center gap-2 border border-[#D5CDBA] bg-[#FAF7F2] px-4 py-1.5 text-xs font-medium text-[#161614] transition hover:border-[#161614] cursor-pointer"
        >
          <span>{t("Pantalla completa", "Fullscreen")}</span>
        </button>
      </div>

      <div className="columns-1 gap-8 sm:columns-2 lg:columns-3">
        {visiblePhotos.map((rawPhoto, photoIdx) => {
          const photo = getLocalizedPhoto(rawPhoto, lang);
          const condLabel = translateCondiciones(photo.condiciones, lang);
          return (
            <figure
              key={photo.id}
              data-track-photo={photo.slug}
              className="mb-10 break-inside-avoid group"
            >
              <Link
                href={`/portfolio/${photo.slug}`}
                aria-label={t(`Abrir ficha de ${photo.title}`, `Open sheet for ${photo.title}`)}
                className="block bg-white border border-[#DFD8CA] p-2.5 sm:p-3 shadow-[0_8px_22px_rgba(22,22,20,0.05)] transition-shadow duration-300 group-hover:shadow-[0_14px_30px_rgba(22,22,20,0.09)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8C5A3C]"
              >
                <div className="relative cursor-pointer overflow-hidden bg-[#EAE4D8]">
                  <Image
                    src={photo.image}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    placeholder="blur"
                    blurDataURL={PAPER_BLUR_DATA_URL}
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 420px"
                    quality={85}
                    loading={photoIdx < 3 ? "eager" : "lazy"}
                    fetchPriority={photoIdx === 0 ? "high" : undefined}
                    draggable={false}
                    className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.02] pointer-events-none select-none"
                  />
                </div>
              </Link>

              {showMeta && (
                <figcaption className="mt-3 flex items-baseline justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-serif text-lg font-normal text-[#161614] group-hover:text-[#8C5A3C] transition-colors">
                      <Link
                        href={`/portfolio/${photo.slug}`}
                        className="hover:text-[#8C5A3C]"
                      >
                        {photo.title}
                      </Link>
                    </h3>
                    <Link
                      href={`/portfolio/${photo.slug}`}
                      className="mt-0.5 block text-xs text-[#6B665D] hover:text-[#161614] transition-colors"
                    >
                      {photo.location ? `${photo.location.split(",")[0]} · ` : ""}
                      <span>{photo.focalLength}</span>
                      {photo.category === "fauna-naturaleza" && condLabel ? ` · ${condLabel}` : ""}
                    </Link>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
                    {photo.prints ? (
                      <PrintCardAction photo={rawPhoto} />
                    ) : (
                      <Link
                        href={`/portfolio/${photo.slug}`}
                        className="inline-flex min-h-[36px] items-center border border-[#D5CDBA] bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#5E5A51] transition hover:border-[#161614] hover:text-[#161614]"
                      >
                        {photo.category === "coches-rally"
                          ? t("Ver rally", "Rally archive")
                          : t("Ver ficha", "View sheet")}
                      </Link>
                    )}
                  </div>
                </figcaption>
              )}
            </figure>
          );
        })}
      </div>

      {photos.length > visibleCount && (
        <div className="mt-14 flex flex-col items-center justify-center gap-3">
          <p className="text-xs text-[#6B665D]">
            {t(
              `Mostrando ${visiblePhotos.length} de ${photos.length} fotografías`,
              `Showing ${visiblePhotos.length} of ${photos.length} photographs`
            )}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + INITIAL_BATCH)}
              className="bg-[#161614] px-8 py-3 text-xs font-medium text-[#FAF7F2] transition-colors duration-300 hover:bg-[#8C5A3C] cursor-pointer"
            >
              {t("Cargar 24 obras más", "Load 24 more works")}
            </button>
            <button
              type="button"
              onClick={() => setVisibleCount(photos.length)}
              className="border border-[#D5CDBA] bg-[#FAF7F2] px-6 py-3 text-xs font-medium text-[#161614] transition-colors duration-300 hover:border-[#161614] cursor-pointer"
            >
              {t(`Ver las ${photos.length} obras`, `View all ${photos.length} works`)}
            </button>
          </div>
        </div>
      )}

      {photos.length > INITIAL_BATCH && (
        <details className="mt-12 border-t border-[#DDD6C8] pt-6">
          <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-serif text-lg text-[#161614]">
                {t(
                  `Índice completo de esta colección (${photos.length} obras)`,
                  `Complete index of this collection (${photos.length} works)`
                )}
              </p>
              <p className="mt-0.5 text-xs font-light text-[#6B665D]">
                {t(
                  "Acceso directo por título, localización y focal a todas las fichas de esta serie.",
                  "Direct link access by title, location, and focal length to every work in this collection."
                )}
              </p>
            </div>
            <span className="text-xs font-medium text-[#8C5A3C] underline underline-offset-4 decoration-[#D5CDBA]">
              {t("Desplegar índice +", "Expand index +")}
            </span>
          </summary>

          <ul className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 border-t border-[#DDD6C8] pt-6 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {photos.map((raw) => {
              const p = getLocalizedPhoto(raw, lang);
              return (
                <li
                  key={raw.id}
                  className="flex items-baseline justify-between gap-2 border-b border-[#E7E0D3] pb-1.5"
                >
                  <Link
                    href={`/portfolio/${raw.slug}`}
                    className="truncate text-[#5E5A51] hover:text-[#8C5A3C] transition"
                  >
                    {p.title}
                  </Link>
                  <span className="shrink-0 text-[11px] text-[#6B665D]">
                    {p.location?.split(",")[0] ?? ""} · {p.focalLength}
                  </span>
                </li>
              );
            })}
          </ul>
        </details>
      )}

      <LightboxModal
        photos={photos}
        currentIndex={selectedIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(newIndex) => setSelectedIndex(newIndex)}
      />
    </>
  );
}
