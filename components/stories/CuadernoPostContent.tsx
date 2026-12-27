"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import {
  AndalusianCenefa,
  AndalusianStarMark,
} from "@/components/ui/AndalusianMotif";
import { getLocalizedCuadernoPost, type CuadernoPost } from "@/data/site-config";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import type { Photo } from "@/types/photo";

interface CuadernoPostContentProps {
  rawPost: CuadernoPost & { relatedWork?: Photo };
}

const RELATED_BY_POST_SLUG: Record<
  string,
  { href: string; labelEs: string; labelEn: string }[]
> = {
  "observacion-fauna-600mm": [
    {
      href: "/guias/laminas-fauna-salvaje-salon",
      labelEs: "Guía de láminas de fauna para el salón",
      labelEn: "Wildlife Print Styling Guide",
    },
    {
      href: "/servicios/licencias-fotografia-fauna-naturaleza",
      labelEs: "Licencias de fauna salvaje",
      labelEn: "Wildlife Image Licensing",
    },
  ],
  "luz-y-bruma-en-tenerife": [
    {
      href: "/guias/fotografia-volcanica-minimalista",
      labelEs: "Fotografía volcánica minimalista",
      labelEn: "Volcanic Minimalism in Interiors",
    },
    {
      href: "/guias/guia-tamanos-sobre-sofa",
      labelEs: "Guía de tamaños sobre sofá",
      labelEn: "Wall Art Sizing Guide",
    },
  ],
  "tramo-y-asistencia-rally-historico": [
    {
      href: "/servicios/fotografo-rally-motorsport",
      labelEs: "Fotografía editorial de motorsport",
      labelEn: "Motorsport & Classic Rally Commissions",
    },
    {
      href: "/portfolio/coches-rally",
      labelEs: "Serie completa de automovilismo",
      labelEn: "Complete Classic Rally Series",
    },
  ],
  "geometria-silencio-arquitectura": [
    {
      href: "/portfolio/dintel-de-granito-y-madera",
      labelEs: "Lámina: Umbral de Granito (La Vera)",
      labelEn: "Print: Granite Threshold (La Vera)",
    },
    {
      href: "/projects/villanueva-de-la-vera",
      labelEs: "Serie completa: Villanueva de la Vera",
      labelEn: "Full Series: Villanueva de la Vera",
    },
    {
      href: "/guias/fotografia-arquitectura-luz-natural-interiores",
      labelEs: "Guía de láminas de arquitectura",
      labelEn: "Architectural Prints Guide",
    },
    {
      href: "/portfolio/arquitectura-urbana",
      labelEs: "Colección Arquitectura y Espacio Urbano",
      labelEn: "Architecture & Urban Space Collection",
    },
  ],
  "oficios-y-calle-luz-natural": [
    {
      href: "/servicios/proyectos-documentales-fotografia-editorial",
      labelEs: "Proyectos documentales y editorial",
      labelEn: "Documentary & Editorial Commissions",
    },
    {
      href: "/portfolio/viajes-cultura",
      labelEs: "Colección Documental y Tradición",
      labelEn: "Documentary & Tradition Collection",
    },
  ],
};

