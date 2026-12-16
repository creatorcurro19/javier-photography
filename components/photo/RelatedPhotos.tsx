"use client";

import ExhibitionGallery from "@/components/portfolio/ExhibitionGallery";
import SectionHeader from "@/components/ui/SectionHeader";
import type { Photo } from "@/types/photo";
import { useLanguage } from "@/lib/i18n";

type RelatedPhotosProps = {
  photo: Photo;
  related: Photo[];
};

export default function RelatedPhotos({ photo, related }: RelatedPhotosProps) {
  const { t } = useLanguage();

  if (related.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="related-heading" className="border-t border-[#DDD6C8] pt-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <SectionHeader
          headingId="related-heading"
          label={
            photo.prints
              ? t("Díptico y tríptico · −15 % automático", "Diptych & triptych · Auto 15% off")
              : t("Colección", "Collection")
          }
          title={
            photo.prints
              ? t("Combínala y ahorra un 15 %", "Pair as a Set & Save 15%")
              : t("Obras relacionadas", "Related Works")
          }
        />
        {photo.prints && (
          <p className="max-w-md text-xs font-medium leading-relaxed text-[#8C5A3C]">
            {t(
              "Al añadir 2 o más láminas a tu cesta aplicamos automáticamente un 15 % de descuento.",
              "Add any 2 or more prints to your bag for an automatic 15% Collector Set discount at checkout."
            )}
          </p>
        )}
      </div>
      <div className="mt-10">
        <ExhibitionGallery photos={related} showMeta />
      </div>
    </section>
  );
}
