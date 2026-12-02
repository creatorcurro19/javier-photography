import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "JARAL | Fine Art Editions by Javier Espinosa",
    short_name: "JARAL",
    description:
      "JARAL de Javier Espinosa: ediciones limitadas Fine Art en papel 100% algodón Hahnemühle, fauna salvaje, paisajes, rally histórico y arquitectura.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B0C0E",
    theme_color: "#0B0C0E",
    lang: "es",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
