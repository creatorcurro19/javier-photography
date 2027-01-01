import type { Metadata } from "next";
import LicensingPageContent from "@/components/licensing/LicensingPageContent";
import JsonLd from "@/components/seo/JsonLd";
import { getLicensingFaqs } from "@/data/licensing-faqs";
import type { SiteLang } from "@/lib/i18n-helpers";
import { buildPageMetadata } from "@/lib/metadata";
import { getLicensedPhotos } from "@/lib/photos";
import {
  generateBreadcrumbSchema,
  generateFAQSchema,
  generateLicensingServiceSchema,
} from "@/lib/schema";

export function getLicensingMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Rights-Managed Image Licensing (16-bit TIFF) | JARAL"
        : "Licencias de Imagen Editorial y Comercial TIFF | JARAL",
    description:
      lang === "en"
        ? "Rights-Managed editorial, book, and commercial image licensing. Uncompressed 16-bit TIFF and 300 DPI high-resolution masters available worldwide."
        : "Cesión de derechos y licencias Rights-Managed en alta resolución (TIFF y JPEG) para editoriales, prensa, campañas e interiorismo.",
    path: "/licensing",
    image: "/images/portfolio/arquitectura-urbana/paseo-nocturno-bajo-las-farolas.jpg",
  });
}

export function LicensingView({ lang }: { lang: SiteLang }) {
  const allLicensed = getLicensedPhotos();
  const licensed = allLicensed.filter((p) => p.prints || p.featured).slice(0, 18);

  return (
    <>
      <JsonLd
        data={[
          generateLicensingServiceSchema(lang),
          generateFAQSchema(getLicensingFaqs(lang)),
          generateBreadcrumbSchema(
            [
              { name: lang === "en" ? "Home" : "Inicio", path: "/" },
              {
                name: lang === "en" ? "Image Licensing" : "Licencias de Imagen",
                path: "/licensing",
              },
            ],
            lang
          ),
        ]}
      />
      <LicensingPageContent
        totalLicensedCount={allLicensed.length}
        featuredLicensed={licensed}
      />
    </>
  );
}
