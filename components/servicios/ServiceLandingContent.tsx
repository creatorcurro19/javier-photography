"use client";

import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import UpcomingEventsSection from "@/components/events/UpcomingEventsSection";
import {
  AndalusianCenefa,
  AndalusianPageBackdrop,
  AndalusianStarMark,
} from "@/components/ui/AndalusianMotif";
import { getPlazos } from "@/data/plazos";
import type { ServiceLanding } from "@/data/service-landings";
import { getLocalizedServiceLanding } from "@/data/service-landings-en";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import type { Photo } from "@/types/photo";

interface ServiceLandingContentProps {
  rawLanding: ServiceLanding;
  samplePhotos: Photo[];
}

const SERVICE_RELATED_READING: Record<
  string,
  { href: string; labelEs: string; labelEn: string }[]
> = {
  "fotografo-rally-motorsport": [
    {
      href: "/cuaderno/tramo-y-asistencia-rally-historico",
      labelEs: "Crónica de campo: tramo y asistencia en rally histórico",
      labelEn: "Field Journal: Classic Rally Stage & Paddock",
    },
    {
      href: "/projects/trazadas-rally",
      labelEs: "Serie monográfica: Trazadas y Paddock",
      labelEn: "Monograph Series: Racing Lines & Paddock",
    },
  ],
  "fotografo-arquitectura-espacio-urbano": [
    {
      href: "/cuaderno/geometria-silencio-arquitectura",
      labelEs: "Cuaderno: Geometría y silencio en arquitectura",
      labelEn: "Field Journal: Geometry & Silence in Architecture",
    },
    {
      href: "/guias/fotografia-arquitectura-luz-natural-interiores",
      labelEs: "Guía de láminas de arquitectura para interiores",
      labelEn: "Architectural Prints Styling Guide",
    },
  ],
  "proyectos-documentales-fotografia-editorial": [
    {
      href: "/cuaderno/oficios-y-calle-luz-natural",
      labelEs: "Cuaderno: Oficios y mercados en luz natural",
      labelEn: "Field Journal: Traditional Crafts in Natural Light",
    },
    {
      href: "/projects/custodios",
      labelEs: "Serie Custodios: Oficios y Costumbres",
      labelEn: "Series: Custodians of Craft",
    },
  ],
  "licencias-fotografia-fauna-naturaleza": [
    {
      href: "/cuaderno/observacion-fauna-600mm",
      labelEs: "Cuaderno: Observación de fauna a 600mm",
      labelEn: "Field Journal: 600mm Wildlife Observation",
    },
    {
      href: "/projects/miradas-en-libertad",
      labelEs: "Serie: Miradas en Libertad",
      labelEn: "Series: Gazes in the Wild",
    },
  ],
  "copias-fine-art-coleccionismo": [
    {
      href: "/guias/papel-fine-art-edicion-limitada",
      labelEs: "Guía: Papel Fine Art y ediciones limitadas",
      labelEn: "Guide: Archival Paper & Limited Editions",
    },
    {
      href: "/cuaderno/luz-y-bruma-en-tenerife",
      labelEs: "Cuaderno: Luz y bruma entre el Teide y Anaga",
      labelEn: "Field Journal: Dawn Light from Teide to Anaga",
    },
  ],
};

