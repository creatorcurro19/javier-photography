/**
 * Tipo oficial de referencia BCE (EUR -> USD) verificado vía:
 * https://api.frankfurter.dev/v1/latest?from=EUR&to=USD
 * En la tienda en inglés (/en) los precios se presentan y cobran directamente en USD en Stripe.
 */
export const FALLBACK_ECB_EUR_USD_RATE = 1.0975;
export const FALLBACK_ECB_EUR_USD_DATE = "2026-11-26";

export function getInitialEurUsdRate(): number {
  const override = Number(process.env.NEXT_PUBLIC_EUR_USD_RATE);
  if (Number.isFinite(override) && override > 0) return override;
  return FALLBACK_ECB_EUR_USD_RATE;
}

export const DEFAULT_EUR_USD_RATE = getInitialEurUsdRate();

export function eurToUsd(eurAmount: number, rate = DEFAULT_EUR_USD_RATE): number {
  return Math.round(eurAmount * rate);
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
