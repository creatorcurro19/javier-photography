"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import { useLanguage } from "@/lib/i18n";
import type { HeroSlideData } from "@/lib/home-data";

const DARK_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNicgaGVpZ2h0PScxMCc+PHJlY3Qgd2lkdGg9JzE2JyBoZWlnaHQ9JzEwJyBmaWxsPSclMjMxNTE2MTgnLz48L3N2Zz4=";

const SLIDE_DURATION = 6500;

export default function Hero({ slides }: { slides: HeroSlideData[] }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const { t } = useLanguage();

  const nextSlide = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
    setTouchStartX(null);
  };

  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const interval = window.setInterval(nextSlide, SLIDE_DURATION);
    return () => window.clearInterval(interval);
  }, [isPaused, nextSlide]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") nextSlide();
      if (e.key === "ArrowLeft") prevSlide();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSlide, prevSlide]);

  useEffect(() => {
    const el = parallaxRef.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const syncParallax = () => {
      frame = 0;
      if (window.innerWidth < 768) {
        el.style.transform = "";
        el.style.opacity = "";
        return;
      }
      const vh = window.innerHeight || 900;
      const y = Math.min(Math.max(window.scrollY, 0), vh);
      const ratio = y / vh;
      el.style.transform = `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0)`;
      el.style.opacity = String(Math.max(0.42, 1 - ratio * 0.5).toFixed(3));
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(syncParallax);
    };

    syncParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const currentSlide = slides[activeSlide] ?? slides[0];
  const isCurrentPortrait = currentSlide?.isPortrait ?? false;

  return (
    <section
      className="relative w-full bg-[#121210] overflow-hidden select-none md:min-h-screen md:min-h-svh md:flex md:flex-col md:justify-end"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label={t(
        "JARAL — Ediciones Fine Art de Javier Espinosa",
        "JARAL — Fine Art Editions by Javier Espinosa"
      )}
    >
      {/* Escenario fotográfico: en móvil respeta la orientación de la foto; en escritorio a pantalla completa */}
      <div
        className={`relative mt-[64px] w-full overflow-hidden md:mt-0 md:aspect-auto md:absolute md:inset-0 md:h-full ${
          isCurrentPortrait ? "aspect-[3/4]" : "aspect-[4/3] sm:aspect-[3/2]"
        }`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div ref={parallaxRef} className="relative h-full w-full will-change-transform">
        {slides.map((slide, idx) => {
          const isCurrent = idx === activeSlide;
          const isNext = idx === (activeSlide + 1) % slides.length;
          if (!isCurrent && !isNext) return null;

          return (
            <div
              key={slide.id}
              data-track-photo={isCurrent ? slide.slug : undefined}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isCurrent ? "opacity-100 z-0" : "opacity-0 pointer-events-none -z-10"
              }`}
              aria-hidden={!isCurrent}
            >
              <div
                className={`relative h-full w-full transition-transform duration-[7000ms] ease-out motion-reduce:transform-none ${
                  isCurrent ? "scale-[1.03]" : "scale-100"
                }`}
              >
                <Image
                  src={slide.image}
                  alt={slide.altTitle}
                  fill
                  priority={idx === 0}
                  fetchPriority={idx === 0 ? "high" : undefined}
                  loading={idx === 0 ? "eager" : "lazy"}
                  placeholder={idx === 0 ? "empty" : "blur"}
                  draggable={false}
                  blurDataURL={idx === 0 ? undefined : DARK_BLUR_DATA_URL}
                  sizes="100vw"
                  quality={90}
                  className={`object-cover ${slide.position} select-none pointer-events-none`}
                />
              </div>
            </div>
          );
        })}
        </div>

        {/* Degradado discreto en basalto cálido para dejar respirar la fotografía */}
        <div
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#121210]/90 via-transparent to-[#121210]/20 md:from-[#121210]/95 md:via-[#121210]/20 md:to-[#121210]/30"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none hidden md:block absolute inset-y-0 left-0 z-10 w-[55%] bg-gradient-to-r from-[#121210]/70 via-[#121210]/22 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* EN MÓVIL: pie limpio fuera de la fotografía */}
      <div className="relative z-20 flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-3 md:hidden">
        <Link href={`/portfolio/${currentSlide.slug}`} className="min-w-0 flex-1">
          <p className="truncate font-serif text-sm font-normal text-[#FAF7F2]">
            {currentSlide.title}
          </p>
          <p className="truncate text-[11px] text-[#A9A296]">
            {currentSlide.location}
          </p>
        </Link>

        <div className="flex items-center gap-0.5 shrink-0" role="tablist" aria-label={t("Elegir portada", "Choose cover frame")}>
          {slides.map((slide, idx) => {
            const isSelected = idx === activeSlide;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                role="tab"
                aria-selected={isSelected}
                aria-label={t(`Ver portada 0${idx + 1}: ${slide.title}`, `View cover 0${idx + 1}: ${slide.title}`)}
                className="flex min-h-[40px] min-w-[32px] items-center justify-center p-1 focus:outline-none cursor-pointer"
              >
                <span
                  className={`text-xs pb-1 transition-colors border-b ${
                    isSelected ? "border-[#8C5A3C] text-[#F4F0E8] font-medium" : "border-transparent text-[#8F897D]"
                  }`}
                >
                  0{idx + 1}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Propuesta editorial humana abajo-izquierda */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-5 pt-6 pb-9 text-[#FAF7F2] sm:px-8 md:px-12 lg:px-16 md:pt-0 md:pb-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl text-left">
            <p className="mb-2.5 text-xs text-[#E2DAD0]/85 [text-shadow:0_1px_10px_rgba(0,0,0,0.65)]">
              {t(
                "Javier Espinosa · Tenerife · Luz real y naturaleza",
                "Javier Espinosa · Tenerife · Natural light"
              )}
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl md:text-[56px] font-normal tracking-tight text-[#FAF7F2] leading-[1.04] [text-shadow:0_2px_20px_rgba(0,0,0,0.65)]">
              {t(
                "Fotos de luz natural, impresas una a una",
                "Natural-light photography, printed one by one"
              )}
            </h1>

            <p className="mt-3.5 max-w-md text-xs sm:text-sm font-light leading-relaxed text-[#F4F0E8]/88 [text-shadow:0_1px_12px_rgba(0,0,0,0.75)]">
              {t(
                "Del Sáhara y la medina de Marrakech a fauna a 600mm y el Teide. Sin flash ni añadidos.",
                "From Sahara dunes and Marrakech medinas to 600mm wildlife and Teide. No flash, no AI tricks."
              )}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-6">
              <Link
                href="/prints"
                className="inline-flex min-h-[44px] items-center gap-2 bg-[#F4F0E8] px-6 py-2.5 text-xs sm:text-[13px] font-medium text-[#161614] transition hover:bg-white"
              >
                <span>{t("Ver las láminas", "See the prints")}</span>
                <span>→</span>
              </Link>
              <Link
                href="/portfolio"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs sm:text-[13px] text-[#F4F0E8] underline underline-offset-4 decoration-[#F4F0E8]/40 transition hover:text-white hover:decoration-white"
              >
                <span>{t("Ver todas las fotos", "See all photos")}</span>
                <span>→</span>
              </Link>
            </div>
          </div>

          {/* En escritorio: ficha discreta y selector de lámina a la derecha */}
          <div className="hidden md:flex flex-col items-end gap-3 text-right">
            <Link
              href={`/portfolio/${currentSlide.slug}`}
              className="group/title"
            >
              <p className="font-serif text-lg font-normal text-[#FAF7F2] transition-colors group-hover/title:text-[#E2B99C]">
                {currentSlide.title}
              </p>
              <p className="text-xs text-[#B5AEA1] mt-0.5">
                {currentSlide.location}
              </p>
            </Link>

            <div className="flex items-center gap-3 border-t border-white/15 pt-2.5">
              {slides.map((slide, idx) => {
                const isSelected = idx === activeSlide;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={t(`Ver portada 0${idx + 1}: ${slide.title}`, `View cover 0${idx + 1}: ${slide.title}`)}
                    className="py-1 text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F4F0E8] cursor-pointer"
                  >
                    <span
                      className={`pb-0.5 border-b ${
                        isSelected
                          ? "border-[#8C5A3C] text-[#FAF7F2] font-medium"
                          : "border-transparent text-[#8F897D] hover:text-[#F4F0E8]"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                  </button>
                );
              })}
              <a
                href="#colecciones"
                aria-label={t("Bajar a colecciones", "Scroll to collections")}
                className="ml-3 pl-3 border-l border-white/15 text-xs text-[#B5AEA1] hover:text-white transition"
              >
                ↓
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
