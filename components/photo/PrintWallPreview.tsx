"use client";

import { useState } from "react";
import Image from "next/image";
import { BASE_PRINT_FORMATS, type PrintFormatId } from "@/data/formatos";
import type { SiteLang } from "@/lib/i18n-helpers";
import type { PrintFormat } from "@/types/cart";
import type { Photo } from "@/types/photo";

interface PrintWallPreviewProps {
  photo: Photo;
  formats: Record<PrintFormatId, PrintFormat>;
  selectedFormatId: PrintFormatId;
  onSelectFormat: (id: PrintFormatId) => void;
  lang: SiteLang;
}

const WALL_WIDTH_CM = 260;
const CONSOLE_WIDTH_CM = 180;

function parsePaperCm(dimensions: string, fallbackId: PrintFormatId): [number, number] {
  const nums = dimensions.match(/\d+(?:[.,]\d+)?/g);
  if (nums && nums.length >= 2) {
    const a = parseFloat(nums[0].replace(",", "."));
    const b = parseFloat(nums[1].replace(",", "."));
    if (Number.isFinite(a) && Number.isFinite(b) && a > 0 && b > 0) {
      return [a, b];
    }
  }
  const spec = BASE_PRINT_FORMATS[fallbackId].dimensions.match(/\d+/g) ?? ["30", "45"];
  return [parseInt(spec[0], 10), parseInt(spec[1], 10)];
}

type FramePreviewStyle = "unframed" | "black" | "oak";

