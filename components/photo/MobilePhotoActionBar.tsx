"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/types/photo";
import { BASE_PRINT_FORMATS } from "@/data/formatos";
import { PAGOS_ACTIVOS } from "@/data/site-config";
import { toggleSavedWork, useSavedWorks } from "@/components/photo/FavoriteButton";
import AddToCartModal from "@/components/cart/AddToCartModal";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { formatUsdShort, useUsdRate } from "@/lib/currency";

export default function MobilePhotoActionBar({ photo: rawPhoto }: { photo: Photo }) {
  const { lang, t } = useLanguage();
  const usdRate = useUsdRate(lang === "en");
  const photo = getLocalizedPhoto(rawPhoto, lang);
  const savedWorks = useSavedWorks();
  const saved = savedWorks.includes(rawPhoto.title);
  const [copied, setCopied] = useState(false);
  const [buyModalOpen, setBuyModalOpen] = useState(false);
  const barRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const el = barRef.current;
    if (!el) return;

    const syncHeight = () => {
      const h = window.innerWidth >= 1024 ? 0 : Math.ceil(el.getBoundingClientRect().height);
      root.style.setProperty("--je-mobile-bar-h", `${h}px`);
    };
    syncHeight();

    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    window.addEventListener("resize", syncHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", syncHeight);
      root.style.setProperty("--je-mobile-bar-h", "0px");
    };
  }, []);

  const toggleFavorite = () => {
    toggleSavedWork(rawPhoto.title);
  };

  const handleShare = async () => {
    const url = window.location.href;
    const title = `${photo.title} — ${t("JARAL · Javier Espinosa", "JARAL · Fine Art Editions")}`;
    const text = t(
      `JARAL · Fotografía de autor por Javier Espinosa: «${photo.title}» (${photo.focalLength} · ${photo.camera})`,
      `JARAL · Fine Art photograph by Javier Espinosa: "${photo.title}" (${photo.focalLength} · ${photo.camera})`
    );

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // User cancelled or share failed, fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore
    }
  };

  return (
    <aside
      ref={barRef}
      aria-label={t("Acciones móviles para esta obra", "Mobile actions for this photograph")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#202226] bg-[#0B0C0E]/95 px-3 sm:px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-15px_40px_rgba(0,0,0,0.8)] backdrop-blur-2xl lg:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-between gap-2 sm:gap-3">
        {/* Favorite Button */}
        <button
          type="button"
          onClick={toggleFavorite}
          aria-label={
            saved
              ? t("Quitar de favoritos", "Remove from favorites")
              : t("Guardar en favoritos", "Save to favorites")
          }
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition ${
            saved
              ? "border-[#8E8A80] bg-[#8E8A80] text-[#0B0C0E]"
              : "border-[#202226] bg-[#151618] text-[#EBE7DF] hover:border-[#8E8A80]"
          }`}
        >
          <span className="text-base">{saved ? "♥" : "♡"}</span>
        </button>

        {/* Native Share Button */}
        <button
          type="button"
          onClick={handleShare}
          aria-label={t("Compartir fotografía", "Share photograph")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#202226] bg-[#151618] text-[#EBE7DF] transition hover:border-[#8E8A80]"
        >
          {copied ? (
            <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-400">
              ✓
            </span>
          ) : (
            <svg
              className="h-4 w-4 text-[#8E8A80]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
              />
            </svg>
          )}
        </button>

        {/* Primary Action: Direct In-Page Print Purchase Modal or Archive Request */}
        {photo.prints ? (
          <button
            type="button"
            onClick={() => setBuyModalOpen(true)}
            className="flex h-11 min-w-0 flex-1 items-center justify-center gap-1 rounded-lg border border-[#C5A880] bg-[#C5A880] px-2.5 sm:px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] sm:tracking-[0.18em] text-[#0B0C0E] transition hover:bg-white hover:border-white shadow"
          >
            <span className="truncate">
              <span className="hidden sm:inline">
                {PAGOS_ACTIVOS
                  ? t("Comprar Lámina · ", "Collect Print · ")
                  : t("Solicitar copia · ", "Request print · ")}
              </span>
              <span className="sm:hidden">
                {PAGOS_ACTIVOS ? t("Lámina · ", "Print · ") : t("Copia · ", "Print · ")}
              </span>
              {t("Desde", "From")}{" "}
              {lang === "en"
                ? formatUsdShort(
                    photo.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice,
                    usdRate
                  )
                : `${photo.pricing?.estudio ?? BASE_PRINT_FORMATS.estudio.defaultPrice}\u00A0€`}{" "}
              →
            </span>
          </button>
        ) : (
          <a
            href="#adquirir-copia"
            className="flex h-11 min-w-0 flex-1 items-center justify-center gap-1 rounded-lg border border-[#C5A880] bg-[#C5A880] px-2.5 sm:px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] sm:tracking-[0.18em] text-[#0B0C0E] transition hover:bg-white hover:border-white shadow"
          >
            <span className="truncate">
              {photo.category === "coches-rally"
                ? t("Pilotos & Prensa →", "Drivers & Press →")
                : t("Consultar Archivo →", "Inquire Archive →")}
            </span>
          </a>
        )}
      </div>

      {photo.prints && (
        <AddToCartModal
          photo={rawPhoto}
          isOpen={buyModalOpen}
          onClose={() => setBuyModalOpen(false)}
        />
      )}
    </aside>
  );
}
