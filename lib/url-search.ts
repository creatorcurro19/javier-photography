"use client";

import { useSyncExternalStore } from "react";

function subscribeSearchParams(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", callback);
  window.addEventListener("jaral-url-change", callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("jaral-url-change", callback);
  };
}

function getClientSearchString(): string {
  if (typeof window === "undefined") return "";
  return window.location.search;
}

function getServerSearchString(): string {
  return "";
}

/**
 * Lee window.location.search sin activar bailout de `<Suspense>` en Next.js App Router,
 * manteniendo el 100 % del HTML SSR visible para buscadores y sin discrepancias de hidratación.
 */
export function useClientSearchParamsString(): string {
  return useSyncExternalStore(
    subscribeSearchParams,
    getClientSearchString,
    getServerSearchString
  );
}

export function useClientSearchParam(key: string): string {
  const search = useClientSearchParamsString();
  if (!search) return "";
  return new URLSearchParams(search).get(key) ?? "";
}
