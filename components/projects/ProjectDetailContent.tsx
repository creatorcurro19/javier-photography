"use client";

import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import { AndalusianCenefa } from "@/components/ui/AndalusianMotif";
import ExhibitionGallery from "@/components/portfolio/ExhibitionGallery";
import CuratedWallSetsSection from "@/components/prints/CuratedWallSetsSection";
import ProjectEssayContainer from "@/components/portfolio/ProjectEssayContainer";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedProject } from "@/lib/i18n-works";
import type { Photo, Project } from "@/types/photo";

interface ProjectDetailContentProps {
  rawProject: Project;
  projectPhotos: Photo[];
  prevProject?: Project;
  nextProject?: Project;
  totalProjects: number;
}

const PROJECT_EDITORIAL_LINKS: Record<
  string,
  { href: string; labelEs: string; labelEn: string }[]
> = {
  "trazadas-rally": [
    {
      href: "/cuaderno/tramo-y-asistencia-rally-historico",
      labelEs: "Cuaderno #03: Tramo y asistencia en rally histórico",
      labelEn: "Journal #03: Classic Rally Stage & Paddock",
    },
    {
      href: "/servicios/fotografo-rally-motorsport",
      labelEs: "Cobertura de rally y motorsport",
      labelEn: "Rally & Motorsport Commissions",
    },
  ],
  "villanueva-de-la-vera": [
    {
      href: "/cuaderno/geometria-silencio-arquitectura",
      labelEs: "Cuaderno #04: Geometría y silencio en arquitectura",
      labelEn: "Journal #04: Geometry & Silence in Architecture",
    },
    {
      href: "/guias/fotografia-arquitectura-luz-natural-interiores",
      labelEs: "Guía de láminas de arquitectura y piedra",
      labelEn: "Architectural & Stone Prints Guide",
    },
    {
      href: "/portfolio/dintel-de-granito-y-madera",
      labelEs: "Obra destacada: Umbral de Granito",
      labelEn: "Featured Plate: Granite Threshold",
    },
  ],
  "entre-la-bruma-y-el-volcan": [
    {
      href: "/cuaderno/luz-y-bruma-en-tenerife",
      labelEs: "Cuaderno #02: Luz de alba en Teide y Anaga",
      labelEn: "Journal #02: Dawn Light from Teide to Anaga",
    },
    {
      href: "/guias/fotografia-volcanica-minimalista",
      labelEs: "Guía de fotografía volcánica minimalista",
      labelEn: "Volcanic Minimalism in Interiors",
    },
  ],
  "miradas-en-libertad": [
    {
      href: "/cuaderno/observacion-fauna-600mm",
      labelEs: "Cuaderno #01: Fauna salvaje a 600mm",
      labelEn: "Journal #01: 600mm Wildlife Observation",
    },
    {
      href: "/guias/laminas-fauna-salvaje-salon",
      labelEs: "Guía de láminas de fauna para el salón",
      labelEn: "Wildlife Print Styling Guide",
    },
  ],
  "biodiversidad-canaria": [
    {
      href: "/cuaderno/observacion-fauna-600mm",
      labelEs: "Cuaderno #01: Fauna salvaje con teleobjetivo",
      labelEn: "Journal #01: Wildlife Field Notes at 600mm",
    },
    {
      href: "/servicios/licencias-fotografia-fauna-naturaleza",
      labelEs: "Licencias editoriales de naturaleza",
      labelEn: "Nature Editorial Licensing",
    },
  ],
  custodios: [
    {
      href: "/cuaderno/oficios-y-calle-luz-natural",
      labelEs: "Cuaderno #05: Oficios y mercados en luz natural",
      labelEn: "Journal #05: Traditional Crafts in Natural Light",
    },
    {
      href: "/servicios/proyectos-documentales-fotografia-editorial",
      labelEs: "Encargos documentales y editorial",
      labelEn: "Documentary & Editorial Commissions",
    },
  ],
  "medina-y-kasbah": [
    {
      href: "/cuaderno/oficios-y-calle-luz-natural",
      labelEs: "Cuaderno #05: Crónicas de Marrakech y zoco",
      labelEn: "Journal #05: Marrakech Crafts in Natural Light",
    },
    {
      href: "/cuaderno/geometria-silencio-arquitectura",
      labelEs: "Cuaderno #04: Arquitectura de Marrakech",
      labelEn: "Journal #04: Architectural Geometry & Shadow",
    },
  ],
  "silencio-del-desierto": [
    {
      href: "/guias/fotografia-volcanica-minimalista",
      labelEs: "Guía de desierto y paisajes minimalistas",
      labelEn: "Minimalist Landscape Prints Guide",
    },
    {
      href: "/guias/papel-fine-art-edicion-limitada",
      labelEs: "Papel algodón Fine Art y tiradas",
      labelEn: "Archival Cotton Paper & Editions",
    },
  ],
};

