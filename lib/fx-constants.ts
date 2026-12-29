/**
 * Tipos oficiales de referencia BCE (EUR -> USD / GBP) verificados vía:
 * https://api.frankfurter.dev/v1/latest?from=EUR&to=USD,GBP
 * Permite presentar y cobrar nativamente en EUR (€), USD ($) o GBP (£) en Stripe Checkout.
 */
export type SiteCurrency = "eur" | "usd" | "gbp";

export interface FxRates {
  eur: 1;
  usd: number;
  gbp: number;
}

export const FALLBACK_ECB_EUR_USD_RATE = 1.09;
export const FALLBACK_ECB_EUR_GBP_RATE = 0.855;
export const FALLBACK_ECB_EUR_USD_DATE = "2026-12-09";

export function getInitialEurUsdRate(): number {
  const override = Number(process.env.NEXT_PUBLIC_EUR_USD_RATE);
  if (Number.isFinite(override) && override > 0) return override;
  return FALLBACK_ECB_EUR_USD_RATE;
}

export const DEFAULT_EUR_USD_RATE = getInitialEurUsdRate();

export const DEFAULT_FX_RATES: FxRates = {
  eur: 1,
  usd: DEFAULT_EUR_USD_RATE,
  gbp: FALLBACK_ECB_EUR_GBP_RATE,
};

export function isSiteCurrency(value: unknown): value is SiteCurrency {
  return value === "eur" || value === "usd" || value === "gbp";
}

export function eurToUsd(eurAmount: number, rate = DEFAULT_EUR_USD_RATE): number {
  return Math.round(eurAmount * rate);
}

export function convertEurAmount(
  eurAmount: number,
  currency: SiteCurrency,
  rates: FxRates = DEFAULT_FX_RATES
): number {
  if (currency === "eur") return Math.round(eurAmount);
  if (currency === "gbp") return Math.round(eurAmount * rates.gbp);
  return Math.round(eurAmount * rates.usd);
}

export function formatConvertedAmount(
  convertedAmount: number,
  currency: SiteCurrency,
  withCode = false
): string {
  const rounded = Math.round(convertedAmount);
  if (currency === "eur") return `${rounded}\u00A0€`;
  if (currency === "gbp") return withCode ? `£${rounded} GBP` : `£${rounded}`;
  return withCode ? `$${rounded} USD` : `$${rounded}`;
}

export function formatCurrencyAmount(
  eurAmount: number,
  currency: SiteCurrency,
  rates: FxRates = DEFAULT_FX_RATES,
  withCode = false
): string {
  return formatConvertedAmount(
    convertEurAmount(eurAmount, currency, rates),
    currency,
    withCode
  );
}

export function formatCurrencyRange(
  minEur: number,
  maxEur: number,
  currency: SiteCurrency,
  rates: FxRates = DEFAULT_FX_RATES
): string {
  const minVal = convertEurAmount(minEur, currency, rates);
  const maxVal = convertEurAmount(maxEur, currency, rates);
  if (currency === "eur") {
    return minVal === maxVal ? `${minVal}\u00A0€` : `${minVal}–${maxVal}\u00A0€`;
  }
  if (currency === "gbp") {
    return minVal === maxVal ? `£${minVal} GBP` : `£${minVal}–£${maxVal} GBP`;
  }
  return minVal === maxVal ? `$${minVal} USD` : `$${minVal}–$${maxVal} USD`;
}

export function formatUsd(eurAmount: number, rate = DEFAULT_EUR_USD_RATE): string {
  return `$${eurToUsd(eurAmount, rate)} USD`;
}

export function formatUsdShort(eurAmount: number, rate = DEFAULT_EUR_USD_RATE): string {
  return `$${eurToUsd(eurAmount, rate)}`;
}

export function formatUsdRange(
  minEur: number,
  maxEur: number,
  rate = DEFAULT_EUR_USD_RATE
): string {
  const minUsd = eurToUsd(minEur, rate);
  const maxUsd = eurToUsd(maxEur, rate);
  return minUsd === maxUsd ? `$${minUsd} USD` : `$${minUsd}–$${maxUsd} USD`;
}

export function formatApproxUsd(eurAmount: number, rate = DEFAULT_EUR_USD_RATE): string {
  return formatUsd(eurAmount, rate);
}

export function formatApproxUsdShort(eurAmount: number, rate = DEFAULT_EUR_USD_RATE): string {
  return formatUsdShort(eurAmount, rate);
}

export function formatApproxUsdRange(
  minEur: number,
  maxEur: number,
  rate = DEFAULT_EUR_USD_RATE
): string {
  return formatUsdRange(minEur, maxEur, rate);
}
