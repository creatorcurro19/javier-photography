"use client";

import dynamic from "next/dynamic";
import { useSavedWorks } from "@/components/photo/FavoriteButton";

const SavedCollectionDrawerInner = dynamic(
  () => import("@/components/photo/SavedCollectionDrawerInner"),
  { ssr: false }
);

/**
 * Envuelve el cajón de favoritos de forma perezosa para evitar cargar
 * el catálogo completo de obras cuando el visitante no ha guardado ninguna.
 */
export default function SavedCollectionDrawer() {
  const savedTitles = useSavedWorks();
  if (savedTitles.length === 0) return null;
  return <SavedCollectionDrawerInner />;
}
