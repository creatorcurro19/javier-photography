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
    badgeEs: "Ediciones de 25 · Hahnemühle 308g",
    badgeEn: "Editions of 25 · Hahnemühle 308g",
    titleEs: "Comprar Láminas Fine Art Firmadas",
    titleEn: "Shop Signed Fine Art Prints",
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
    badgeEn: "Instant Gift · Printable Certificate",
    titleEs: "Tarjeta Regalo Fine Art JARAL",
    titleEn: "JARAL Fine Art Gift Card",
    subtitleEs: "De 100 € a 500 € · Válida 12 meses en toda la tienda",
    subtitleEn: "From $110 to $550 · Valid 12 months worldwide",
    highlight: false,
  },
  {
    href: "/dossier",
    image: "/images/portfolio/arquitectura-urbana/columnata-de-la-madrasa.jpg",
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
    <section className="min-h-screen bg-[#0B0C0E] px-4 pt-28 pb-20 text-[#EBE7DF] sm:px-6 sm:pt-32">
      <div className="mx-auto max-w-lg">
        {/* Cabecera de marca */}
        <div className="flex flex-col items-center text-center">
          <JaralEmblem className="h-12 w-12" />
          <h1 className="mt-4 font-serif text-3xl font-light tracking-[0.26em] text-[#F7F4EE]">
            JARAL
          </h1>
          <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.28em] text-[#C5A880]">
            {t("Ediciones Fine Art · por Javier Espinosa", "Fine Art Editions · by Javier Espinosa")}
          </p>
          <p className="mt-3 max-w-sm text-xs font-light leading-relaxed text-[#A39E93]">
            {t(
              "Ediciones limitadas numeradas y firmadas sobre papel 100% algodón Hahnemühle Photo Rag 308g. Envío asegurado a todo el mundo.",
              "Signed & numbered limited editions on 100% cotton Hahnemühle Photo Rag 308g archival paper. Insured US & worldwide delivery."
            )}
          </p>
        </div>

        {/* Tarjeta código de bienvenida 10% */}
        <div className="mt-6 flex items-center justify-between gap-3 border border-[#C5A880]/35 bg-[#131418] px-4 py-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C5A880]">
              {t("10% dto. en tu primera lámina", "10% off your first print")}
            </p>
            <p className="mt-0.5 font-mono text-sm tracking-[0.18em] text-[#F7F4EE]">
              {promoCode}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="border border-[#C5A880]/60 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C5A880] transition hover:bg-[#C5A880] hover:text-[#0B0C0E] cursor-pointer"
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
                  ? "border-[#C5A880]/60 bg-[#15161B] hover:border-[#C5A880] hover:bg-[#191B21]"
                  : "border-white/10 bg-[#111216] hover:border-[#C5A880]/45 hover:bg-[#15161B]"
              }`}
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-[#1A1B20]">
                <Image
                  src={item.image}
                  alt={t(item.titleEs, item.titleEn)}
                  fill
                  sizes="64px"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#C5A880]/90">
                  {t(item.badgeEs, item.badgeEn)}
                </p>
                <p className="mt-0.5 truncate font-serif text-lg font-light text-[#F7F4EE] group-hover:text-white">
                  {t(item.titleEs, item.titleEn)}
                </p>
                <p className="truncate text-[11px] font-light text-[#A39E93]">
                  {t(item.subtitleEs, item.subtitleEn)}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="pr-1.5 font-mono text-xs text-[#C5A880]/70 transition group-hover:translate-x-0.5 group-hover:text-[#C5A880]"
              >
                →
              </span>
            </Link>
          ))}
        </div>

        {/* Contacto directo */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/10 pt-6 font-mono text-[11px] text-[#A39E93]">
          <Link href="/contact" className="hover:text-[#C5A880] transition">
            {t("Contacto directo", "Studio Contact")}
          </Link>
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}`}
            className="hover:text-[#C5A880] transition"
          >
            {SITE_CONFIG.contactEmail}
          </a>
          <a
            href={SITE_CONFIG.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#C5A880] hover:text-white transition"
          >
            Instagram ↗
          </a>
          <a
            href={SITE_CONFIG.social.pinterest}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#C5A880] hover:text-white transition"
          >
            Pinterest ↗
          </a>
        </div>
      </div>
    </section>
  );
}
