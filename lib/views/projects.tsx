import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectDetailContent from "@/components/projects/ProjectDetailContent";
import ProjectsPageContent from "@/components/projects/ProjectsPageContent";
import JsonLd from "@/components/seo/JsonLd";
import type { SiteLang } from "@/lib/i18n-helpers";
import { getLocalizedProject } from "@/lib/i18n-works";
import { buildPageMetadata } from "@/lib/metadata";
import { getAllProjects, getProjectBySlug, getProjectPhotos } from "@/lib/photos";
import {
  generateBreadcrumbSchema,
  generateCollectionListSchema,
  generateProjectSchema,
} from "@/lib/schema";

export function getProjectsMetadata(lang: SiteLang): Metadata {
  return buildPageMetadata({
    lang,
    title:
      lang === "en"
        ? "Documentary Photo Series & Essays | JARAL"
        : "Series Fotográficas y Ensayos Documentales | JARAL",
    description:
      lang === "en"
        ? "Monographic documentary series from Tenerife volcanic peaks, the Sahara Desert, rural Spanish villages, classic historic rallies, wildlife, and craftsmen."
        : "Series fotográficas y ensayos documentales de Javier Espinosa: La Vera, paisaje volcánico de Canarias, rally histórico, Marrakech, Sahara y fauna.",
    path: "/projects",
    image: "/images/portfolio/viajes-cultura/el-oficio-y-la-chispa.jpg",
  });
}

export function ProjectsView({ lang }: { lang: SiteLang }) {
  const projects = getAllProjects().map((proj) => ({
    ...proj,
    resolvedPhotos: getProjectPhotos(proj),
  }));
  const seriesCollection = generateCollectionListSchema({
    name: lang === "en" ? "Documentary Photo Series" : "Series Fotográficas Documentales",
    description:
      lang === "en"
        ? "Monographic documentary series and visual essays by Javier Espinosa Martínez."
        : "Ensayos visuales y series documentales monográficas de Javier Espinosa Martínez.",
    path: "/projects",
    lang,
    items: projects.map((raw) => {
      const p = getLocalizedProject(raw, lang);
      return {
        name: p.title,
        path: `/projects/${p.slug}`,
        image: raw.coverImage,
      };
    }),
  });

  return (
    <>
      <JsonLd
        data={[
          seriesCollection,
          generateBreadcrumbSchema(
            [
              { name: lang === "en" ? "Home" : "Inicio", path: "/" },
              {
                name: lang === "en" ? "Photo Series" : "Series Monográficas",
                path: "/projects",
              },
            ],
            lang
          ),
        ]}
      />
      <ProjectsPageContent projects={projects} />
    </>
  );
}

export function getProjectDetailMetadata(slug: string, lang: SiteLang): Metadata {
  const raw = getProjectBySlug(slug);
  if (!raw) return {};
  const project = getLocalizedProject(raw, lang);
  const enrichedTitle =
    project.title.length < 28
      ? lang === "en"
        ? `${project.title} — Photo Series | JARAL`
        : `${project.title} — Serie Documental | JARAL`
      : `${project.title} | JARAL`;
  return buildPageMetadata({
    lang,
    title: enrichedTitle,
    description: project.seoDescription || project.description,
    path: `/projects/${project.slug}`,
    image: project.coverImage,
  });
}

export function ProjectDetailView({
  slug,
  lang,
}: {
  slug: string;
  lang: SiteLang;
}) {
  const raw = getProjectBySlug(slug);
  if (!raw) notFound();

  const project = getLocalizedProject(raw, lang);
  const projectPhotos = getProjectPhotos(raw);
  const allProjects = getAllProjects();
  const currentIndex = allProjects.findIndex((p) => p.slug === slug);
  const prevProject = currentIndex > 0 ? allProjects[currentIndex - 1] : undefined;
  const nextProject =
    currentIndex < allProjects.length - 1 ? allProjects[currentIndex + 1] : undefined;

  return (
    <>
      <JsonLd data={generateProjectSchema(raw, projectPhotos, lang)} />
      <JsonLd
        data={generateBreadcrumbSchema(
          [
            { name: lang === "en" ? "Home" : "Inicio", path: "/" },
            { name: lang === "en" ? "Series" : "Series", path: "/projects" },
            { name: project.title, path: `/projects/${project.slug}` },
          ],
          lang
        )}
      />
      <ProjectDetailContent
        rawProject={raw}
        projectPhotos={projectPhotos}
        prevProject={prevProject}
        nextProject={nextProject}
        totalProjects={allProjects.length}
      />
    </>
  );
}
