"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SITE_CONFIG } from "@/data/site-config";
import { WORKS } from "@/data/works";
import { CATEGORY_METADATA } from "@/types/photo";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";

const USAGE_TYPES = [
  {
    id: "Editorial y Prensa",
    labelEs: "Editorial y Prensa",
    labelEn: "Editorial & Press",
    priceFromEs: "Desde\u00A060\u00A0€",
    priceFromEn: "From\u00A0€60",
    formatEs: "TIFF 16-bit Sin Comprimir / JPEG Máxima Calidad · 300 DPI · Adobe RGB",
    formatEn: "Uncompressed 16-bit TIFF / Max-Quality JPEG · 300 DPI · Adobe RGB",
    rightsEs: "Derechos de reproducción no exclusivos para una edición o artículo editorial.",
    rightsEn: "Non-exclusive reproduction rights for a print/digital issue or editorial article.",
  },
  {
    id: "Campaña Digital y Web",
    labelEs: "Campaña Digital y Web",
    labelEn: "Digital & Web Campaign",
    priceFromEs: "Desde\u00A045\u00A0€",
    priceFromEn: "From\u00A0€45",
    formatEs: "TIFF 16-bit Máster + sRGB / WebP Alta Densidad · 6960 × 4640 px",
    formatEn: "16-bit Master TIFF + High-DPI sRGB / WebP · 6960 × 4640 px",
    rightsEs: "Uso en cabeceras corporativas, redes sociales y medios digitales.",
    rightsEn: "Usage across corporate headers, social media, and digital publications.",
  },
  {
    id: "Publicidad y Marca",
    labelEs: "Publicidad y Marca",
    labelEn: "Commercial & Advertising",
    priceFromEs: "Desde\u00A0150\u00A0€",
    priceFromEn: "From\u00A0€150",
    formatEs: "TIFF 16-bit Sin Comprimir · ProPhoto / Adobe RGB · Alta resolución",
    formatEn: "Uncompressed 16-bit TIFF · ProPhoto / Adobe RGB · High resolution",
    rightsEs: "Cesión comercial multiplataforma para campañas de marca y exterior.",
    rightsEn: "Multi-channel commercial license for brand campaigns and out-of-home display.",
  },
  {
    id: "Exclusividad Sectorial",
    labelEs: "Exclusividad Sectorial",
    labelEn: "Sector Exclusivity",
    priceFromEs: "Desde\u00A0350\u00A0€",
    priceFromEn: "From\u00A0€350",
    formatEs: "Archivo Máster RAW / TIFF 16-bit + Certificado de Exclusividad",
    formatEn: "Master RAW / 16-bit TIFF File + Exclusivity Certificate",
    rightsEs: "Bloqueo temporal de la obra para competidores del mismo sector.",
    rightsEn: "Timed exclusivity blocking competing usage within the same industry.",
  },
];

const TERRITORIES = [
  { id: "España (Nacional)", es: "España (Nacional)", en: "Spain (National)" },
  { id: "Unión Europea", es: "Unión Europea", en: "European Union" },
  { id: "Mundial", es: "Mundial", en: "Worldwide (incl. US)" },
];

const DURATIONS = [
  { id: "1 Año", es: "1 Año", en: "1 Year" },
  { id: "3 Años", es: "3 Años", en: "3 Years" },
  { id: "Perpetua (Proyecto Único)", es: "Perpetua (Proyecto Único)", en: "Perpetual (Single Project)" },
];

