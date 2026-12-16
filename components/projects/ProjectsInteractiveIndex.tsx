"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import type { Photo, Project } from "@/types/photo";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto, getLocalizedProject } from "@/lib/i18n-works";

type EnrichedProject = Project & {
  resolvedPhotos: Photo[];
};

const DISCIPLINE_FILTERS = [
  { id: "all", labelEs: "Todas las series", labelEn: "All series" },
  { id: "fauna-naturaleza", labelEs: "Fauna y biodiversidad", labelEn: "Wildlife & nature" },
  { id: "paisajes-documental", labelEs: "Paisaje y desierto", labelEn: "Landscapes & desert" },
  { id: "arquitectura-urbana", labelEs: "Patrimonio y arquitectura", labelEn: "Heritage & architecture" },
  { id: "viajes-cultura", labelEs: "Oficios y tradición", labelEn: "Crafts & documentary" },
  { id: "coches-rally", labelEs: "Rally histórico", labelEn: "Historic rally" },
];

export default function ProjectsInteractiveIndex({
  projects,
}: {
  projects: EnrichedProject[];
}) {
  const { lang, t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [activePreviewByProject, setActivePreviewByProject] = useState<
    Record<string, number>
  >({});

  const filtered = useMemo(() => {
    if (activeCategory === "all") return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  return (
    <div className="mt-12 text-[#161614]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-y border-[#DDD6C8] bg-[#FAF7F2] px-5 py-4">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-1 -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap">
          {DISCIPLINE_FILTERS.map((f) => {
            const active = activeCategory === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setActiveCategory(f.id)}
                className={`shrink-0 px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-[#161614] text-[#FAF7F2]"
                    : "border border-transparent text-[#5E5A51] hover:border-[#DDD6C8] hover:text-[#161614]"
                }`}
              >
                {lang === "en" ? f.labelEn : f.labelEs}
              </button>
            );
          })}
        </div>

        <span className="shrink-0 text-xs text-[#6B665D]">
          {filtered.length} {t("ensayos monográficos", "monographic essays")}
        </span>
      </div>

      <div className="mt-14 space-y-20">
        {filtered.map((rawProject, index) => {
          const project = getLocalizedProject(rawProject, lang);
          const previewIndex = activePreviewByProject[project.id] ?? -1;
          const rawActivePhoto =
            previewIndex >= 0 ? rawProject.resolvedPhotos[previewIndex] : null;
          const activePhoto = rawActivePhoto ? getLocalizedPhoto(rawActivePhoto, lang) : null;
          const stageImage = activePhoto ? activePhoto.image : project.coverImage;
          const stageTitle = activePhoto ? activePhoto.title : project.title;
          const stageSub = activePhoto
            ? `${activePhoto.focalLength} · ${activePhoto.aperture} · ${activePhoto.shutter}`
            : project.discipline;
          const stageWork =
            rawActivePhoto ??
            rawProject.resolvedPhotos.find((p) => p.image === project.coverImage) ??
            rawProject.resolvedPhotos[0];
          const stageWidth = stageWork?.width ?? 1600;
          const stageHeight = stageWork?.height ?? 1067;

          return (
            <article
              key={project.id}
              className="grid grid-cols-1 items-center gap-10 border-t border-[#DDD6C8] pt-12 lg:grid-cols-12 lg:gap-14"
            >
              <div
                className={`lg:col-span-7 ${
                  index % 2 === 1 ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <div className="flex flex-col items-center justify-center">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="group relative block w-fit max-w-full overflow-hidden bg-white border border-[#DFD8CA] p-2.5 sm:p-3 shadow-sm"
                  >
                    <Image
                      key={stageImage}
                      src={stageImage}
                      alt={stageTitle}
                      width={stageWidth}
                      height={stageHeight}
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      quality={85}
                      className="block h-auto max-h-[460px] w-auto max-w-full transition duration-700 group-hover:scale-[1.02]"
                    />
                  </Link>
                  <div className="mt-2.5 flex w-full flex-wrap items-baseline justify-between gap-2">
                    <p className="font-serif text-base text-[#161614]">{stageTitle}</p>
                    <p className="text-xs text-[#6B665D]">
                      {project.discipline} · {stageSub}
                    </p>
                  </div>
                </div>

                {rawProject.resolvedPhotos.length > 0 && (
                  <div className="mt-3">
                    <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#6B665D]">
                      <span>
                        {t(
                          "Secuencia del ensayo (toca o pasa el cursor para previsualizar)",
                          "Essay sequence (tap or hover to preview)"
                        )}
                      </span>
                      {previewIndex >= 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setActivePreviewByProject((prev) => ({
                              ...prev,
                              [project.id]: -1,
                            }))
                          }
                          className="font-medium text-[#8C5A3C] hover:text-[#161614] cursor-pointer"
                        >
                          {t("Restaurar portada", "Reset cover")}
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                      {rawProject.resolvedPhotos.slice(0, 6).map((rawPhoto, pIdx) => {
                        const photo = getLocalizedPhoto(rawPhoto, lang);
                        const isCurrent = previewIndex === pIdx;
                        return (
                          <button
                            key={photo.id}
                            type="button"
                            onMouseEnter={() =>
                              setActivePreviewByProject((prev) => ({
                                ...prev,
                                [project.id]: pIdx,
                              }))
                            }
                            onClick={() =>
                              setActivePreviewByProject((prev) => ({
                                ...prev,
                                [project.id]: pIdx,
                              }))
                            }
                            className={`relative shrink-0 overflow-hidden border transition cursor-pointer ${
                              isCurrent
                                ? "border-[#8C5A3C] ring-1 ring-[#8C5A3C]"
                                : "border-[#DDD6C8] opacity-80 hover:opacity-100"
                            }`}
                          >
                            <Image
                              src={photo.image}
                              alt={photo.alt}
                              width={rawPhoto.width}
                              height={rawPhoto.height}
                              sizes="120px"
                              className="block h-14 sm:h-16 w-auto"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div
                className={`lg:col-span-5 ${
                  index % 2 === 1 ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-medium text-[#8C5A3C]">
                  <span>
                    {project.location ? `${project.location} · ` : ""}
                    {project.year}
                  </span>
                </div>

                <h2 className="mt-2 font-serif text-3xl font-normal text-[#161614] sm:text-4xl">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="transition hover:text-[#8C5A3C]"
                  >
                    {project.title}
                  </Link>
                </h2>

                <p className="mt-2 text-xs font-medium text-[#6B665D]">
                  {project.subtitle}
                </p>

                <p className="mt-5 text-sm font-light leading-relaxed text-[#5E5A51] sm:text-base sm:leading-7">
                  {project.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-2.5 text-xs text-[#5E5A51]">
                  <span className="border border-[#DDD6C8] bg-[#FAF7F2] px-3 py-1">
                    {project.photoIds.length} {t("fotografías en serie", "photographs in series")}
                  </span>
                  <span className="border border-[#DDD6C8] bg-[#FAF7F2] px-3 py-1 text-[#6B665D]">
                    {t("Lectura Papel / Sala Oscura", "Paper & Dark Room Modes")}
                  </span>
                </div>

                <div className="mt-8 flex items-center gap-6">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex bg-[#161614] px-7 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
                  >
                    {t("Abrir ensayo completo →", "Open full essay →")}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
