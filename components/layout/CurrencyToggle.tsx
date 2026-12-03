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
}

export default function CurrencyToggle({ variant = "compact" }: CurrencyToggleProps) {
  const { lang, t } = useLanguage();
  const { currency, setCurrency } = useCurrency(lang);

  if (variant === "pills") {
    return (
      <div
        role="group"
        aria-label={t("Seleccionar divisa", "Select currency")}
        className="inline-flex items-center gap-1 rounded-md border border-white/[0.12] bg-[#151618] p-1 font-mono text-[11px]"
      >
        {CURRENCY_ORDER.map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setCurrency(code)}
            aria-pressed={currency === code}
            className={`rounded px-2.5 py-1 uppercase tracking-wider transition cursor-pointer ${
              currency === code
                ? "bg-[#C5A880] text-[#0B0C0E] font-semibold"
                : "text-[#A39E93] hover:text-white"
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
      className="hidden sm:inline-flex min-h-[44px] items-center justify-center border border-white/[0.12] bg-[#151618] px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#C5A880] transition hover:border-[#C5A880]/60 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A880] cursor-pointer"
    >
      {CURRENCY_LABELS[currency].short}
    </button>
  );
}
