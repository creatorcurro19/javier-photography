"use client";

import { useState, useMemo } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import { removeSavedWork, useSavedWorks } from "@/components/photo/FavoriteButton";
import { getAllPhotos } from "@/lib/photos";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";

export default function SavedCollectionDrawerInner() {
  const { lang, t } = useLanguage();
  const savedTitles = useSavedWorks();
  const [open, setOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [leftIdx, setLeftIdx] = useState(0);
  const [rightIdx, setRightIdx] = useState(1);

  const allPhotos = useMemo(() => getAllPhotos(), []);

  const savedPhotos = useMemo(() => {
    return allPhotos.filter((p) => savedTitles.includes(p.title));
  }, [allPhotos, savedTitles]);

  const pool = savedPhotos.length >= 2 ? savedPhotos : allPhotos.slice(0, 12);
  const rawLeft = pool[leftIdx % pool.length] ?? allPhotos[0];
  const rawRight = pool[rightIdx % pool.length] ?? allPhotos[1];
  const leftPhoto = getLocalizedPhoto(rawLeft, lang);
  const rightPhoto = getLocalizedPhoto(rawRight, lang);

  const removeWork = (canonicalTitle: string) => {
    const updated = removeSavedWork(canonicalTitle);
    if (updated.length === 0) setOpen(false);
  };

  if (savedTitles.length === 0) return null;

  return (
    <>
      <div className="fixed right-4 sm:right-5 bottom-[calc(0.75rem+var(--je-mobile-bar-h,0px)+var(--je-cookie-bar-h,0px))] lg:bottom-[calc(1.25rem+var(--je-cookie-bar-h,0px))] z-40 print:hidden">
        {open ? (
          <div className="w-[calc(100vw-2rem)] max-w-sm border border-[#DDD6C8] bg-[#F4F0E8] p-5 text-[#161614] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DDD6C8] pb-3">
              <span className="text-xs font-medium text-[#8C5A3C]">
                {t(`Mi selección (${savedTitles.length})`, `My selection (${savedTitles.length})`)}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs text-[#6B665D] hover:text-[#161614] cursor-pointer"
              >
                {t("Minimizar", "Minimize")}
              </button>
            </div>

            <div className="mt-3 max-h-60 divide-y divide-[#E7E0D3] overflow-y-auto">
              {savedPhotos.map((rawPhoto) => {
                const photo = getLocalizedPhoto(rawPhoto, lang);
                return (
                  <div
                    key={photo.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <Link
                      href={`/portfolio/${photo.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex min-w-0 items-center gap-3"
                    >
                      <div className="relative h-11 shrink-0 overflow-hidden bg-white p-0.5 border border-[#DDD6C8]">
                        <Image
                          src={photo.image}
                          alt={photo.alt}
                          width={rawPhoto.width}
                          height={rawPhoto.height}
                          sizes="72px"
                          className="block h-full w-auto"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-serif text-sm text-[#161614] hover:text-[#8C5A3C]">
                          {photo.title}
                        </p>
                        <p className="text-[11px] text-[#6B665D]">
                          {photo.focalLength}
                        </p>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeWork(rawPhoto.title)}
                      aria-label={t(`Quitar ${photo.title}`, `Remove ${photo.title}`)}
                      className="px-2 text-xs text-[#6B665D] hover:text-[#161614] cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t border-[#DDD6C8] pt-3">
              <button
                type="button"
                onClick={() => {
                  setLeftIdx(0);
                  setRightIdx(1);
                  setCompareOpen(true);
                }}
                className="w-full border border-[#D5CDBA] bg-[#FAF7F2] px-4 py-2 text-center text-xs font-medium text-[#161614] transition hover:border-[#161614] cursor-pointer"
              >
                {t("Comparar en díptico", "Compare diptych")}
              </button>
              <Link
                href={`/contact?motivo=print&obra=${encodeURIComponent(
                  savedPhotos.map((p) => getLocalizedPhoto(p, lang).title).join(", ")
                )}`}
                rel="nofollow"
                onClick={() => setOpen(false)}
                className="w-full bg-[#161614] px-4 py-2.5 text-center text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
              >
                {t("Consultar prints / licencias →", "Inquire prints / licenses →")}
              </Link>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 border border-[#D5CDBA] bg-[#FAF7F2]/95 px-4 py-2.5 text-xs font-medium text-[#161614] shadow-lg backdrop-blur-md transition hover:border-[#161614] cursor-pointer"
          >
            <span className="text-[#8C5A3C]">♥</span>
            <span>{t(`Selección (${savedTitles.length})`, `Selection (${savedTitles.length})`)}</span>
          </button>
        )}
      </div>

      {/* Full-Screen Collector Diptych Comparator Modal */}
      {compareOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t(
              "Comparador de díptico para coleccionistas",
              "Collector diptych comparator"
            )}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-[#121210]/70 p-4 backdrop-blur-md sm:p-8"
            onClick={() => setCompareOpen(false)}
          >
            <div
              className="w-full max-w-6xl max-h-[92vh] overflow-y-auto no-scrollbar border border-[#DDD6C8] bg-[#F4F0E8] p-5 sm:p-10 text-[#161614] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD6C8] pb-4">
                <div>
                  <span className="text-xs font-medium text-[#8C5A3C]">
                    {t(
                      "Simulador de díptico · Mesa de coleccionista",
                      "Diptych comparator · Collector table"
                    )}
                  </span>
                  <h3 className="mt-1 font-serif text-2xl sm:text-3xl text-[#161614]">
                    {t("Diálogo visual entre dos obras", "Visual dialogue between two works")}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setCompareOpen(false)}
                  className="border border-[#D5CDBA] bg-white px-4 py-1.5 text-xs font-medium text-[#161614] hover:border-[#161614] cursor-pointer"
                >
                  {t("Cerrar", "Close")}
                </button>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
                {[
                  {
                    slot: t("Obra izquierda (A)", "Left work (A)"),
                    photo: leftPhoto,
                    idx: leftIdx,
                    setIdx: setLeftIdx,
                  },
                  {
                    slot: t("Obra derecha (B)", "Right work (B)"),
                    photo: rightPhoto,
                    idx: rightIdx,
                    setIdx: setRightIdx,
                  },
                ].map(({ slot, photo, idx, setIdx }) => (
                  <div
                    key={slot}
                    className="flex flex-col justify-between border border-[#DDD6C8] bg-[#FAF7F2] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 min-w-0">
                      <span className="text-xs font-medium text-[#6B665D]">
                        {slot}
                      </span>
                      <select
                        value={idx % pool.length}
                        onChange={(e) => setIdx(Number(e.target.value))}
                        className="min-w-0 max-w-full border border-[#D5CDBA] bg-white px-3 py-1 text-xs text-[#161614] focus:border-[#8C5A3C] focus:outline-none"
                      >
                        {pool.map((rawP, i) => {
                          const lp = getLocalizedPhoto(rawP, lang);
                          return (
                            <option key={lp.id} value={i}>
                              {lp.title} ({lp.focalLength})
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Museum Passepartout Frame shaped to work orientation */}
                    <div className="flex h-72 items-center justify-center">
                      <div className="inline-flex border border-[#DFD8CA] bg-white p-4 shadow-sm">
                        <Image
                          src={photo.image}
                          alt={photo.alt}
                          width={photo.width}
                          height={photo.height}
                          sizes="480px"
                          className="block max-h-60 w-auto max-w-full"
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex items-baseline justify-between border-t border-[#DDD6C8] pt-3">
                      <div>
                        <p className="font-serif text-xl text-[#161614]">
                          {photo.title}
                        </p>
                        <p className="text-xs text-[#6B665D]">
                          {photo.camera} · {photo.focalLength} · {photo.aperture} ·{" "}
                          {photo.shutter}
                        </p>
                      </div>
                      <span className="text-xs text-[#8A8378]">
                        {photo.width}×{photo.height}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#DDD6C8] pt-5">
                <p className="text-xs text-[#5E5A51]">
                  {t("Díptico seleccionado:", "Selected diptych:")}{" "}
                  <strong className="font-medium text-[#161614]">{leftPhoto.title}</strong> +{" "}
                  <strong className="font-medium text-[#161614]">{rightPhoto.title}</strong>
                </p>
                <Link
                  href={`/contact?motivo=print&obra=${encodeURIComponent(
                    `${t("Díptico Fine Art", "Fine Art Diptych")}: ${leftPhoto.title} + ${rightPhoto.title}`
                  )}`}
                  rel="nofollow"
                  onClick={() => {
                    setCompareOpen(false);
                    setOpen(false);
                  }}
                  className="bg-[#161614] px-6 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
                >
                  {t(
                    "Solicitar presupuesto de este díptico →",
                    "Request quote for this diptych →"
                  )}
                </Link>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
