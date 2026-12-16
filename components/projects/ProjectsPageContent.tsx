"use client";

import Container from "@/components/ui/Container";
import { AndalusianCenefa } from "@/components/ui/AndalusianMotif";
import ProjectsInteractiveIndex from "@/components/projects/ProjectsInteractiveIndex";
import ExpeditionMap from "@/components/portfolio/ExpeditionMap";
import { useLanguage } from "@/lib/i18n";
import type { Photo, Project } from "@/types/photo";

interface ProjectsPageContentProps {
  projects: (Project & { resolvedPhotos: Photo[] })[];
}

export default function ProjectsPageContent({
  projects,
}: ProjectsPageContentProps) {
  const { t } = useLanguage();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-32 pb-28 text-[#161614]">
      <Container className="relative z-10">
        <header className="max-w-3xl">
          <p className="text-xs font-medium text-[#8C5A3C]">
            {t("JARAL · Proyectos y series", "JARAL · Projects & series")}
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight leading-[1.08] text-[#161614]">
            {t("Series fotográficas", "Photographic Series")}
          </h1>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#5E5A51] font-light">
            {t(
              `Hay lugares y temas que no caben en una sola foto. Esta sección reúne ${projects.length} series trabajadas con más calma: oficios que siguen vivos, pueblos de piedra y madera en La Vera, la niebla y la costa volcánica de Canarias, los talleres de Marrakech, el desierto, la fauna y los rallies de clásicos.`,
              `Some places and subjects cannot fit into a single frame. This section brings together ${projects.length} unhurried photographic series: living crafts, stone and timber villages in La Vera, Canary Islands mist and volcanic coasts, workshops in Marrakech, desert dunes, wildlife, and classic rallies.`
            )}
          </p>
        </header>

        <AndalusianCenefa className="mt-10 text-[#DDD6C8]" />

        <div className="mt-10">
          <ProjectsInteractiveIndex projects={projects} />
        </div>

        <AndalusianCenefa className="mt-20 text-[#DDD6C8]" />

        <div className="mt-16">
          <ExpeditionMap />
        </div>
      </Container>
    </div>
  );
}
