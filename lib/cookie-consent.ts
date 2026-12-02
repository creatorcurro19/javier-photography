"use client";

export type CookieConsentValue = "accepted" | "essential" | null;
export type CookieConsentSnapshot = CookieConsentValue | "ssr";

const COOKIE_CONSENT_KEY = "jaral_cookie_consent";
export const COOKIE_CONSENT_EVENT = "jaral-consent-updated";
export const COOKIE_OPEN_EVENT = "jaral-open-cookie-banner";

export function hasOptionalAnalyticsConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ||
      process.env.NEXT_PUBLIC_GTM_ID?.trim() ||
      process.env.NEXT_PUBLIC_CLARITY_ID?.trim() ||
      process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ||
      process.env.NEXT_PUBLIC_PINTEREST_TAG_ID?.trim()
  );
}

export function getCookieConsent(): CookieConsentValue {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (raw === "accepted" || raw === "essential") return raw;
    return null;
  } catch {
    return null;
  }
}

export function getCookieConsentServerSnapshot(): CookieConsentSnapshot {
  return "ssr";
}

export function setCookieConsent(value: "accepted" | "essential"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, value);
  } catch {
    // Ignore storage restrictions in strict private browsing
  }

  // Aplicar revocación/aceptación inmediata en GA4 y Microsoft Clarity si ya estaban cargados
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  const win = window as unknown as Record<string, unknown> & {
    clarity?: (...args: unknown[]) => void;
  };
  if (gaId) {
    win[`ga-disable-${gaId}`] = value !== "accepted";
  }
  if (typeof win.clarity === "function") {
    try {
      win.clarity("consent", value === "accepted");
    } catch {
      // ignore
    }
  }

  window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
}

export function openCookiePreferences(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(COOKIE_OPEN_EVENT));
}

export function subscribeCookieConsent(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(COOKIE_CONSENT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(COOKIE_CONSENT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
