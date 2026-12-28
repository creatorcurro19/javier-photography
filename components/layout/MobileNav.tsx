"use client";

import Link from "@/components/ui/LocalizedLink";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import CurrencyToggle from "@/components/layout/CurrencyToggle";
import { useLanguage } from "@/lib/i18n";
import { normalizeRoutePath } from "@/lib/i18n-helpers";
import { SITE_CONFIG, SITE_SETTINGS } from "@/data/site-config";

function buildPrimaryLinks(totalWorks: number, totalCategories: number) {
  return [
    ...SITE_CONFIG.navigation.map((item) => {
      const notes: Record<string, { noteEs: string; noteEn: string }> = {
        "/portfolio": {
          noteEs: `${totalWorks} fotos (${totalCategories} colecciones)`,
          noteEn: `${totalWorks} works · ${totalCategories} collections`,
        },
        "/prints": {
          noteEs: "Papel algodón · Ediciones limitadas",
          noteEn: "Limited editions · Archival paper",
        },
        "/about": {
          noteEs: "Autor, equipo y papel Fine Art",
          noteEn: "Artist, gear & archival craft",
        },
        "/contact": {
          noteEs: "Respuesta en menos de 24 h",
          noteEn: "Direct reply within 24h",
        },
      };
      return {
        href: item.href,
        es: item.labelEs,
        en: item.labelEn,
        ...(notes[item.href] ?? { noteEs: "", noteEn: "" }),
      };
    }),
    ...(SITE_SETTINGS.showCuaderno
      ? [
          {
            href: "/cuaderno",
            es: "Cuaderno",
            en: "Journal",
            noteEs: "Crónicas de campo y técnica",
            noteEn: "Field notes & craft",
          },
        ]
      : []),
  ];
}

