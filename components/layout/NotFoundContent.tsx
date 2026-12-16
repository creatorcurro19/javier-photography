"use client";

import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import { useLanguage } from "@/lib/i18n";

export default function NotFoundContent({
  totalWorks = 132,
  totalSeries = 8,
}: {
  totalWorks?: number;
  totalSeries?: number;
}) {
  const { t } = useLanguage();

  const quickLinks = [
    {
      href: "/portfolio",
      label: t(`Archivo (${totalWorks} obras)`, `Archive (${totalWorks} works)`),
    },
    {
      href: "/projects",
      label: t(`${totalSeries} series monográficas`, `${totalSeries} monographic series`),
    },
    {
      href: "/prints",
      label: t("Láminas Fine Art", "Fine Art Prints"),
    },
    {
      href: "/servicios",
      label: t("Encargos fotográficos", "Photography commissions"),
    },
    {
      href: "/licensing",
      label: t("Licencias TIFF 16-bit", "16-bit TIFF licensing"),
    },
    {
      href: "/cuaderno",
      label: t("Cuaderno de campo", "Field journal"),
    },
    {
      href: "/contact",
      label: t("Contacto directo", "Direct contact"),
    },
  ];

  const disciplines = [
    {
      href: "/portfolio/fauna-naturaleza",
      label: t("Fauna y naturaleza", "Wildlife & nature"),
    },
    {
      href: "/portfolio/paisajes-documental",
      label: t("Paisajes y territorio", "Landscapes & territory"),
    },
    {
      href: "/portfolio/coches-rally",
      label: t("Coches y rally", "Cars & historic rally"),
    },
    {
      href: "/portfolio/arquitectura-urbana",
      label: t("Arquitectura y espacio urbano", "Architecture & urban space"),
    },
    {
      href: "/portfolio/viajes-cultura",
      label: t("Documental y tradición", "Documentary & tradition"),
    },
  ];

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-[#F4F0E8] pt-28 pb-20 text-[#161614]">
      <Container className="max-w-3xl text-center">
        <p className="text-xs font-medium text-[#8C5A3C]">
          {t("Error 404 · Fotograma no encontrado", "Error 404 · Frame not found")}
        </p>
        <h1 className="mt-3 font-serif text-4xl font-normal text-[#161614] sm:text-6xl">
          {t("Fuera de encuadre", "Out of frame")}
        </h1>
        <p className="mt-5 text-base font-light leading-relaxed text-[#5E5A51]">
          {t(
            "La página o fotografía que buscas ha cambiado de dirección o no existe. Desde aquí puedes volver directamente a cualquiera de las secciones principales o colecciones del archivo:",
            "The page or photograph you are looking for has moved or does not exist. You can return directly to any of the main sections or archive collections below:"
          )}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {quickLinks.map((item, idx) => (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex min-h-[44px] items-center px-5 py-2.5 text-xs font-medium transition ${
                idx === 0
                  ? "bg-[#161614] text-[#FAF7F2] hover:bg-[#8C5A3C]"
                  : "border border-[#DDD6C8] bg-[#FAF7F2] text-[#161614] hover:border-[#161614]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="mt-10 border-t border-[#DDD6C8] pt-8">
          <p className="text-xs font-medium text-[#6B665D]">
            {t("Explorar por disciplina fotográfica", "Explore by discipline")}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            {disciplines.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                className="inline-flex min-h-[42px] items-center border border-[#DDD6C8] bg-[#FAF7F2] px-4 py-2 text-xs text-[#5E5A51] transition hover:border-[#161614] hover:text-[#161614]"
              >
                {cat.label} →
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
