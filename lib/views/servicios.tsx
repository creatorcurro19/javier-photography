import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import ServiceLandingContent from "@/components/servicios/ServiceLandingContent";
import ServiciosPageContent from "@/components/servicios/ServiciosPageContent";
import { getPlazos } from "@/data/plazos";
import { getServiceLandingBySlug, SERVICE_AREA } from "@/data/service-landings";
import { getLocalizedServiceLanding, SERVICE_AREA_EN } from "@/data/service-landings-en";
import type { SiteLang } from "@/lib/i18n-helpers";
import { absoluteUrl, buildPageMetadata } from "@/lib/metadata";
import { getPhotosByCategory } from "@/lib/photos";
import {
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateServiceSchema,
} from "@/lib/schema";

export function getServiciosMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Tenerife Photographer · Commissions & Licensing | JARAL"
        : "Fotógrafo en Tenerife: Encargos y Reportajes | JARAL",
    description:
      lang === "en"
        ? "Commission photographer based in Tenerife: historic rally, architecture, documentary projects, image licensing & Fine Art prints by Javier Espinosa."
        : "Fotógrafo en Tenerife para encargos: rally histórico, arquitectura y patrimonio, proyectos documentales y copias Fine Art de Javier Espinosa Martínez.",
    path: "/servicios",
    image: "/images/portfolio/coches-rally/cruzada-sobre-el-asfalto.jpg",
  });
}

export function ServiciosView({ lang }: { lang: SiteLang }) {
  const plazos = getPlazos(lang);
  const faqItems =
    lang === "en"
      ? [
          {
            q: "How is coverage of a rally or motorsport event planned?",
            a: "Before the rally, the roadbook, road-closure schedules, and sun position at each stage are mapped out. Coverage combines service park atmosphere, mechanical details, and cornering action up to 600mm.",
          },
          {
            q: "In what format and timeframe are commissioned shoots delivered?",
            a: `Delivered via a private high-resolution gallery (individually graded 32.5 MP master files plus web/press-ready versions). ${plazos.rallyPrensa} ${plazos.reportajes}`,
          },
          {
            q: "Do you travel outside Tenerife for commissions?",
            a: "Yes. Based in Tenerife (Canary Islands), I am available to travel to mainland Spain and other locations on commission.",
          },
          {
            q: "Do architectural commissions include commercial usage licensing?",
            a: "Yes. Every quote specifies written usage licensing tailored to corporate websites, printed catalogs, editorial campaigns, or architectural awards.",
          },
        ]
      : [
          {
            q: "¿Cómo se planifica la cobertura de un rally o evento de motor?",
            a: "Antes de la prueba se estudian el rutómetro, los horarios de corte y la orientación solar de cada tramo. Se combinan tomas en el parque de asistencia (ambiente, detalles mecánicos y pilotos) con disparos en curva y horquilla hasta 600mm.",
          },
          {
            q: "¿En qué formato y plazo se entregan los reportajes?",
            a: `Se entrega una galería privada en alta resolución (archivos máster de 32,5 MP revelados individualmente y versiones optimizadas para prensa/web). ${plazos.rallyPrensa} ${plazos.reportajes}`,
          },
          {
            q: "¿Realizas desplazamientos fuera de tu provincia o a las islas?",
            a: "Sí. Con base en Tenerife (Islas Canarias), tengo disponibilidad para desplazamientos a Península y otras localizaciones bajo encargo.",
          },
          {
            q: "¿Los encargos de arquitectura y turismo incluyen licencia de uso comercial?",
            a: "Sí, cada presupuesto incluye por escrito la cesión de derechos adaptada a las necesidades del cliente (web corporativa, catálogos impresos, campañas editoriales o promoción institucional).",
          },
        ];

  return (
    <>
      <JsonLd data={generateServiceSchema(lang)} />
      <JsonLd data={generateFAQSchema(faqItems)} />
      <JsonLd
        data={generateBreadcrumbSchema(
          [
            { name: lang === "en" ? "Home" : "Inicio", path: "/" },
            { name: lang === "en" ? "Services" : "Servicios", path: "/servicios" },
          ],
          lang
        )}
      />
      <ServiciosPageContent />
    </>
  );
}

export function getServiceLandingMetadata(slug: string, lang: SiteLang): Metadata {
  const raw = getServiceLandingBySlug(slug);
  if (!raw) return {};
  const landing = getLocalizedServiceLanding(raw, lang);
  return buildPageMetadata({
    lang,
    title: landing.seoTitle,
    description: landing.seoDescription,
    path: `/servicios/${landing.slug}`,
    image: landing.heroImage,
  });
}

export function ServiceLandingView({
  slug,
  lang,
}: {
  slug: string;
  lang: SiteLang;
}) {
  const raw = getServiceLandingBySlug(slug);
  if (!raw) notFound();

  const landing = getLocalizedServiceLanding(raw, lang);
  const samplePhotos = getPhotosByCategory(raw.category).slice(0, 6);
  const isEn = lang === "en";
  const area = isEn ? SERVICE_AREA_EN : SERVICE_AREA;

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: landing.title,
    serviceType: landing.kicker,
    description: landing.seoDescription,
    url: absoluteUrl(
      isEn ? `/en/servicios/${landing.slug}` : `/servicios/${landing.slug}`
    ),
    image: absoluteUrl(landing.heroImage),
    brand: { "@id": absoluteUrl("/#organization") },
    provider: { "@id": absoluteUrl("/#organization") },
    creator: {
      "@type": "Person",
      "@id": absoluteUrl("/#author"),
      name: "Javier Espinosa Martínez",
      url: absoluteUrl(isEn ? "/en/about" : "/about"),
    },
    areaServed: [
      { "@type": "Place", name: area.base },
      ...area.primaryRegions.map((name) => ({ "@type": "Place", name })),
      { "@type": "Country", name: isEn ? "Spain" : "España" },
    ],
  };

  return (
    <>
      <JsonLd data={serviceJsonLd} />
      <JsonLd data={generateFAQSchema(landing.faqs)} />
      <JsonLd
        data={generateBreadcrumbSchema(
          [
            { name: isEn ? "Home" : "Inicio", path: "/" },
            { name: isEn ? "Services" : "Servicios", path: "/servicios" },
            { name: landing.title, path: `/servicios/${landing.slug}` },
          ],
          lang
        )}
      />
      <ServiceLandingContent rawLanding={raw} samplePhotos={samplePhotos} />
    </>
  );
}
