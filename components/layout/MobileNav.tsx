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
          noteEs: "Papel Fine Art · Ed. limitadas",
          noteEn: "Limited editions · Free US $240+",
        },
        "/about": {
          noteEs: "Autor, equipo y papel Fine Art",
          noteEn: "Artist, gear & archival craft",
        },
        "/contact": {
          noteEs: "Respuesta en < 24 h",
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
}: {
  totalWorks: number;
  totalCategories: number;
}) {
  const primaryLinks = buildPrimaryLinks(totalWorks, totalCategories);
  const [open, setOpen] = useState(false);
  const rawPathname = usePathname() || "/";
  const pathname = normalizeRoutePath(rawPathname);
  const [prevPathname, setPrevPathname] = useState(rawPathname);
  const { lang, t } = useLanguage();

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
        className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 border border-white/[0.12] bg-[#151618] px-2.5 py-2 sm:px-3.5 text-[11px] uppercase tracking-[0.26em] text-[#EBE7DF] transition hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A880] font-mono cursor-pointer"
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
          className="fixed inset-x-0 top-[65px] sm:top-[81px] bottom-0 z-50 flex flex-col justify-between border-b border-white/[0.08] bg-[#0B0C0E]/98 px-5 py-6 shadow-2xl backdrop-blur-2xl overflow-y-auto no-scrollbar sm:px-8 sm:py-8"
        >
          <div className="space-y-6">
            {/* Enlaces principales limpios (sin duplicar Idioma/Cesta ya fijos arriba) */}
            <ul className="flex flex-col gap-2.5">
              {primaryLinks.map((link) => {
                const isActive =
                  pathname === link.href || pathname.startsWith(`${link.href}/`);

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={`group flex min-h-[56px] items-center justify-between gap-3 rounded-lg border px-4 py-3 transition ${
                        isActive
                          ? "border-[#C5A880] bg-[#C5A880]/10 text-[#EBE7DF] font-medium"
                          : "border-white/[0.08] bg-[#151618]/60 text-[#EBE7DF] hover:border-white/25"
                      }`}
                    >
                      <span className="shrink-0 whitespace-nowrap text-sm uppercase tracking-[0.18em]">
                        {lang === "en" ? link.en : link.es}
                      </span>
                      <span className="truncate font-mono text-[10px] text-[#A39E93] transition group-hover:text-[#EBE7DF]">
                        {lang === "en" ? link.noteEn : link.noteEs} →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Selector de divisa EUR / USD / GBP en móvil */}
            <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#151618]/50 px-4 py-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A39E93]">
                {t("Divisa de precios", "Display currency")}
              </span>
              <CurrencyToggle variant="pills" />
            </div>

            {/* Enlaces secundarios de alto valor */}
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px] uppercase tracking-wider text-[#A39E93]">
              <Link
                href="/regalar"
                onClick={() => setOpen(false)}
                className="rounded border border-[#C5A880]/30 bg-[#C5A880]/10 px-3.5 py-2.5 text-[#E5D3B3] hover:border-[#C5A880] hover:text-white transition"
              >
                {t("Tarjeta Regalo", "Gift Card")} →
              </Link>
              <Link
                href="/guias"
                onClick={() => setOpen(false)}
                className="rounded border border-white/[0.08] bg-[#151618]/40 px-3.5 py-2.5 hover:border-[#C5A880]/50 hover:text-white transition"
              >
                {t("Guías Fine Art", "Collector Guides")} →
              </Link>
              <Link
                href="/projects"
                onClick={() => setOpen(false)}
                className="rounded border border-white/[0.08] bg-[#151618]/40 px-3.5 py-2.5 hover:border-[#C5A880]/50 hover:text-white transition"
              >
                {t("Series", "Photo Series")} →
              </Link>
              <Link
                href="/licensing"
                onClick={() => setOpen(false)}
                className="rounded border border-white/[0.08] bg-[#151618]/40 px-3.5 py-2.5 hover:border-[#C5A880]/50 hover:text-white transition"
              >
                {t("Licencias", "Licensing")} →
              </Link>
              <Link
                href="/servicios"
                onClick={() => setOpen(false)}
                className="rounded border border-white/[0.08] bg-[#151618]/40 px-3.5 py-2.5 hover:border-[#C5A880]/50 hover:text-white transition"
              >
                {t("Encargos", "Commissions")} →
              </Link>
              <Link
                href="/condiciones"
                onClick={() => setOpen(false)}
                className="rounded border border-white/[0.08] bg-[#151618]/40 px-3.5 py-2.5 hover:border-[#C5A880]/50 hover:text-white transition"
              >
                {t("Envíos", "US Shipping")} →
              </Link>
            </div>
          </div>

          {/* Bloque de Contacto Directo al Pie */}
          <div className="mt-8 border-t border-white/[0.08] pt-6 text-xs text-[#8E8A80] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-serif text-base tracking-[0.22em] text-[#F7F4EE]">JARAL</p>
                <p className="mt-0.5 font-mono text-[10px] text-[#A39E93]">
                  {t("Fine Art por Javier Espinosa · Envío asegurado", "Fine Art by Javier Espinosa · Ships to US")}
                </p>
              </div>
              <Link
                href="/prints"
                onClick={() => setOpen(false)}
                className="shrink-0 rounded border border-[#C5A880] bg-[#C5A880] px-4 py-2 font-mono text-[10px] uppercase font-semibold tracking-wider text-[#0B0C0E]"
              >
                {t("Tienda →", "Shop Prints →")}
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] uppercase tracking-wider text-[#EBE7DF]">
              <a
                href={SITE_CONFIG.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#C5A880] hover:text-white"
              >
                Instagram ↗
              </a>
              <span className="text-white/20">·</span>
              <Link href="/legal" onClick={() => setOpen(false)} className="hover:text-white">
                {t("Legal & Privacidad", "Privacy & Legal")}
              </Link>
            </div>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
