"use client";

import Link from "@/components/ui/LocalizedLink";
import { CATEGORY_METADATA } from "@/types/photo";
import type { PhotoCategory } from "@/types/photo";
import { useLanguage } from "@/lib/i18n";

type CategoryNavProps = {
  activeCategory?: PhotoCategory;
  categories: { category: PhotoCategory; count: number }[];
};

export default function CategoryNav({ activeCategory, categories }: CategoryNavProps) {
  const { lang, t } = useLanguage();

  return (
    <nav
      aria-label={t("Colecciones de fotografía", "Photography collections")}
      className="flex items-center gap-5 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap border-b border-[#DDD6C8] pb-3 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap md:overflow-visible"
    >
      <Link
        href="/portfolio"
        className={`shrink-0 inline-flex min-h-[38px] items-center border-b-2 pb-1 text-xs font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C5A3C] ${
          activeCategory
            ? "border-transparent text-[#6B665D] hover:text-[#161614]"
            : "border-[#8C5A3C] text-[#161614]"
        }`}
      >
        {t("Todas", "All")}
      </Link>

      {categories.map(({ category, count }) => {
        const info = CATEGORY_METADATA[category];
        const isActive = activeCategory === category;
        const label = lang === "en" ? info?.titleEn : info?.title;

        return (
          <Link
            key={category}
            href={`/portfolio/${category}`}
            className={`shrink-0 inline-flex min-h-[38px] items-center gap-1.5 border-b-2 pb-1 text-xs font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C5A3C] ${
              isActive
                ? "border-[#8C5A3C] text-[#161614]"
                : "border-transparent text-[#6B665D] hover:text-[#161614]"
            }`}
          >
            <span>{label ?? category}</span>
            <span className="text-[11px] font-normal text-[#8A8378]">
              {count}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
