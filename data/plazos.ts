import type { SiteLang } from "@/lib/i18n-helpers";

/**
 * ÚNICA FUENTE DE VERDAD PARA PLAZOS Y TIEMPOS DE RESPUESTA (/data/plazos.ts)
 * Ventanas realistas de producción artesanal en laboratorio Fine Art y envío asegurado.
 */

export const PLAZOS = {
  copias:
    "Impresión, inspección de color y firma a mano en 7–10 días laborables. Envío asegurado con seguimiento: 3–6 días en Canarias, 6–10 días en Península, 10–14 días en Europa y 12–20 días laborables en EE. UU.",
  reportajes: "Los plazos de entrega se acuerdan en el presupuesto (habitualmente 5–10 días).",
  rallyPrensa: "Entrega prioritaria para prensa en 24–48 h, a convenir.",
  respuesta: "Respuesta personal del autor en menos de 24 horas.",
  tabla: "7–10 días prod. + envío",
} as const;

export const PLAZOS_EN = {
  copias:
    "Printed, color-checked, and hand-signed in 7–10 business days. Tracked insured air delivery to the US takes 12–20 business days (door-to-door).",
  reportajes: "Delivery timelines are confirmed in your quote (typically 5–10 business days).",
  rallyPrensa: "Priority 24–48h press delivery available on request.",
  respuesta: "Personal response from Javier within 24 hours.",
  tabla: "7–10d print · 12–20d US",
} as const;

export function getPlazos(lang: SiteLang) {
  return lang === "en" ? PLAZOS_EN : PLAZOS;
}
