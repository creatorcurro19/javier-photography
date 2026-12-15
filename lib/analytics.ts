"use client";

import { track } from "@vercel/analytics";

/**
 * Eventos de conversión medidos en Vercel Web Analytics (sin cookies, compatible RGPD)
 * y propagados automáticamente a GA4, Meta Pixel y Pinterest Tag si están configurados en entorno.
 * Mantener los nombres estables: se usan como filtros en el panel de Vercel.
 */
export type ConversionEvent =
  | "contacto_enviado"
  | "checkout_iniciado"
  | "compra_confirmada"
  | "newsletter_alta"
  | "whatsapp_click"
  | "anadir_cesta"
  | "portal_cliente_acceso"
  | "portal_cliente_seleccion"
  | "ver_obra_print";

type EventProps = Record<string, string | number | boolean | null>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    pintrk?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: ConversionEvent, props?: EventProps): void {
  try {
    track(name, props);
  } catch {
    // La analítica nunca debe romper la experiencia
  }

  if (typeof window === "undefined") return;

  const eventSlug =
    typeof props?.slug === "string"
      ? props.slug
      : typeof props?.obra === "string"
      ? props.obra
      : undefined;
  if (eventSlug && (name === "ver_obra_print" || name === "anadir_cesta")) {
    try {
      window.dispatchEvent(
        new CustomEvent("jaral:print-intent", { detail: { slug: eventSlug } })
      );
    } catch {
      // Ignorar si CustomEvent no está disponible
    }
  }

  try {
    const value =
      typeof props?.importe === "number"
        ? props.importe
        : typeof props?.precio === "number"
        ? props.precio
        : undefined;
    const currency = typeof props?.divisa === "string" ? props.divisa : "USD";
    const transactionId =
      typeof props?.referencia === "string" ? props.referencia : undefined;

    if (typeof window.clarity === "function") {
      window.clarity("set", "conversion", name);
      if (transactionId) {
        window.clarity("set", "order_ref", transactionId);
      }
    }

    if (typeof window.gtag === "function") {
      if (name === "anadir_cesta") {
        window.gtag("event", "add_to_cart", { currency, value, ...(props ?? {}) });
      } else if (name === "checkout_iniciado") {
        window.gtag("event", "begin_checkout", { currency, value, ...(props ?? {}) });
      } else if (name === "compra_confirmada") {
        window.gtag("event", "purchase", {
          transaction_id: transactionId,
          currency,
          value,
          ...(props ?? {}),
        });
      } else if (name === "contacto_enviado") {
        window.gtag("event", "generate_lead", { ...(props ?? {}) });
      } else if (name === "newsletter_alta") {
        window.gtag("event", "sign_up", { method: "collector_list" });
      } else if (name === "ver_obra_print") {
        window.gtag("event", "view_item", { currency, value, ...(props ?? {}) });
      } else {
        window.gtag("event", name, props ?? {});
      }
    }

    if (typeof window.fbq === "function") {
      if (name === "anadir_cesta") {
        window.fbq("track", "AddToCart", { currency, value });
      } else if (name === "checkout_iniciado") {
        window.fbq("track", "InitiateCheckout", { currency, value });
      } else if (name === "compra_confirmada") {
        window.fbq("track", "Purchase", { currency, value });
      } else if (name === "contacto_enviado") {
        window.fbq("track", "Lead");
      } else if (name === "newsletter_alta") {
        window.fbq("track", "CompleteRegistration");
      } else if (name === "ver_obra_print") {
        window.fbq("track", "ViewContent", { currency, value });
      }
    }

    if (typeof window.pintrk === "function") {
      if (name === "anadir_cesta") {
        window.pintrk("track", "addtocart", { currency, value });
      } else if (name === "checkout_iniciado") {
        window.pintrk("track", "checkout", { currency, value });
      } else if (name === "compra_confirmada") {
        window.pintrk("track", "checkout", {
          order_id: transactionId,
          currency,
          value,
        });
      } else if (name === "contacto_enviado" || name === "newsletter_alta") {
        window.pintrk("track", "lead");
      }
    }
  } catch {
    // Nunca romper el flujo comercial por un pixel externo
  }
}
