"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import JaralEmblem from "@/components/ui/JaralEmblem";
import { AndalusianBackgroundPattern } from "@/components/ui/AndalusianMotif";
import { useLanguage } from "@/lib/i18n";
import type { HeroSlideData } from "@/lib/home-data";

const PAPER_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNicgaGVpZ2h0PScxMCc+PHJlY3Qgd2lkdGg9JzE2JyBoZWlnaHQ9JzEwJyBmaWxsPSclMjNFQUU0RDgnLz48L3N2Zz4=";

const SLIDE_DURATION = 6500;

export default function Hero({ slides }: { slides: HeroSlideData[] }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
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

  const currentSlide = slides[activeSlide] ?? slides[0];
  const isCurrentPortrait = currentSlide?.isPortrait ?? false;

  return (
    <section
      className="relative overflow-hidden bg-[#F4F0E8] text-[#161614] select-none pt-[78px] pb-10 sm:pt-24 sm:pb-14 lg:flex lg:min-h-[min(86vh,760px)] lg:items-center lg:pt-28 lg:pb-14"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label={t(
        "JARAL — Ediciones Fine Art de Javier Espinosa",
        "JARAL — Fine Art Editions by Javier Espinosa"
      )}
    >
      <AndalusianBackgroundPattern
        variant="sebka"
        mask="edges"
        className="text-[#8C5A3C] opacity-[0.025]"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-7 sm:gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Propuesta editorial sencilla a la izquierda */}
          <div className="order-2 lg:order-1 lg:col-span-5 text-left">
            <p className="inline-flex items-center gap-2 text-xs text-[#6B665D]">
              <JaralEmblem
                label=""
                className="h-3.5 w-3.5 shrink-0 text-[#8C5A3C]"
              />
              <span>
                {t(
                  "Javier Espinosa · Tenerife",
                  "Javier Espinosa · Tenerife"
                )}
              </span>
            </p>

            <h1 className="mt-3 font-serif text-[34px] sm:text-5xl xl:text-[54px] font-normal tracking-tight text-[#161614] leading-[1.04]">
              {t("Fotos de luz natural,", "Natural-light photography,")}{" "}
              <span className="block italic text-[#8C5A3C]">
                {t("impresas una a una", "printed one by one")}
              </span>
            </h1>

            <p className="mt-4 max-w-sm text-sm font-light leading-relaxed text-[#5E5A51]">
              {t(
                "Del Sáhara y Marrakech a fauna a 600mm y el Teide. Sin flash ni añadidos.",
                "From the Sahara and Marrakech to 600mm wildlife and Teide. No flash, no AI tricks."
              )}
            </p>

            <div className="mt-7">
              <Link
                href="/prints"
                className="inline-flex min-h-[44px] items-center gap-2.5 bg-[#161614] px-6 py-3 text-xs sm:text-[13px] font-medium text-[#F4F0E8] transition-colors hover:bg-[#8C5A3C]"
              >
                <span>{t("Ver las láminas", "See the prints")}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          {/* Lámina montada sobre paspartú de algodón a la derecha */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div
              className="relative border border-[#DDD6C8] bg-[#FAF7F2] p-3 sm:p-5 shadow-[0_20px_52px_rgba(22,22,20,0.06)]"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div
                className={`relative w-full overflow-hidden border border-[#E5DED0] bg-[#EAE4D8] ${
                  isCurrentPortrait
                    ? "mx-auto aspect-[4/5] max-h-[500px]"
                    : "aspect-[3/2]"
                }`}
              >
                {slides.map((slide, idx) => {
                  const isCurrent = idx === activeSlide;
                  const isNext = idx === (activeSlide + 1) % slides.length;
                  if (!isCurrent && !isNext) return null;

                  return (
                    <div
                      key={slide.id}
                      data-track-photo={isCurrent ? slide.slug : undefined}
                      className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                        isCurrent
                          ? "opacity-100 z-0"
                          : "opacity-0 pointer-events-none -z-10"
                      }`}
                      aria-hidden={!isCurrent}
                    >
                      <div
                        className={`relative h-full w-full transition-transform duration-[7000ms] ease-out motion-reduce:transform-none ${
                          isCurrent ? "scale-[1.02]" : "scale-100"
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
                          blurDataURL={idx === 0 ? undefined : PAPER_BLUR_DATA_URL}
                          sizes="(max-width: 1024px) 94vw, 56vw"
                          quality={90}
                          className={`object-cover ${slide.position} select-none pointer-events-none`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 sm:mt-3.5 flex items-baseline sm:items-center justify-between gap-3 px-0.5">
                <p className="min-w-0 text-xs leading-snug text-[#6B665D]">
                  <span className="font-serif text-[15px] text-[#161614]">
                    {currentSlide.title}
                  </span>
                  <span className="mx-1.5 hidden sm:inline text-[#C6BEB0]" aria-hidden="true">
                    ·
                  </span>
                  <span className="block sm:inline text-[11px] sm:text-xs text-[#6B665D]">
                    {currentSlide.location}
                  </span>
                </p>

                <div
                  className="flex items-center gap-0.5 shrink-0"
                  role="tablist"
                  aria-label={t("Elegir lámina destacada", "Choose featured print")}
                >
                  {slides.map((slide, idx) => {
                    const isSelected = idx === activeSlide;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        role="tab"
                        aria-selected={isSelected}
                        aria-label={t(
                          `Ver lámina 0${idx + 1}: ${slide.title}`,
                          `View print 0${idx + 1}: ${slide.title}`
                        )}
                        className="flex min-h-[32px] min-w-[24px] items-center justify-center px-2 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8C5A3C]"
                      >
                        <span
                          className={`block h-[2px] transition-all duration-300 ${
                            isSelected
                              ? "w-4 bg-[#8C5A3C]"
                              : "w-2 bg-[#D4CCC0] hover:bg-[#8C5A3C]/55"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
