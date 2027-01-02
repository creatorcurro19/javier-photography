"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import JaralEmblem from "@/components/ui/JaralEmblem";
import { SITE_CONFIG } from "@/data/site-config";
import { useLanguage } from "@/lib/i18n";

const FEATURED_LINKS = [
  {
    href: "/prints",
    image: "/images/portfolio/fauna-naturaleza/mirada-del-lince-boreal.jpg",
    badgeEs: "Ediciones limitadas de 25",
    badgeEn: "Limited Editions of 25",
    titleEs: "Comprar Láminas Fine Art",
    titleEn: "Shop Limited Fine Art Prints",
    subtitleEs: "Envío asegurado en tubo rígido · Desde 95 €",
    subtitleEn: "Insured US & worldwide tube shipping · From $105",
    highlight: true,
  },
  {
    href: "/portfolio/coches-rally",
    image: "/images/portfolio/coches-rally/cruzada-sobre-el-asfalto.jpg",
    badgeEs: "16 Obras · Motor Clásico",
    badgeEn: "16 Works · Classic Motorsport",
    titleEs: "Serie Rally Histórico & Clásicos",
    titleEn: "Historic Rally & Classic Cars",
    subtitleEs: "52º Rallye Isla Tenerife Histórico · BMW E30 y tramos",
    subtitleEn: "Vintage rally stages, BMW E30 & paddock frames",
    highlight: false,
  },
  {
    href: "/portfolio/fauna-naturaleza",
    image: "/images/portfolio/fauna-naturaleza/despliegue-de-alas-en-la-cresta.jpg",
    badgeEs: "26 Obras · Teleobjetivo 600mm",
    badgeEn: "26 Works · 600mm Telephoto",
    titleEs: "Fauna Salvaje & Aves",
    titleEn: "Wildlife & Birdlife",
    subtitleEs: "Luz natural sin cebos ni flash · Edición coleccionista",
    subtitleEn: "Natural light, ethical distance · Collector prints",
    highlight: false,
  },
  {
    href: "/portfolio/paisajes-documental",
    image: "/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg",
    badgeEs: "22 Obras · Teide · Anaga · Sahara",
    badgeEn: "22 Works · Teide · Anaga · Sahara",
    titleEs: "Paisajes Volcánicos y Desierto",
    titleEn: "Volcanic Landscapes & Sahara",
    subtitleEs: "Del alba helada en el Teide a las dunas del Atlas",
    subtitleEn: "From Canary Island peaks to Sahara dunes",
    highlight: false,
  },
  {
    href: "/regalar",
    image: "/images/portfolio/paisajes-documental/cumbre-nevada-al-alba.jpg",
    badgeEs: "Regalo Inmediato · PDF Imprimible",
    badgeEn: "Instant Gift · Printable Voucher",
    titleEs: "Tarjeta Regalo Fine Art JARAL",
    titleEn: "JARAL Fine Art Gift Card",
    subtitleEs: "De 100 € a 500 € · Válida 12 meses en toda la tienda",
    subtitleEn: "From $110 to $550 · Valid 12 months worldwide",
    highlight: false,
  },
  {
    href: "/dossier",
    image: "/images/portfolio/arquitectura-urbana/artesonado-mudejar-la-laguna.jpg",
    badgeEs: "Coleccionistas · Prensa · Encargos",
    badgeEn: "Collectors · Press · Commissions",
    titleEs: "Dossier de Autor y Licencias",
    titleEn: "Artist Dossier & Commissions",
    subtitleEs: "Trayectoria, especificaciones de museo y contacto directo",
    subtitleEn: "Bio, archival specs & direct studio inquiries",
    highlight: false,
  },
] as const;

