import type { Metadata } from "next";
import AboutInteractiveStudio from "@/components/about/AboutInteractiveStudio";
import ClientPortal from "@/components/client/ClientPortal";
import ContactPageContent from "@/components/contact/ContactPageContent";
import DossierPageContent from "@/components/dossier/DossierPageContent";
import JsonLd from "@/components/seo/JsonLd";
import { AndalusianPageBackdrop } from "@/components/ui/AndalusianMotif";
import Container from "@/components/ui/Container";
import { getFormatPriceRanges } from "@/data/formatos";
import { SITE_SETTINGS } from "@/data/site-config";
import { WORKS } from "@/data/works";
import type { SiteLang } from "@/lib/i18n-helpers";
import { buildPageMetadata } from "@/lib/metadata";
import { getFeaturedPhotos } from "@/lib/photos";
import {
  generateAboutPageSchema,
  generateBreadcrumbSchema,
  generateContactPageSchema,
} from "@/lib/schema";

export function getAboutMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "About Javier Espinosa | Andalusia to Tenerife"
        : "Javier Espinosa — Natural de Jaén, hoy en Tenerife",
    description:
      lang === "en"
        ? "Born in Despeñaperros (Sierra Morena, Andalusia) and living in Tenerife. Javier Espinosa creates natural-light photography across wildlife, landscapes, and rallies."
        : "Javier Espinosa, nacido en Despeñaperros (Sierra Morena, Jaén) y afincado actualmente en Tenerife. Fotografía de luz natural e impresiones Fine Art.",
    path: "/about",
    image:
      SITE_SETTINGS.showAuthorPortrait && SITE_SETTINGS.authorPortraitUrl
        ? SITE_SETTINGS.authorPortraitUrl
        : "/images/portfolio/hero/hero.jpg",
  });
}

export function AboutView({ lang }: { lang: SiteLang }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-32 pb-28 text-[#161614]">
      <JsonLd
        data={[
          generateAboutPageSchema(lang),
          generateBreadcrumbSchema(
            [
              { name: lang === "en" ? "Home" : "Inicio", path: "/" },
              {
                name: lang === "en" ? "About the Author" : "Sobre el Autor",
                path: "/about",
              },
            ],
            lang
          ),
        ]}
      />
      <Container className="relative z-10">
        <AboutInteractiveStudio />
      </Container>
    </div>
  );
}

export function getContactMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Contact: Tenerife Photographer & Fine Art Prints | JARAL"
        : "Contacto: Fotógrafo en Tenerife y Láminas Fine Art | JARAL",
    description:
      lang === "en"
        ? "Contact Tenerife photographer Javier Espinosa for limited edition Fine Art prints shipped worldwide, image licensing, or commissions."
        : "Escríbeme para solicitar una copia Fine Art, pedir presupuesto de reportaje en Tenerife o licencias de imagen. Respuesta en 24–48 h.",
    path: "/contact",
  });
}

export function ContactView({ lang = "es" }: { lang?: SiteLang }) {
  return (
    <>
      <JsonLd
        data={[
          generateContactPageSchema(lang),
          generateBreadcrumbSchema(
            [
              { name: lang === "en" ? "Home" : "Inicio", path: "/" },
              { name: lang === "en" ? "Contact" : "Contacto", path: "/contact" },
            ],
            lang
          ),
        ]}
      />
      <ContactPageContent />
    </>
  );
}

export function getDossierMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Author & Press Dossier · Curatorial Archive | JARAL"
        : "Dossier de Autor, Galerías y Prensa | JARAL",
    description:
      lang === "en"
        ? "Printable A4 author dossier featuring selected Fine Art works, gear specifications, edition sizes, and direct contact for galleries and press."
        : "Dossier editorial de Javier Espinosa Martínez: enfoque, colecciones, selección de obra Fine Art, equipo y contacto para prensa y galerías.",
    path: "/dossier",
    image: "/images/portfolio/paisajes-documental/cumbre-nevada-al-alba.jpg",
  });
}

export function DossierView({ lang = "es" }: { lang?: SiteLang }) {
  const plates = getFeaturedPhotos().slice(0, 6);
  const priceRanges = getFormatPriceRanges(WORKS);
  return (
    <>
      <JsonLd
        data={generateBreadcrumbSchema(
          [
            { name: lang === "en" ? "Home" : "Inicio", path: "/" },
            {
              name: lang === "en" ? "Press Dossier" : "Dossier de Prensa",
              path: "/dossier",
            },
          ],
          lang
        )}
      />
      <DossierPageContent plates={plates} priceRanges={priceRanges} />
    </>
  );
}

export function getClienteMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Private Client Access | JARAL"
        : "Acceso Clientes | JARAL",
    description:
      lang === "en"
        ? "Private client proof gallery and master image selection portal for commissioned shoots and press agencies."
        : "Portal privado de entrega y selección de reportajes fotográficos de autor para clientes y medios.",
    path: "/cliente",
    robots: {
      index: false,
      follow: false,
    },
  });
}

export function ClienteView() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-36 pb-28 text-[#161614]">
      <AndalusianPageBackdrop variant="laceria" />
      <Container className="relative z-10">
        <ClientPortal />
      </Container>
    </div>
  );
}
