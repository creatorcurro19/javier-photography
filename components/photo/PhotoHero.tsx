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
      <figure className="relative w-full bg-[#0B0C0E] py-2 transition-colors duration-500">
        <div className="relative mx-auto flex max-h-[78vh] w-full items-center justify-center">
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
            className={`group relative mx-auto flex max-h-[78vh] w-full items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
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
              className="relative inline-flex max-h-[76vh] items-center justify-center touch-none"
            >
              <Image
                src={photo.image}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                priority
                draggable={false}
                placeholder="blur"
                blurDataURL={DARK_BLUR_DATA_URL}
                sizes="(max-width: 640px) 96vw, (max-width: 1200px) 60vw, 900px"
                quality={90}
                className="max-h-[76vh] w-auto max-w-full rounded-sm object-contain shadow-2xl transition duration-500 group-hover:brightness-105 pointer-events-none select-none"
              />

              {/* Lupa óptica de detalle 1:1 (alta resolución estática 1920px WebP) */}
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
                  className="pointer-events-none absolute z-20 rounded-full border-2 border-[#C5A880] shadow-[0_14px_40px_rgba(0,0,0,0.85),inset_0_0_0_1px_rgba(255,255,255,0.2)]"
                >
                  <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#0B0C0E]/85 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-[#C5A880]">
                    1:1 · {photo.focalLength || "32.5 MP"}
                  </span>
                </div>
              )}

              {loupeEnabled && !loupePos && (
                <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
                  <span className="rounded-full border border-[#C5A880]/40 bg-[#0B0C0E]/88 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#E5D3B3] backdrop-blur-sm">
                    {t(
                      "Pasa el cursor o desliza sobre la foto para ver el detalle",
                      "Hover or drag over the artwork to inspect fine detail"
                    )}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="absolute bottom-3 right-3 z-20 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setLoupeEnabled((prev) => !prev);
                setLoupePos(null);
              }}
              aria-pressed={loupeEnabled}
              aria-label={t("Activar lupa de detalle de impresión", "Toggle 1:1 print detail loupe")}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-mono tracking-wider backdrop-blur-md transition shadow-lg cursor-pointer ${
                loupeEnabled
                  ? "border-[#C5A880] bg-[#C5A880] text-[#0B0C0E] font-semibold"
                  : "border-white/20 bg-[#0B0C0E]/90 text-[#EBE7DF] hover:border-[#C5A880] hover:text-white"
              }`}
            >
              <span>{loupeEnabled ? t("✕ Cerrar lupa", "✕ Close loupe") : t("⌕ Lupa 1:1", "⌕ 1:1 Loupe")}</span>
            </button>

            <button
              type="button"
              onClick={() => openFullscreenViewer(true)}
              aria-label={t("Abrir fotografía a pantalla completa", "Open photograph in fullscreen")}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#C5A880]/50 bg-[#0B0C0E]/90 px-3.5 py-1.5 text-[11px] font-mono tracking-wider text-[#EBE7DF] backdrop-blur-md transition hover:border-[#C5A880] hover:bg-[#C5A880] hover:text-[#0B0C0E] shadow-lg cursor-pointer"
            >
              <span>{t("⛶ Pantalla completa", "⛶ Fullscreen")}</span>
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
