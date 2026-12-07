"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";

import {
  getAllPhotos,
  getPhotoBySlug,
  getPhotosByCategory,
} from "@/lib/photos";
import { CATEGORY_METADATA, type Photo, type PhotoCategory } from "@/types/photo";

interface HeroSlide {
  id: string;
  slug: string;
  category: PhotoCategory;
  disciplineEs: string;
  disciplineEn: string;
  work?: Photo;
  fallbackTitleEs: string;
  fallbackTitleEn: string;
  image: string;
  position: string;
}

const HERO_SLIDE_CONFIG: {
  id: string;
  slug: string;
  category: PhotoCategory;
  disciplineEs: string;
  disciplineEn: string;
  position: string;
}[] = [
  {
    id: "landscapes",
    slug: "mar-de-dunas-al-ocaso",
    category: "paisajes-documental",
    disciplineEs: "TERRITORIO",
    disciplineEn: "LANDSCAPE",
    position: "object-[center_48%]",
  },
  {
    id: "peaks",
    slug: "cumbre-nevada-al-alba",
    category: "paisajes-documental",
    disciplineEs: "PAISAJE MINERAL",
    disciplineEn: "VOLCANIC PEAKS",
    position: "object-[center_36%]",
  },
  {
    id: "wildlife",
    slug: "mirada-del-lince-boreal",
    category: "fauna-naturaleza",
    disciplineEs: "FAUNA Y NATURALEZA",
    disciplineEn: "WILDLIFE & NATURE",
    position: "object-[center_30%]",
  },
  {
    id: "anaga-wildlife",
    slug: "cuervo-canario-ante-las-cumbres",
    category: "fauna-naturaleza",
    disciplineEs: "FAUNA Y TERRITORIO",
    disciplineEn: "WILDLIFE & TERRITORY",
    position: "object-[center_45%]",
  },
  {
    id: "documentary",
    slug: "el-oficio-y-la-chispa",
    category: "viajes-cultura",
    disciplineEs: "DOCUMENTAL",
    disciplineEn: "DOCUMENTARY",
    position: "object-[center_38%]",
  },
];

const HERO_SLIDES: HeroSlide[] = HERO_SLIDE_CONFIG.map((cfg, idx) => {
  const slot = idx + 1;
  const allPhotos = getAllPhotos();
  const customHeroWork = allPhotos.find((p) => p.heroOrder === slot);
  const catPhotos = getPhotosByCategory(cfg.category);
  const work =
    customHeroWork ??
    getPhotoBySlug(cfg.slug) ??
    catPhotos.find((p) => p.featured) ??
    catPhotos[0];
  const catMeta = customHeroWork ? CATEGORY_METADATA[customHeroWork.category] : undefined;
  return {
    id: cfg.id,
    category: cfg.category,
    position: cfg.position,
    disciplineEs: catMeta?.code ?? cfg.disciplineEs,
    disciplineEn: catMeta?.codeEn ?? cfg.disciplineEn,
    slug: work?.slug ?? cfg.slug,
    work,
    fallbackTitleEs: cfg.disciplineEs,
    fallbackTitleEn: cfg.disciplineEn,
    image: work?.image ?? "/images/portfolio/hero/hero.jpg",
  };
});

const DARK_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0naHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmcnIHdpZHRoPScxNicgaGVpZ2h0PScxMCc+PHJlY3Qgd2lkdGg9JzE2JyBoZWlnaHQ9JzEwJyBmaWxsPSclMjMxNTE2MTgnLz48L3N2Zz4=";

const SLIDE_DURATION = 6500;

