"use client";

import Image from "next/image";
import JaralEmblem from "@/components/ui/JaralEmblem";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import PrintDossierButton from "@/components/dossier/PrintDossierButton";
import {
  AndalusianCenefa,
  AndalusianPageBackdrop,
} from "@/components/ui/AndalusianMotif";
import {
  BASE_PRINT_FORMATS,
  PRINT_FORMAT_ORDER,
  formatPaperDimensions,
  type getFormatPriceRanges,
} from "@/data/formatos";
import { SITE_CONFIG } from "@/data/site-config";
import { formatApproxUsdRange, useUsdRate } from "@/lib/currency";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";
import { CATEGORY_METADATA, type Photo } from "@/types/photo";

interface DossierPageContentProps {
  plates: Photo[];
  priceRanges: ReturnType<typeof getFormatPriceRanges>;
}

export default function DossierPageContent({
  plates,
  priceRanges,
}: DossierPageContentProps) {
  const { lang, t } = useLanguage();
  const usdRate = useUsdRate(lang === "en");

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-36 pb-28 text-[#161614] print:bg-white print:pt-6 print:pb-6 print:text-neutral-900">
      <div className="print:hidden">
        <AndalusianPageBackdrop variant="sebka" />
      </div>

      <Container className="relative z-10 max-w-4xl">
        {/* Barra superior de descarga */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD6C8] pb-6 print:hidden">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
              {t("Edición Curatorial · Formato A4", "Curatorial Edition · A4 Format")}
            </p>
            <p className="mt-1 text-xs text-[#6B665D]">
              {t(
                "Listo para prensa, galerías, patrocinadores y estudios de arquitectura.",
                "Ready for press offices, galleries, sponsors, and architectural practices."
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <PrintDossierButton />
            <Link
              href="/contact"
              className="border border-[#D5CDBA] bg-[#FAF7F2] px-5 py-3 text-sm font-medium text-[#161614] transition hover:border-[#161614]"
            >
              {t("Contacto", "Contact")}
            </Link>
          </div>
        </div>

        {/* Documento Editorial del Dossier */}
        <article className="relative border border-[#DFD8CA] bg-white p-8 shadow-sm sm:p-14 print:border-neutral-300 print:bg-white print:p-6 print:shadow-none">

          {/* Portada del Dossier */}
          <header className="flex flex-col items-center text-center border-b border-[#DDD6C8] pb-10 print:border-neutral-300">
            <JaralEmblem
              label={t("Emblema JARAL — Javier Espinosa", "JARAL Emblem — Javier Espinosa")}
              className="h-14 w-14 text-[#161614]"
            />
            <p className="mt-5 text-xs font-medium uppercase tracking-[0.16em] text-[#8C5A3C] print:text-neutral-600">
              {t("Dossier de Marca y Prensa", "Brand & Press Dossier")}
            </p>

            <h1 className="mt-3 font-serif text-4xl sm:text-5xl font-normal tracking-[0.14em] uppercase text-[#161614] print:text-neutral-900">
              JARAL
            </h1>
            <p className="mt-2 font-serif italic text-xl text-[#8C5A3C] print:text-neutral-700">
              {t("Ediciones Fine Art · por Javier Espinosa", "Fine Art Editions · by Javier Espinosa")}
            </p>
            <p className="mt-4 text-xs text-[#6B665D] print:text-neutral-600">
              {t(
                "Natural de Despeñaperros (Sierra Morena, Jaén) · Residente en Tenerife · Envíos internacionales",
                "Born in Despeñaperros (Sierra Morena, Andalusia) · Living in Tenerife · Worldwide dispatch"
              )}
            </p>
          </header>

          {/* Declaración y Biografía */}
          <section className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-7 space-y-4">
              <h2 className="font-serif text-xl font-normal text-[#161614] print:text-neutral-800">
                {t("Enfoque y origen", "Approach & origin")}
              </h2>
              <blockquote className="border-l-2 border-[#8C5A3C] pl-4 font-serif italic text-base leading-relaxed text-[#34312C] print:text-neutral-900">
                {t(
                  "«La fotografía no tiene que demostrar constantemente lo impresionante que es el mundo. A veces basta con detenerse a observarlo.»",
                  '"Photography does not always need to prove how dramatic the world looks. Sometimes it is enough to stop and observe it."'
                )}
              </blockquote>
              <p className="text-sm leading-relaxed text-[#4E4A42] print:text-neutral-700">
                {t(
                  "JARAL reúne la obra personal de Javier Espinosa, fotógrafo nacido en Despeñaperros (Sierra Morena, Jaén) y afincado hoy en Tenerife. El proyecto toma el nombre de los montes de jara de mi infancia y recorre naturaleza, territorio, rally histórico, arquitectura y oficios trabajando únicamente con luz natural.",
                  "JARAL brings together the personal archive of Javier Espinosa, born in Despeñaperros (Sierra Morena, Andalusia) and currently living in Tenerife. Named after the wild rockrose slopes of Sierra Morena, the work spans wildlife, landscapes, historic rallies, architecture, and crafts using exclusively natural light."
                )}
              </p>
            </div>

            <div className="md:col-span-5 border-t border-[#DDD6C8] pt-6 md:border-t-0 md:border-l md:border-[#DDD6C8] md:pl-8 md:pt-0 space-y-4 print:border-neutral-300">
              <h2 className="font-serif text-xl font-normal text-[#161614] print:text-neutral-800">
                {t("Equipo y soporte", "Gear & print standard")}
              </h2>
              <ul className="space-y-2.5 text-xs text-[#4E4A42] print:text-neutral-800">
                <li>
                  <strong className="font-semibold text-[#161614] print:text-neutral-900">
                    {t("Cuerpo:", "Camera:")}
                  </strong>{" "}
                  {t("Canon EOS R7 (32,5 MP APS-C)", "Canon EOS R7 (32.5 MP APS-C)")}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614] print:text-neutral-900">
                    {t("Ópticas:", "Optics:")}
                  </strong>{" "}
                  {t(
                    "Sigma 150-600mm Contemporary · Canon RF-S 18-150mm · Fijos luminosos",
                    "Sigma 150-600mm Contemporary · Canon RF-S 18-150mm · Fast Primes"
                  )}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614] print:text-neutral-900">
                    Fine Art:
                  </strong>{" "}
                  {t(
                    "Papel Fine Art profesional de archivo",
                    "Professional archival Fine Art paper"
                  )}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614] print:text-neutral-900">
                    {t("Tiradas:", "Editions:")}
                  </strong>{" "}
                  {t(
                    "Ediciones limitadas y numeradas (12 a 30 ejemplares)",
                    "Numbered limited editions (12 to 30 copies)"
                  )}
                </li>
              </ul>
            </div>
          </section>

          <AndalusianCenefa
            variant="estrella"
            className="my-10 text-[#8C5A3C] print:opacity-40"
          />

          {/* Selección de Láminas del Dossier */}
          <section>
            <h2 className="font-serif text-xl font-normal text-[#161614] print:text-neutral-700">
              {t("Selección de obra representativa", "Representative Work Selection")}
            </h2>
            <div className="mt-5 columns-2 gap-4 sm:columns-3">
              {plates.map((raw) => {
                const photo = getLocalizedPhoto(raw, lang);
                const catMeta = CATEGORY_METADATA[photo.category];
                const catLabel = catMeta
                  ? lang === "en"
                    ? catMeta.titleEn
                    : catMeta.title
                  : photo.category;
                return (
                  <figure
                    key={photo.id}
                    className="mb-4 break-inside-avoid overflow-hidden print:bg-white"
                  >
                    <div className="relative w-full overflow-hidden border border-[#DFD8CA] bg-[#FAF7F2]">
                      <Image
                        src={photo.image}
                        alt={photo.alt}
                        width={raw.width}
                        height={raw.height}
                        sizes="(max-width: 640px) 50vw, 33vw"
                        quality={85}
                        className="block h-auto w-full"
                      />
                    </div>
                    <figcaption className="pt-2">
                      <p className="truncate font-serif text-xs text-[#161614] print:text-neutral-900">
                        {photo.title}
                      </p>
                      <p className="truncate text-[10px] text-[#6B665D] print:text-neutral-600">
                        {catLabel} · {photo.year}
                      </p>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>

          {/* Tarifas Orientativas Fine Art y Contacto */}
          <section className="mt-10 grid grid-cols-1 gap-6 border-t border-[#DDD6C8] pt-8 sm:grid-cols-2 print:border-neutral-300">
            <div>
              <h2 className="font-serif text-lg font-normal text-[#161614] print:text-neutral-700">
                {t("Formatos Fine Art", "Fine Art Collection Formats")}
              </h2>
              <ul className="mt-3 space-y-1.5 text-xs text-[#4E4A42] print:text-neutral-800">
                {PRINT_FORMAT_ORDER.map((id) => {
                  const spec = BASE_PRINT_FORMATS[id];
                  const range = priceRanges[id];
                  const edLabel =
                    range.editionMin === range.editionMax
                      ? String(range.editionMin)
                      : `${range.editionMin}–${range.editionMax}`;
                  const priceLabel =
                    lang === "en"
                      ? formatApproxUsdRange(range.min, range.max, usdRate)
                      : range.min === range.max
                      ? `${range.min} €`
                      : `${range.min} a ${range.max} €`;
                  return (
                    <li key={id}>
                      {lang === "en" ? spec.shortNameEn : spec.shortName} (
                      {formatPaperDimensions(spec.dimensions, lang)} · Ed. {edLabel}) — {priceLabel}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h2 className="font-serif text-lg font-normal text-[#161614] print:text-neutral-700">
                {t("Contacto directo", "Direct Contact")}
              </h2>
              <ul className="mt-3 space-y-1.5 text-xs text-[#4E4A42] print:text-neutral-800">
                <li>
                  {t("Email", "Email")}: {SITE_CONFIG.contactEmail}
                </li>
                <li>Web: {SITE_CONFIG.siteHost}</li>
                <li>
                  Instagram: @Javier.espinosa19 ({t("estudio", "studio")}) · @Javier.roots ({t("fauna", "wildlife")}) · Getty Images / iStock
                </li>
              </ul>
            </div>
          </section>
        </article>
      </Container>
    </div>
  );
}
