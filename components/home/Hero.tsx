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

function HeroSlideTabs({
  slides,
  activeSlide,
  onSelect,
  ariaLabel,
  getTabLabel,
}: {
  slides: HeroSlideData[];
  activeSlide: number;
  onSelect: (index: number) => void;
  ariaLabel: string;
  getTabLabel: (index: number, title: string) => string;
}) {
  return (
    <div className="flex items-center gap-0.5 shrink-0" role="tablist" aria-label={ariaLabel}>
      {slides.map((slide, idx) => {
        const isSelected = idx === activeSlide;
        return (
          <button
            key={slide.id}
            type="button"
            onClick={() => onSelect(idx)}
            role="tab"
            aria-selected={isSelected}
            aria-label={getTabLabel(idx, slide.title)}
            className="flex min-h-[36px] min-w-[30px] items-center justify-center px-1 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8C5A3C]"
          >
            <span
              className={`border-b-[1.5px] pb-0.5 font-mono text-[11px] tabular-nums transition-colors ${
                isSelected
                  ? "border-[#8C5A3C] font-medium text-[#161614]"
                  : "border-transparent text-[#635E54] hover:text-[#161614]"
              }`}
            >
              0{idx + 1}
            </span>
          </button>
        );
      })}
    </div>
  );
}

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
      className="relative overflow-hidden bg-[#F4F0E8] text-[#161614] select-none pt-16 sm:pt-[76px]"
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
        className="text-[#8C5A3C] opacity-[0.03]"
      />

      <div className="relative z-10 w-full lg:grid lg:min-h-[clamp(580px,calc(100svh-76px),840px)] lg:grid-cols-[380px_1fr] xl:grid-cols-[max(37%,calc(50vw_-_12rem))_1fr] lg:items-stretch">
        {/* Escenario fotográfico protagonista: sin marco ni borde, a sangre hasta el borde del visor */}
        <div
          className="order-1 lg:order-2 relative w-full"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className={`relative w-full overflow-hidden bg-[#EAE4D8] lg:h-full ${
              isCurrentPortrait
                ? "h-[58svh] min-h-[380px] max-h-[540px] lg:max-h-none"
                : "h-[46svh] min-h-[300px] sm:h-[56svh] max-h-[520px] lg:h-full lg:max-h-none"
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
                      isCurrent && !slide.isPortrait
                        ? "scale-[1.025]"
                        : isCurrent
                          ? "scale-[1.02] lg:scale-100"
                          : "scale-100"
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
                      sizes="(max-width: 1023px) 100vw, 66vw"
                      quality={90}
                      className={`select-none pointer-events-none ${
                        slide.isPortrait
                          ? `object-cover ${slide.position} lg:object-contain lg:object-center lg:p-8 xl:p-10`
                          : `object-cover ${slide.position}`
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Columna editorial sobre papel algodón: título, único CTA y ficha numerada de portada */}
        <div className="order-2 lg:order-1 flex flex-col justify-between px-5 pt-5 pb-9 sm:px-8 sm:pt-6 sm:pb-11 lg:py-11 lg:pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] lg:pr-9 xl:pl-[max(3rem,calc((100vw-80rem)/2+3rem))] xl:pr-11">
          {/* Pie de portada superior en móvil/tablet; en escritorio anclado abajo para equilibrar la escena */}
          <div className="flex items-baseline justify-between gap-4 border-b border-[#DDD6C8]/80 pb-4 mb-6 lg:hidden">
            <p className="min-w-0 text-xs leading-snug text-[#635E54]">
              <span className="font-serif text-[16px] text-[#161614]">
                {currentSlide.title}
              </span>
              <span className="mx-1.5 hidden sm:inline text-[#C6BEB0]" aria-hidden="true">
                ·
              </span>
              <span className="block sm:inline text-[11px] sm:text-xs text-[#635E54]">
                {currentSlide.location}
              </span>
            </p>

            <HeroSlideTabs
              slides={slides}
              activeSlide={activeSlide}
              onSelect={setActiveSlide}
              ariaLabel={t("Elegir lámina destacada", "Choose featured print")}
              getTabLabel={(idx, title) =>
                t(`Ver portada 0${idx + 1}: ${title}`, `View cover 0${idx + 1}: ${title}`)
              }
            />
          </div>

          <div className="my-auto text-left lg:py-4">
            <p className="inline-flex items-center gap-2 text-xs text-[#635E54]">
              <JaralEmblem
                label=""
                className="h-3.5 w-3.5 shrink-0 text-[#8C5A3C]"
              />
              <span>
                {t("Javier Espinosa · Tenerife", "Javier Espinosa · Tenerife")}
              </span>
            </p>

            <h1 className="mt-3 font-serif text-[36px] sm:text-[44px] lg:text-[37px] xl:text-[42px] 2xl:text-[46px] font-normal tracking-tight text-[#161614] leading-[1.04]">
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

          {/* Ficha de portada e índice en escritorio */}
          <div className="hidden lg:flex flex-col gap-3 border-t border-[#DDD6C8] pt-4">
            <div className="flex items-baseline justify-between gap-4">
              <p className="min-w-0">
                <span className="block truncate font-serif text-[17px] text-[#161614]">
                  {currentSlide.title}
                </span>
                <span className="mt-0.5 block truncate text-xs text-[#635E54]">
                  {currentSlide.location}
                </span>
              </p>
            </div>

            <div className="-ml-1">
              <HeroSlideTabs
                slides={slides}
                activeSlide={activeSlide}
                onSelect={setActiveSlide}
                ariaLabel={t("Elegir lámina destacada", "Choose featured print")}
                getTabLabel={(idx, title) =>
                  t(`Ver portada 0${idx + 1}: ${title}`, `View cover 0${idx + 1}: ${title}`)
                }
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
