import type { Metadata } from "next";
import CondicionesPageContent from "@/components/legal/CondicionesPageContent";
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
        ? "Shipping, Final Sale & Licensing | JARAL"
        : "Condiciones de Compra y Licencias | JARAL",
    description:
      lang === "en"
        ? "Terms for made-to-order cotton prints: rigid tube shipping worldwide, final-sale policy (covered for verified transit damage), taxes, and licensing."
        : "Condiciones de venta de láminas impresas bajo pedido en tubo rígido: envío, política de no devolución salvo daño acreditado en tránsito y licencias.",
    path: "/condiciones",
  });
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
