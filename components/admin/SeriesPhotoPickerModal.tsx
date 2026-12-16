"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import type { Photo, PhotoCategory } from "@/types/photo";
import { PHOTO_CATEGORIES, CATEGORY_METADATA } from "@/types/photo";
import { CloseIcon, CheckIcon, SearchIcon } from "./AdminIcons";

interface SeriesPhotoPickerModalProps {
  isOpen: boolean;
  seriesTitle: string;
  currentPhotoIds: string[];
  works: Photo[];
  previewMap: Record<string, string>;
  onClose: () => void;
  onApply: (selectedIds: string[]) => void;
}

export default function SeriesPhotoPickerModal({
  isOpen,
  seriesTitle,
  currentPhotoIds,
  works,
  previewMap,
  onClose,
  onApply,
}: SeriesPhotoPickerModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(currentPhotoIds);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<PhotoCategory | "all">("all");
  const [showOnlySelected, setShowOnlySelected] = useState(false);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const filteredWorks = useMemo(() => {
    return works.filter((w) => {
      if (categoryFilter !== "all" && w.category !== categoryFilter) return false;
      if (showOnlySelected && !selectedSet.has(w.id)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const haystack = `${w.id} ${w.title} ${w.location || ""} ${w.country || ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [works, categoryFilter, showOnlySelected, selectedSet, searchQuery]);

  if (!isOpen) return null;

  const togglePhoto = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAllVisible = () => {
    const visibleIds = filteredWorks.map((w) => w.id);
    setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
  };

  const deselectAllVisible = () => {
    const visibleSet = new Set(filteredWorks.map((w) => w.id));
    setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
  };

  const handleApply = () => {
    onApply(selectedIds);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-[#121210]/70 backdrop-blur-md"
    >
      <div className="relative flex h-[92vh] w-full max-w-5xl flex-col rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] text-[#161614] shadow-2xl overflow-hidden">
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-[#DDD6C8] px-4 py-3 sm:px-6 bg-[#FFFFFF]">
          <div className="min-w-0 pr-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#8C5A3C]">
              Selector Visual de Obras para Colección
            </span>
            <h2 className="truncate font-serif text-lg sm:text-xl font-medium text-[#161614]">
              {seriesTitle || "Colección"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#5E5A51] hover:bg-[#DDD6C8] hover:text-[#161614] transition cursor-pointer"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Barra de Filtros y Búsqueda */}
        <div className="border-b border-[#DDD6C8] bg-[#FAF7F2] p-3 sm:p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
            {/* Buscador */}
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5E5A51]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar obra por título, ID o ubicación…"
                className="w-full rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] py-2 pl-9 pr-8 font-mono text-xs text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5E5A51] hover:text-[#161614] p-1"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Acciones de selección rápida */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={selectAllVisible}
                className="rounded-lg border border-[#D5CDBA] bg-[#FFFFFF] px-2.5 py-1.5 font-mono text-[11px] text-[#5E5A51] hover:text-[#161614] hover:border-[#8C5A3C] transition cursor-pointer"
              >
                + Marcar visibles ({filteredWorks.length})
              </button>
              <button
                type="button"
                onClick={deselectAllVisible}
                className="rounded-lg border border-[#D5CDBA] bg-[#FFFFFF] px-2.5 py-1.5 font-mono text-[11px] text-[#5E5A51] hover:text-red-700 hover:border-red-300 transition cursor-pointer"
              >
                ✕ Desmarcar
              </button>
              <button
                type="button"
                onClick={() => setShowOnlySelected(!showOnlySelected)}
                className={`rounded-lg px-2.5 py-1.5 font-mono text-[11px] transition cursor-pointer ${
                  showOnlySelected
                    ? "bg-[#161614] text-[#FAF7F2] font-semibold"
                    : "border border-[#D5CDBA] bg-[#FFFFFF] text-[#5E5A51] hover:text-[#FAF7F2]"
                }`}
              >
                {showOnlySelected ? "Mostrando seleccionadas" : "Solo seleccionadas"} ({selectedSet.size})
              </button>
            </div>
          </div>

          {/* Pastillas de Categoría */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              className={`rounded-full px-3 py-1 font-mono text-[11px] whitespace-nowrap transition cursor-pointer ${
                categoryFilter === "all"
                  ? "bg-[#161614] text-[#FAF7F2] font-semibold"
                  : "border border-[#DDD6C8] bg-[#FFFFFF] text-[#5E5A51] hover:text-[#FAF7F2]"
              }`}
            >
              Todas ({works.length})
            </button>
            {PHOTO_CATEGORIES.map((cat) => {
              const count = works.filter((w) => w.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full px-3 py-1 font-mono text-[11px] whitespace-nowrap transition cursor-pointer ${
                    categoryFilter === cat
                      ? "bg-[#161614] text-[#FAF7F2] font-semibold"
                      : "border border-[#DDD6C8] bg-[#FFFFFF] text-[#5E5A51] hover:text-[#FAF7F2]"
                  }`}
                >
                  {CATEGORY_METADATA[cat]?.title} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Cuadrícula de Selección Visual */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
          {filteredWorks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <p className="font-mono text-xs uppercase tracking-wider text-[#5E5A51]">
                No se encontraron fotografías con el criterio actual.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setCategoryFilter("all");
                  setShowOnlySelected(false);
                }}
                className="mt-3 rounded-lg border border-[#8C5A3C]/40 px-3.5 py-1.5 font-mono text-xs text-[#8C5A3C] hover:bg-[#8C5A3C]/15 transition cursor-pointer"
              >
                Restablecer filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {filteredWorks.map((w) => {
                const isSelected = selectedSet.has(w.id);
                const thumbSrc = previewMap[w.id] || w.image;

                return (
                  <div
                    key={w.id}
                    onClick={() => togglePhoto(w.id)}
                    className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border p-2 transition cursor-pointer select-none ${
                      isSelected
                        ? "border-[#8C5A3C] bg-[#FAF7F2] shadow-lg shadow-[#8C5A3C]/10 ring-1 ring-[#8C5A3C]"
                        : "border-[#DDD6C8] bg-[#FAF7F2] hover:border-[#D5CDBA] hover:bg-[#FFFFFF]"
                    }`}
                  >
                    {/* Miniatura */}
                    <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-[#F4F0E8] p-1">
                      {thumbSrc.startsWith("data:") ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumbSrc}
                          alt={w.title}
                          className="max-h-full max-w-full h-auto w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <Image
                          src={thumbSrc}
                          alt={w.title}
                          width={w.width}
                          height={w.height}
                          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 200px"
                          className="max-h-full max-w-full h-auto w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      )}

                      {/* Badge de Selección (Check) */}
                      <div
                        className={`absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full transition ${
                          isSelected
                            ? "bg-[#161614] text-[#FAF7F2] shadow-md"
                            : "border border-white/60 bg-[#121210]/65 text-transparent group-hover:border-[#8C5A3C]"
                        }`}
                      >
                        <CheckIcon className="h-3.5 w-3.5 stroke-[3]" />
                      </div>

                      {/* ID de la obra */}
                      <div className="absolute bottom-1.5 left-1.5 rounded bg-[#121210]/80 px-1.5 py-0.5 font-mono text-[9px] text-[#FAF7F2]">
                        {w.id}
                      </div>
                    </div>

                    {/* Info */}
                    <div className="mt-2 min-w-0">
                      <p className="truncate font-serif text-xs font-medium text-[#161614]">
                        {w.title}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-[#5E5A51]">
                        {CATEGORY_METADATA[w.category]?.title} · {w.year}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pie de acción */}
        <div className="flex items-center justify-between border-t border-[#DDD6C8] px-4 py-3 sm:px-6 bg-[#FFFFFF]">
          <span className="font-mono text-xs text-[#5E5A51]">
            <strong className="text-[#8C5A3C]">{selectedSet.size}</strong> fotografías asignadas a esta colección
          </span>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#D5CDBA] bg-[#FFFFFF] px-4 py-2 font-mono text-xs text-[#5E5A51] hover:text-[#161614] transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="flex items-center gap-1.5 rounded-xl bg-[#161614] hover:bg-[#8C5A3C] px-5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#FAF7F2] shadow-lg shadow-[#8C5A3C]/20 hover:opacity-95 transition cursor-pointer"
            >
              <CheckIcon className="h-4 w-4" />
              <span>Guardar selección ({selectedSet.size})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
