import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "JARAL | Fine Art Editions by Javier Espinosa",
    short_name: "JARAL",
    description:
      "Fotos de Javier Espinosa: Sáhara y medina de Marrakech, fauna a 600mm, paisajes de Tenerife y arquitectura con luz natural. Láminas en papel algodón mate.",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F0E8",
    theme_color: "#121210",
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
