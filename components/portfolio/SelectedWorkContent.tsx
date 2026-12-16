"use client";

import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import { AndalusianCenefa } from "@/components/ui/AndalusianMotif";
import ExhibitionGallery from "@/components/portfolio/ExhibitionGallery";
import { useLanguage } from "@/lib/i18n";
import type { Photo } from "@/types/photo";

interface SelectedWorkContentProps {
  featuredPhotos: Photo[];
  totalArchiveCount: number;
}

export default function SelectedWorkContent({
  featuredPhotos,
  totalArchiveCount,
}: SelectedWorkContentProps) {
  const { t } = useLanguage();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-32 pb-28 text-[#161614]">
      <Container className="relative z-10">
        <header className="max-w-3xl">
          <p className="text-xs font-medium text-[#8C5A3C]">
            {t(
              "Archivo fotográfico · Selección principal",
              "Photographic archive · Curated selection"
            )}
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight leading-[1.08] text-[#161614]">
            {t("Obras seleccionadas", "Selected Works")}
          </h1>
          <p className="mt-2 text-xs font-medium text-[#6B665D]">
            {featuredPhotos.length}{" "}
            {t("fotografías del archivo", "archive photographs")}
          </p>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#5E5A51] font-light">
            {t(
              `${featuredPhotos.length} fotografías elegidas entre distintas series y lugares. Hay fauna, montaña, asfalto, callejones en penumbra y talleres donde todavía se trabaja a mano. No responden a un único tema, pero sí a una misma costumbre: detenerse, esperar a que la luz acompañe y observar con calma lo que ocurre delante.`,
              `${featuredPhotos.length} photographs selected across different series and places — wildlife, high mountains, tarmac, shadowed alleyways, and workshops where craft is still done by hand. Rather than one single theme, they share one habit: stopping, waiting for the right light, and observing quietly.`
            )}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4 text-xs font-medium">
            <Link
              href="/portfolio"
              className="text-[#5E5A51] transition-colors hover:text-[#161614]"
            >
              {t(
                `← Ver el archivo completo (${totalArchiveCount} fotografías)`,
                `← View full archive (${totalArchiveCount} photographs)`
              )}
            </Link>
            <span className="text-[#CBC3B5]">·</span>
            <Link
              href="/projects"
              className="text-[#5E5A51] transition-colors hover:text-[#8C5A3C]"
            >
              {t("Ver series y proyectos →", "View series & projects →")}
            </Link>
          </div>
        </header>

        <AndalusianCenefa className="mt-10 text-[#DDD6C8]" />

        <div className="mt-12">
          <ExhibitionGallery photos={featuredPhotos} showMeta />
        </div>

        <div className="mt-20 border border-[#DDD6C8] bg-[#FAF7F2] p-8 sm:p-12 lg:p-14">
          <div className="max-w-2xl">
            <span className="text-xs font-medium text-[#8C5A3C]">
              {t("Sobre esta selección", "About this selection")}
            </span>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-normal text-[#161614]">
              {t("Observar antes de disparar", "Observing before pressing the shutter")}
            </h2>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5E5A51] font-light">
              {t(
                "A veces una fotografía aparece después de horas esperando en el campo; otras, al doblar una esquina y encontrar cómo entra el sol en una calle estrecha. Todas las imágenes de esta página están tomadas con luz natural y pueden encargarse como copia sobre papel Fine Art profesional de archivo o bajo licencia editorial.",
                "Sometimes a photograph appears after hours waiting in the field; at other times, when turning a corner and finding sunlight cutting through a narrow street. Every image on this page is captured in natural light and available as a limited Fine Art print on archival paper or under editorial licensing."
              )}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/prints"
                className="inline-flex bg-[#161614] px-7 py-3.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
              >
                {t("Ver láminas Fine Art", "View Fine Art prints")}
              </Link>
              <Link
                href="/contact"
                className="inline-flex border border-[#D5CDBA] bg-white px-7 py-3.5 text-xs font-medium text-[#161614] transition hover:border-[#161614]"
              >
                {t("Consultar", "Inquire")}
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
