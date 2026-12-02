"use client";

import { trackEvent } from "@/lib/analytics";
import type { SiteLang } from "@/lib/i18n-helpers";
import type { CartItem } from "@/types/cart";

export async function startExpressStripeCheckout(params: {
  items: CartItem[];
  lang: SiteLang;
  estimatedTotal?: number;
}): Promise<{ redirected: boolean; error?: string }> {
  const { items, lang, estimatedTotal } = params;
  if (!items || items.length === 0) {
    return { redirected: false };
  }

  try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        express: true,
        lang,
        items,
        shippingZone: lang === "en" ? "internacional" : "canarias",
      }),
    });

    const data = await res.json().catch(() => null);

    if (res.ok && data?.mode === "stripe" && typeof data?.url === "string") {
      trackEvent("checkout_iniciado", {
        modo: "stripe-express",
        importe: estimatedTotal ?? 0,
        divisa: lang === "en" ? "USD" : "EUR",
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
