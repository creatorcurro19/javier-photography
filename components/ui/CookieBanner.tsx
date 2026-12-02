"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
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

  useEffect(() => {
    const onOpen = () => setManuallyOpened(true);
    window.addEventListener(COOKIE_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(COOKIE_OPEN_EVENT, onOpen);
  }, []);

  if (consent === "ssr") return null;

  const hasAnalytics = hasOptionalAnalyticsConfigured();
  const shouldShow = manuallyOpened || (hasAnalytics && consent === null);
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
      role="dialog"
      aria-label={t("Preferencias de cookies", "Cookie preferences")}
      className="fixed bottom-20 left-4 right-4 z-[90] max-w-md border border-[#C5A880]/28 bg-[#101115]/95 p-4 text-[#EBE7DF] shadow-[0_18px_50px_rgba(0,0,0,0.72)] backdrop-blur-md sm:bottom-5 sm:left-6 sm:right-auto sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#C5A880]">
          {t("Privacidad & Cookies", "Privacy & Cookies")}
        </p>
        {manuallyOpened && (
          <button
            type="button"
            onClick={() => setManuallyOpened(false)}
            aria-label={t("Cerrar", "Close")}
            className="font-mono text-[11px] text-[#8E8A80] transition hover:text-white cursor-pointer"
          >
            ✕
          </button>
        )}
      </div>

      <p className="mt-2 text-xs font-light leading-relaxed text-[#CFC9BE]">
        {t(
          "Usamos almacenamiento técnico necesario para tu cesta e idioma, y analítica opcional (Google Analytics y Microsoft Clarity) solo si la aceptas para mejorar la galería.",
          "We use essential storage for your collector bag and language, plus optional analytics (Google Analytics & Microsoft Clarity) only with your consent to improve the gallery."
        )}{" "}
        <Link
          href="/legal#cookies"
          className="text-[#C5A880] underline decoration-[#C5A880]/50 underline-offset-4 hover:text-white"
        >
          {t("Más información", "Learn more")}
        </Link>
        .
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleAccept}
          className="border border-[#C5A880] bg-[#C5A880] px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-[#0B0C0E] transition hover:bg-transparent hover:text-[#F7F4EE] cursor-pointer"
        >
          {t("Aceptar analítica", "Accept analytics")}
        </button>
        <button
          type="button"
          onClick={handleEssentialOnly}
          className="border border-white/15 bg-transparent px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#D8D3C9] transition hover:border-white/40 hover:text-white cursor-pointer"
        >
          {t("Solo necesarias", "Essential only")}
        </button>
      </div>
    </aside>
  );
}
