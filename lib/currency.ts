"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  DEFAULT_EUR_USD_RATE,
  DEFAULT_FX_RATES,
  FALLBACK_ECB_EUR_GBP_RATE,
  convertEurAmount,
  eurToUsd,
  formatApproxUsd,
  formatApproxUsdRange,
  formatApproxUsdShort,
  formatConvertedAmount,
  formatCurrencyAmount,
  formatCurrencyRange,
  formatUsd,
  formatUsdRange,
  formatUsdShort,
  isSiteCurrency,
  type FxRates,
  type SiteCurrency,
} from "@/lib/fx-constants";
import type { SiteLang } from "@/lib/i18n-helpers";

export {
  DEFAULT_EUR_USD_RATE,
  DEFAULT_FX_RATES,
  convertEurAmount,
  eurToUsd,
  formatApproxUsd,
  formatApproxUsdRange,
  formatApproxUsdShort,
  formatConvertedAmount,
  formatCurrencyAmount,
  formatCurrencyRange,
  formatUsd,
  formatUsdRange,
  formatUsdShort,
  isSiteCurrency,
};
export type { FxRates, SiteCurrency };

const SESSION_FX_KEY = "jaral_ecb_fx_rates_v2";
const CURRENCY_STORAGE_KEY = "jaral_preferred_currency";
const CURRENCY_EVENT = "jaral-currency-changed";

let memoryRates: FxRates | null = null;
let inflightRates: Promise<FxRates> | null = null;

async function fetchLiveFxRates(): Promise<FxRates> {
  if (memoryRates !== null) return memoryRates;

  if (typeof window !== "undefined") {
    try {
      const cached = window.sessionStorage.getItem(SESSION_FX_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as Partial<FxRates>;
        if (
          typeof parsed?.usd === "number" &&
          parsed.usd > 0 &&
          typeof parsed?.gbp === "number" &&
          parsed.gbp > 0
        ) {
          memoryRates = { eur: 1, usd: parsed.usd, gbp: parsed.gbp };
          return memoryRates;
        }
      }
    } catch {
      // Ignorar errores de almacenamiento
    }
  }

  if (!inflightRates) {
    inflightRates = fetch("/api/fx")
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            rate?: number;
            rates?: { USD?: number; GBP?: number };
          } | null
        ) => {
          const gbp = Number(data?.rates?.GBP);
          // Mantiene USD fijado al tipo de catálogo (DEFAULT_EUR_USD_RATE) para garantizar
          // coincidencia exacta al dólar entre feeds, HTML SSR, carrito y Stripe Checkout.
          const resolved: FxRates = {
            eur: 1,
            usd: DEFAULT_EUR_USD_RATE,
            gbp: Number.isFinite(gbp) && gbp > 0 ? gbp : FALLBACK_ECB_EUR_GBP_RATE,
          };
          memoryRates = resolved;
          if (typeof window !== "undefined") {
            try {
              window.sessionStorage.setItem(SESSION_FX_KEY, JSON.stringify(resolved));
            } catch {
              // Ignorar cuota
            }
          }
          return resolved;
        }
      )
      .catch(() => DEFAULT_FX_RATES);
  }

  return inflightRates;
}

function subscribeCurrencyPreference(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === CURRENCY_STORAGE_KEY) callback();
  };
  window.addEventListener(CURRENCY_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CURRENCY_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getCurrencyPreferenceSnapshot(): SiteCurrency | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
    return isSiteCurrency(raw) ? raw : null;
  } catch {
    return null;
  }
}

function getCurrencyPreferenceServerSnapshot(): SiteCurrency | null {
  return null;
}

export function setPreferredCurrency(currency: SiteCurrency): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
  } catch {
    // Ignorar navegación privada estricta
  }
  window.dispatchEvent(new Event(CURRENCY_EVENT));
}

export function useFxRates(enabled = true): FxRates {
  const [rates, setRates] = useState<FxRates>(DEFAULT_FX_RATES);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    fetchLiveFxRates().then((resolved) => {
      if (active) {
        setRates((prev) =>
          prev.usd === resolved.usd && prev.gbp === resolved.gbp ? prev : resolved
        );
      }
    });
    return () => {
      active = false;
    };
  }, [enabled]);

  return rates;
}

export function useUsdRate(_enabled = true): number {
  void _enabled;
  return DEFAULT_EUR_USD_RATE;
}

/**
 * Selector de divisa independiente del idioma (EUR / USD / GBP).
 * Por defecto usa USD en /en y EUR en /, pero respeta cualquier elección manual del visitante
 * (por ejemplo, un comprador de Reino Unido o Alemania navegando la web en inglés).
 */
export function useCurrency(lang: SiteLang) {
  const preferred = useSyncExternalStore(
    subscribeCurrencyPreference,
    getCurrencyPreferenceSnapshot,
    getCurrencyPreferenceServerSnapshot
  );
  const currency: SiteCurrency = preferred ?? (lang === "en" ? "usd" : "eur");
  const rates = useFxRates(currency === "gbp");

  return {
    currency,
    rates,
    setCurrency: setPreferredCurrency,
    convert: (eur: number) => convertEurAmount(eur, currency, rates),
    formatValue: (converted: number, withCode = false) =>
      formatConvertedAmount(converted, currency, withCode),
    format: (eur: number, withCode = false) =>
      formatCurrencyAmount(eur, currency, rates, withCode),
    formatShort: (eur: number) => formatCurrencyAmount(eur, currency, rates, false),
    formatFull: (eur: number) => formatCurrencyAmount(eur, currency, rates, true),
    formatRange: (minEur: number, maxEur: number) =>
      formatCurrencyRange(minEur, maxEur, currency, rates),
  };
}
