"use client";

import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import { AndalusianCenefa } from "@/components/ui/AndalusianMotif";
import CategoryNav from "@/components/portfolio/CategoryNav";
import ExhibitionGallery from "@/components/portfolio/ExhibitionGallery";
import { useLanguage } from "@/lib/i18n";
import { CATEGORY_METADATA, type Photo, type PhotoCategory } from "@/types/photo";

const CATEGORY_CROSS_LINKS: Record<
  PhotoCategory,
  {
    eyebrowEs: string;
    eyebrowEn: string;
    links: { href: string; labelEs: string; labelEn: string }[];
  }
> = {
  "fauna-naturaleza": {
    eyebrowEs: "Cuaderno, Guías y Colección Recomendada",
    eyebrowEn: "Field Journal, Guides & Collector Store",
    links: [
      {
        href: "/cuaderno/observacion-fauna-600mm",
        labelEs: "Nota de campo: fotografía de fauna a 600mm",
        labelEn: "Field Note: Wildlife Photography at 600mm",
      },
      {
        href: "/guias/laminas-fauna-salvaje-salon",
        labelEs: "Cómo elegir láminas de fauna salvaje para tu salón",
        labelEn: "Styling Wildlife Fine Art Prints in Living Spaces",
      },
      {
        href: "/servicios/licencias-fotografia-fauna-naturaleza",
        labelEs: "Licencias editoriales y de conservación",
        labelEn: "Editorial & Conservation Image Licensing",
      },
      {
        href: "/servicios/copias-fine-art-coleccionismo",
        labelEs: "Asesoría para interiorismo y coleccionistas",
        labelEn: "Interiors & Collector Advisory",
      },
    ],
  },
  "paisajes-documental": {
    eyebrowEs: "Cuaderno y Guías de Coleccionismo",
    eyebrowEn: "Field Journal & Collector Guides",
    links: [
      {
        href: "/cuaderno/luz-y-bruma-en-tenerife",
        labelEs: "Nota de campo: alba y bruma entre el Teide y Anaga",
        labelEn: "Field Note: Dawn & Mist from Teide to Anaga",
      },
      {
        href: "/guias/fotografia-volcanica-minimalista",
        labelEs: "Fotografía volcánica minimalista en interiores",
        labelEn: "Volcanic Minimalism in Modern Interiors",
      },
      {
        href: "/guias/guia-tamanos-sobre-sofa",
        labelEs: "Guía de tamaños sobre sofá o cabecero",
        labelEn: "Wall Art Sizing Guide Above Sofa",
      },
      {
        href: "/servicios/copias-fine-art-coleccionismo",
        labelEs: "Obra gráfica para hoteles y coleccionismo",
        labelEn: "Fine Art Editions for Interiors",
      },
    ],
  },
  "coches-rally": {
    eyebrowEs: "Editorial Motorsport & Encargos",
    eyebrowEn: "Motorsport Journal & Commissions",
    links: [
      {
        href: "/cuaderno/tramo-y-asistencia-rally-historico",
        labelEs: "Crónica: tramo y asistencia en rally histórico",
        labelEn: "Field Note: Historic Rally Stage & Paddock",
      },
      {
        href: "/servicios/fotografo-rally-motorsport",
        labelEs: "Cobertura editorial de motorsport y clásicos",
        labelEn: "Motorsport & Classic Rally Coverage",
      },
      {
        href: "/projects/trazadas-rally",
        labelEs: "Serie completa: Trazadas y Paddock",
        labelEn: "Monograph Series: Racing Lines & Paddock",
      },
    ],
  },
  "arquitectura-urbana": {
    eyebrowEs: "Cuaderno, Espacio y Encargos",
    eyebrowEn: "Field Journal, Framing & Architecture Commissions",
    links: [
      {
        href: "/cuaderno/geometria-silencio-arquitectura",
        labelEs: "Nota de campo: geometría y silencio en arquitectura",
        labelEn: "Field Note: Geometry & Silence in Architecture",
      },
      {
        href: "/guias/fotografia-arquitectura-luz-natural-interiores",
        labelEs: "Láminas de arquitectura y luz natural en pared",
        labelEn: "Architectural & Light Studies Print Guide",
      },
      {
        href: "/guias/como-enmarcar-lamina-fine-art",
        labelEs: "Cómo enmarcar una lámina Fine Art sin reflejos",
        labelEn: "Framing Guide for Unframed Prints",
      },
      {
        href: "/servicios/fotografo-arquitectura-espacio-urbano",
        labelEs: "Fotografía de arquitectura e interiorismo",
        labelEn: "Architecture & Interior Commissions",
      },
    ],
  },
  "viajes-cultura": {
    eyebrowEs: "Cuaderno, Documental y Curaduría",
    eyebrowEn: "Field Journal, Documentary & Collector Store",
    links: [
      {
        href: "/cuaderno/oficios-y-calle-luz-natural",
        labelEs: "Nota de campo: oficios y mercados en luz natural",
        labelEn: "Field Note: Traditional Crafts in Natural Light",
      },
      {
        href: "/projects/custodios",
        labelEs: "Serie Custodios: Oficios y Costumbres",
        labelEn: "Custodians: Crafts & Traditions Series",
      },
      {
        href: "/servicios/proyectos-documentales-fotografia-editorial",
        labelEs: "Reportajes documentales y fotografía editorial",
        labelEn: "Editorial & Documentary Assignments",
      },
      {
        href: "/guias/papel-fine-art-edicion-limitada",
        labelEs: "Qué es una edición limitada sobre papel Fine Art",
        labelEn: "Archival Fine Art Editions Explained",
      },
    ],
  },
};