export default function ServiceLandingContent({
  rawLanding,
  samplePhotos,
}: ServiceLandingContentProps) {
  const { lang, t } = useLanguage();
  const plazos = getPlazos(lang);
  const landing = getLocalizedServiceLanding(rawLanding, lang);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-36 pb-28 text-[#161614]">
      <AndalusianPageBackdrop variant="sebka" />

      <Container className="relative z-10">
        {/* Breadcrumb */}
        <nav
          aria-label={t("Ruta de navegación", "Breadcrumb")}
          className="mb-8 text-xs font-medium text-[#6B665D]"
        >
          <Link href="/servicios" className="hover:text-[#161614] transition">
            {t("← Volver a Servicios y Encargos", "← Back to Services & Commissions")}
          </Link>
        </nav>

        {/* Hero / Header */}
        <header className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <AndalusianStarMark className="h-3.5 w-3.5 text-[#8C5A3C]" />
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
                {landing.kicker}
              </p>
            </div>
            <h1 className="mt-4 font-serif text-4xl sm:text-5xl font-normal tracking-tight text-[#161614]">
              {landing.title}
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#4E4A42]">
              {landing.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href={landing.primaryCta.href}
                rel={landing.primaryCta.href.includes("?") ? "nofollow" : undefined}
                className="inline-flex items-center gap-2 bg-[#161614] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
              >
                <span>{landing.primaryCta.label}</span>
                <span>→</span>
              </Link>
              <Link
                href={landing.secondaryCta.href}
                rel={landing.secondaryCta.href.includes("?") ? "nofollow" : undefined}
                className="inline-flex items-center gap-2 border border-[#D5CDBA] bg-[#FAF7F2] px-5 py-3 text-sm font-medium text-[#161614] transition hover:border-[#161614]"
              >
                <span>{landing.secondaryCta.label}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[3/2] overflow-hidden border border-[#DFD8CA] bg-white p-2 shadow-sm">
              <div className="relative h-full w-full overflow-hidden">
                <Image
                  src={landing.heroImage}
                  alt={landing.title}
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  quality={85}
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </header>

        <AndalusianCenefa variant="sebka" className="my-12 text-[#8C5A3C]" />

        {/* Intro + Deliverables */}
        <section className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#161614]">
              {t("Enfoque Técnico y Mirada de Autor", "Technical Approach & Author Vision")}
            </h2>
            {landing.intro.map((paragraph, i) => (
              <p
                key={i}
                className="text-sm sm:text-base leading-relaxed text-[#4E4A42]"
              >
                {paragraph}
              </p>
            ))}

            <div className="mt-6 border border-[#DDD6C8] bg-[#FAF7F2] p-5 text-xs text-[#5E5A51]">
              <span className="font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
                {t("Perfil de cliente habitual:", "Typical client profile:")}
              </span>{" "}
              <span className="text-[#161614]">{landing.idealFor}</span>
            </div>
          </div>

          <div className="border border-[#DDD6C8] bg-[#FAF7F2] p-7 sm:p-8 lg:col-span-5">
            <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
              {t("Alcance y Entregables", "Scope & Deliverables")}
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-[#34312C]">
              {landing.deliverables.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="text-[#8C5A3C] mt-0.5">—</span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 border-t border-[#DDD6C8] pt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {landing.technicalSpecs.map((spec) => (
                <div key={spec.label}>
                  <p className="text-xs font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {spec.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[#161614]">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Calendario de próximas coberturas (solo se renderiza si hay eventos futuros) */}
        <UpcomingEventsSection category={landing.category} />

        {/* Sample works from catalogue */}
        {samplePhotos.length > 0 && (
          <section className="mt-20 border-t border-[#DDD6C8] pt-16">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
                  {t("Muestra Verificada del Archivo", "Verified Archive Selection")}
                </p>
                <h2 className="mt-2 font-serif text-3xl font-normal text-[#161614]">
                  {t("Obras Recientes en esta Disciplina", "Recent Works in This Discipline")}
                </h2>
              </div>
              <Link
                href={`/portfolio/${landing.category}`}
                className="text-xs font-medium text-[#8C5A3C] underline underline-offset-4 decoration-[#D5CDBA] hover:text-[#161614] transition"
              >
                {t("Ver colección completa →", "View full collection →")}
              </Link>
            </div>

            <div className="mt-8 columns-1 gap-6 sm:columns-2 lg:columns-3">
              {samplePhotos.map((raw) => {
                const photo = getLocalizedPhoto(raw, lang);
                return (
                  <Link
                    key={photo.id}
                    href={`/portfolio/${photo.slug}`}
                    className="group mb-6 block break-inside-avoid overflow-hidden border border-[#DFD8CA] bg-white p-2.5 transition hover:border-[#161614]"
                  >
                    <div className="relative w-full overflow-hidden bg-[#F4F0E8]">
                      <Image
                        src={photo.image}
                        alt={photo.alt}
                        width={raw.width}
                        height={raw.height}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        quality={85}
                        className="block h-auto w-full transition duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="px-1.5 pt-3 pb-1">
                      <p className="font-serif text-base font-normal text-[#161614] group-hover:text-[#8C5A3C] transition">
                        {photo.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6B665D]">
                        {photo.camera} · {photo.focalLength} · {photo.aperture} · {photo.shutter}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Process */}
        <section className="mt-20 border-t border-[#DDD6C8] pt-16">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
            {t("Metodología de Trabajo", "Workflow & Methodology")}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-normal text-[#161614]">
            {t("Fases de Producción y Entrega", "Production & Delivery Phases")}
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {landing.process.map((p) => (
              <div
                key={p.step}
                className="border border-[#DDD6C8] bg-[#FAF7F2] p-6"
              >
                <span className="font-serif text-2xl font-normal text-[#8C5A3C]">
                  {p.step}
                </span>
                <h3 className="mt-3 font-serif text-lg font-normal text-[#161614]">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5E5A51]">
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section aria-labelledby="landing-faq" className="mt-20 border-t border-[#DDD6C8] pt-16">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
            {t("Preguntas Frecuentes", "Frequently Asked Questions")}
          </p>
          <h2 id="landing-faq" className="mt-2 font-serif text-3xl font-normal text-[#161614]">
            {t("Dudas Habituales sobre este Servicio", "Common Questions About This Service")}
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {landing.faqs.map((item) => (
              <details
                key={item.q}
                className="group border border-[#DDD6C8] bg-[#FAF7F2] p-6 transition hover:border-[#161614]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-lg font-normal text-[#161614]">
                  <span>{item.q}</span>
                  <span className="text-sm text-[#8C5A3C] transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 text-sm leading-relaxed text-[#5E5A51]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Related Field Journal & Series */}
        {(SERVICE_RELATED_READING[rawLanding.slug] ?? []).length > 0 && (
          <aside
            aria-label={t("Cuaderno de campo y series relacionadas", "Related Field Journal & Series")}
            className="mt-16 border-t border-[#DDD6C8] pt-8"
          >
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
              {t("Cuaderno de Campo y Series Relacionadas", "Related Field Journal & Series")}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {(SERVICE_RELATED_READING[rawLanding.slug] ?? []).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex items-center border border-[#DDD6C8] bg-[#FAF7F2] px-4 py-2.5 text-xs font-medium text-[#161614] transition hover:border-[#161614] hover:text-[#8C5A3C]"
                >
                  {t(item.labelEs, item.labelEn)} →
                </Link>
              ))}
            </div>
          </aside>
        )}

        {/* Final CTA */}
        <section className="mt-20 border border-[#DDD6C8] bg-[#FAF7F2] p-10 text-center">
          <h2 className="font-serif text-3xl font-normal text-[#161614]">
            {t(
              "¿Planificamos tu próximo proyecto o cobertura?",
              "Planning an upcoming project or coverage?"
            )}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#5E5A51]">
            {t(
              "Indica las fechas, localización y alcance requerido.",
              "Let me know your dates, location, and required scope."
            )}{" "}
            {plazos.respuesta}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link
              href={landing.primaryCta.href}
              rel={landing.primaryCta.href.includes("?") ? "nofollow" : undefined}
              className="bg-[#161614] px-8 py-3.5 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
            >
              {landing.primaryCta.label}
            </Link>
            <Link
              href="/servicios"
              className="border border-[#D5CDBA] bg-white px-6 py-3.5 text-sm font-medium text-[#161614] transition hover:border-[#161614]"
            >
              {t("Ver todos los servicios", "View all services")}
            </Link>
          </div>
        </section>
      </Container>
    </div>
  );
}
