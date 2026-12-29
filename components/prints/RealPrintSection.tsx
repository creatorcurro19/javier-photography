"use client";

import Image from "next/image";
import { REAL_PRINT_PHOTOS } from "@/data/real-print-photos";
import { useLanguage } from "@/lib/i18n";

export default function RealPrintSection() {
  const { lang, t } = useLanguage();

  // No mostrar hasta que Javier suba fotografías reales de la copia física
  if (REAL_PRINT_PHOTOS.length === 0) return null;

  const isEn = lang === "en";
  const focusLabel = (focus: "paper" | "border" | "tube") => {
    if (focus === "paper") return t("Papel", "Paper");
    if (focus === "border") return t("Borde blanco", "White border");
    return t("Tubo de envío", "Shipping tube");
  };

  return (
    <section
      id="la-copia-real"
      aria-labelledby="real-print-heading"
      className="mt-14 border-t border-[#DDD6C8] pt-10"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#8C5A3C]">
          {t("Detalle físico · Papel, borde y embalaje", "Physical detail · Paper, border & packaging")}
        </p>
        <h2
          id="real-print-heading"
          className="mt-1 font-serif text-2xl sm:text-3xl font-normal text-[#161614]"
        >
          {t("La copia real", "The real print")}
        </h2>
        <p className="mt-2 text-xs sm:text-sm font-light leading-relaxed text-[#5E5A51]">
          {t(
            "Fotografías reales del papel algodón mate, el margen blanco perimetral y el tubo rígido de protección.",
            "Real photographs showing the matte cotton paper texture, white framing border, and rigid protective tube."
          )}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {REAL_PRINT_PHOTOS.map((item) => (
          <figure
            key={item.id}
            className="border border-[#DDD6C8] bg-[#FAF7F2] p-3"
          >
            <div className="relative overflow-hidden bg-[#EAE4D8]">
              <Image
                src={item.src}
                alt={isEn ? item.altEn : item.altEs}
                width={item.width}
                height={item.height}
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 360px"
                className="h-auto w-full object-cover"
              />
            </div>
            <figcaption className="mt-3 space-y-1">
              <p className="text-[11px] font-medium text-[#8C5A3C]">
                {focusLabel(item.focus)}
              </p>
              <p className="text-xs leading-relaxed text-[#5E5A51] font-light">
                {isEn ? item.captionEn : item.captionEs}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
