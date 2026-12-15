"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { Photo } from "@/types/photo";
import { formatUsdShort, useUsdRate } from "@/lib/currency";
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
  const usdRate = useUsdRate(lang === "en");

  const priceLabel = photo.pricing
    ? lang === "en"
      ? formatUsdShort(photo.pricing.estudio, usdRate)
      : `${photo.pricing.estudio}\u00A0€`
    : t("Elegir", "Collect");

  return (
    <>
      <button
        type="button"
        onClick={() => {
          trackEvent("ver_obra_print", { obra: photo.slug, slug: photo.slug });
          setModalOpen(true);
        }}
        className="inline-flex min-h-[38px] shrink-0 whitespace-nowrap items-center gap-1.5 border border-[#C5A880]/45 px-3 py-1.5 text-xs tracking-wide text-[#EBE7DF] transition hover:border-[#C5A880] hover:bg-[#C5A880] hover:text-[#0B0C0E] cursor-pointer"
      >
        <span className="font-mono whitespace-nowrap">{priceLabel}</span>
        <span className="opacity-45">·</span>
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
