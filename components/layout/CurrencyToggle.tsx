"use client";

import { useCurrency, type SiteCurrency } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n";

const CURRENCY_ORDER: SiteCurrency[] = ["eur", "usd", "gbp"];
const CURRENCY_LABELS: Record<SiteCurrency, { short: string; label: string }> = {
  eur: { short: "€ EUR", label: "EUR (€)" },
  usd: { short: "$ USD", label: "USD ($)" },
  gbp: { short: "£ GBP", label: "GBP (£)" },
};

interface CurrencyToggleProps {
  variant?: "compact" | "pills";
  surface?: "dark" | "light";
}

export default function CurrencyToggle({
  variant = "compact",
  surface = "light",
}: CurrencyToggleProps) {
  const { lang, t } = useLanguage();
  const { currency, setCurrency } = useCurrency(lang);
  const isDark = surface === "dark";

  if (variant === "pills") {
    return (
      <div
        role="group"
        aria-label={t("Seleccionar divisa", "Select currency")}
        className={`inline-flex items-center gap-1 rounded border p-1 text-xs ${
          isDark
            ? "border-white/15 bg-[#1B1A17]"
            : "border-[#DDD6C8] bg-[#FAF7F2]"
        }`}
      >
        {CURRENCY_ORDER.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setCurrency(code)}
            aria-pressed={currency === code}
            className={`rounded px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
              currency === code
                ? isDark
                  ? "bg-[#F4F0E8] text-[#161614]"
                  : "bg-[#161614] text-[#FAF7F2]"
                : isDark
                ? "text-[#B5AEA1] hover:text-white"
                : "text-[#6B665D] hover:text-[#161614]"
            }`}
          >
            {CURRENCY_LABELS[code].short}
          </button>
        ))}
      </div>
    );
  }

  const nextCurrency =
    CURRENCY_ORDER[(CURRENCY_ORDER.indexOf(currency) + 1) % CURRENCY_ORDER.length];

  return (
    <button
      type="button"
      onClick={() => setCurrency(nextCurrency)}
      title={t("Cambiar divisa (€ / $ / £)", "Switch currency (€ / $ / £)")}
      aria-label={t(
        `Cambiar divisa (actual ${CURRENCY_LABELS[currency].label})`,
        `Switch currency (current ${CURRENCY_LABELS[currency].label})`
      )}
      className={`hidden sm:inline-flex min-h-[42px] items-center justify-center border px-2.5 py-1.5 text-xs font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C5A3C] cursor-pointer ${
        isDark
          ? "border-[#F4F0E8]/20 bg-[#1B1A17]/80 text-[#F4F0E8] hover:border-[#F4F0E8]/45"
          : "border-[#D5CDBA] bg-[#FAF7F2] text-[#161614] hover:border-[#161614]"
      }`}
    >
      {CURRENCY_LABELS[currency].short}
    </button>
  );
}
