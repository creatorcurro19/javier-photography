import type { Metadata } from "next";
import CondicionesPageContent from "@/components/legal/CondicionesPageContent";
import DesistimientoPageContent from "@/components/legal/DesistimientoPageContent";
import LegalPageContent from "@/components/legal/LegalPageContent";
import JsonLd from "@/components/seo/JsonLd";
import type { SiteLang } from "@/lib/i18n-helpers";
import { buildPageMetadata } from "@/lib/metadata";
import { generateBreadcrumbSchema } from "@/lib/schema";

export function getCondicionesMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Shipping, 14-Day Returns & Licensing | JARAL"
        : "Condiciones, Devoluciones y Garantía | JARAL",
    description:
      lang === "en"
        ? "Terms for Fine Art cotton prints: shipping, 14-day right of withdrawal (buyer pays return shipping), 3-year legal warranty, and licensing."
        : "Condiciones de venta de láminas Fine Art: envíos, 14 días de desistimiento (devolución a cargo del comprador), garantía legal de 3 años y licencias.",
    path: "/condiciones",
  });
}

export function getDesistimientoMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Right of Withdrawal (14 Days) | JARAL"
        : "Desistimiento (14 días naturales) | JARAL",
    description:
      lang === "en"
        ? "Exercise your 14-calendar-day right of withdrawal online, receive a timestamped acknowledgment, and view the official EU model withdrawal form."
        : "Ejerce tu derecho de desistimiento en 14 días naturales, recibe acuse de recibo con fecha y hora y consulta el formulario modelo oficial.",
    path: "/desistimiento",
  });
}

export function DesistimientoView({ lang }: { lang: SiteLang }) {
  return (
    <>
      <JsonLd
        data={generateBreadcrumbSchema(
          [
            { name: lang === "en" ? "Home" : "Inicio", path: "/" },
            {
              name: lang === "en" ? "Terms & Conditions" : "Condiciones de Compra",
              path: "/condiciones",
            },
            {
              name: lang === "en" ? "Right of Withdrawal" : "Desistimiento",
              path: "/desistimiento",
            },
          ],
          lang
        )}
      />
      <DesistimientoPageContent />
    </>
  );
}

export function CondicionesView({ lang }: { lang: SiteLang }) {
  return (
    <>
      <JsonLd
        data={generateBreadcrumbSchema(
          [
            { name: lang === "en" ? "Home" : "Inicio", path: "/" },
            {
              name:
                lang === "en"
                  ? "Terms & Conditions"
                  : "Condiciones de Compra y Licencias",
              path: "/condiciones",
            },
          ],
          lang
        )}
      />
      <CondicionesPageContent />
    </>
  );
}

export function getLegalMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Legal Notice & Privacy Policy | JARAL"
        : "Aviso Legal y Privacidad | JARAL",
    description:
      lang === "en"
        ? "Legal notice, GDPR privacy terms, AI TDM copyright reservation, and trademark/personality disclosures for JARAL (Javier Espinosa Martínez)."
        : "Información legal, política de privacidad RGPD y protección de derechos de autor sobre el archivo fotográfico de Javier Espinosa Martínez.",
    path: "/legal",
  });
}

export function LegalView({ lang = "es" }: { lang?: SiteLang }) {
  return (
    <>
      <JsonLd
        data={generateBreadcrumbSchema(
          [
            { name: lang === "en" ? "Home" : "Inicio", path: "/" },
            {
              name: lang === "en" ? "Legal Notice" : "Aviso Legal",
              path: "/legal",
            },
          ],
          lang
        )}
      />
      <LegalPageContent />
    </>
  );
}
