"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { Photo } from "@/types/photo";
import { useCurrency } from "@/lib/currency";
import { getEditionAvailability } from "@/lib/edition";
import { useLanguage } from "@/lib/i18n";
import { trackEvent } from "@/lib/analytics";

const AddToCartModal = dynamic(() => import("@/components/cart/AddToCartModal"), {
  ssr: false,
});

interface PrintCardActionProps {
  photo: Photo;
}

export default function PrintCardAction({ photo }: PrintCardActionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const { lang, t } = useLanguage();
  const { formatShort } = useCurrency(lang);
  const edition = getEditionAvailability(photo);

  const priceLabel = edition.isSoldOut
    ? t("Agotada", "Sold out")
    : photo.pricing
    ? formatShort(photo.pricing.estudio)
    : t("Elegir", "Collect");

  return (
    <>
      <button
        type="button"
        onClick={() => {
          trackEvent("ver_obra_print", { obra: photo.slug, slug: photo.slug });
          setModalOpen(true);
        }}
        className="inline-flex min-h-[38px] shrink-0 whitespace-nowrap items-center gap-1.5 border border-[#D5CDBA] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#161614] transition hover:border-[#161614] hover:bg-[#161614] hover:text-[#FAF7F2] cursor-pointer"
      >
        <span className="whitespace-nowrap">{priceLabel}</span>
        <span className="opacity-40">·</span>
        <span className="whitespace-nowrap">{t("Copia", "Collect")}</span>
      </button>

      {modalOpen && (
        <AddToCartModal
          photo={photo}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
