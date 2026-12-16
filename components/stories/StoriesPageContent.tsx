"use client";

import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import FieldJournalExplorer from "@/components/stories/FieldJournalExplorer";
import { AndalusianCenefa, AndalusianStarMark } from "@/components/ui/AndalusianMotif";
import { useLanguage } from "@/lib/i18n";
import type { Photo } from "@/types/photo";

interface StoriesPageContentProps {
  stories: Photo[];
  totalWorksCount: number;
}

export default function StoriesPageContent({
  stories,
  totalWorksCount,
}: StoriesPageContentProps) {
  const { t } = useLanguage();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-32 pb-28 text-[#161614]">
      <Container className="relative z-10">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-[#8C5A3C]">
            <AndalusianStarMark className="h-3.5 w-3.5" />
            <p className="text-xs font-medium">
              {t("JARAL · Notas de campo", "JARAL · Field notes")}
            </p>
          </div>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-[#161614]">
            {t("Cuaderno de campo", "Field journal")}
          </h1>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#5E5A51] font-light">
            {t(
              "Detrás de algunas fotografías hay horas de espera en el monte, una luz que duró pocos minutos o una escena encontrada casi por casualidad. Aquí recojo breves apuntes sobre dónde y cómo se tomaron varias imágenes del archivo, junto con sus datos técnicos reales.",
              "Behind certain photographs lie hours waiting in the mountains, fleeting light that lasted only minutes, or scenes stumbled upon unexpectedly. Here I share short field notes on where and how select archive photographs were made, alongside their camera data."
            )}
          </p>
        </div>

        <AndalusianCenefa className="mt-10 text-[#DDD6C8]" />

        <div className="mt-10">
          <FieldJournalExplorer stories={stories} />
        </div>

        <div className="relative mt-20 border border-[#DDD6C8] bg-[#FAF7F2] p-8 text-center sm:p-14">
          <p className="text-xs font-medium text-[#8C5A3C]">
            {t("Archivo completo", "Complete archive")}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-normal text-[#161614]">
            {t(
              `Explorar las ${totalWorksCount} obras del catálogo`,
              `Explore all ${totalWorksCount} cataloged works`
            )}
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm text-[#5E5A51] font-light">
            {t(
              "Recorre las 5 salas de exposición organizadas por disciplinas temáticas, focales ópticas y visor de alta resolución.",
              "Browse all 5 exhibition collections organized by subject, focal length, and high-resolution viewing."
            )}
          </p>
          <div className="mt-8">
            <Link
              href="/portfolio"
              className="inline-flex bg-[#161614] px-8 py-3.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
            >
              {t("Ir al catálogo completo", "Go to full archive")}
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
