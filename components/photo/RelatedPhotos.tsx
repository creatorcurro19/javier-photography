"use client";

import ExhibitionGallery from "@/components/portfolio/ExhibitionGallery";
import SectionHeader from "@/components/ui/SectionHeader";
import { getRelatedPhotos } from "@/lib/photos";
import type { Photo } from "@/types/photo";
import { useLanguage } from "@/lib/i18n";

type RelatedPhotosProps = {
  photo: Photo;
};

export default function RelatedPhotos({ photo }: RelatedPhotosProps) {
  const { t } = useLanguage();
  const related = getRelatedPhotos(photo);

  if (related.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="related-heading" className="border-t border-[#202226] pt-16">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <SectionHeader
          headingId="related-heading"
          label={
            photo.prints
              ? t("Díptico & Tríptico · -15 % automático", "Diptych & Triptych · Auto 15% Off")
              : t("Colección", "Collection")
          }
          title={
            photo.prints
              ? t("Combínala y ahorra un 15 %", "Pair as a Set & Save 15%")
              : t("Obras Relacionadas", "Related Works")
          }
        />
        {photo.prints && (
          <p className="max-w-md font-mono text-[11px] leading-relaxed text-[#C5A880]">
            {t(
              "✦ Al añadir 2 o más láminas a tu cesta aplicamos automáticamente un 15 % de descuento de Pack Coleccionista.",
              "✦ Add any 2 or more prints to your bag for an automatic 15% Collector Set discount at checkout."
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
