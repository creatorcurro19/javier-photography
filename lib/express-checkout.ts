"use client";

import { trackEvent } from "@/lib/analytics";
import type { SiteCurrency } from "@/lib/fx-constants";
import type { SiteLang } from "@/lib/i18n-helpers";
import type { CartItem } from "@/types/cart";

export async function startExpressStripeCheckout(params: {
  items: CartItem[];
  lang: SiteLang;
  currency?: SiteCurrency;
  estimatedTotal?: number;
}): Promise<{ redirected: boolean; error?: string }> {
  const { items, lang, currency, estimatedTotal } = params;
  if (!items || items.length === 0) {
    return { redirected: false };
  }

  const resolvedCurrency: SiteCurrency = currency ?? (lang === "en" ? "usd" : "eur");

  try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        express: true,
        lang,
        currency: resolvedCurrency,
        items,
        shippingZone: lang === "en" ? "internacional" : "canarias",
      }),
    });

    const data = await res.json().catch(() => null);

    if (res.ok && data?.mode === "stripe" && typeof data?.url === "string") {
      trackEvent("checkout_iniciado", {
        modo: "stripe-express",
        importe: estimatedTotal ?? 0,
        divisa: resolvedCurrency.toUpperCase(),
      });
      window.location.href = data.url;
      return { redirected: true };
    }

    if (res.status === 400 && data?.error) {
      return { redirected: false, error: String(data.error) };
    }

    return { redirected: false };
  } catch {
    return { redirected: false };
  }
}
