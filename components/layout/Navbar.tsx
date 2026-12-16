"use client";

import { useEffect, useRef } from "react";
import Link from "@/components/ui/LocalizedLink";
import { usePathname } from "next/navigation";
import JaralEmblem from "@/components/ui/JaralEmblem";
import MobileNav from "@/components/layout/MobileNav";
import LanguageToggle from "@/components/layout/LanguageToggle";
import CurrencyToggle from "@/components/layout/CurrencyToggle";
import CartButton from "@/components/cart/CartButton";
import { SITE_CONFIG, SITE_SETTINGS } from "@/data/site-config";
import { useLanguage } from "@/lib/i18n";
import { normalizeRoutePath } from "@/lib/i18n-helpers";

export default function Navbar({
  totalWorks = 132,
  totalCategories = 5,
}: {
  totalWorks?: number;
  totalCategories?: number;
}) {
  const pathname = normalizeRoutePath(usePathname() || "/");
  const { t } = useLanguage();
  const progressRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let frame = 0;

    const updateScrollUi = () => {
      frame = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(updateScrollUi);
      }
    };

    updateScrollUi();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const surface = "light";

  return (
    <header className="fixed left-0 top-0 z-50 w-full transition-colors duration-300 print:hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#F4F0E8]/94 backdrop-blur-xl transition-colors duration-300"
      />
      <div className="relative mx-auto flex h-16 sm:h-[76px] max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        {/* Logotipo Corola de Jara + wordmark limpio */}
        <Link
          href="/"
          className="group flex min-h-[44px] min-w-0 shrink items-center gap-2.5 sm:gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C5A3C]"
        >
          <JaralEmblem
            label={t("Emblema JARAL", "JARAL Emblem")}
            className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 text-[#161614] transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex min-w-0 flex-col">
            <span className="whitespace-nowrap font-serif font-medium text-lg tracking-[0.14em] leading-none text-[#161614] transition-colors group-hover:text-[#8C5A3C] sm:text-xl">
              JARAL
            </span>
            <span className="mt-0.5 hidden sm:inline whitespace-nowrap text-[11px] leading-tight text-[#6B665D] transition-colors">
              {t("Fotografía · Javier Espinosa", "Fine Art Editions · Javier Espinosa")}
            </span>
          </div>
        </Link>

        {/* Menú Principal Editorial legible (sin exceso de tracking ni mayúsculas forzadas) */}
        <nav
          aria-label={t("Navegación principal", "Primary navigation")}
          className="hidden items-center gap-6 xl:gap-8 text-[13.5px] font-medium lg:flex shrink-0"
        >
          {[
            ...SITE_CONFIG.navigation,
            ...(SITE_SETTINGS.showCuaderno
              ? [{ href: "/cuaderno", labelEs: "Cuaderno", labelEn: "Journal" }]
              : []),
          ].map((item) => {
            const isActive =
              item.href === "/portfolio"
                ? pathname === "/portfolio" ||
                  pathname.startsWith("/portfolio/") ||
                  pathname === "/selected-work"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative inline-flex min-h-[44px] items-center whitespace-nowrap py-2 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8C5A3C] ${
                  isActive
                    ? "text-[#8C5A3C]"
                    : "text-[#161614]/80 hover:text-[#161614]"
                }`}
              >
                <span>{t(item.labelEs, item.labelEn)}</span>
                {isActive && (
                  <span className="absolute bottom-1.5 left-0 right-0 h-[1.5px] bg-[#8C5A3C]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Acciones del encabezado */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <CurrencyToggle variant="compact" surface={surface} />
          <LanguageToggle surface={surface} />
          <CartButton surface={surface} />
          <MobileNav
            totalWorks={totalWorks}
            totalCategories={totalCategories}
            surface={surface}
          />
        </div>
      </div>

      <div className="relative border-b border-[#DDD6C8] transition-colors">
        <div
          ref={progressRef}
          aria-hidden="true"
          style={{ transform: "scaleX(0)" }}
          className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] w-full origin-left bg-[#8C5A3C]"
        />
      </div>
    </header>
  );
}