export default function ProjectDetailContent({
  rawProject,
  projectPhotos,
  prevProject,
  nextProject,
  totalProjects,
}: ProjectDetailContentProps) {
  const { lang, t } = useLanguage();
  const project = getLocalizedProject(rawProject, lang);
  const prevLoc = prevProject ? getLocalizedProject(prevProject, lang) : undefined;
  const nextLoc = nextProject ? getLocalizedProject(nextProject, lang) : undefined;

  return (
    <ProjectEssayContainer>
      <div className="border-b border-[#DDD6C8] bg-[#FAF7F2]/90 backdrop-blur-md">
        <Container className="py-4">
          <nav
            aria-label={t("Miga de pan", "Breadcrumb")}
            className="flex items-center gap-2 text-xs text-[#6B665D]"
          >
            <Link href="/" className="hover:text-[#161614] transition">
              {t("Inicio", "Home")}
            </Link>
            <span className="opacity-40">/</span>
            <Link href="/projects" className="hover:text-[#161614] transition">
              {t("Series", "Series")}
            </Link>
            <span className="opacity-40">/</span>
            <span className="font-medium text-[#161614] truncate">{project.title}</span>
          </nav>
        </Container>
      </div>

      <div className="relative overflow-hidden">
        <Container className="relative z-10 mt-12">
          <header className="max-w-4xl pb-10">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="rounded-full border border-[#DDD6C8] bg-[#FAF7F2] px-3.5 py-1 font-medium text-[#8C5A3C]">
                {project.discipline}
              </span>
              <span className="opacity-40">·</span>
              <span className="text-[#6B665D]">{project.year}</span>
              {project.location && (
                <>
                  <span className="opacity-40">·</span>
                  <span className="text-[#6B665D]">{project.location}</span>
                </>
              )}
            </div>

            <h1 className="mt-5 font-serif text-4xl font-normal text-[#161614] sm:text-5xl md:text-6xl leading-[1.1]">
              {project.title}
            </h1>

            <p className="mt-3 text-sm font-medium text-[#6B665D]">
              {project.subtitle}
            </p>

            <p className="mt-5 text-lg sm:text-xl font-light leading-relaxed text-[#161614]/85">
              {project.description}
            </p>

            <div className="mt-8 space-y-4 border border-[#DDD6C8] bg-[#FAF7F2] p-7 sm:p-10">
              <h2 className="text-xs font-medium text-[#8C5A3C]">
                {t("Declaración del proyecto", "Project statement")}
              </h2>
              {project.statement.map((paragraph, i) => (
                <p
                  key={i}
                  className="text-sm sm:text-base font-light leading-relaxed text-[#5E5A51]"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-between text-xs text-[#6B665D]">
              <span>
                {t(
                  `Secuencia narrativa: ${projectPhotos.length} obras`,
                  `Narrative sequence: ${projectPhotos.length} works`
                )}
              </span>
              <span>{t("Luz natural · Archivo JARAL", "Natural light · JARAL Archive")}</span>
            </div>
          </header>

          <CuratedWallSetsSection
            allPhotos={projectPhotos}
            filterProjectSlug={rawProject.slug}
          />

          <AndalusianCenefa className="text-[#DDD6C8]" />

          <section
            className="mt-12"
            aria-label={t(
              `Secuencia fotográfica del proyecto ${project.title}`,
              `Photographic sequence for ${project.title}`
            )}
          >
            <div className="mb-8 flex items-center justify-between">
              <span className="text-xs font-medium text-[#8C5A3C]">
                {t(
                  `Obras del proyecto (${projectPhotos.length})`,
                  `Project works (${projectPhotos.length})`
                )}
              </span>
              <span className="text-xs text-[#6B665D] hidden sm:inline">
                {t(
                  "Haz clic sobre cualquier fotografía para abrir su ficha completa",
                  "Click any photograph to open its full sheet"
                )}
              </span>
            </div>

            <ExhibitionGallery photos={projectPhotos} showMeta />
          </section>

          {(PROJECT_EDITORIAL_LINKS[rawProject.slug] ?? []).length > 0 && (
            <aside
              aria-label={t("Notas de campo y guías de la serie", "Series field notes & guides")}
              className="mt-14 border-t border-[#DDD6C8] pt-8"
            >
              <p className="text-xs font-medium text-[#6B665D]">
                {t("Cuaderno de campo y lecturas relacionadas", "Related Field Journal & Collector Notes")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {(PROJECT_EDITORIAL_LINKS[rawProject.slug] ?? []).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="inline-flex items-center border border-[#DDD6C8] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#161614] transition hover:border-[#161614] hover:text-[#8C5A3C]"
                  >
                    {t(item.labelEs, item.labelEn)} →
                  </Link>
                ))}
              </div>
            </aside>
          )}

          <nav
            aria-label={t("Navegación entre proyectos", "Navigation between series")}
            className="mt-20 border-t border-[#DDD6C8] pt-12"
          >
            <div className="flex items-center justify-between gap-4 text-xs">
              {prevLoc ? (
                <Link
                  href={`/projects/${prevLoc.slug}`}
                  className="group flex flex-col items-start gap-1 text-[#6B665D] hover:text-[#161614] transition"
                >
                  <span>{t("← Proyecto anterior", "← Previous series")}</span>
                  <span className="font-serif text-lg text-[#161614] group-hover:text-[#8C5A3C] truncate max-w-[200px] sm:max-w-xs">
                    {prevLoc.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              <Link
                href="/projects"
                className="hidden sm:inline-flex items-center gap-1.5 text-[#6B665D] hover:text-[#161614] transition text-xs"
              >
                <span>
                  {t(
                    `Ver todos los proyectos (${totalProjects})`,
                    `View all series (${totalProjects})`
                  )}
                </span>
              </Link>

              {nextLoc ? (
                <Link
                  href={`/projects/${nextLoc.slug}`}
                  className="group flex flex-col items-end gap-1 text-[#6B665D] hover:text-[#161614] transition text-right"
                >
                  <span>{t("Siguiente proyecto →", "Next series →")}</span>
                  <span className="font-serif text-lg text-[#161614] group-hover:text-[#8C5A3C] truncate max-w-[200px] sm:max-w-xs">
                    {nextLoc.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}
            </div>
          </nav>
        </Container>
      </div>
    </ProjectEssayContainer>
  );
}
