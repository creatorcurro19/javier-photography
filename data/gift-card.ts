import { WORKS } from "@/data/works";
import type { SiteLang } from "@/lib/i18n-helpers";

export const GIFT_CARD_TIERS_EUR = [120, 210, 350, 500];
export const PRINT_EDITIONS_COUNT = WORKS.filter((w) => w.prints).length;

export function getGiftCardFaqs(lang: SiteLang): { q: string; a: string }[] {
  if (lang === "en") {
    return [
      {
        q: "How is the JARAL Fine Art Gift Card delivered?",
        a: "Immediately after Stripe Checkout completes, you receive an active unique code (JARAL-GIFT-XXXXXX), an email copy (also sent directly to the recipient if you provide their address), and a printable high-contrast gift voucher in PDF format.",
      },
      {
        q: "Which photographs and print sizes does it cover?",
        a: `The gift card applies as flexible credit toward any of our ${PRINT_EDITIONS_COUNT} numbered limited-edition prints across Wildlife (600mm), Landscapes (Teide, Anaga, Sahara), Architecture, and Documentary series—in Studio (30 × 45 cm), Gallery (50 × 70 cm), or Grand Collection (70 × 100 cm) sizes on professional archival Fine Art paper.`,
      },
      {
        q: "How long is the gift code valid, and what about shipping and customs?",
        a: "Every gift code remains valid for 12 months from purchase and supports EUR (€), USD ($), and GBP (£). Orders over €210 ($229 USD) unlock free insured rigid-tube shipping worldwide; outside the Canary Islands, local VAT/import taxes and customs clearance are paid upon delivery. Includes a 14-day withdrawal right (buyer pays return shipping) and a 3-year legal warranty.",
      },
    ];
  }

  return [
    {
      q: "¿Cómo se entrega la Tarjeta Regalo Fine Art de JARAL?",
      a: "Nada más completar el pago en Stripe obtienes el código único activo al instante (JARAL-GIFT-XXXXXX), una copia por correo electrónico (también al destinatario si nos indicas su email) y un vale regalo elegante listo para imprimir o guardar en PDF.",
    },
    {
      q: "¿En qué obras y tamaños se puede canjear?",
      a: `Funciona como saldo íntegro aplicable a cualquiera de las ${PRINT_EDITIONS_COUNT} láminas de edición limitada numeradas sobre papel Fine Art profesional de archivo (Fauna 600mm, Teide, Anaga, Sahara, Arquitectura y Documental), en Formato Estudio (30 × 45 cm), Galería (50 × 70 cm) o Gran Colección (70 × 100 cm). Si la obra elegida supera el saldo, el destinatario solo abona la diferencia.`,
    },
    {
      q: "¿Qué caducidad tiene y cómo funciona el envío de la lámina elegida?",
      a: "Tiene una validez de 12 meses desde la fecha de compra. Al canjear el código en Stripe, producimos la lámina en 7–10 días laborables y la enviamos en tubo rígido asegurado (gratis en Canarias y en pedidos desde 210 €). Fuera de Canarias, los impuestos y la gestión de aduana se pagan al recibir.",
    },
  ];
}
