"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import {
  CURATED_WALL_SETS,
  resolveCuratedSetPhotos,
  type CuratedWallSet,
} from "@/data/curated-sets";
import {
  BASE_PRINT_FORMATS,
  PRINT_FORMAT_ORDER,
  type PrintFormatId,
} from "@/data/formatos";
import {
  MOCKUP_ROOMS,
  MOCKUP_ROOM_MAP,
  type MockupRoomId,
} from "@/data/wall-mockups";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { useCurrency } from "@/lib/currency";
import { addManyToCart, getFormatsForPhoto } from "@/lib/cart";
import { getEditionAvailability } from "@/lib/edition";
import {
  exportAndShareSetWall,
  type ShareResultStatus,
} from "@/lib/share-wall-mockup";
import { trackWallMetric } from "@/lib/analytics";
import {
  BUNDLE_DISCOUNT_RATE,
  FREE_INTL_SHIPPING_THRESHOLD_EUR,
  computeBundleSummary,
  type PrintFormat,
} from "@/types/cart";
import type { Photo } from "@/types/photo";

interface CuratedWallSetsSectionProps {
  allPhotos: Photo[];
  filterProjectSlug?: string;
}

interface ResolvedFormatOption {
  id: PrintFormatId;
  shortLabel: string;
  compactDimensionsLabel: string;
  dimensionsLabel: string;
  hasMixedDimensions: boolean;
  disabled: boolean;
  disabledReason?: string;
  canonicalFormats: Record<string, PrintFormat>;
  subtotalEur: number;
  discountEur: number;
  netEur: number;
}

