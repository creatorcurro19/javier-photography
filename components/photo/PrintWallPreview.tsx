"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { BASE_PRINT_FORMATS, type PrintFormatId } from "@/data/formatos";
import {
  MOCKUP_ROOMS,
  MOCKUP_ROOM_MAP,
  type MockupRoomId,
} from "@/data/wall-mockups";
import {
  exportAndShareSingleWall,
  type ShareResultStatus,
} from "@/lib/share-wall-mockup";
import { trackWallMetric } from "@/lib/analytics";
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
  const [roomId, setRoomId] = useState<MockupRoomId>("nordico");
  const [frameStyle, setFrameStyle] = useState<FramePreviewStyle>("unframed");
  const [shareState, setShareState] = useState<"idle" | "busy" | ShareResultStatus>("idle");
  const activeRoom = MOCKUP_ROOM_MAP[roomId];

  // Modo «Pruébala en TU propia pared» (100 % local en el navegador, sin subir datos al servidor)
  const [customWallUrl, setCustomWallUrl] = useState<string | null>(null);
  const [customPos, setCustomPos] = useState<{ x: number; y: number }>({ x: 50, y: 42 });
  const [customScale, setCustomScale] = useState<number>(34);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (customWallUrl) URL.revokeObjectURL(customWallUrl);
    };
  }, [customWallUrl]);

  const handleWallUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const nextUrl = URL.createObjectURL(file);
    setCustomWallUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextUrl;
    });
    setCustomPos({ x: 50, y: 42 });
    setCustomScale(34);
    trackWallMetric({ kind: "room_switch", roomId: "custom" });
    e.target.value = "";
  };

  const handleClearCustomWall = () => {
    setCustomWallUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  };

  const updateDragPosition = (clientX: number, clientY: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const xPct = Math.min(Math.max(10, ((clientX - rect.left) / rect.width) * 100), 90);
    const yPct = Math.min(Math.max(12, ((clientY - rect.top) / rect.height) * 100), 86);
    setCustomPos({ x: xPct, y: yPct });
  };

  const t = (es: string, en: string) => (lang === "en" ? en : es);
  const currentFormat = formats[selectedFormatId];
  const spec = BASE_PRINT_FORMATS[selectedFormatId];

  const [dimA, dimB] = parsePaperCm(currentFormat.dimensions, selectedFormatId);
  const isLandscape = photo.width >= photo.height;
  const paperWidthCm = isLandscape ? Math.max(dimA, dimB) : Math.min(dimA, dimB);
  const paperHeightCm = isLandscape ? Math.min(dimA, dimB) : Math.max(dimA, dimB);

  const printWidthPct = (paperWidthCm / WALL_WIDTH_CM) * 100;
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
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleWallUpload}
        className="hidden"
        aria-label={t("Subir foto de tu propia pared", "Upload a photo of your own wall")}
      />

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

            {/* Selector de salón arquitectónico o foto propia */}
            <div className="flex flex-wrap items-center gap-1">
              {MOCKUP_ROOMS.map((room) => {
                const isSelected = !customWallUrl && roomId === room.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      handleClearCustomWall();
                      setRoomId(room.id);
                      trackWallMetric({ kind: "room_switch", roomId: room.id });
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 transition cursor-pointer ${
                      isSelected
                        ? "bg-[#C5A880] text-[#0B0C0E] font-semibold"
                        : "border border-white/10 text-[#A39E93] hover:border-white/30 hover:text-white"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: room.swatchColor }}
                      className="h-2 w-2 rounded-full ring-1 ring-black/25"
                    />
                    <span>{lang === "en" ? room.labelEn : room.labelEs}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                  customWallUrl
                    ? "border border-[#C5A880] bg-[#C5A880]/20 text-[#F7F4EE] font-semibold"
                    : "border border-[#C5A880]/45 bg-[#15161B] text-[#E5D3B3] hover:bg-[#C5A880] hover:text-[#0B0C0E]"
                }`}
              >
                {customWallUrl
                  ? t("Cambiar foto", "Change photo")
                  : t("+ Tu propia pared", "+ Upload your wall")}
              </button>
            </div>
          </div>
        )}
      </div>

      {open && (
        <div className="p-3 sm:p-5 space-y-3">
          {/* Escena de pared a proporción física real o foto real del salón del cliente */}
          <div
            ref={stageRef}
            className={`relative mx-auto w-full aspect-[3/2] overflow-hidden rounded-lg border transition-colors duration-300 ${
              customWallUrl ? "border-[#C5A880]/40 bg-[#0B0C0E]" : "border-white/12 bg-[#111215]"
            }`}
          >
            {customWallUrl ? (
              <>
                {/* Foto local subida por el usuario (solo en su navegador) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={customWallUrl}
                  alt={t("Tu pared personalizada", "Your uploaded room photo")}
                  className="h-full w-full object-cover select-none pointer-events-none"
                />

                {/* Aviso discreto de privacidad + botón de arrastre */}
                <div className="pointer-events-none absolute left-3 top-3 z-10 rounded border border-white/15 bg-[#0B0C0E]/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.15em] text-[#EBE7DF] backdrop-blur-sm">
                  {t("Arrastra la obra sobre tu pared · Foto 100% privada", "Drag print onto your wall · Private local preview")}
                </div>

                {frameStyle !== "unframed" && (
                  <div className="pointer-events-none absolute right-3 top-3 z-10 rounded border border-black/10 bg-[#0B0C0E]/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#E5D3B3] backdrop-blur-sm">
                    {t("Marco orientativo · Entrega sin marco", "Frame preview · Ships unframed")}
                  </div>
                )}

                {/* Lámina arrastrable y escalable sobre la habitación real */}
                <div
                  role="application"
                  aria-label={t("Arrastra la fotografía para colocarla en tu pared", "Drag the print to position it on your wall")}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    setDragging(true);
                    updateDragPosition(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (!dragging) return;
                    updateDragPosition(e.clientX, e.clientY);
                  }}
                  onPointerUp={() => setDragging(false)}
                  onPointerCancel={() => setDragging(false)}
                  style={{
                    left: `${customPos.x}%`,
                    top: `${customPos.y}%`,
                    width: `${customScale}%`,
                    aspectRatio: `${paperWidthCm} / ${paperHeightCm}`,
                    transform: "translate(-50%, -50%)",
                  }}
                  className={`absolute z-10 touch-none select-none ${
                    dragging ? "cursor-grabbing" : "cursor-grab"
                  } ${frameWrapperClass}`}
                >
                  <div
                    style={{ padding: `${Math.max(4, matPaddingPct * 2.2)}%` }}
                    className="relative h-full w-full bg-[#F6F3EC] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]"
                  >
                    <div className="relative h-full w-full overflow-hidden bg-[#111215] ring-1 ring-black/10">
                      <Image
                        src={photo.image}
                        alt={photo.alt}
                        fill
                        sizes="(max-width: 640px) 240px, 380px"
                        className="object-cover pointer-events-none select-none"
                      />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Escena arquitectónica real 3:2 */}
                <Image
                  src={activeRoom.image}
                  alt={lang === "en" ? activeRoom.labelEn : activeRoom.labelEs}
                  fill
                  sizes="(max-width: 768px) 95vw, 680px"
                  quality={85}
                  className="object-cover select-none pointer-events-none"
                />

                {/* Iluminación cenital sutil para integrar el marco en el espacio */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: activeRoom.isDarkWall
                      ? "radial-gradient(ellipse 68% 50% at 50% 24%, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.28) 100%)"
                      : "radial-gradient(ellipse 75% 55% at 50% 28%, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.08) 100%)",
                  }}
                />

                {/* Etiqueta discreta si hay marco orientativo activo */}
                {frameStyle !== "unframed" && (
                  <div className="pointer-events-none absolute right-3 top-3 z-10 rounded border border-black/10 bg-[#0B0C0E]/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-[#E5D3B3] backdrop-blur-sm">
                    {t("Marco orientativo · Entrega sin marco", "Frame preview · Ships unframed")}
                  </div>
                )}

                {/* Lámina Fine Art a escala real centrada sobre el sofá / aparador */}
                <div
                  style={{
                    top: "6%",
                    bottom: `${activeRoom.artworkBottomPct}%`,
                  }}
                  className="absolute inset-x-0 flex items-center justify-center"
                >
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

                {/* Pie de referencia de escala de la estancia */}
                <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 z-10 flex items-center justify-between gap-2">
                  <span className="rounded bg-[#0B0C0E]/75 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#EBE7DF] backdrop-blur-sm">
                    {lang === "en" ? activeRoom.furnitureRefEn : activeRoom.furnitureRefEs}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Control de escala cuando el usuario subió su propia habitación */}
          {customWallUrl && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#C5A880]/25 bg-[#141519] px-3.5 py-2.5 font-mono text-[10px]">
              <label className="flex flex-1 min-w-[200px] items-center gap-3 text-[#D4CEC3]">
                <span className="uppercase tracking-wider text-[#C5A880] shrink-0">
                  {t("Tamaño en tu foto:", "Scale on photo:")}
                </span>
                <input
                  type="range"
                  min={14}
                  max={68}
                  value={customScale}
                  onChange={(e) => setCustomScale(Number(e.target.value))}
                  className="flex-1 accent-[#C5A880] cursor-pointer"
                />
                <span className="w-8 text-right text-[#A39E93]">{customScale}%</span>
              </label>
              <button
                type="button"
                onClick={handleClearCustomWall}
                className="rounded border border-white/15 px-2.5 py-1 uppercase tracking-wider text-[#A39E93] hover:border-red-400/50 hover:text-red-300 transition cursor-pointer"
              >
                {t("Quitar mi foto", "Remove photo")}
              </button>
            </div>
          )}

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

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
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
              <button
                type="button"
                disabled={shareState === "busy"}
                onClick={async () => {
                  setShareState("busy");
                  try {
                    const roomLabel = customWallUrl
                      ? t("tu salón", "your room")
                      : lang === "en"
                      ? activeRoom.labelEn
                      : activeRoom.labelEs;
                    const res = await exportAndShareSingleWall({
                      title: photo.title,
                      dimensionsLabel: currentFormat.dimensions.split(" (")[0],
                      roomLabel,
                      roomImage: customWallUrl ?? activeRoom.image,
                      artworkBottomPct: activeRoom.artworkBottomPct,
                      isDarkWall: !customWallUrl && activeRoom.isDarkWall,
                      artwork: {
                        image: photo.image,
                        width: photo.width,
                        height: photo.height,
                      },
                      printWidthPct,
                      marginCm: spec.marginCm,
                      frameStyle,
                      customPlacement: customWallUrl
                        ? { xPct: customPos.x, yPct: customPos.y, widthPct: customScale }
                        : undefined,
                      filename: `jaral-${photo.slug}-${selectedFormatId}.jpg`,
                      lang,
                    });
                    setShareState(res);
                    if (res === "shared" || res === "downloaded") {
                      trackWallMetric({
                        kind: "wall_share",
                        roomId: customWallUrl ? "custom" : activeRoom.id,
                      });
                    }
                    setTimeout(() => setShareState("idle"), 2000);
                  } catch {
                    setShareState("idle");
                  }
                }}
                className="inline-flex shrink-0 items-center rounded border border-white/15 bg-[#15161B] px-2.5 py-1 font-mono text-[10px] text-[#D4CEC3] transition hover:border-[#C5A880]/60 hover:text-white cursor-pointer disabled:opacity-50"
              >
                {shareState === "busy"
                  ? t("Preparando...", "Preparing...")
                  : shareState === "shared"
                  ? t("Compartido ✓", "Shared ✓")
                  : shareState === "downloaded"
                  ? t("Imagen guardada ✓", "Wall saved ✓")
                  : t("Compartir esta pared", "Share this wall")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