export default function PrintWallPreview({
  photo,
  formats,
  selectedFormatId,
  onSelectFormat,
  lang,
}: PrintWallPreviewProps) {
  const [open, setOpen] = useState(true);
  const [wallTone, setWallTone] = useState<"light" | "dark">("light");
  const [frameStyle, setFrameStyle] = useState<FramePreviewStyle>("unframed");

  const t = (es: string, en: string) => (lang === "en" ? en : es);
  const currentFormat = formats[selectedFormatId];
  const spec = BASE_PRINT_FORMATS[selectedFormatId];

  const [dimA, dimB] = parsePaperCm(currentFormat.dimensions, selectedFormatId);
  const isLandscape = photo.width >= photo.height;
  const paperWidthCm = isLandscape ? Math.max(dimA, dimB) : Math.min(dimA, dimB);
  const paperHeightCm = isLandscape ? Math.min(dimA, dimB) : Math.max(dimA, dimB);

  const printWidthPct = (paperWidthCm / WALL_WIDTH_CM) * 100;
  const consoleWidthPct = (CONSOLE_WIDTH_CM / WALL_WIDTH_CM) * 100;
  // En CSS los % de padding se calculan sobre el ancho del bloque contenedor (WALL_WIDTH_CM)
  const matPaddingPct = (spec.marginCm / WALL_WIDTH_CM) * 100;

  const frameOptions: { id: FramePreviewStyle; labelEs: string; labelEn: string }[] = [
    { id: "unframed", labelEs: "Sin marco", labelEn: "Unframed" },
    { id: "black", labelEs: "Marco negro", labelEn: "Black frame" },
    { id: "oak", labelEs: "Roble", labelEn: "Natural oak" },
  ];

  const frameWrapperClass =
    frameStyle === "black"
      ? "p-[1.25%] bg-[#17181C] ring-1 ring-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.48)]"
      : frameStyle === "oak"
      ? "p-[1.35%] bg-gradient-to-br from-[#CFA97A] via-[#B48C5B] to-[#946E42] ring-1 ring-black/25 shadow-[0_18px_40px_rgba(0,0,0,0.42)]"
      : "shadow-[0_14px_30px_rgba(0,0,0,0.32)] ring-1 ring-black/10";

  return (
    <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#0E0F12]/90 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 border-b border-white/[0.06]">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#C5A880] hover:text-white transition cursor-pointer"
        >
          <span className="inline-block h-2 w-2 rounded-full bg-[#C5A880]" />
          <span>{t("Ver en pared a escala", "View to scale on wall")}</span>
          <span className="text-[#8E8A80]">{open ? "▾" : "▸"}</span>
        </button>

        {open && (
          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
            {/* Selector de visualización con/sin marco */}
            <div className="flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#141519] p-0.5">
              {frameOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFrameStyle(opt.id)}
                  className={`rounded px-2 py-1 transition cursor-pointer ${
                    frameStyle === opt.id
                      ? "bg-[#C5A880] text-[#0B0C0E] font-semibold"
                      : "text-[#A39E93] hover:text-white"
                  }`}
                >
                  {t(opt.labelEs, opt.labelEn)}
                </button>
              ))}
            </div>

            {/* Selector de tono de pared */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setWallTone("light")}
                className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                  wallTone === "light"
                    ? "bg-[#EAE5DC] text-[#0B0C0E] font-semibold"
                    : "border border-white/10 text-[#A39E93] hover:text-white"
                }`}
              >
                {t("Pared galería", "Gallery light")}
              </button>
              <button
                type="button"
                onClick={() => setWallTone("dark")}
                className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                  wallTone === "dark"
                    ? "bg-[#C5A880] text-[#0B0C0E] font-semibold"
                    : "border border-white/10 text-[#A39E93] hover:text-white"
                }`}
              >
                {t("Estudio oscuro", "Studio dark")}
              </button>
            </div>
          </div>
        )}
      </div>

      {open && (
        <div className="p-3 sm:p-5 space-y-3">
          {/* Escena de pared a proporción física real (260 × 173 cm) */}
          <div
            className={`relative mx-auto w-full aspect-[3/2] overflow-hidden rounded-lg border transition-colors duration-300 ${
              wallTone === "light"
                ? "border-[#D6CFC3] bg-gradient-to-b from-[#F1EDE5] via-[#E7E2D7] to-[#D7D0C3]"
                : "border-white/10 bg-gradient-to-b from-[#1C1E24] via-[#15161B] to-[#0E0F12]"
            }`}
          >
            {/* Iluminación cenital sutil de galería */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  wallTone === "light"
                    ? "radial-gradient(ellipse 70% 55% at 50% 24%, rgba(255,255,255,0.65) 0%, rgba(0,0,0,0.08) 100%)"
                    : "radial-gradient(ellipse 70% 55% at 50% 24%, rgba(197,168,128,0.16) 0%, rgba(0,0,0,0.48) 100%)",
              }}
            />

            {/* Etiqueta discreta si hay marco orientativo activo */}
            {frameStyle !== "unframed" && (
              <div className="pointer-events-none absolute right-3 top-3 z-10 rounded border border-black/10 bg-[#0B0C0E]/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#E5D3B3] backdrop-blur-sm">
                {t("Marco orientativo · Entrega sin marco", "Frame preview · Ships unframed")}
              </div>
            )}

            {/* Lámina Fine Art a escala real centrada sobre el aparador/sofá */}
            <div className="absolute inset-x-0 bottom-[30%] top-[6%] flex items-center justify-center">
              <div
                style={{
                  width: `${printWidthPct}%`,
                  aspectRatio: `${paperWidthCm} / ${paperHeightCm}`,
                }}
                className={`relative transition-all duration-300 ease-out ${frameWrapperClass}`}
              >
                <div
                  style={{
                    padding: `${matPaddingPct}%`,
                  }}
                  className="relative h-full w-full bg-[#F6F3EC] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]"
                >
                  <div className="relative h-full w-full overflow-hidden bg-[#111215] ring-1 ring-black/10">
                    <Image
                      src={photo.image}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 640px) 220px, 340px"
                      className="object-cover pointer-events-none select-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Zócalo / Aparador minimalista de referencia de 180 cm */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center">
              <div
                style={{ width: `${consoleWidthPct}%` }}
                className="flex flex-col items-center"
              >
                <div
                  className={`relative h-9 sm:h-12 w-full rounded-t-[3px] border-t border-x transition-colors ${
                    wallTone === "light"
                      ? "border-[#7E7466]/45 bg-gradient-to-b from-[#45413C] to-[#34312D] shadow-[0_-6px_22px_rgba(0,0,0,0.12)]"
                      : "border-white/12 bg-gradient-to-b from-[#252830] to-[#1A1C22] shadow-[0_-6px_24px_rgba(0,0,0,0.42)]"
                  }`}
                >
                  <div className="flex h-full items-center justify-center">
                    <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/60">
                      {t("Referencia: aparador 180 cm", "Reference: 180 cm / 70.9 in console")}
                    </span>
                  </div>
                </div>
                <div className="flex w-[88%] justify-between">
                  <span className={`h-2.5 w-1.5 ${wallTone === "light" ? "bg-[#2C2A27]" : "bg-[#121318]"}`} />
                  <span className={`h-2.5 w-1.5 ${wallTone === "light" ? "bg-[#2C2A27]" : "bg-[#121318]"}`} />
                </div>
              </div>
              <div
                className={`h-3 sm:h-4 w-full border-t ${
                  wallTone === "light"
                    ? "border-[#BFB5A5] bg-gradient-to-b from-[#CFC6B8] to-[#C1B7A7]"
                    : "border-white/[0.06] bg-[#090A0C]"
                }`}
              />
            </div>
          </div>

          {/* Barra inferior interactiva de comparación rápida entre tamaños */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(formats) as PrintFormatId[]).map((fmtId) => {
                const fmt = formats[fmtId];
                const isSelected = fmtId === selectedFormatId;
                const isDisabled = Boolean(fmt.disabled);
                return (
                  <button
                    key={fmtId}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => !isDisabled && onSelectFormat(fmtId)}
                    className={`rounded-md px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                      isDisabled
                        ? "cursor-not-allowed border border-white/5 text-white/25"
                        : isSelected
                        ? "bg-[#C5A880] text-[#0B0C0E] font-semibold cursor-pointer"
                        : "border border-white/10 bg-[#15161B] text-[#A39E93] hover:text-white cursor-pointer"
                    }`}
                  >
                    {lang === "en"
                      ? BASE_PRINT_FORMATS[fmtId].shortNameEn
                      : BASE_PRINT_FORMATS[fmtId].shortName}
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-[10px] text-[#8E8A80]">
              {frameStyle === "unframed"
                ? t(
                    `Escala orientativa · ${currentFormat.dimensions} (margen ${spec.marginCm} cm) sin enmarcar`,
                    `Approximate true scale · ${currentFormat.dimensions} (${spec.marginCm} cm white border) unframed`
                  )
                : t(
                    `Vista orientativa con marco · Se entrega sin marco (${currentFormat.dimensions}, margen ${spec.marginCm} cm)`,
                    `Framing visualization · Print ships unframed (${currentFormat.dimensions}, ${spec.marginCm} cm border)`
                  )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