export default function LicenseConfigurator() {
  const { lang, t, href } = useLanguage();
  const router = useRouter();
  const [selectedWork, setSelectedWork] = useState<string>("_default");
  const [usage, setUsage] = useState(USAGE_TYPES[0].id);
  const [territoryId, setTerritoryId] = useState(TERRITORIES[1].id);
  const [durationId, setDurationId] = useState(DURATIONS[0].id);

  const selectedWorkObj = WORKS.find((w) => w.id === selectedWork);
  const isWorkOnIStock = Boolean(selectedWorkObj?.enIStock || selectedWorkObj?.getty);
  const availableUsages = isWorkOnIStock
    ? USAGE_TYPES.filter((u) => u.id !== "Exclusividad Sectorial")
    : USAGE_TYPES;
  const effectiveUsageId =
    isWorkOnIStock && usage === "Exclusividad Sectorial" ? USAGE_TYPES[0].id : usage;
  const currentUsage =
    availableUsages.find((u) => u.id === effectiveUsageId) ?? availableUsages[0];
  const currentTerritory =
    TERRITORIES.find((item) => item.id === territoryId) ?? TERRITORIES[1];
  const currentDuration =
    DURATIONS.find((item) => item.id === durationId) ?? DURATIONS[0];
  const selectedWorkDisplay = selectedWorkObj
    ? `${getLocalizedPhoto(selectedWorkObj, lang).title} (${selectedWorkObj.id})`
    : t("Por definir (Consulta general de archivo)", "To be defined (General archive inquiry)");

  const handleRequestLicense = () => {
    const usageLabel = lang === "en" ? currentUsage.labelEn : currentUsage.labelEs;
    const territoryLabel = lang === "en" ? currentTerritory.en : currentTerritory.es;
    const durationLabel = lang === "en" ? currentDuration.en : currentDuration.es;
    router.push(
      href(
        `/contact?motivo=licencia&obra=${encodeURIComponent(selectedWorkDisplay)}&uso=${encodeURIComponent(usageLabel)}&territorio=${encodeURIComponent(territoryLabel)}&duracion=${encodeURIComponent(durationLabel)}`
      )
    );
  };

  return (
    <section className="mt-16 border border-[#DDD6C8] bg-[#FAF7F2] p-6 sm:p-10">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DDD6C8] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
            {t("Para prensa y proyectos", "For press & editorial use")}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-normal text-[#161614]">
            {t("Calcula qué permiso necesitas", "Work out what license you need")}
          </h2>
        </div>
        <a
          href={SITE_CONFIG.social.getty}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-[#6B665D] underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#161614]"
        >
          {t("¿La quieres ya mismo estándar? En Getty / iStock ↗", "Need instant stock checkout? Getty / iStock ↗")}
        </a>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Controls (7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          <div>
            <label
              htmlFor="license-work-select"
              className="block text-xs font-medium uppercase tracking-[0.12em] text-[#6B665D]"
            >
              {t("00 · Qué foto te interesa", "00 · Which photograph")}
            </label>
            <select
              id="license-work-select"
              value={selectedWork}
              onChange={(e) => setSelectedWork(e.target.value)}
              className="mt-2 w-full border border-[#D5CDBA] bg-white px-4 py-3 text-sm text-[#161614] focus:border-[#8C5A3C] focus:outline-none"
            >
              <option value="_default">
                {t("Por definir (Consulta general de archivo)", "To be defined (General archive inquiry)")}
              </option>
              {WORKS.map((rawW) => {
                const w = getLocalizedPhoto(rawW, lang);
                const catTitle = lang === "en" ? CATEGORY_METADATA[w.category]?.titleEn : CATEGORY_METADATA[w.category]?.title;
                return (
                  <option key={w.id} value={w.id}>
                    {w.title} — {w.location ?? catTitle ?? w.category} ({w.year})
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B665D]">
              {t("01 · Modalidad de Uso", "01 · Usage Scope")}
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {availableUsages.map((u) => {
                const active = u.id === effectiveUsageId;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setUsage(u.id)}
                    className={`border p-3.5 text-left transition cursor-pointer ${
                      active
                        ? "border-[#161614] bg-white text-[#161614] shadow-sm"
                        : "border-[#D5CDBA] bg-[#FAF7F2] text-[#5E5A51] hover:border-[#8C5A3C]"
                    }`}
                  >
                    <p className="font-serif text-lg font-normal text-[#161614]">
                      {lang === "en" ? u.labelEn : u.labelEs}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#8C5A3C]">
                      {lang === "en" ? u.priceFromEn : u.priceFromEs}
                    </p>
                  </button>
                );
              })}
            </div>
            {isWorkOnIStock && (
              <p className="mt-2.5 border-l-2 border-[#8C5A3C]/60 bg-white px-3 py-2 text-xs leading-relaxed text-[#5E5A51]">
                {t(
                  "Esta obra también se distribuye en iStock: solo se ofrece bajo licencia no exclusiva (exclusividad sectorial no disponible).",
                  "This photograph is also distributed on iStock: only non-exclusive licensing is available (sector exclusivity is not offered)."
                )}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B665D]">
                {t("02 · Alcance Geográfico", "02 · Territory")}
              </p>
              <div className="mt-2.5 flex flex-col gap-2">
                {TERRITORIES.map((ter) => (
                  <button
                    key={ter.id}
                    type="button"
                    onClick={() => setTerritoryId(ter.id)}
                    className={`border px-3.5 py-2 text-left text-xs transition cursor-pointer ${
                      territoryId === ter.id
                        ? "border-[#161614] bg-white font-medium text-[#161614]"
                        : "border-[#D5CDBA] bg-[#FAF7F2] text-[#5E5A51] hover:text-[#161614]"
                    }`}
                  >
                    {lang === "en" ? ter.en : ter.es}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B665D]">
                {t("03 · Duración de la Cesión", "03 · License Duration")}
              </p>
              <div className="mt-2.5 flex flex-col gap-2">
                {DURATIONS.map((dur) => (
                  <button
                    key={dur.id}
                    type="button"
                    onClick={() => setDurationId(dur.id)}
                    className={`border px-3.5 py-2 text-left text-xs transition cursor-pointer ${
                      durationId === dur.id
                        ? "border-[#161614] bg-white font-medium text-[#161614]"
                        : "border-[#D5CDBA] bg-[#FAF7F2] text-[#5E5A51] hover:text-[#161614]"
                    }`}
                  >
                    {lang === "en" ? dur.en : dur.es}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Summary Output (5 cols) */}
        <div className="flex flex-col justify-between border border-[#DFD8CA] bg-white p-6 sm:p-8 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between border-b border-[#DDD6C8] pb-3 text-xs font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
              <span>{t("Resumen del archivo", "File summary")}</span>
              <span>TIFF 16-BIT MASTER</span>
            </div>

            <h3 className="mt-4 font-serif text-2xl font-normal text-[#161614]">
              {lang === "en" ? currentUsage.labelEn : currentUsage.labelEs}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5E5A51]">
              {lang === "en" ? currentUsage.rightsEn : currentUsage.rightsEs}
            </p>

            <div className="mt-5 space-y-2.5 border-t border-[#DDD6C8] pt-4 text-xs">
              <div>
                <span className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                  {t("Foto elegida", "Selected work")}
                </span>
                <span className="mt-0.5 block font-medium text-[#161614]">{selectedWorkDisplay}</span>
              </div>
              <div>
                <span className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                  {t("Precio orientativo", "Starting fee")}
                </span>
                <span className="mt-0.5 block font-semibold text-[#8C5A3C]">
                  {lang === "en" ? currentUsage.priceFromEn : currentUsage.priceFromEs}
                </span>
              </div>
              <div>
                <span className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                  {t("Qué te mando", "File delivered")}
                </span>
                <span className="mt-0.5 block font-medium text-[#161614]">
                  {lang === "en" ? currentUsage.formatEn : currentUsage.formatEs}
                </span>
              </div>
              <div className="flex justify-between pt-1">
                <div>
                  <span className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t("Dónde", "Where")}
                  </span>
                  <span className="mt-0.5 block font-medium text-[#161614]">
                    {lang === "en" ? currentTerritory.en : currentTerritory.es}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t("Tiempo", "Term")}
                  </span>
                  <span className="mt-0.5 block font-medium text-[#161614]">
                    {lang === "en" ? currentDuration.en : currentDuration.es}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-[#DDD6C8] pt-5">
            <button
              type="button"
              onClick={handleRequestLicense}
              className="w-full bg-[#161614] px-5 py-3 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] cursor-pointer"
            >
              {t("Pedir presupuesto para esta foto →", "Ask for a quote on this photo →")}
            </button>
            <a
              href={SITE_CONFIG.social.getty}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full border border-[#D5CDBA] bg-[#FAF7F2] px-5 py-2.5 text-center text-xs font-medium text-[#161614] transition hover:border-[#161614]"
            >
              {t("Licenciar en Getty Images / iStock ↗", "License on Getty Images / iStock ↗")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