interface CategoryGalleryContentProps {
  category: PhotoCategory;
  photos: Photo[];
  categoryCounts: { category: PhotoCategory; count: number }[];
}

export default function CategoryGalleryContent({
  category,
  photos,
  categoryCounts,
}: CategoryGalleryContentProps) {
  const { lang, t } = useLanguage();
  const info = CATEGORY_METADATA[category];
  const isSebka =
    category === "arquitectura-urbana" || category === "viajes-cultura";

  const title = lang === "en" ? info.titleEn : info.title;
  const description = lang === "en" ? info.descriptionEn : info.description;

  const crossLinks = CATEGORY_CROSS_LINKS[category];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pb-28 text-[#161614]">
      {/* Breadcrumb Bar */}
      <div className="relative z-10 pt-20 border-b border-[#DDD6C8] bg-[#FAF7F2]/90 backdrop-blur-md">
        <Container className="py-3.5">
          <nav
            aria-label={t("Miga de pan", "Breadcrumb")}
            className="flex items-center gap-2 text-xs text-[#6B665D]"
          >
            <Link href="/" className="hover:text-[#161614] transition">
              {t("Inicio", "Home")}
            </Link>
            <span className="text-[#CBC3B5]">/</span>
            <Link href="/portfolio" className="hover:text-[#161614] transition">
              {t("Fotos", "Photos")}
            </Link>
            <span className="text-[#CBC3B5]">/</span>
            <span className="font-medium text-[#161614] truncate">{title}</span>
          </nav>
        </Container>
      </div>

      <Container className="relative z-10 mt-10">
        <header className="max-w-2xl">
          <p className="text-xs font-medium text-[#8C5A3C]">
            {photos.length} {t("fotos", "photos")}
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-normal text-[#161614]">
            {title}
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5E5A51] font-light">
            {description}
          </p>
        </header>

        <div className="mt-6">
          <CategoryNav activeCategory={category} categories={categoryCounts} />
        </div>

        <section aria-labelledby="gallery-grid-heading" className="mt-8">
          <h2 id="gallery-grid-heading" className="sr-only">
            {t(`Obras de ${title}`, `${title} Archive`)}
          </h2>
          <ExhibitionGallery photos={photos} />
        </section>

        <aside className="mt-14 border-t border-[#DDD6C8] pt-8">
          <h2 className="font-serif text-xl font-normal text-[#161614]">
            {t(crossLinks.eyebrowEs, crossLinks.eyebrowEn)}
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {crossLinks.links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-[40px] items-center border border-[#D5CDBA] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#161614] transition hover:border-[#161614] hover:text-[#8C5A3C]"
              >
                {t(item.labelEs, item.labelEn)} →
              </Link>
            ))}
          </div>
        </aside>

        <AndalusianCenefa
          variant={isSebka ? "sebka" : "estrella"}
          className="mt-16 text-[#DDD6C8]"
        />
      </Container>
    </div>
  );
}
