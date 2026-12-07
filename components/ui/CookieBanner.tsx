"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "@/components/ui/LocalizedLink";
import {
  COOKIE_OPEN_EVENT,
  getCookieConsent,
  getCookieConsentServerSnapshot,
  hasOptionalAnalyticsConfigured,
  setCookieConsent,
  subscribeCookieConsent,
} from "@/lib/cookie-consent";
import { useLanguage } from "@/lib/i18n";

export default function CookieBanner() {
  const { t } = useLanguage();
  const consent = useSyncExternalStore(
    subscribeCookieConsent,
    getCookieConsent,
    getCookieConsentServerSnapshot
  );
  const [manuallyOpened, setManuallyOpened] = useState(false);
  const bannerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onOpen = () => setManuallyOpened(true);
    window.addEventListener(COOKIE_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(COOKIE_OPEN_EVENT, onOpen);
  }, []);

  const hasAnalytics = hasOptionalAnalyticsConfigured();
  const shouldShow =
    consent !== "ssr" && (manuallyOpened || (hasAnalytics && consent === null));

  // Publica la altura real de la franja en `--je-cookie-bar-h` para que otros controles flotantes
  // (Selección guardada / WhatsApp) se sitúen siempre por encima sin solaparse.
  useEffect(() => {
    const root = document.documentElement;
    if (!shouldShow || !bannerRef.current) {
      root.style.setProperty("--je-cookie-bar-h", "0px");
      return;
    }

    const el = bannerRef.current;
    const syncHeight = () => {
      root.style.setProperty(
        "--je-cookie-bar-h",
        `${Math.ceil(el.getBoundingClientRect().height)}px`
      );
    };
    syncHeight();

    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    window.addEventListener("resize", syncHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", syncHeight);
      root.style.setProperty("--je-cookie-bar-h", "0px");
    };
  }, [shouldShow]);

  if (!shouldShow) return null;

  const handleAccept = () => {
    setCookieConsent("accepted");
    setManuallyOpened(false);
  };

  const handleEssentialOnly = () => {
    setCookieConsent("essential");
    setManuallyOpened(false);
  };

  return (
    <aside
      ref={bannerRef}
      role="dialog"
      aria-label={t("Preferencias de cookies", "Cookie preferences")}
      className="fixed inset-x-0 bottom-[var(--je-mobile-bar-h,0px)] z-[45] border-t border-white/[0.1] bg-[#0B0C0E]/94 text-[#EBE7DF] shadow-[0_-10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition-[bottom] duration-200 lg:bottom-0 print:hidden"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-1.5">
        <p className="text-[11px] font-light leading-snug text-[#CFC9BE]">
          {t(
            "Cookies técnicas necesarias para cesta e idioma, y analítica opcional (GA4 / Clarity).",
            "Essential cookies for bag & language, plus optional analytics (GA4 / Clarity)."
          )}{" "}
          <Link
            href="/legal#cookies"
            className="text-[#C5A880] underline decoration-[#C5A880]/45 underline-offset-4 hover:text-white whitespace-nowrap"
          >
            {t("Más info", "Privacy")}
          </Link>
        </p>

        <div className="flex items-center justify-between gap-2 sm:justify-end shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleEssentialOnly}
              className="border border-white/15 bg-transparent px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#D8D3C9] transition hover:border-white/40 hover:text-white cursor-pointer whitespace-nowrap"
            >
              {t("Solo necesarias", "Essential only")}
            </button>
            <button
              type="button"
              onClick={handleAccept}
              className="border border-[#C5A880] bg-[#C5A880] px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#0B0C0E] transition hover:bg-white hover:border-white cursor-pointer whitespace-nowrap"
            >
              {t("Aceptar", "Accept")}
            </button>
          </div>
          {manuallyOpened && (
            <button
              type="button"
              onClick={() => setManuallyOpened(false)}
              aria-label={t("Cerrar", "Close")}
              className="ml-1 p-1 font-mono text-[11px] text-[#8E8A80] transition hover:text-white cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