export default function CuadernoPostContent({
  rawPost,
}: CuadernoPostContentProps) {
  const { lang, t } = useLanguage();
  const post = getLocalizedCuadernoPost(rawPost, lang);
  const relatedWork = rawPost.relatedWork
    ? getLocalizedPhoto(rawPost.relatedWork, lang)
    : undefined;

  const isPublished = rawPost.status === "publicado";

  return (
    <article className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pb-28 text-[#161614]">
      {/* Breadcrumb Bar */}
      <div className="relative z-10 pt-20 border-b border-[#DDD6C8] bg-[#FAF7F2]/90 backdrop-blur-md">
        <Container className="py-3.5">
          <nav
            aria-label={t("Miga de pan", "Breadcrumb")}
            className="flex items-center gap-2 text-xs text-[#6B665D]"
          >
            <Link href="/" className="hover:text-[#161614] transition">
              {t("Inicio", "Home")}
            </Link>
            <span className="text-[#CBC3B5]">/</span>
            <Link href="/cuaderno" className="hover:text-[#161614] transition">
              {t("Cuaderno", "Journal")}
            </Link>
            <span className="text-[#CBC3B5]">/</span>
            <span className="font-medium text-[#161614] truncate">
              {isPublished
                ? `${t("Artículo", "Article")} ${post.number}`
                : `${t("Borrador", "Draft")} ${post.number}`}
            </span>
          </nav>
        </Container>
      </div>

      <Container className="relative z-10 mt-12 max-w-4xl">
        <header className="border-b border-[#DDD6C8] pb-8">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#8C5A3C]">
            <AndalusianStarMark className="h-3.5 w-3.5 text-[#8C5A3C]" />
            <span>
              {t("Cuaderno", "Journal")} #{post.number}
            </span>
            <span>·</span>
            <span>{post.categoryLabel}</span>
            {!isPublished && (
              <>
                <span>·</span>
                <span className="border border-[#8C5A3C]/40 px-2 py-0.5 text-[11px]">
                  {t("Borrador", "Draft")}
                </span>
              </>
            )}
          </div>

          <h1 className="mt-4 font-serif text-3xl sm:text-4xl md:text-5xl font-normal text-[#161614] leading-tight">
            {post.title}
          </h1>

          <p className="mt-3 text-base sm:text-lg font-light text-[#5E5A51]">
            {post.subtitle}
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-[#DDD6C8] pt-5 text-xs sm:grid-cols-3">
            <div>
              <dt className="text-[11px] font-medium text-[#6B665D]">
                {t("Autor", "Author")}
              </dt>
              <dd className="mt-1 text-[#161614] font-medium">{post.author}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium text-[#6B665D]">
                {t("Fecha", "Date")}
              </dt>
              <dd className="mt-1 text-[#161614]">{post.date}</dd>
            </div>
            {relatedWork && (
              <div>
                <dt className="text-[11px] font-medium text-[#6B665D]">
                  {t("Obra relacionada", "Related work")}
                </dt>
                <dd className="mt-1">
                  <Link
                    href={`/portfolio/${relatedWork.slug}`}
                    className="font-medium text-[#8C5A3C] underline underline-offset-4 hover:text-[#161614]"
                  >
                    {relatedWork.title} →
                  </Link>
                </dd>
              </div>
            )}
          </dl>
        </header>

        {relatedWork && (
          <figure className="mt-10">
            <div className="relative w-full overflow-hidden bg-white border border-[#DFD8CA] p-3 shadow-sm">
              <Image
                src={relatedWork.image}
                alt={relatedWork.alt}
                width={rawPost.relatedWork?.width ?? 1600}
                height={rawPost.relatedWork?.height ?? 1067}
                sizes="(max-width: 1024px) 100vw, 860px"
                quality={85}
                className="mx-auto block h-auto max-h-[75vh] w-auto max-w-full"
              />
            </div>
            <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#DDD6C8] pb-3 text-xs text-[#6B665D]">
              <span>
                {relatedWork.title} · {relatedWork.location} ({relatedWork.year})
              </span>
              <span>
                {relatedWork.camera} · {relatedWork.focalLength} · {relatedWork.aperture} ·{" "}
                {relatedWork.shutter} · ISO {relatedWork.iso}
              </span>
            </figcaption>
          </figure>
        )}

        <div
          className={`mt-10 space-y-6 ${
            isPublished
              ? ""
              : "border-l-2 border-dashed border-[#8C5A3C]/50 pl-6"
          }`}
        >
          {!isPublished && (
            <p className="text-xs font-medium text-[#8C5A3C]">
              {t("Borrador en preparación", "Draft in preparation")}
            </p>
          )}
          {post.body.map((paragraph, idx) => (
            <p
              key={idx}
              className="text-base sm:text-[17px] leading-[1.85] text-[#161614]/88 font-light"
            >
              {paragraph}
            </p>
          ))}
        </div>

        <AndalusianCenefa className="mt-12 text-[#DDD6C8]" />

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#DDD6C8] pt-8">
          <div>
            <p className="font-serif text-2xl font-normal text-[#161614]">
              {t(
                "¿Te interesa la obra o serie vinculada a este artículo?",
                "Interested in the work or series featured in this entry?"
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={post.cta.href}
              className="inline-flex min-h-[44px] items-center bg-[#161614] px-6 py-3 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
            >
              {post.cta.label} →
            </Link>
            <Link
              href="/cuaderno"
              className="inline-flex min-h-[44px] items-center border border-[#D5CDBA] bg-[#FAF7F2] px-5 py-3 text-xs font-medium text-[#161614] transition hover:border-[#161614]"
            >
              {t("← Volver al Cuaderno", "← Back to Journal")}
            </Link>
          </div>
        </footer>

        <aside className="mt-8 border border-[#DDD6C8] bg-[#FAF7F2] p-5 sm:p-6">
          <p className="text-xs font-medium text-[#6B665D]">
            {t("Guías y colección relacionadas", "Related collector guides & prints")}
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {(RELATED_BY_POST_SLUG[rawPost.slug] ?? []).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center border border-[#DDD6C8] bg-white px-3.5 py-2 text-xs text-[#161614] transition hover:border-[#161614] hover:text-[#8C5A3C]"
              >
                {t(item.labelEs, item.labelEn)} →
              </Link>
            ))}
            <Link
              href="/prints"
              className="inline-flex items-center border border-[#8C5A3C]/40 bg-white px-3.5 py-2 text-xs font-medium text-[#8C5A3C] transition hover:border-[#161614] hover:text-[#161614]"
            >
              {t("Comprar láminas", "Shop limited prints")} →
            </Link>
            <Link
              href="/guias"
              className="inline-flex items-center border border-[#DDD6C8] bg-white px-3.5 py-2 text-xs text-[#161614] transition hover:border-[#161614] hover:text-[#8C5A3C]"
            >
              {t("Guías de coleccionismo", "Collector guides")} →
            </Link>
          </div>
        </aside>
      </Container>
    </article>
  );
}
