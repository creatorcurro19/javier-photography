import type { Metadata } from "next";
import LinksHubContent from "@/components/links/LinksHubContent";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  lang: "es",
  title: "Enlaces Oficiales | JARAL",
  description:
    "Acceso directo a las láminas Fine Art de edición limitada de JARAL (ediciones limitadas de 25), colecciones de rally histórico, fauna 600mm y paisajes.",
  path: "/links",
  robots: { index: false, follow: true },
});

export default function LinksPage() {
  return <LinksHubContent />;
}
