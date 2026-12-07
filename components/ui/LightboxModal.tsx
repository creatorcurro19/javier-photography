"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import type { Photo } from "@/types/photo";
import { CATEGORY_METADATA } from "@/types/photo";
import { BASE_PRINT_FORMATS } from "@/data/formatos";
import { PAGOS_ACTIVOS } from "@/data/site-config";
import AddToCartModal from "@/components/cart/AddToCartModal";
import ShareButton from "@/components/photo/ShareButton";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";

interface LightboxModalProps {
  photos: Photo[];
  currentIndex: number;
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

export default function LightboxModal({
  photos,
  currentIndex,
  isOpen,
  onClose,
  onNavigate,
}: LightboxModalProps) {
  const [showExif, setShowExif] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showFilmstrip, setShowFilmstrip] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [addCartOpen, setAddCartOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const openedAtRef = useRef<number>(0);

  const handleClose = useCallback(() => {
    setIsPlaying(false);
    setIsZoomed(false);
    if (typeof document !== "undefined" && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    onClose();
  }, [onClose]);

  const toggleBrowserFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await (dialogRef.current ?? document.documentElement).requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Algunos navegadores móviles no soportan Fullscreen API
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      openedAtRef.current = Date.now();
    }
  }, [isOpen]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const { lang, t } = useLanguage();
  const rawPhoto = photos[currentIndex];
  const photo = rawPhoto ? getLocalizedPhoto(rawPhoto, lang) : undefined;

  const handlePrev = useCallback(() => {
    if (photos.length === 0) return;
    setIsZoomed(false);
    const prevIndex = (currentIndex - 1 + photos.length) % photos.length;
    onNavigate(prevIndex);
  }, [currentIndex, photos.length, onNavigate]);

  const handleNext = useCallback(() => {
    if (photos.length === 0) return;
    setIsZoomed(false);
    const nextIndex = (currentIndex + 1) % photos.length;
    onNavigate(nextIndex);
  }, [currentIndex, photos.length, onNavigate]);

  useEffect(() => {
    if (!isOpen || !isPlaying || photos.length <= 1) return;
    const timer = window.setInterval(() => {
      handleNext();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isOpen, isPlaying, photos.length, handleNext]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isZoomed) {
          setIsZoomed(false);
        } else {
          handleClose();
        }
      } else if (e.key === "ArrowLeft") {
        setIsPlaying(false);
        handlePrev();
      } else if (e.key === "ArrowRight") {
        setIsPlaying(false);
        handleNext();
      } else if (e.key.toLowerCase() === "i") {
        setShowExif((prev) => !prev);
      } else if (e.key.toLowerCase() === "z") {
        setIsZoomed((prev) => !prev);
      } else if (e.key.toLowerCase() === "p" || e.key === " ") {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, handleClose, handlePrev, handleNext, isZoomed]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (isZoomed || touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (diff > 50) {
      handlePrev();
    } else if (diff < -50) {
      handleNext();
    }
    touchStartX.current = null;
  };

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  if (!isOpen || !photo || !rawPhoto || typeof document === "undefined") return null;

  const categoryInfo = CATEGORY_METADATA[photo.category];
  const categoryTitle = lang === "en" ? categoryInfo?.titleEn : categoryInfo?.title;

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={t(`Visor de fotografía: ${photo.title}`, `Photograph viewer: ${photo.title}`)}
      className="fixed inset-0 z-[110] flex flex-col bg-[#0B0C0E] select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar: Minimalist & Intuitive Controls */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.08] px-3 sm:px-6 md:px-8 gap-2 sm:gap-4">
        <div className="flex shrink-0 items-center gap-2 sm:gap-4 text-xs font-mono">
          <span className="text-[#EBE7DF]">
            {String(currentIndex + 1).padStart(2, "0")} <span className="text-white/20">/</span> {String(photos.length).padStart(2, "0")}
          </span>
          <span className="hidden h-3 w-px bg-white/20 sm:block" />
          <span className="hidden uppercase tracking-[0.25em] text-[#8E8A80] sm:inline">
            {categoryTitle ?? photo.category}
          </span>
        </div>

        <h2 className="truncate text-sm font-light tracking-wide text-[#EBE7DF] min-w-0 flex-1 text-center font-serif px-2">
          {photo.title}
        </h2>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {photos.length > 1 && (
            <div className="hidden">
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                className={`inline-flex min-h-[38px] items-center rounded-full px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-mono tracking-wider transition ${
                  isPlaying
                    ? "bg-[#EBE7DF] text-[#0B0C0E] font-medium"
                    : "border border-white/[0.08] bg-[#151618] text-[#8E8A80] hover:border-white/30 hover:text-white"
                }`}
                title={t("Presentación automática (Tecla P o Espacio)", "Auto slideshow (P or Space)")}
              >
                <span className="sm:hidden">{isPlaying ? "❚❚" : t("▶ Pase", "▶ Play")}</span>
                <span className="hidden sm:inline">{isPlaying ? t("❚❚ Pausar", "❚❚ Pause") : t("▶ Reproducir", "▶ Play")}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowFilmstrip((prev) => !prev)}
                className={`hidden sm:inline-flex min-h-[38px] items-center rounded-full px-3 py-1.5 text-xs font-mono tracking-wider transition ${
                  showFilmstrip
                    ? "border border-white/30 bg-[#151618] text-[#EBE7DF]"
                    : "border border-white/[0.08] bg-[#151618] text-[#8E8A80] hover:text-white"
                }`}
                title={t("Mostrar u ocultar tira de miniaturas", "Show or hide thumbnail strip")}
              >
                 {t("Tira", "Strip")} ({photos.length})
              </button>
            </div>
          )}

