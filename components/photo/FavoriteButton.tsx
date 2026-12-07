"use client";

import { useSyncExternalStore } from "react";
import Link from "@/components/ui/LocalizedLink";
import { useLanguage } from "@/lib/i18n";

const STORAGE_KEY = "javier_selected_works";
const SELECTION_EVENT = "javier-selection-updated";
const EMPTY_SAVED: string[] = [];
let savedCache: string[] = EMPTY_SAVED;
let rawSavedCache = "";

export function getSavedWorks(): string[] {
  if (typeof window === "undefined") return EMPTY_SAVED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_SAVED;
    if (raw !== rawSavedCache) {
      const parsed = JSON.parse(raw);
      rawSavedCache = raw;
      savedCache = Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === "string")
        : EMPTY_SAVED;
    }
    return savedCache;
  } catch {
    return EMPTY_SAVED;
  }
}

function subscribeSavedWorks(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === STORAGE_KEY) callback();
  };
  window.addEventListener(SELECTION_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(SELECTION_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSavedWorksServerSnapshot(): string[] {
  return EMPTY_SAVED;
}

export function useSavedWorks(): string[] {
  return useSyncExternalStore(subscribeSavedWorks, getSavedWorks, getSavedWorksServerSnapshot);
}

function writeSavedWorks(updated: string[]): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(updated);
  rawSavedCache = serialized;
  savedCache = updated;
  window.localStorage.setItem(STORAGE_KEY, serialized);
  window.dispatchEvent(new Event(SELECTION_EVENT));
}

export function toggleSavedWork(title: string): boolean {
  const current = getSavedWorks();
  const exists = current.includes(title);
  const updated = exists ? current.filter((item) => item !== title) : [...current, title];
  writeSavedWorks(updated);
  return !exists;
}

export function removeSavedWork(title: string): string[] {
  const current = getSavedWorks();
  const updated = current.filter((item) => item !== title);
  writeSavedWorks(updated);
  return updated;
}

export default function FavoriteButton({ title }: { title: string }) {
  const { t } = useLanguage();
  const savedList = useSavedWorks();

  const isSaved = savedList.includes(title);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => toggleSavedWork(title)}
        className={`inline-flex min-h-[36px] items-center gap-2 border px-3 py-1 text-xs transition cursor-pointer ${
          isSaved
            ? "border-[#C5A880] bg-[#C5A880] text-[#0B0C0E] font-medium"
            : "border-white/15 text-[#EBE7DF] hover:border-[#C5A880] hover:text-white"
        }`}
      >
        <span>
          {isSaved
            ? t("En tu selección", "Saved to list")
            : t("Guardar en selección", "Save to list")}
        </span>
      </button>

      {savedList.length > 0 && (
        <Link
          href={`/contact?motivo=print&obra=${encodeURIComponent(savedList.join(", "))}`}
          rel="nofollow"
          className="text-xs uppercase tracking-[0.2em] text-[#8E8A80] underline underline-offset-4 hover:text-[#EBE7DF] transition"
        >
          {t(
            `Consultar por tu selección (${savedList.length}) →`,
            `Inquire about your selection (${savedList.length}) →`
          )}
        </Link>
      )}
    </div>
  );
}