export default function MobileNav({
  totalWorks,
  totalCategories,
  surface = "light",
}: {
  totalWorks: number;
  totalCategories: number;
  surface?: "dark" | "light";
}) {
  const primaryLinks = buildPrimaryLinks(totalWorks, totalCategories);
  const [open, setOpen] = useState(false);
  const rawPathname = usePathname() || "/";
  const pathname = normalizeRoutePath(rawPathname);
  const [prevPathname, setPrevPathname] = useState(rawPathname);
  const { lang, t } = useLanguage();
  const isDark = surface === "dark";

  if (prevPathname !== rawPathname) {
    setPrevPathname(rawPathname);
    setOpen(false);
  }

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={
          open
            ? lang === "en"
              ? "Close menu"
              : "Cerrar menú"
            : lang === "en"
            ? "Open navigation menu"
            : "Abrir menú de navegación"
        }
        onClick={() => setOpen((value) => !value)}
        className={`flex min-h-[42px] min-w-[42px] items-center justify-center gap-2 border px-2.5 py-1.5 sm:px-3.5 text-xs font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C5A3C] cursor-pointer ${
          isDark
            ? "border-[#F4F0E8]/20 bg-[#1B1A17]/80 text-[#F4F0E8] hover:border-[#F4F0E8]/45"
            : "border-[#D5CDBA] bg-[#FAF7F2] text-[#161614] hover:border-[#161614]"
        }`}
      >
        {open ? (
          <svg className="h-4 w-4 sm:hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="h-4 w-4 sm:hidden" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M4 8h16M4 16h16" />
          </svg>
        )}
        <span className="hidden sm:inline">
          {open ? (lang === "en" ? "Close" : "Cerrar") : lang === "en" ? "Menu" : "Menú"}
        </span>
      </button>

      {open ? (
        <nav
          id="mobile-menu"
          aria-label={lang === "en" ? "Mobile navigation" : "Navegación móvil"}
          className="fixed inset-x-0 top-[65px] sm:top-[77px] bottom-0 z-50 flex flex-col justify-between border-t border-[#DDD6C8] bg-[#F4F0E8] px-5 py-6 text-[#161614] shadow-2xl overflow-y-auto no-scrollbar sm:px-8 sm:py-8"
        >
          <div className="space-y-5">
            <ul className="flex flex-col gap-2">
              {primaryLinks.map((link) => {
                const isActive =
                  pathname === link.href || pathname.startsWith(`${link.href}/`);

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={`group flex min-h-[54px] items-center justify-between gap-3 border px-4 py-3 transition ${
                        isActive
                          ? "border-[#8C5A3C] bg-[#FAF7F2] text-[#161614] font-medium"
                          : "border-[#DDD6C8] bg-[#FAF7F2]/75 text-[#161614] hover:border-[#161614]"
                      }`}
                    >
                      <span className="shrink-0 whitespace-nowrap font-serif text-xl font-normal">
                        {lang === "en" ? link.en : link.es}
                      </span>
                      <span className="truncate text-xs text-[#6B665D] transition group-hover:text-[#161614]">
                        {lang === "en" ? link.noteEn : link.noteEs} →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center justify-between gap-3 border border-[#DDD6C8] bg-[#FAF7F2] px-4 py-3">
              <span className="text-xs font-medium text-[#5E5A51]">
                {t("Divisa de precios", "Display currency")}
              </span>
              <CurrencyToggle variant="pills" surface="light" />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-[#5E5A51]">
              <Link
                href="/regalar"
                onClick={() => setOpen(false)}
                className="border border-[#8C5A3C]/40 bg-[#8C5A3C]/10 px-3.5 py-2.5 font-medium text-[#8C5A3C] hover:border-[#8C5A3C] transition"
              >
                {t("Tarjeta Regalo", "Gift Card")} →
              </Link>
              <Link
                href="/guias"
                onClick={() => setOpen(false)}
                className="border border-[#DDD6C8] bg-[#FAF7F2] px-3.5 py-2.5 hover:border-[#161614] hover:text-[#161614] transition"
              >
                {t("Guías de compra", "Collector Guides")} →
              </Link>
              <Link
                href="/projects"
                onClick={() => setOpen(false)}
                className="border border-[#DDD6C8] bg-[#FAF7F2] px-3.5 py-2.5 hover:border-[#161614] hover:text-[#161614] transition"
              >
                {t("Series", "Photo Series")} →
              </Link>
              <Link
                href="/licensing"
                onClick={() => setOpen(false)}
                className="border border-[#DDD6C8] bg-[#FAF7F2] px-3.5 py-2.5 hover:border-[#161614] hover:text-[#161614] transition"
              >
                {t("Licencias", "Licensing")} →
              </Link>
              <Link
                href="/servicios"
                onClick={() => setOpen(false)}
                className="border border-[#DDD6C8] bg-[#FAF7F2] px-3.5 py-2.5 hover:border-[#161614] hover:text-[#161614] transition"
              >
                {t("Encargos", "Commissions")} →
              </Link>
              <Link
                href="/condiciones"
                onClick={() => setOpen(false)}
                className="border border-[#DDD6C8] bg-[#FAF7F2] px-3.5 py-2.5 hover:border-[#161614] hover:text-[#161614] transition"
              >
                {t("Envíos", "US Shipping")} →
              </Link>
            </div>
          </div>

          <div className="mt-8 border-t border-[#DDD6C8] pt-5 text-xs text-[#6B665D] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-serif text-lg tracking-[0.12em] text-[#161614]">JARAL</p>
                <p className="mt-0.5 text-xs text-[#6B665D]">
                  {t("Javier Espinosa · Envío asegurado", "Javier Espinosa · Worldwide Shipping")}
                </p>
              </div>
              <Link
                href="/prints"
                onClick={() => setOpen(false)}
                className="shrink-0 bg-[#161614] px-4 py-2.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#8C5A3C] transition"
              >
                {t("Tienda →", "Shop Prints →")}
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#5E5A51]">
              <a
                href={SITE_CONFIG.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#8C5A3C] hover:text-[#161614]"
              >
                {t("IG Estudio ↗", "IG Studio ↗")}
              </a>
              {SITE_CONFIG.social.instagramFauna && (
                <>
                  <span className="text-[#CBC3B5]">·</span>
                  <a
                    href={SITE_CONFIG.social.instagramFauna}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#8C5A3C] hover:text-[#161614]"
                  >
                    {t("IG Fauna (@Javier.roots) ↗", "IG Wildlife (@Javier.roots) ↗")}
                  </a>
                </>
              )}
              <span className="text-[#CBC3B5]">·</span>
              <Link href="/legal" onClick={() => setOpen(false)} className="hover:text-[#161614]">
                {t("Legal y Privacidad", "Privacy & Legal")}
              </Link>
            </div>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
