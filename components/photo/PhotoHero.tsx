"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import imageLoader from "@/lib/image-loader";
import type { Photo } from "@/types/photo";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";

const LightboxModal = dynamic(() => import("@/components/ui/LightboxModal"), {
  ssr: false,
});

const DARK_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNicgaGVpZ2h0PScxMCc+PHJlY3Qgd2lkdGg9JzE2JyBoZWlnaHQ9JzEwJyBmaWxsPSclMjMxNTE2MTgnLz48L3N2Zz4=";

const LOUPE_ZOOM = 2.6;
const LOUPE_SIZE = 184;

type PhotoHeroProps = {
  photo: Photo;
  categoryPhotos?: Photo[];
};

export default function PhotoHero({ photo: rawPhoto, categoryPhotos }: PhotoHeroProps) {
  const { lang, t } = useLanguage();
  const photo = getLocalizedPhoto(rawPhoto, lang);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [loupeEnabled, setLoupeEnabled] = useState(false);
  const [loupePos, setLoupePos] = useState<{
    x: number;
    y: number;
    pctX: number;
    pctY: number;
    imgW: number;
    imgH: number;
  } | null>(null);
  const imgBoxRef = useRef<HTMLDivElement | null>(null);

  const photosList = categoryPhotos && categoryPhotos.length > 0 ? categoryPhotos : [rawPhoto];
  const initialIdx = photosList.findIndex((p) => p.id === rawPhoto.id);
  const [currentIndex, setCurrentIndex] = useState(initialIdx >= 0 ? initialIdx : 0);

  const highResSrc = imageLoader({ src: photo.image, width: 1920 });

  const openFullscreenViewer = (attemptNative = false) => {
    const idx = photosList.findIndex((p) => p.id === rawPhoto.id);
    setCurrentIndex(idx >= 0 ? idx : 0);
    setLightboxOpen(true);
    if (
      attemptNative &&
      typeof document !== "undefined" &&
      !document.fullscreenElement &&
      document.documentElement.requestFullscreen
    ) {
      document.documentElement.requestFullscreen().catch(() => {
        // Ignorado si el navegador móvil no admite Fullscreen API nativa
      });
    }
  };

  const updateLoupeFromClient = (clientX: number, clientY: number) => {
    const el = imgBoxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.min(Math.max(0, clientX - rect.left), rect.width);
    const y = Math.min(Math.max(0, clientY - rect.top), rect.height);
    if (rect.width <= 0 || rect.height <= 0) return;
    setLoupePos({
      x,
      y,
      pctX: (x / rect.width) * 100,
      pctY: (y / rect.height) * 100,
      imgW: rect.width,
      imgH: rect.height,
    });
  };

  return (
    <>
      <figure className="relative w-full bg-white border border-[#DFD8CA] p-3 sm:p-5 shadow-[0_12px_32px_rgba(22,22,20,0.06)] transition-colors duration-500">
        <div className="relative mx-auto flex max-h-[78vh] w-full flex-col items-center justify-center">
          <div
            role="button"
            tabIndex={0}
            aria-label={
              loupeEnabled
                ? t(
                    "Mueve el cursor o desliza el dedo para inspeccionar el detalle al 100 %",
                    "Move cursor or drag finger to inspect 1:1 print sharpness"
                  )
                : t(
                    "Toca o haz doble clic para ver a pantalla completa",
                    "Tap or double-click to view fullscreen"
                  )
            }
            onClick={() => {
              if (!loupeEnabled) openFullscreenViewer(false);
            }}
            onDoubleClick={() => {
              if (!loupeEnabled) openFullscreenViewer(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (!loupeEnabled) openFullscreenViewer(false);
              }
            }}
            className={`group relative mx-auto flex max-h-[72vh] w-full items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8C5A3C] ${
              loupeEnabled ? "cursor-crosshair" : "cursor-zoom-in"
            }`}
          >
            <div
              ref={imgBoxRef}
              onPointerMove={(e) => {
                if (!loupeEnabled) return;
                updateLoupeFromClient(e.clientX, e.clientY);
              }}
              onPointerDown={(e) => {
                if (!loupeEnabled) return;
                e.currentTarget.setPointerCapture?.(e.pointerId);
                updateLoupeFromClient(e.clientX, e.clientY);
              }}
              onPointerLeave={() => {
                if (loupeEnabled) setLoupePos(null);
              }}
              className="relative mx-auto max-w-full shrink-0 touch-none"
              style={{
                // Caja con tamaño determinista por CSS (sin depender de la carga de la imagen)
                // para evitar saltos de maquetación (CLS) y mantener alineada la lupa 1:1.
                aspectRatio: `${photo.width} / ${photo.height}`,
                width: `min(100%, calc(70vh * ${photo.width / photo.height}))`,
              }}
            >
              <Image
                src={photo.image}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                priority
                fetchPriority="high"
                draggable={false}
                placeholder="blur"
                blurDataURL={DARK_BLUR_DATA_URL}
                sizes="(max-width: 640px) 96vw, (max-width: 1200px) 60vw, 900px"
                quality={90}
                className="block h-full w-full object-contain drop-shadow-sm transition duration-500 group-hover:brightness-[1.02] pointer-events-none select-none"
              />

              {/* Lupa óptica de detalle 1:1 */}
              {loupeEnabled && loupePos && (
                <div
                  aria-hidden="true"
                  style={{
                    width: LOUPE_SIZE,
                    height: LOUPE_SIZE,
                    left: Math.min(
                      Math.max(8, loupePos.x - LOUPE_SIZE / 2),
                      Math.max(8, loupePos.imgW - LOUPE_SIZE - 8)
                    ),
                    top: Math.min(
                      Math.max(8, loupePos.y - LOUPE_SIZE / 2),
                      Math.max(8, loupePos.imgH - LOUPE_SIZE - 8)
                    ),
                    backgroundImage: `url("${highResSrc}")`,
                    backgroundRepeat: "no-repeat",
                    backgroundSize: `${loupePos.imgW * LOUPE_ZOOM}px ${loupePos.imgH * LOUPE_ZOOM}px`,
                    backgroundPosition: `${LOUPE_SIZE / 2 - loupePos.x * LOUPE_ZOOM}px ${LOUPE_SIZE / 2 - loupePos.y * LOUPE_ZOOM}px`,
                  }}
                  className="pointer-events-none absolute z-20 rounded-full border-2 border-[#FAF7F2] shadow-[0_14px_40px_rgba(0,0,0,0.45),inset_0_0_0_1px_rgba(22,22,20,0.3)]"
                >
                  <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#161614]/88 px-2 py-0.5 text-[9px] font-medium text-[#FAF7F2]">
                    1:1 · {photo.focalLength || "32.5 MP"}
                  </span>
                </div>
              )}

              {loupeEnabled && !loupePos && (
                <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
                  <span className="border border-[#DDD6C8] bg-[#FAF7F2]/95 px-3.5 py-1 text-xs font-medium text-[#161614] shadow-sm">
                    {t(
                      "Pasa el cursor o desliza sobre la foto para ver el detalle",
                      "Hover or drag over the artwork to inspect fine detail"
                    )}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 flex w-full flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setLoupeEnabled((prev) => !prev);
                setLoupePos(null);
              }}
              aria-pressed={loupeEnabled}
              aria-label={
                loupeEnabled
                  ? t("Cerrar lupa 1:1", "Close loupe 1:1")
                  : t("Lupa 1:1 — inspeccionar detalle de impresión", "1:1 Loupe — inspect print detail")
              }
              className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                loupeEnabled
                  ? "border-[#161614] bg-[#161614] text-[#FAF7F2]"
                  : "border-[#D5CDBA] bg-[#FAF7F2] text-[#161614] hover:border-[#161614]"
              }`}
            >
              <span>{loupeEnabled ? t("Cerrar lupa", "Close loupe") : t("Lupa 1:1", "1:1 Loupe")}</span>
            </button>

            <button
              type="button"
              onClick={() => openFullscreenViewer(true)}
              aria-label={t("Abrir fotografía a pantalla completa", "Open photograph in fullscreen")}
              className="inline-flex min-h-[38px] items-center gap-2 border border-[#D5CDBA] bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#161614] transition hover:border-[#161614] cursor-pointer"
            >
              <span>{t("Pantalla completa", "Fullscreen")}</span>
            </button>
          </div>
        </div>
      </figure>

      <LightboxModal
        photos={photosList}
        currentIndex={currentIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={(newIndex) => setCurrentIndex(newIndex)}
      />
    </>
  );
}
