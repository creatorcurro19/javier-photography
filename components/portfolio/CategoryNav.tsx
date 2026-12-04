"use client";

import Link from "@/components/ui/LocalizedLink";
import { getCategoriesWithCount } from "@/lib/photos";
import { CATEGORY_METADATA } from "@/types/photo";
import type { PhotoCategory } from "@/types/photo";
import { useLanguage } from "@/lib/i18n";

type CategoryNavProps = {
  activeCategory?: PhotoCategory;
};

export default function CategoryNav({ activeCategory }: CategoryNavProps) {
  const categories = getCategoriesWithCount();
  const { lang, t } = useLanguage();

  return (
    <nav
      aria-label={t("Colecciones de fotografía", "Photography collections")}
      className="flex items-center gap-5 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap border-b border-white/[0.08] pb-3 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap md:overflow-visible"
    >
      <Link
        href="/portfolio"
        className={`shrink-0 inline-flex min-h-[38px] items-center border-b pb-1 text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
          activeCategory
            ? "border-transparent text-[#8E8A80] hover:text-white"
            : "border-[#C5A880] text-[#EBE7DF]"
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
            className={`shrink-0 inline-flex min-h-[38px] items-center gap-1.5 border-b pb-1 text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              isActive
                ? "border-[#C5A880] text-[#EBE7DF]"
                : "border-transparent text-[#8E8A80] hover:text-white"
            }`}
          >
            <span>{label ?? category}</span>
            <span className="font-mono text-[10px] text-[#7C7870]">
              {count}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
