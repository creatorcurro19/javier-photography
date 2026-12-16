"use client";

import type { TrabajoItem } from "@/data/trabajos";
import { useLanguage } from "@/lib/i18n";

interface TrabajosSectionProps {
  items?: TrabajoItem[];
}

export default function TrabajosSection({ items = [] }: TrabajosSectionProps) {
  const { lang, t } = useLanguage();

  // No renderizar la sección mientras no existan trabajos o colaboraciones verificadas
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={t("Trabajos y colaboraciones", "Selected work & collaborations")}
      className="border-t border-[#DDD6C8] pt-12"
    >
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
        {t("Trabajos y colaboraciones", "Work & collaborations")}
      </p>
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const title = lang === "en" && item.titleEn ? item.titleEn : item.title;
          const client = lang === "en" && item.clientOrMediumEn ? item.clientOrMediumEn : item.clientOrMedium;
          const desc = lang === "en" && item.descriptionEn ? item.descriptionEn : item.description;
          return (
            <article
              key={item.id}
              className="border border-[#DDD6C8] bg-[#FAF7F2] p-5"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[#6B665D]">
                <span>{client}</span>
                <span>{item.year}</span>
              </div>
              <h3 className="mt-2 font-serif text-lg font-normal text-[#161614]">
                {title}
              </h3>
              {desc && (
                <p className="mt-2 text-sm leading-relaxed text-[#5E5A51]">
                  {desc}
                </p>
              )}
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-xs font-medium text-[#8C5A3C] underline underline-offset-4 decoration-[#D5CDBA] transition hover:text-[#161614]"
                >
                  {t("Ver publicación ↗", "View publication ↗")}
                </a>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