export default function LinksHubContent() {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const promoCode = process.env.NEXT_PUBLIC_WELCOME_PROMO_CODE?.trim() || "COLLECTOR10";

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(promoCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard failures in restricted browsers
    }
  };

  return (
    <section className="min-h-screen bg-[#F4F0E8] px-4 pt-28 pb-20 text-[#161614] sm:px-6 sm:pt-32">
      <div className="mx-auto max-w-lg">
        {/* Cabecera de marca */}
        <div className="flex flex-col items-center text-center">
          <JaralEmblem className="h-12 w-12 text-[#161614]" />
          <h1 className="mt-4 font-serif text-3xl font-normal tracking-[0.16em] text-[#161614]">
            JARAL
          </h1>
          <p className="mt-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
            {t("Ediciones Fine Art · por Javier Espinosa", "Fine Art Editions · by Javier Espinosa")}
          </p>
          <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#5E5A51]">
            {t(
              "Ediciones limitadas numeradas sobre papel Fine Art profesional de archivo. Envío asegurado a todo el mundo.",
              "Numbered limited editions on professional archival Fine Art paper. Insured US & worldwide delivery."
            )}
          </p>
        </div>

        {/* Tarjeta código de bienvenida 10% */}
        <div className="mt-6 flex items-center justify-between gap-3 border border-[#DFD8CA] bg-white px-4 py-3 shadow-sm">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
              {t("10% dto. en tu primera lámina", "10% off your first print")}
            </p>
            <p className="mt-0.5 font-mono text-sm font-medium tracking-[0.14em] text-[#161614]">
              {promoCode}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="border border-[#D5CDBA] bg-[#FAF7F2] px-3.5 py-2 text-xs font-medium text-[#161614] transition hover:border-[#161614] hover:bg-[#161614] hover:text-[#FAF7F2] cursor-pointer"
          >
            {copied ? t("Copiado ✓", "Copied ✓") : t("Copiar código", "Copy code")}
          </button>
        </div>

        {/* Tarjetas visuales clicables */}
        <div className="mt-6 space-y-3">
          {FEATURED_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3.5 border p-2.5 transition ${
                item.highlight
                  ? "border-[#161614] bg-white shadow-sm hover:border-[#8C5A3C]"
                  : "border-[#DFD8CA] bg-[#FAF7F2] hover:border-[#161614] hover:bg-white"
              }`}
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-[#F4F0E8]">
                <Image
                  src={item.image}
                  alt={t(item.titleEs, item.titleEn)}
                  fill
                  sizes="64px"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-[#8C5A3C]">
                  {t(item.badgeEs, item.badgeEn)}
                </p>
                <p className="mt-0.5 truncate font-serif text-lg font-normal text-[#161614] group-hover:text-[#8C5A3C] transition">
                  {t(item.titleEs, item.titleEn)}
                </p>
                <p className="truncate text-xs text-[#6B665D]">
                  {t(item.subtitleEs, item.subtitleEn)}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="pr-1.5 text-sm text-[#8C5A3C] transition group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link>
          ))}
        </div>

        {/* Contacto directo */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-[#DDD6C8] pt-6 text-xs text-[#5E5A51]">
          <Link href="/contact" className="hover:text-[#161614] transition">
            {t("Contacto directo", "Studio Contact")}
          </Link>
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}`}
            className="hover:text-[#161614] transition"
          >
            {SITE_CONFIG.contactEmail}
          </a>
          <a
            href={SITE_CONFIG.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#8C5A3C] hover:text-[#161614] transition"
          >
            {t("IG Estudio ↗", "IG Studio ↗")}
          </a>
          {SITE_CONFIG.social.instagramFauna && (
            <a
              href={SITE_CONFIG.social.instagramFauna}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#8C5A3C] hover:text-[#161614] transition"
            >
              {t("IG Fauna (@Javier.roots) ↗", "IG Wildlife (@Javier.roots) ↗")}
            </a>
          )}
          <a
            href={SITE_CONFIG.social.pinterest}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#8C5A3C] hover:text-[#161614] transition"
          >
            Pinterest ↗
          </a>
        </div>
      </div>
    </section>
  );
}
