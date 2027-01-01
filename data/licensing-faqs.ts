import type { SiteLang } from "@/lib/i18n-helpers";

export interface LicensingFaqItem {
  q: string;
  a: string;
}

export function getLicensingFaqs(lang: SiteLang): LicensingFaqItem[] {
  if (lang === "en") {
    return [
      {
        q: "What file format and resolution are delivered for editorial or commercial licenses?",
        a: "Direct licenses are delivered from Puerto de la Cruz (Tenerife) as high-resolution masters (up to 32.5 MP depending on original crop) in uncompressed 16-bit TIFF or maximum-quality 300 DPI JPEG in Adobe RGB, complete with embedded IPTC captioning and EXIF metadata.",
      },
      {
        q: "Should I license directly with the author or through Getty Images / iStock?",
        a: "Direct Rights-Managed licensing through JARAL is the primary channel for bespoke exclusivity, fast turnaround (24–48 h), multi-image press bundles, and large architectural corporate murals. Getty Images / iStock remains available as a secondary self-service stock channel for selected works.",
      },
      {
        q: "Do wildlife photographs include full location and capture-condition disclosures?",
        a: "Yes. Every work in the archive states openly whether the photograph was taken in full wild liberty, within a natural reserve, or at a conservation sanctuary—with zero AI generation or composite retouching.",
      },
      {
        q: "How are licensing fees calculated and invoiced?",
        a: "Fees scale transparently by usage type (editorial print/digital, commercial campaign, audiovisual documentary, or corporate interior display), print run or territory, and term duration. Invoices are issued in EUR, USD, or GBP.",
      },
    ];
  }

  return [
    {
      q: "¿En qué formato y resolución se entregan los archivos bajo licencia?",
      a: "Las licencias directas se entregan a resolución completa de cada archivo maestro (hasta 32,5 MP según encuadre original) en TIFF de 16 bits sin compresión o JPEG máxima calidad a 300 DPI en Adobe RGB, con metadatos IPTC y EXIF íntegros.",
    },
    {
      q: "¿Es mejor tramitar la licencia directamente con el autor o mediante Getty Images?",
      a: "La solicitud directa en JARAL es el canal principal cuando necesitas rapidez (respuesta en 24–48 h), exclusividad sectorial, paquetes de varias fotografías o gran formato mural corporativo. Getty Images / iStock actúa como canal secundario para obras seleccionadas.",
    },
    {
      q: "¿Las fotografías de fauna detallan lugar real y condiciones de captura sin IA?",
      a: "Sí. Cada ficha indica abiertamente si la captura se realizó en libertad, parque natural o centro de conservación, con luz natural y metadatos EXIF verificables sin añadidos ni generación por IA.",
    },
    {
      q: "¿Cómo se calcula la tarifa y se formaliza la cesión de derechos?",
      a: "El presupuesto se ajusta por uso (editorial, comercial, digital o espacios corporativos), tirada o territorio y duración de campaña, con contrato claro por escrito y facturación en EUR, USD o GBP.",
    },
  ];
}
