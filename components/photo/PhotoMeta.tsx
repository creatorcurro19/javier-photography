"use client";

import Link from "@/components/ui/LocalizedLink";
import type { Photo } from "@/types/photo";
import { CATEGORY_METADATA } from "@/types/photo";
import FavoriteButton from "@/components/photo/FavoriteButton";
import ShareButton from "@/components/photo/ShareButton";
import { useLanguage } from "@/lib/i18n";
import { translateCondiciones } from "@/lib/i18n-helpers";
import { getLocalizedPhoto } from "@/lib/i18n-works";

type PhotoMetaProps = {
  photo: Photo;
};

export default function PhotoMeta({ photo: rawPhoto }: PhotoMetaProps) {
  const { lang, t } = useLanguage();
  const photo = getLocalizedPhoto(rawPhoto, lang);
  const categoryInfo = CATEGORY_METADATA[photo.category];
  const categoryTitle = lang === "en" ? categoryInfo?.titleEn : categoryInfo?.title;
  const condLabel =
    photo.condiciones && photo.condiciones !== "sin indicar"
      ? translateCondiciones(photo.condiciones, lang)
      : undefined;
  const locLower = (photo.location ?? "").toLowerCase();
  const extraParts = [
    photo.evento,
    photo.lugar,
    photo.category === "coches-rally" && (photo.evento || photo.lugar) && photo.year
      ? String(photo.year)
      : undefined,
  ].filter(
    (part): part is string =>
      Boolean(part) && !locLower.includes(String(part).split(",")[0].trim().toLowerCase())
  );

  return (
    <header className="border-b border-[#DDD6C8] pb-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B665D]">
          <Link
            href={`/portfolio/${photo.category}`}
            className="font-medium text-[#8C5A3C] hover:text-[#161614] transition"
          >
            {categoryTitle ?? photo.category}
          </Link>
          {photo.location && (
            <>
              <span className="text-[#CBC3B5]">·</span>
              <span className="text-[#5E5A51]">{photo.location}</span>
            </>
          )}
          {photo.category === "fauna-naturaleza" && condLabel && (
            <>
              <span className="text-[#CBC3B5]">·</span>
              <span className="font-medium text-[#8C5A3C]">
                {t("Condiciones:", "Conditions:")} {condLabel}
              </span>
            </>
          )}
          {extraParts.length > 0 && (
            <>
              <span className="text-[#CBC3B5]">·</span>
              <span className="text-[#5E5A51]">
                {extraParts.join(" · ")}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <ShareButton
            title={photo.title}
            slug={photo.slug}
            location={photo.location}
            image={rawPhoto.image}
            prints={rawPhoto.prints}
          />
          <FavoriteButton title={rawPhoto.title} />
        </div>
      </div>

      <h1 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#161614] leading-[1.1]">
        {photo.title}
      </h1>

      <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-[#5E5A51] font-light">
        {photo.description}
      </p>

      {photo.story && photo.story.trim().length > 0 && (
        <blockquote className="mt-5 max-w-2xl border-l-2 border-[#8C5A3C]/50 pl-4 text-sm leading-relaxed text-[#5E5A51] font-light">
          <span className="mb-1 block text-xs font-medium text-[#8C5A3C]">
            {t("Nota de campo", "Field note")}
          </span>
          {photo.story}
        </blockquote>
      )}
    </header>
  );
}