export default function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const { lang, t } = useLanguage();

  const resolveSlideMeta = (slide: HeroSlide) => {
    const localizedWork = slide.work ? getLocalizedPhoto(slide.work, lang) : undefined;
    const discipline = lang === "en" ? slide.disciplineEn : slide.disciplineEs;
    const title = localizedWork?.title ?? (lang === "en" ? slide.fallbackTitleEn : slide.fallbackTitleEs);
    const altTitle = `${title} — ${discipline} ${t("por", "by")} Javier Espinosa Martínez`;
    const location = localizedWork?.location
      ? `${localizedWork.location}${
          localizedWork.country && !localizedWork.location.includes(localizedWork.country)
            ? ` · ${localizedWork.country}`
            : ""
        }`
      : t("Archivo Fotográfico", "Photographic Archive");
    return { discipline, title, altTitle, location };
  };

  const nextSlide = useCallback(() => {
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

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

  const currentSlide = HERO_SLIDES[activeSlide];
  const currentMeta = resolveSlideMeta(currentSlide);
  const isCurrentPortrait = currentSlide.work
    ? currentSlide.work.height > currentSlide.work.width
    : false;

  return (
    <section
      className="relative w-full bg-[#0B0C0E] overflow-hidden select-none md:min-h-screen md:min-h-svh md:flex md:flex-col md:justify-end"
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
        {HERO_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeSlide;
          const isNext = idx === (activeSlide + 1) % HERO_SLIDES.length;
          if (!isCurrent && !isNext) return null;
          const slideMeta = resolveSlideMeta(slide);

          return (
            <div
              key={slide.id}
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
                  alt={slideMeta.altTitle}
                  fill
                  priority={idx === 0}
                  loading={idx === 0 ? "eager" : "lazy"}
                  placeholder="blur"
                  draggable={false}
                  blurDataURL={DARK_BLUR_DATA_URL}
                  sizes="100vw"
                  quality={90}
                  className={`object-cover ${slide.position} select-none pointer-events-none`}
                />
              </div>
            </div>
          );
        })}
        </div>

        {/* Degradado discreto en el borde inferior e izquierdo para dejar respirar la fotografía */}
        <div
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#0B0C0E]/85 via-transparent to-[#0B0C0E]/20 md:from-[#0B0C0E]/92 md:via-[#0B0C0E]/15 md:to-[#0B0C0E]/30"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none hidden md:block absolute inset-y-0 left-0 z-10 w-[55%] bg-gradient-to-r from-[#0B0C0E]/65 via-[#0B0C0E]/20 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* EN MÓVIL: pie limpio fuera de la fotografía (sin recuadros flotantes ni blur encima) */}
      <div className="relative z-20 flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-3 md:hidden">
        <Link href={`/portfolio/${currentSlide.slug}`} className="min-w-0 flex-1">
          <p className="truncate font-serif text-sm font-light text-[#F7F4EE]">
            {currentMeta.title}
          </p>
          <p className="truncate text-[11px] text-[#8E8A80]">
            {currentMeta.location}
          </p>
        </Link>

        <div className="flex items-center gap-0.5 shrink-0" role="tablist" aria-label={t("Elegir portada", "Choose cover frame")}>
          {HERO_SLIDES.map((slide, idx) => {
            const isSelected = idx === activeSlide;
            const slideTitle = resolveSlideMeta(slide).title;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                role="tab"
                aria-selected={isSelected}
                aria-label={t(`Ver portada 0${idx + 1}: ${slideTitle}`, `View cover 0${idx + 1}: ${slideTitle}`)}
                className="flex min-h-[40px] min-w-[32px] items-center justify-center p-1 focus:outline-none cursor-pointer"
              >
                <span
                  className={`font-mono text-[11px] pb-1 transition-colors border-b ${
                    isSelected ? "border-[#C5A880] text-[#EBE7DF]" : "border-transparent text-[#7C7870]"
                  }`}
                >
                  0{idx + 1}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Propuesta sobria y asimétrica abajo-izquierda (sin cajas centradas de plantilla) */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-5 pt-6 pb-8 text-[#F7F4EE] sm:px-8 md:px-12 lg:px-16 md:pt-0 md:pb-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl text-left">
            <h1 className="font-serif text-3xl sm:text-5xl md:text-[52px] font-light tracking-tight text-[#F7F4EE] leading-[1.06] [text-shadow:0_2px_20px_rgba(0,0,0,0.7)]">
              {t(
                "Luz real y naturaleza, en papel de museo",
                "Untamed Light, Crafted for Your Walls"
              )}
            </h1>

            <p className="mt-3 max-w-md text-xs sm:text-sm font-light leading-relaxed text-[#EBE7DF]/85 [text-shadow:0_1px_12px_rgba(0,0,0,0.8)]">
              {t(
                "Fotografía de autor y ediciones limitadas de Javier Espinosa en papel Fine Art profesional de archivo.",
                "Fine Art photography & numbered editions by Javier Espinosa on professional archival paper."
              )}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-5">
              <Link
                href="/prints"
                className="inline-flex min-h-[44px] items-center gap-2 border border-[#C5A880] bg-[#C5A880] px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-[#0B0C0E] font-medium transition hover:bg-[#EBE7DF] hover:border-[#EBE7DF]"
              >
                <span>{t("Ver láminas", "Shop prints")}</span>
                <span>→</span>
              </Link>
              <Link
                href="/portfolio"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#EBE7DF] underline underline-offset-4 decoration-white/30 transition hover:text-[#C5A880] hover:decoration-[#C5A880]"
              >
                <span>{t("Explorar archivo", "Explore archive")}</span>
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
              <p className="font-serif text-base font-light text-[#F7F4EE] transition-colors group-hover/title:text-[#C5A880]">
                {currentMeta.title}
              </p>
              <p className="text-[11px] text-[#A39E93] mt-0.5">
                {currentMeta.location}
              </p>
            </Link>

            <div className="flex items-center gap-3 border-t border-white/15 pt-2.5">
              {HERO_SLIDES.map((slide, idx) => {
                const isSelected = idx === activeSlide;
                const slideTitle = resolveSlideMeta(slide).title;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={t(`Ver portada 0${idx + 1}: ${slideTitle}`, `View cover 0${idx + 1}: ${slideTitle}`)}
                    className="py-1 font-mono text-[11px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C5A880] cursor-pointer"
                  >
                    <span
                      className={`pb-0.5 border-b ${
                        isSelected
                          ? "border-[#C5A880] text-[#F7F4EE]"
                          : "border-transparent text-[#8E8A80] hover:text-[#EBE7DF]"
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
                className="ml-3 pl-3 border-l border-white/15 font-mono text-[11px] text-[#A39E93] hover:text-[#C5A880] transition"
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