          {/* Optical Zoom Toggle Button */}
          <button
            type="button"
            onClick={() => setIsZoomed((prev) => !prev)}
            className={`inline-flex min-h-[40px] items-center rounded-full px-3 py-1.5 text-xs font-mono tracking-wider transition cursor-pointer ${
              isZoomed
                ? "bg-[#EBE7DF] text-[#0B0C0E] font-medium"
                : "border border-white/15 bg-[#151618] text-[#EBE7DF] hover:border-white/40 hover:text-white"
            }`}
            title={t("Zoom 2× (o toca la foto)", "2× Zoom (or tap image)")}
          >
            <span>{isZoomed ? "1× Normal" : "🔍 Zoom"}</span>
          </button>

          {/* Browser Native Fullscreen Toggle */}
          <button
            type="button"
            onClick={toggleBrowserFullscreen}
            className="hidden sm:inline-flex min-h-[40px] items-center rounded-full border border-white/15 bg-[#151618] px-3 py-1.5 text-xs font-mono tracking-wider text-[#EBE7DF] transition hover:border-white/40 hover:text-white cursor-pointer"
            title={t("Pantalla completa total", "Toggle fullscreen")}
          >
            <span>{isFullscreen ? t("Salir pantalla completa", "Exit fullscreen") : t("⛶ Pantalla completa", "⛶ Fullscreen")}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowExif(!showExif)}
            className="hidden min-h-[38px] items-center rounded-full px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-mono tracking-wider transition"
            title={t("Ficha técnica y EXIF (Tecla I)", "Technical sheet & EXIF (Key I)")}
          >
            EXIF
          </button>

          {photo.prints && (
            <button
              type="button"
              onClick={() => setAddCartOpen(true)}
              className="inline-flex min-h-[40px] shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-[#C5A880] bg-[#C5A880] px-3.5 py-1.5 text-xs font-mono tracking-wider text-[#0B0C0E] font-semibold transition hover:bg-white hover:border-white shadow cursor-pointer"
              title={t("Comprar lámina de esta foto", "Order print of this photo")}
            >
              <span className="whitespace-nowrap">
                {PAGOS_ACTIVOS ? t("Comprar", "Buy") : t("Copia", "Print")} · {photo.pricing ? `${photo.pricing.estudio}\u00A0€` : ""}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#151618] text-[#EBE7DF] transition hover:bg-white/20 hover:text-white cursor-pointer"
            aria-label={t("Cerrar visor (Esc)", "Close viewer (Esc)")}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Main Image Area */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden p-2 sm:p-6">
        {/* Navigation Arrows */}
        <button
          type="button"
          onClick={handlePrev}
          className="absolute left-2 z-20 rounded-full bg-black/60 p-3 text-[#EBE7DF] backdrop-blur-md transition hover:bg-black/90 hover:text-white md:left-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          aria-label={t("Fotografía anterior", "Previous photograph")}
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="absolute right-2 z-20 rounded-full bg-black/60 p-3 text-[#EBE7DF] backdrop-blur-md transition hover:bg-black/90 hover:text-white md:right-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          aria-label={t("Fotografía siguiente", "Next photograph")}
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>

        {/* The Photo Container with Click-to-Zoom & Pan */}
        <div
          role="button"
          tabIndex={0}
          aria-label={isZoomed ? t("Reducir tamaño (Zoom 1x)", "Reset zoom (1x)") : t("Ampliar detalle a 2x", "Zoom in 2x")}
          onClick={() => {
            if (Date.now() - openedAtRef.current < 400) return;
            setIsZoomed((prev) => !prev);
          }}
          onMouseMove={handleImageMouseMove}
          onKeyDown={(e) => {
            if (e.key === "Enter") setIsZoomed((prev) => !prev);
          }}
          className={`relative h-full w-full max-h-[82vh] max-w-[92vw] overflow-hidden flex items-center justify-center ${
            isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
          }`}
        >
          <div
            className={`relative h-full w-full transition-transform ease-out select-none ${
              isZoomed ? "scale-[2.0] duration-200" : "scale-100 duration-300"
            }`}
            style={{
              transformOrigin: isZoomed ? `${zoomOrigin.x}% ${zoomOrigin.y}%` : "center center",
            }}
          >
            <Image
              src={photo.image}
              alt={photo.alt}
              fill
              sizes="95vw"
              quality={90}
              priority
              draggable={false}
              className="object-contain pointer-events-none"
            />
            {/* Sello de protección de autor para capturas de pantalla */}
            <div className="pointer-events-none absolute bottom-3 right-4 z-10 select-none opacity-45">
              <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-[#EBE7DF] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                {t("© Javier Espinosa · Archivo de Autor", "© Javier Espinosa · Author Archive")}
              </span>
            </div>
          </div>
        </div>

        {/* Floating EXIF / Details Panel */}
        {showExif && (
          <aside className="absolute bottom-4 left-4 right-4 z-30 mx-auto max-h-[70vh] max-w-xl overflow-y-auto border border-white/[0.1] bg-[#0B0C0E]/95 p-6 text-[#EBE7DF] shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-md sm:bottom-8 sm:left-auto sm:right-8 sm:w-96">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#8E8A80]">
                  {t("Ficha Técnica de Autor", "Author Technical Sheet")}
                </p>
                <h3 className="mt-1 font-serif text-lg font-light text-[#EBE7DF]">{photo.title}</h3>
                <p className="mt-0.5 text-xs text-[#8E8A80]">
                  {photo.location
                    ? `${photo.location}${photo.country && !photo.location.includes(photo.country) ? `, ${photo.country}` : ""} (${photo.year})`
                    : `${photo.year} · ${t("Fotografía de Autor", "Fine Art Photography")}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowExif(false)}
                className="text-[#8E8A80] hover:text-white"
                aria-label={t("Cerrar panel EXIF", "Close EXIF panel")}
              >
                ✕
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 border-y border-white/[0.08] py-3.5 font-mono text-xs text-[#8E8A80]">
              <div>
                <span className="text-white/60">{t("CÁMARA:", "CAMERA:")}</span> {photo.camera}
              </div>
              <div>
                <span className="text-white/60">{t("FOCAL:", "FOCAL:")}</span> {photo.focalLength}
              </div>
              <div>
                <span className="text-white/60">{t("APERTURA:", "APERTURE:")}</span> {photo.aperture}
              </div>
              <div>
                <span className="text-white/60">{t("OBTURADOR:", "SHUTTER:")}</span> {photo.shutter}
              </div>
              <div>
                <span className="text-white/60">ISO:</span> {photo.iso}
              </div>
              <div className="truncate">
                <span className="text-white/60">{t("ÓPTICA:", "LENS:")}</span> {photo.lens.replace("Canon ", "").replace(" F3.5-6.3 IS STM", "")}
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#8E8A80] font-light">
              {photo.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-2 pt-2 border-t border-white/[0.06]">
              <Link
                href={`/portfolio/${photo.slug}`}
                onClick={handleClose}
                className="border border-[#EBE7DF] bg-[#EBE7DF] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#0B0C0E] font-medium transition hover:bg-transparent hover:text-white"
              >
                {t("Ver Obra Completa", "View Full Sheet")}
              </Link>
              {photo.prints && (
                <button
                  type="button"
                  onClick={() => setAddCartOpen(true)}
                  className="whitespace-nowrap border border-[#C5A880] bg-[#C5A880] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#0B0C0E] font-medium transition hover:bg-white hover:border-white shadow"
                >
                  {PAGOS_ACTIVOS ? t("Copia Fine Art", "Fine Art Print") : t("Solicitar Copia", "Request Print")} · {t("Desde", "From")} {photo.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice}&nbsp;€
                </button>
              )}
              <Link
                href={`/contact?motivo=licencia&obra=${encodeURIComponent(photo.title)}`}
                rel="nofollow"
                onClick={handleClose}
                className="border border-white/[0.08] bg-[#151618] px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#EBE7DF] transition hover:border-white/30 hover:text-white"
              >
                {t("Licenciar", "License")}
              </Link>
            </div>
          </aside>
        )}
      </div>

      {/* Tira de Miniaturas (Filmstrip) */}
      {showFilmstrip && photos.length > 1 && (
        <div className="flex h-20 shrink-0 items-center gap-2 overflow-x-auto border-t border-white/[0.08] bg-[#0B0C0E]/95 px-4 md:px-8 no-scrollbar">
          {photos.map((rawItem, idx) => {
            const item = getLocalizedPhoto(rawItem, lang);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setIsZoomed(false);
                  onNavigate(idx);
                }}
                aria-label={t(`Ir a ${item.title}`, `Go to ${item.title}`)}
                className={`relative h-14 shrink-0 overflow-hidden transition ${
                  idx === currentIndex
                    ? "ring-2 ring-[#EBE7DF] opacity-100 scale-105"
                    : "opacity-45 hover:opacity-85"
                }`}
              >
                <Image
                  src={item.image}
                  alt={item.alt}
                  width={rawItem.width}
                  height={rawItem.height}
                  sizes="100px"
                  className="block h-full w-auto pointer-events-none"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom Bar: Clean Museum Plaque */}
      <footer className="flex h-14 shrink-0 items-center justify-between border-t border-white/[0.08] px-4 md:px-8 text-xs text-[#8E8A80] font-mono gap-4">
        <div className="min-w-0 flex-1 truncate">
          <span className="font-light text-[#EBE7DF] font-serif text-sm">{photo.title}</span>
          <span className="mx-2 text-white/20">·</span>
          <span>{photo.location ? photo.location : `${photo.focalLength} · ${photo.camera}`}</span>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <ShareButton
            title={photo.title}
            slug={photo.slug}
            location={photo.location}
            variant="lightbox"
          />
          <Link
            href={`/portfolio/${photo.slug}`}
            onClick={handleClose}
            className="underline underline-offset-4 text-[#8E8A80] hover:text-[#EBE7DF] transition"
          >
            {t("Ficha completa →", "Full sheet →")}
          </Link>
        </div>
      </footer>

      {/* Modal para configurar y añadir obra a la cesta */}
      <AddToCartModal
        photo={rawPhoto}
        isOpen={addCartOpen}
        onClose={() => setAddCartOpen(false)}
      />
    </div>,
    document.body
  );
}