function CuratedWallSetCard({
  set,
  photos,
  isProjectContext,
}: {
  set: CuratedWallSet;
  photos: Photo[];
  isProjectContext: boolean;
}) {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const { currency, convert, formatValue } = useCurrency(lang);
  const [selectedFormatId, setSelectedFormatId] = useState<PrintFormatId>(set.defaultFormat);
  const [selectedRoomId, setSelectedRoomId] = useState<MockupRoomId>(set.defaultRoom);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [shareState, setShareState] = useState<"idle" | "busy" | ShareResultStatus>("idle");
  const activeRoom = MOCKUP_ROOM_MAP[selectedRoomId];

  const formatOptions = useMemo<Record<PrintFormatId, ResolvedFormatOption>>(() => {
    const byId = {} as Record<PrintFormatId, ResolvedFormatOption>;

    for (const fmtId of PRINT_FORMAT_ORDER) {
      const baseSpec = BASE_PRINT_FORMATS[fmtId];
      const canonicalFormats: Record<string, PrintFormat> = {};
      const localizedFormats: PrintFormat[] = [];
      let disabled = false;
      let disabledReason: string | undefined;

      const limitingWorks: string[] = [];

      for (const rawPhoto of photos) {
        const esFmt = getFormatsForPhoto(rawPhoto, "es")[fmtId];
        const uiFmt = getFormatsForPhoto(rawPhoto, lang)[fmtId];
        canonicalFormats[rawPhoto.id] = esFmt;
        localizedFormats.push(uiFmt);
        if (uiFmt.disabled) {
          disabled = true;
          const locTitle = getLocalizedPhoto(rawPhoto, lang).title;
          limitingWorks.push(locTitle);
          if (!disabledReason && uiFmt.disabledReason) {
            disabledReason = uiFmt.disabledReason;
          }
        }
      }
      if (disabled && limitingWorks.length > 0 && disabledReason) {
        const prefix =
          lang === "en"
            ? `Limited by ${limitingWorks.join(", ")}: `
            : `Limitado por ${limitingWorks.join(", ")}: `;
        disabledReason = `${prefix}${disabledReason}`;
      }

      const bundle = computeBundleSummary(
        localizedFormats.map((fmt) => ({ quantity: 1, totalPrice: fmt.price }))
      );
      const uniqueDims = Array.from(
        new Set(localizedFormats.map((fmt) => fmt.dimensions))
      );
      const compactUniqueDims = Array.from(
        new Set(localizedFormats.map((fmt) => fmt.dimensions.split(" (")[0]))
      );
      const dimensionsLabel = uniqueDims.join(" · ") || baseSpec.dimensions;
      const compactDimensionsLabel =
        compactUniqueDims.length > 1
          ? `${compactUniqueDims.map((d) => d.replace(/ cm$/, "")).join(" / ")} cm`
          : compactUniqueDims[0] ?? baseSpec.dimensions;

      byId[fmtId] = {
        id: fmtId,
        shortLabel: isEn ? baseSpec.shortNameEn : baseSpec.shortName,
        compactDimensionsLabel,
        dimensionsLabel,
        hasMixedDimensions: uniqueDims.length > 1,
        disabled,
        disabledReason,
        canonicalFormats,
        subtotalEur: bundle.subtotal,
        discountEur: bundle.discountEur,
        netEur: bundle.netSubtotal,
      };
    }

    return byId;
  }, [photos, lang, isEn]);

  const activeFormat = formatOptions[selectedFormatId].disabled
    ? !formatOptions.coleccion.disabled
      ? formatOptions.coleccion
      : !formatOptions.galeria.disabled
      ? formatOptions.galeria
      : formatOptions.estudio
    : formatOptions[selectedFormatId];

  const displaySubtotal = convert(activeFormat.subtotalEur);
  const displayNet = convert(activeFormat.netEur);
  const displaySavings = Math.max(0, displaySubtotal - displayNet);

  const isAnySoldOut = photos.some((p) => getEditionAvailability(p).isSoldOut);
  const qualifiesFreeShipping =
    activeFormat.subtotalEur >= FREE_INTL_SHIPPING_THRESHOLD_EUR;
  const discountPct = Math.round(BUNDLE_DISCOUNT_RATE * 100);
  const firstDisabledReason = PRINT_FORMAT_ORDER.map(
    (id) => formatOptions[id]
  ).find((opt) => opt.disabled && opt.disabledReason)?.disabledReason;

  const handleAddSet = () => {
    if (isAnySoldOut || activeFormat.disabled) return;
    addManyToCart(
      photos.map((rawPhoto) => ({
        photoId: rawPhoto.id,
        slug: rawPhoto.slug,
        title: rawPhoto.title,
        image: rawPhoto.image,
        width: rawPhoto.width,
        height: rawPhoto.height,
        category: rawPhoto.category,
        format: activeFormat.canonicalFormats[rawPhoto.id],
        framed: false,
        quantity: 1,
      }))
    );
    trackWallMetric({
      kind: "set_add",
      setId: set.id,
      roomId: selectedRoomId,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const title = isEn ? set.titleEn : set.titleEs;
  const subtitle = isEn ? set.subtitleEn : set.subtitleEs;
  const description = isEn ? set.descriptionEn : set.descriptionEs;
  const roomNote = isEn ? set.roomNoteEn : set.roomNoteEs;
  const badgeLabel =
    set.kind === "triptych"
      ? t(`Trío curado · −${discountPct} %`, `Curated Triptych · ${discountPct}% Off`)
      : t(`Díptico curado · −${discountPct} %`, `Curated Diptych · ${discountPct}% Off`);

  return (
    <article
      id={set.id}
      data-curated-set={set.id}
      className={`scroll-mt-28 flex flex-col border border-[#DDD6C8] bg-[#FAF7F2] text-[#161614] transition hover:border-[#B5AEA1] ${
        isProjectContext ? "lg:grid lg:grid-cols-12 lg:items-stretch" : ""
      }`}
    >
      {/* Wall Triptych / Diptych Visual Preview inside Architectural Salons */}
      <div
        className={`relative border-b border-[#DDD6C8] bg-[#F4F0E8] flex flex-col justify-between ${
          isProjectContext ? "lg:col-span-7 lg:border-b-0 lg:border-r" : ""
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-2.5 sm:px-5">
          <span className="text-xs font-medium text-[#8C5A3C]">
            {badgeLabel}
          </span>
          <span className="text-xs text-[#6B665D]">
            {photos.length} {t("láminas coordinadas", "coordinated prints")}
          </span>
        </div>

        <div className="relative w-full aspect-[3/2] overflow-hidden bg-[#EAE4D8]">
          <Image
            src={activeRoom.image}
            alt={isEn ? activeRoom.labelEn : activeRoom.labelEs}
            fill
            sizes={
              isProjectContext
                ? "(max-width: 1024px) 95vw, 680px"
                : "(max-width: 1024px) 95vw, 420px"
            }
            quality={85}
            className="object-cover select-none"
          />

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: activeRoom.isDarkWall
                ? "radial-gradient(ellipse 68% 52% at 50% 24%, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.28) 100%)"
                : "radial-gradient(ellipse 72% 52% at 50% 28%, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.08) 100%)",
            }}
          />

          <div
            style={{
              top: "7%",
              bottom: `${activeRoom.artworkBottomPct}%`,
            }}
            className="absolute inset-x-0 flex items-center justify-center px-3 sm:px-6"
          >
            <div
              className={`grid items-center gap-2 sm:gap-3 ${
                photos.length === 2 ? "w-[66%] grid-cols-2" : "w-[74%] grid-cols-3"
              }`}
            >
              {photos.map((rawPhoto) => {
                const locPhoto = getLocalizedPhoto(rawPhoto, lang);
                return (
                  <Link
                    key={rawPhoto.id}
                    href={`/portfolio/${rawPhoto.slug}`}
                    aria-label={`${locPhoto.title} (${t("Ver obra", "View print")})`}
                    className="group block bg-[#1B1917] p-[2.2%] shadow-[0_14px_26px_rgba(0,0,0,0.4)] ring-1 ring-black/30 transition hover:-translate-y-0.5"
                  >
                    <div className="bg-[#FAF7F2] p-[8%] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.07)]">
                      <div
                        className="relative w-full overflow-hidden bg-[#EAE4D8] ring-1 ring-black/10"
                        style={{ aspectRatio: `${rawPhoto.width} / ${rawPhoto.height}` }}
                      >
                        <Image
                          src={rawPhoto.image}
                          alt={locPhoto.alt}
                          width={rawPhoto.width}
                          height={rawPhoto.height}
                          sizes={
                            isProjectContext
                              ? "(max-width: 768px) 26vw, 180px"
                              : "(max-width: 768px) 24vw, 115px"
                          }
                          quality={80}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selector de estancia / salón del mock up */}
        <div className="space-y-2.5 px-4 py-3.5 sm:px-5">
          <div
            role="group"
            aria-label={t("Cambiar salón de vista previa", "Change preview room")}
            className="flex flex-wrap items-center gap-1.5"
          >
            <span className="mr-1 text-xs font-medium text-[#6B665D]">
              {t("Salón:", "Room:")}
            </span>
            {MOCKUP_ROOMS.map((room) => {
              const isSelected = selectedRoomId === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedRoomId(room.id);
                    trackWallMetric({
                      kind: "room_switch",
                      setId: set.id,
                      roomId: room.id,
                    });
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                    isSelected
                      ? "bg-[#161614] text-[#FAF7F2]"
                      : "border border-[#DDD6C8] bg-[#FAF7F2] text-[#5E5A51] hover:border-[#161614] hover:text-[#161614]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: room.swatchColor }}
                    className="h-2 w-2 rounded-full ring-1 ring-black/20"
                  />
                  <span>{isEn ? room.labelEn : room.labelEs}</span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <p className="text-[11px] text-[#6B665D] font-light">{roomNote}</p>
            <button
              type="button"
              disabled={shareState === "busy"}
              onClick={async () => {
                setShareState("busy");
                try {
                  const res = await exportAndShareSetWall({
                    title,
                    roomLabel: isEn ? activeRoom.labelEn : activeRoom.labelEs,
                    roomImage: activeRoom.image,
                    artworkBottomPct: activeRoom.artworkBottomPct,
                    isDarkWall: activeRoom.isDarkWall,
                    artworks: photos.map((p) => ({
                      image: p.image,
                      width: p.width,
                      height: p.height,
                    })),
                    frameStyle: "black",
                    filename: `jaral-${set.id}-${activeRoom.id}.jpg`,
                    lang,
                  });
                  setShareState(res);
                  if (res === "shared" || res === "downloaded") {
                    trackWallMetric({
                      kind: "wall_share",
                      setId: set.id,
                      roomId: activeRoom.id,
                    });
                  }
                  setTimeout(() => setShareState("idle"), 2000);
                } catch {
                  setShareState("idle");
                }
              }}
              className="inline-flex shrink-0 items-center gap-1.5 border border-[#D5CDBA] bg-white px-2.5 py-1 text-[11px] font-medium text-[#161614] transition hover:border-[#161614] cursor-pointer disabled:opacity-50"
            >
              <span>
                {shareState === "busy"
                  ? t("Preparando...", "Preparing...")
                  : shareState === "shared"
                    ? t("Compartido ✓", "Shared ✓")
                    : shareState === "downloaded"
                      ? t("Imagen guardada ✓", "Wall saved ✓")
                      : t("Compartir esta pared", "Share this wall")}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Set Details, Format Switcher & 1-Click Add CTA */}
      <div
        className={`flex flex-1 flex-col justify-between p-5 sm:p-6 ${
          isProjectContext ? "lg:col-span-5" : ""
        }`}
      >
        <div>
          <p className="text-xs font-medium text-[#8C5A3C]">
            {subtitle}
          </p>
          <h3 className="mt-1 font-serif text-2xl font-normal text-[#161614]">
            {title}
          </h3>
          <p className="mt-2 text-xs sm:text-sm font-light leading-relaxed text-[#5E5A51]">
            {description}
          </p>

          {/* Works included links */}
          <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-2 text-xs text-[#6B665D]">
            {photos.map((rawPhoto, idx) => {
              const loc = getLocalizedPhoto(rawPhoto, lang);
              return (
                <li key={rawPhoto.id} className="inline-flex items-center gap-1">
                  <span className="font-medium text-[#8C5A3C]">
                    0{idx + 1}.
                  </span>
                  <Link
                    href={`/portfolio/${rawPhoto.slug}`}
                    className="inline-flex min-h-[26px] items-center underline decoration-[#D5CDBA] underline-offset-4 transition hover:text-[#161614] hover:decoration-[#8C5A3C]"
                  >
                    {loc.title}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Format Selector */}
          <div className="mt-5">
            <span className="block text-xs font-medium text-[#5E5A51]">
              {t("Tamaño de cada lámina:", "Size per print:")}
            </span>
            <div
              role="group"
              aria-label={t("Seleccionar formato del set", "Select set format")}
              className="mt-2 grid grid-cols-3 gap-1.5"
            >
              {PRINT_FORMAT_ORDER.map((fmtId) => {
                const opt = formatOptions[fmtId];
                const isSelected = activeFormat.id === fmtId;
                return (
                  <button
                    key={fmtId}
                    type="button"
                    disabled={opt.disabled}
                    aria-pressed={isSelected}
                    title={opt.disabled ? opt.disabledReason : opt.dimensionsLabel}
                    onClick={() => setSelectedFormatId(fmtId)}
                    className={`min-h-[42px] border px-2 py-1.5 text-center transition ${
                      opt.disabled
                        ? "cursor-not-allowed border-[#E7E0D3] bg-[#F4F0E8] text-[#A9A296] opacity-60"
                        : isSelected
                          ? "cursor-pointer border-[#161614] bg-[#161614] text-[#FAF7F2]"
                          : "cursor-pointer border-[#DDD6C8] bg-white text-[#5E5A51] hover:border-[#161614] hover:text-[#161614]"
                    }`}
                  >
                    <span className="block text-[11px] font-medium leading-tight">
                      {opt.shortLabel}
                    </span>
                    <span
                      className={`mt-0.5 block text-[10px] ${
                        isSelected ? "text-[#DDD6C8]" : "text-[#6B665D]"
                      }`}
                    >
                      {opt.disabled ? t("No disp.", "N/A") : opt.compactDimensionsLabel}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-[#6B665D]">
              {activeFormat.hasMixedDimensions
                ? t("Medidas en el set:", "Print sizes in set:")
                : t("Cada lámina:", "Each print:")}{" "}
              {activeFormat.dimensionsLabel}
            </p>
            {firstDisabledReason && (
              <p className="mt-1 text-[11px] font-light leading-snug text-[#6B665D]">
                {firstDisabledReason}
              </p>
            )}
          </div>
        </div>

        {/* Pricing + 1-Click Add to Cart */}
        <div className="mt-5 border-t border-[#DDD6C8] pt-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-3xl font-normal text-[#161614]">
                  {formatValue(displayNet, true)}
                </span>
                <span className="text-xs text-[#6B665D] line-through">
                  {formatValue(displaySubtotal, true)}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-[#8C5A3C]">
                {t(
                  `Ahorras ${formatValue(displaySavings, true)} (−${discountPct} % pack)`,
                  `Save ${formatValue(displaySavings, true)} (${discountPct}% bundle off)`
                )}
                {currency !== "eur" ? ` · (€${activeFormat.netEur})` : ""}
              </p>
            </div>

            {qualifiesFreeShipping && (
              <span className="border border-[#8C5A3C]/35 bg-[#8C5A3C]/10 px-2 py-0.5 text-[11px] font-medium text-[#8C5A3C]">
                {t("Envío gratis", "Free Shipping")}
              </span>
            )}
          </div>

          <div className="mt-3.5 flex flex-col gap-2">
            <button
              type="button"
              disabled={isAnySoldOut || activeFormat.disabled}
              onClick={handleAddSet}
              className="w-full min-h-[44px] cursor-pointer bg-[#161614] px-4 py-2.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {addedFeedback
                ? t("Set añadido a la cesta ✓", "Set added to cart ✓")
                : t(
                    `Añadir set completo (${photos.length} obras)`,
                    `Add full set (${photos.length} prints)`
                  )}
            </button>

            {!isProjectContext && set.projectSlug && (
              <Link
                href={`/projects/${set.projectSlug}`}
                className="text-center text-xs font-medium text-[#6B665D] transition hover:text-[#161614]"
              >
                {t("Ver la serie entera →", "See the full series →")}
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function CuratedWallSetsSection({
  allPhotos,
  filterProjectSlug,
}: CuratedWallSetsSectionProps) {
  const { t } = useLanguage();

  const resolvedSets = useMemo(() => {
    const setsToShow = filterProjectSlug
      ? CURATED_WALL_SETS.filter((s) => s.projectSlug === filterProjectSlug)
      : CURATED_WALL_SETS;

    return setsToShow
      .map((set) => ({
        set,
        photos: resolveCuratedSetPhotos(set, allPhotos),
      }))
      .filter(({ set, photos }) => photos.length === set.photoIds.length);
  }, [allPhotos, filterProjectSlug]);

  if (resolvedSets.length === 0) return null;

  const isProjectContext = Boolean(filterProjectSlug);

  return (
    <section
      id={isProjectContext ? "set-curado" : "sets"}
      aria-labelledby={isProjectContext ? "project-curated-set-heading" : "curated-sets-heading"}
      className={
        isProjectContext
          ? "mt-12"
          : "mt-12 border-t border-[#DDD6C8] pt-10"
      }
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#8C5A3C]">
            {isProjectContext
              ? t("Pareja o trío recomendado · −15 %", "Paired wall composition · 15% off")
              : t("Dípticos y trípticos (−15 %)", "Diptychs & Triptychs (15% off)")}
          </p>
          <h2
            id={isProjectContext ? "project-curated-set-heading" : "curated-sets-heading"}
            className="mt-1 font-serif text-2xl sm:text-3xl font-normal text-[#161614]"
          >
            {isProjectContext
              ? t("Llévate el conjunto completo en un clic", "Add the whole set in one click")
              : t("Fotos pensadas para ir juntas", "Photographs paired to hang together")}
          </h2>
        </div>

        <p className="max-w-md text-xs font-light leading-relaxed text-[#5E5A51]">
          {t(
            "Van al mismo tamaño y tono para que no desentonen en la pared. Sin cristal, en tubo duro.",
            "Matched in proportion and color tone so they sit right together. Unframed, shipped in a rigid tube with 15% off."
          )}
        </p>
      </div>

      <div
        className={`mt-6 ${
          isProjectContext
            ? "space-y-6"
            : "grid grid-cols-1 gap-6 lg:grid-cols-3"
        }`}
      >
        {resolvedSets.map(({ set, photos }) => (
          <CuratedWallSetCard
            key={set.id}
            set={set}
            photos={photos}
            isProjectContext={isProjectContext}
          />
        ))}
      </div>
    </section>
  );
}
