import type { SiteLang } from "@/lib/i18n-helpers";

/**
 * ÚNICA FUENTE DE VERDAD PARA PLAZOS Y TIEMPOS DE RESPUESTA (/data/plazos.ts)
 * Ventanas realistas de producción artesanal en laboratorio Fine Art y envío asegurado.
 */

export const PLAZOS = {
  copias:
    "Impresión e inspección de color en 7–10 días laborables. Envío orientativo en tubo rígido con margen para incidencias y aduanas (DUA): 3–7 días laborables en Canarias, 7–15 días en Península y Baleares, 10–20 días en Europa y 12–25 días laborables en EE. UU. / Internacional.",
  reportajes: "Los plazos de entrega se acuerdan en el presupuesto (habitualmente 5–10 días).",
  rallyPrensa: "Entrega prioritaria para prensa en 24–48 h, a convenir.",
  respuesta: "Respuesta personal del autor en menos de 24 horas.",
  tabla: "7–10 días prod. + envío orientativo",
} as const;

export const PLAZOS_EN = {
  copias:
    "Printed and color-checked in 7–10 business days. Indicative rigid-tube transit from Tenerife (including customs/DUA buffer): 3–7 business days Canary Islands, 7–15 business days Mainland Spain, 10–20 business days Europe, and 12–25 business days US & Worldwide.",
  reportajes: "Delivery timelines are confirmed in your quote (typically 5–10 business days).",
  rallyPrensa: "Priority 24–48h press delivery available on request.",
  respuesta: "Personal response from Javier within 24 hours.",
  tabla: "7–10d print · 12–25d US",
} as const;

export function getPlazos(lang: SiteLang) {
  return lang === "en" ? PLAZOS_EN : PLAZOS;
}
