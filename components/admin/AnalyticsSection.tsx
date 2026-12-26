"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  CATEGORY_METADATA,
  PHOTO_CATEGORIES,
  type PhotoCategory,
} from "@/types/photo";
import { getAdminAuthHeaders } from "@/lib/admin-client";
import { setAuthorDeviceIgnored } from "@/lib/author-ignore";
import {
  BarChartIcon,
  ExternalLinkIcon,
  RefreshIcon,
  SearchIcon,
} from "./AdminIcons";

type AnalyticsRange = "today" | "7d" | "30d" | "90d" | "all";
type ChartMetricKey =
  | "pageviews"
  | "visitors"
  | "cardImpressions"
  | "workViews";
type WorkSortKey =
  | "totalViews"
  | "cardImpressions"
  | "workViews"
  | "printIntents"
  | "ctrPercent";

interface DailyAnalyticsPoint {
  date: string;
  pageviews: number;
  visitors: number;
  cardImpressions: number;
  workViews: number;
  printIntents: number;
  legacyPageviews: number;
  legacyVisitors: number;
  source: "jaral" | "vercel-legacy" | "hybrid" | "empty";
  isAuditSpike?: boolean;
  auditNote?: string;
}

interface WorkAnalyticsRow {
  id: string;
  slug: string;
  title: string;
  category: PhotoCategory;
  categoryTitle: string;
  image: string;
  prints: boolean;
  featured: boolean;
  cardImpressions: number;
  workViews: number;
  legacyViews: number;
  totalViews: number;
  printIntents: number;
  ctrPercent: number | null;
}

interface RankedMetricItem {
  key: string;
  label: string;
  count: number;
  liveCount: number;
  legacyCount: number;
}

interface CuratedSetAnalyticsRow {
  id: string;
  title: string;
  kind: "diptych" | "triptych";
  photoCount: number;
  defaultRoom: string;
  defaultRoomLabel: string;
  impressions: number;
  shares: number;
  adds: number;
  ctrPercent: number | null;
  images: string[];
}

interface MockupRoomAnalyticsRow {
  id: string;
  label: string;
  swatchColor: string;
  count: number;
}

interface AnalyticsReport {
  range: AnalyticsRange;
  startDate: string;
  endDate: string;
  generatedAt: string;
  storageMode: "redis" | "memory-ephemeral";
  kvConfigured: boolean;
  authorIgnoredCookie: boolean;
  includeBaseline: boolean;
  excludeAuditSpikes: boolean;
  summary: {
    totalPageviews: number;
    livePageviews: number;
    legacyPageviews: number;
    totalVisitors: number;
    liveVisitors: number;
    legacyVisitors: number;
    cardImpressions: number;
    workViews: number;
    printIntents: number;
    setImpressions: number;
    setAdds: number;
    wallShares: number;
    roomSwitches: number;
    langEs: number;
    langEn: number;
  };
  dailySeries: DailyAnalyticsPoint[];
  works: WorkAnalyticsRow[];
  curatedSets: CuratedSetAnalyticsRow[];
  mockupRooms: MockupRoomAnalyticsRow[];
  categories: Array<{
    category: PhotoCategory;
    title: string;
    cardImpressions: number;
    workViews: number;
    categoryPageviews: number;
    printIntents: number;
    workCount: number;
  }>;
  topPaths: RankedMetricItem[];
  countries: RankedMetricItem[];
  referrers: RankedMetricItem[];
  devices: {
    mobile: number;
    desktop: number;
    unknown: number;
  };
}

interface AnalyticsSectionProps {
  onToast?: (msg: string, isError?: boolean) => void;
}

const RANGE_OPTIONS: Array<{ id: AnalyticsRange; label: string }> = [
  { id: "today", label: "Hoy" },
  { id: "7d", label: "7 días" },
  { id: "30d", label: "30 días" },
  { id: "90d", label: "90 días" },
  { id: "all", label: "Histórico" },
];

const CHART_METRIC_OPTIONS: Array<{ id: ChartMetricKey; label: string }> = [
  { id: "pageviews", label: "Páginas vistas" },
  { id: "visitors", label: "Visitantes" },
  { id: "cardImpressions", label: "Impresiones galería" },
  { id: "workViews", label: "Fichas abiertas" },
];

function formatNumber(n: number): string {
  return new Intl.NumberFormat("es-ES").format(Math.round(n));
}

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

function getSourceLabel(source: DailyAnalyticsPoint["source"]): string {
  if (source === "hybrid") return "Medición JARAL + Histórico Vercel";
  if (source === "jaral") return "Medición JARAL en vivo";
  if (source === "vercel-legacy") return "Histórico Vercel Analytics";
  return "Sin tráfico registrado";
}

function getBarColorClass(point: DailyAnalyticsPoint): string {
  if (point.isAuditSpike) return "bg-amber-500/85 hover:bg-amber-600";
  if (point.source === "jaral") return "bg-[#8C5A3C] hover:bg-[#73482E]";
  if (point.source === "hybrid") return "bg-emerald-600/85 hover:bg-emerald-700";
  if (point.source === "vercel-legacy") return "bg-sky-600/75 hover:bg-sky-700";
  return "bg-[#EAE4D8]";
}

export default function AnalyticsSection({ onToast }: AnalyticsSectionProps) {
  const [range, setRange] = useState<AnalyticsRange>("30d");
  const [includeBaseline, setIncludeBaseline] = useState(true);
  const [excludeAuditSpikes, setExcludeAuditSpikes] = useState(true);
  const [chartMetric, setChartMetric] = useState<ChartMetricKey>("pageviews");

  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingAuthor, setTogglingAuthor] = useState(false);

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [workSearch, setWorkSearch] = useState("");
  const [workCategory, setWorkCategory] = useState<PhotoCategory | "all">("all");
  const [workSort, setWorkSort] = useState<WorkSortKey>("totalViews");
  const [showZeroWorks, setShowZeroWorks] = useState(true);
  const [showAllWorks, setShowAllWorks] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const qs = new URLSearchParams({
      range,
      baseline: includeBaseline ? "1" : "0",
      clean: excludeAuditSpikes ? "1" : "0",
    });

    fetch(`/api/admin/analytics?${qs.toString()}`, {
      headers: getAdminAuthHeaders(),
      cache: "no-store",
      credentials: "same-origin",
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => null)) as {
          ok?: boolean;
          error?: string;
          report?: AnalyticsReport;
        } | null;

        if (controller.signal.aborted) return;

        if (!res.ok || !data?.ok || !data.report) {
          throw new Error(data?.error || "No se pudo cargar la analítica.");
        }

        const nextReport = data.report;
        setReport(nextReport);
        setError(null);
        setSelectedDate((prev) => {
          if (prev && nextReport.dailySeries.some((d) => d.date === prev)) {
            return prev;
          }
          const lastWithData = [...nextReport.dailySeries]
            .reverse()
            .find((d) => d.pageviews > 0 || d.cardImpressions > 0 || d.workViews > 0);
          return (
            lastWithData?.date ??
            nextReport.dailySeries[nextReport.dailySeries.length - 1]?.date ??
            null
          );
        });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        const msg =
          err instanceof Error ? err.message : "Error cargando estadísticas.";
        setError(msg);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [range, includeBaseline, excludeAuditSpikes, reloadTick]);

  const handleRangeChange = (nextRange: AnalyticsRange) => {
    setLoading(true);
    setError(null);
    setRange(nextRange);
  };

  const handleRefresh = () => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  };

  const handleToggleAuditSpikes = () => {
    setLoading(true);
    setError(null);
    setExcludeAuditSpikes((v) => !v);
  };

  const handleToggleBaseline = () => {
    setLoading(true);
    setError(null);
    setIncludeBaseline((v) => !v);
  };

  const handleToggleAuthorIgnore = async () => {
    if (!report || togglingAuthor) return;
    const nextEnabled = !report.authorIgnoredCookie;
    setTogglingAuthor(true);
    try {
      const res = await fetch("/api/admin/analytics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAdminAuthHeaders(),
        },
        credentials: "same-origin",
        body: JSON.stringify({
          action: "set-author-ignore",
          enabled: nextEnabled,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        authorIgnoredCookie?: boolean;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || "No se pudo guardar la preferencia.");
      }

      setAuthorDeviceIgnored(nextEnabled);

      setReport((prev) =>
        prev ? { ...prev, authorIgnoredCookie: Boolean(data.authorIgnoredCookie) } : prev
      );
      onToast?.(
        nextEnabled
          ? "Este navegador ya no sumará visitas (Admin, Vercel ni GA4/Clarity) aunque cierres sesión."
          : "Este navegador volverá a contar si cierras sesión del Admin."
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Error actualizando dispositivo.";
      onToast?.(msg, true);
    } finally {
      setTogglingAuthor(false);
    }
  };

  const chartStats = useMemo(() => {
    const series = report?.dailySeries ?? [];
    const maxVal = series.reduce(
      (max, point) => Math.max(max, point[chartMetric]),
      0
    );
    const activePoint =
      series.find((point) => point.date === selectedDate) ??
      series[series.length - 1] ??
      null;
    return { series, maxVal: Math.max(1, maxVal), activePoint };
  }, [report, chartMetric, selectedDate]);

  const filteredWorks = useMemo(() => {
    if (!report) return [];
    const needle = workSearch.trim().toLowerCase();

    const list = report.works.filter((row) => {
      if (workCategory !== "all" && row.category !== workCategory) return false;
      if (
        !showZeroWorks &&
        row.totalViews === 0 &&
        row.cardImpressions === 0 &&
        row.printIntents === 0
      ) {
        return false;
      }
      if (
        needle &&
        !row.title.toLowerCase().includes(needle) &&
        !row.slug.toLowerCase().includes(needle)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (workSort === "ctrPercent") {
        const diff = (b.ctrPercent ?? -1) - (a.ctrPercent ?? -1);
        if (diff !== 0) return diff;
      } else {
        const diff = b[workSort] - a[workSort];
        if (diff !== 0) return diff;
      }
      const totalDiff = b.totalViews - a.totalViews;
      if (totalDiff !== 0) return totalDiff;
      return b.cardImpressions - a.cardImpressions;
    });
  }, [report, workSearch, workCategory, workSort, showZeroWorks]);

  const displayedWorks = showAllWorks ? filteredWorks : filteredWorks.slice(0, 25);

  const globalCtrLabel = useMemo(() => {
    if (!report || report.summary.cardImpressions === 0) return "—";
    return `${(
      (report.summary.workViews / report.summary.cardImpressions) *
      100
    ).toFixed(1)}%`;
  }, [report]);

  const deviceTotal = report
    ? report.devices.mobile + report.devices.desktop + report.devices.unknown
    : 0;
  const langTotal = report
    ? report.summary.langEs + report.summary.langEn
    : 0;

  return (
    <section
      aria-label="Estadísticas de visitas e impresiones"
      className="space-y-5"
    >
      {/* Cabecera y selector de periodo */}
      <div className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#8C5A3C]/30 bg-[#8C5A3C]/10 text-[#8C5A3C]">
                <BarChartIcon className="h-4 w-4" />
              </span>
              <h2 className="font-serif text-xl sm:text-2xl text-[#161614]">
                Estadísticas reales e impresiones
              </h2>
            </div>
            <p className="mt-1.5 text-xs sm:text-sm text-[#5E5A51]">
              {report
                ? `Periodo ${report.startDate} → ${report.endDate} · Sin bots, sin prefetch de Next.js ni tus propias visitas de administrador.`
                : "Cargando histórico y métricas reales por obra..."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleRangeChange(opt.id)}
                className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                  range === opt.id
                    ? "bg-[#161614] text-[#FAF7F2] font-semibold"
                    : "border border-[#DDD6C8] bg-[#FFFFFF] text-[#5E5A51] hover:text-[#FAF7F2]"
                }`}
              >
                {opt.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              aria-label="Actualizar estadísticas"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] px-3 py-2 text-xs text-[#8C5A3C] hover:border-[#8C5A3C]/50 disabled:opacity-50 cursor-pointer"
            >
              <RefreshIcon className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Actualizar</span>
            </button>
          </div>
        </div>

        {/* Estado del almacén + filtros de fiabilidad */}
        {report && (
          <div className="mt-4 flex flex-col gap-3 border-t border-[#DDD6C8] pt-4">
            {report.kvConfigured ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                <span>
                  Base histórica persistente conectada (Upstash Redis). Todos los días nuevos quedan guardados sin límite de 30 días.
                </span>
                <span className="font-mono text-[11px] text-emerald-800">
                  MODO: REDIS
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs text-amber-900">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="font-semibold text-amber-900">
                    Conteo en vivo en memoria temporal (histórico inicial ya asegurado)
                  </strong>
                  <span className="font-mono text-[11px] text-amber-900">
                    SIN REDIS CONECTADO
                  </span>
                </div>
                <p className="leading-relaxed text-amber-900">
                  El histórico recuperado (20 nov – 15 dic) está guardado en código de forma permanente, pero las vistas nuevas de hoy se almacenan en memoria del servidor hasta conectar Upstash Redis Free ($0/mes) en Vercel.
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleToggleAuthorIgnore()}
                disabled={togglingAuthor}
                className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  report.authorIgnoredCookie
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-[#D5CDBA] bg-[#FFFFFF] text-[#161614] hover:border-[#8C5A3C]/50"
                }`}
              >
                {report.authorIgnoredCookie
                  ? "Este navegador excluido (autor)"
                  : "No contar este dispositivo"}
              </button>

              <button
                type="button"
                onClick={() => {
                  const link = `${window.location.origin}/?jaral_ignore=1`;
                  void navigator.clipboard
                    ?.writeText(link)
                    .then(() =>
                      onToast?.("Enlace 1-clic copiado: ábrelo una vez en tu móvil u otro navegador.")
                    )
                    .catch(() => onToast?.(`Abre en tu móvil: ${link}`));
                }}
                className="min-h-[38px] rounded-xl border border-[#D5CDBA] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#161614] transition hover:border-[#8C5A3C]/50 cursor-pointer"
              >
                Copiar enlace exclusión móvil
              </button>

              <button
                type="button"
                onClick={handleToggleAuditSpikes}
                className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  excludeAuditSpikes
                    ? "border-[#8C5A3C]/45 bg-[#8C5A3C]/15 text-[#73482E]"
                    : "border-[#D5CDBA] bg-[#FFFFFF] text-[#5E5A51]"
                }`}
              >
                {excludeAuditSpikes
                  ? "Picos de auditoría/test filtrados"
                  : "Mostrando días de auditoría/test"}
              </button>

              <button
                type="button"
                onClick={handleToggleBaseline}
                className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  includeBaseline
                    ? "border-sky-300 bg-sky-50 text-sky-800"
                    : "border-[#D5CDBA] bg-[#FFFFFF] text-[#5E5A51]"
                }`}
              >
                {includeBaseline
                  ? "Incluye histórico Nov–Dic"
                  : "Solo medición propia JARAL"}
              </button>

              <span className="ml-auto hidden sm:inline font-mono text-[11px] text-[#6B665D]">
                Filtros activos: bots · prefetch · admin · previews · dedup 30m
              </span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {report && (
        <>
          {/* 4 Tarjetas KPI principales */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#5E5A51]">
                Visitantes reales
              </span>
              <p className="mt-1.5 font-serif text-3xl text-[#161614]">
                {formatNumber(report.summary.totalVisitors)}
              </p>
              <p className="mt-1 text-[11px] text-[#5E5A51]">
                {formatNumber(report.summary.liveVisitors)} en vivo ·{" "}
                {formatNumber(report.summary.legacyVisitors)} histórico
              </p>
            </div>

            <div className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#5E5A51]">
                Páginas vistas
              </span>
              <p className="mt-1.5 font-serif text-3xl text-[#161614]">
                {formatNumber(report.summary.totalPageviews)}
              </p>
              <p className="mt-1 text-[11px] text-[#5E5A51]">
                ES {formatNumber(report.summary.langEs)} · EN{" "}
                {formatNumber(report.summary.langEn)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#8C5A3C]/30 bg-[#FFFFFF] p-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#8C5A3C]">
                Impresiones de obras
              </span>
              <p className="mt-1.5 font-serif text-3xl text-[#161614]">
                {formatNumber(report.summary.cardImpressions)}
              </p>
              <p className="mt-1 text-[11px] text-[#8C5A3C]">
                {formatNumber(report.summary.workViews)} fichas abiertas
              </p>
            </div>

            <div className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#5E5A51]">
                Intención de copia
              </span>
              <p className="mt-1.5 font-serif text-3xl text-[#161614]">
                {formatNumber(report.summary.printIntents)}
              </p>
              <p className="mt-1 text-[11px] text-[#5E5A51]">
                CTR galería → ficha: {globalCtrLabel}
              </p>
            </div>
          </div>

          {/* Gráfico histórico diario */}
          <div className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-serif text-lg text-[#161614]">
                  Evolución histórica diaria
                </h3>
                <p className="text-xs text-[#5E5A51]">
                  Toca cualquier barra para inspeccionar el desglose exacto del día
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CHART_METRIC_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setChartMetric(opt.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs transition cursor-pointer ${
                      chartMetric === opt.id
                        ? "bg-[#161614] text-[#FAF7F2] font-semibold"
                        : "border border-[#DDD6C8] bg-[#FFFFFF] text-[#5E5A51] hover:text-[#FAF7F2]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Inspector del día seleccionado */}
            {chartStats.activePoint && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDD6C8] bg-[#F4F0E8] px-3.5 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-[#161614]">
                    {chartStats.activePoint.date}
                  </span>
                  <span className="rounded-md border border-[#DDD6C8] bg-[#FFFFFF] px-2 py-0.5 text-[11px] text-[#5E5A51]">
                    {getSourceLabel(chartStats.activePoint.source)}
                  </span>
                  {chartStats.activePoint.isAuditSpike &&
                    chartStats.activePoint.auditNote && (
                      <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] text-amber-900">
                        {chartStats.activePoint.auditNote}
                      </span>
                    )}
                </div>
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#161614]">
                  <span>Vis: {formatNumber(chartStats.activePoint.visitors)}</span>
                  <span>Págs: {formatNumber(chartStats.activePoint.pageviews)}</span>
                  <span className="text-[#8C5A3C]">
                    Impr: {formatNumber(chartStats.activePoint.cardImpressions)}
                  </span>
                  <span>Fichas: {formatNumber(chartStats.activePoint.workViews)}</span>
                  <span>Prints: {formatNumber(chartStats.activePoint.printIntents)}</span>
                </div>
              </div>
            )}

            {/* Barras diarias */}
            <div className="mt-4 overflow-x-auto pb-2">
              <div
                className="flex h-44 items-end gap-1.5 border-b border-[#DDD6C8] px-1 pt-4"
                style={{
                  minWidth: `${Math.max(chartStats.series.length * 18, 280)}px`,
                }}
              >
                {chartStats.series.map((point) => {
                  const val = point[chartMetric];
                  const pct =
                    val > 0
                      ? Math.max(4, Math.round((val / chartStats.maxVal) * 100))
                      : 2;
                  const isSelected = chartStats.activePoint?.date === point.date;

                  return (
                    <button
                      key={point.date}
                      type="button"
                      onClick={() => setSelectedDate(point.date)}
                      onMouseEnter={() => setSelectedDate(point.date)}
                      aria-label={`${point.date}: ${val}`}
                      className={`group relative flex h-full flex-1 flex-col items-center justify-end cursor-pointer ${
                        isSelected ? "opacity-100" : "opacity-85 hover:opacity-100"
                      }`}
                    >
                      <div
                        className={`w-full max-w-[26px] rounded-t-md transition-all ${getBarColorClass(
                          point
                        )} ${isSelected ? "ring-2 ring-[#161614]/60" : ""}`}
                        style={{ height: `${pct}%` }}
                      />
                    </button>
                  );
                })}
              </div>
              <div
                className="mt-1.5 flex gap-1.5 px-1 font-mono text-[10px] text-[#6B665D]"
                style={{
                  minWidth: `${Math.max(chartStats.series.length * 18, 280)}px`,
                }}
              >
                {chartStats.series.map((point, idx) => {
                  const showLabel =
                    chartStats.series.length <= 14 ||
                    idx === 0 ||
                    idx === chartStats.series.length - 1 ||
                    idx % Math.ceil(chartStats.series.length / 8) === 0;
                  return (
                    <span
                      key={point.date}
                      className="flex-1 truncate text-center"
                    >
                      {showLabel ? formatShortDate(point.date) : ""}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#5E5A51]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#8C5A3C]" />
                Medición propia JARAL
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-600/80" />
                Histórico Vercel Analytics
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600/85" />
                Combinado
              </span>
              {!excludeAuditSpikes && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-amber-500/85" />
                  Pico de auditoría/pruebas
                </span>
              )}
            </div>
          </div>

          {/* Ranking completo por obra */}
          <div className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4 sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="font-serif text-lg text-[#161614]">
                  Qué obras se ven más ({filteredWorks.length})
                </h3>
                <p className="text-xs text-[#5E5A51]">
                  Impresiones reales en pantalla (≥55% visible ≥0,65s), fichas abiertas e interés de copia
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:flex-initial">
                  <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B665D]" />
                  <input
                    type="search"
                    value={workSearch}
                    onChange={(e) => setWorkSearch(e.target.value)}
                    placeholder="Buscar obra o slug..."
                    className="min-h-[38px] w-full sm:w-48 rounded-xl border border-[#DDD6C8] bg-[#F4F0E8] pl-9 pr-3 text-xs text-[#161614] placeholder:text-[#6B665D] focus:border-[#8C5A3C] focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Filtrar por categoría"
                  value={workCategory}
                  onChange={(e) =>
                    setWorkCategory(e.target.value as PhotoCategory | "all")
                  }
                  className="min-h-[38px] rounded-xl border border-[#DDD6C8] bg-[#F4F0E8] px-3 text-xs text-[#161614] focus:border-[#8C5A3C] focus:outline-none"
                >
                  <option value="all">Todas las categorías</option>
                  {PHOTO_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_METADATA[cat].title}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Ordenar ranking de obras"
                  value={workSort}
                  onChange={(e) => setWorkSort(e.target.value as WorkSortKey)}
                  className="min-h-[38px] rounded-xl border border-[#DDD6C8] bg-[#F4F0E8] px-3 text-xs text-[#161614] focus:border-[#8C5A3C] focus:outline-none"
                >
                  <option value="totalViews">Orden: Total aperturas</option>
                  <option value="cardImpressions">Orden: Impresiones galería</option>
                  <option value="workViews">Orden: Fichas en vivo</option>
                  <option value="printIntents">Orden: Intención print</option>
                  <option value="ctrPercent">Orden: Mayor CTR %</option>
                </select>

                <button
                  type="button"
                  onClick={() => setShowZeroWorks((v) => !v)}
                  className={`min-h-[38px] rounded-xl border px-3 text-xs transition cursor-pointer ${
                    showZeroWorks
                      ? "border-[#DDD6C8] bg-[#FFFFFF] text-[#5E5A51]"
                      : "border-[#8C5A3C]/45 bg-[#8C5A3C]/15 text-[#73482E]"
                  }`}
                >
                  {showZeroWorks ? "Incluye sin vistas (0)" : "Solo con actividad"}
                </button>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DDD6C8] font-mono text-[10px] uppercase tracking-wider text-[#5E5A51]">
                    <th className="py-2.5 pr-3">#</th>
                    <th className="py-2.5 pr-3">Obra</th>
                    <th className="py-2.5 px-3 text-right">Impresiones galería</th>
                    <th className="py-2.5 px-3 text-right">Fichas abiertas</th>
                    <th className="py-2.5 px-3 text-right">CTR %</th>
                    <th className="py-2.5 pl-3 text-right">Intención Print</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#FFFFFF]">
                  {displayedWorks.map((row, idx) => (
                    <tr
                      key={row.id}
                      className="transition hover:bg-[#FFFFFF]/70"
                    >
                      <td className="py-2.5 pr-3 font-mono text-[#6B665D]">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-11 flex-shrink-0 overflow-hidden rounded-lg border border-[#DDD6C8] bg-[#F4F0E8]">
                            <Image
                              src={row.image}
                              alt={row.title}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate font-medium text-[#161614] max-w-[240px]">
                                {row.title}
                              </span>
                              {row.prints && (
                                <span className="rounded border border-[#8C5A3C]/35 bg-[#8C5A3C]/10 px-1.5 py-0.5 font-mono text-[9px] text-[#8C5A3C]">
                                  PRINT
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#5E5A51]">
                              <span>{row.categoryTitle}</span>
                              <span>·</span>
                              <a
                                href={`/portfolio/${row.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[#5E5A51] hover:text-[#8C5A3C]"
                              >
                                <span>/{row.slug}</span>
                                <ExternalLinkIcon className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[#161614]">
                        {formatNumber(row.cardImpressions)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[#161614]">
                        <span>{formatNumber(row.totalViews)}</span>
                        {row.legacyViews > 0 && (
                          <span className="ml-1.5 text-[10px] text-sky-800">
                            ({row.workViews} + {row.legacyViews} hist)
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-[#5E5A51]">
                        {row.ctrPercent !== null
                          ? `${row.ctrPercent.toFixed(1)}%`
                          : "—"}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono font-semibold text-[#8C5A3C]">
                        {formatNumber(row.printIntents)}
                      </td>
                    </tr>
                  ))}
                  {displayedWorks.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-8 text-center text-xs text-[#5E5A51]"
                      >
                        No hay obras que coincidan con ese filtro.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {filteredWorks.length > 25 && (
              <div className="mt-3 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllWorks((v) => !v)}
                  className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] px-4 py-2 text-xs text-[#8C5A3C] hover:border-[#8C5A3C]/50 cursor-pointer"
                >
                  {showAllWorks
                    ? "Mostrar top 25"
                    : `Ver todas las ${filteredWorks.length} obras`}
                </button>
              </div>
            )}
          </div>

          {/* Sets Curados (Dípticos y Trípticos), Salones y Compartidos */}
          <div className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-serif text-xl text-[#161614]">
                  Sets curados, salones del mockup y compartidos
                </h3>
                <p className="mt-0.5 text-xs text-[#5E5A51]">
                  Conversión por díptico/tríptico, estancia más probada y paredes enviadas por WhatsApp/descarga
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono">
                <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-wider text-[#5E5A51]">
                    Vistas sets
                  </span>
                  <span className="text-sm font-semibold text-[#161614]">
                    {formatNumber(report.summary.setImpressions)}
                  </span>
                </div>
                <div className="rounded-xl border border-[#8C5A3C]/30 bg-[#FFFFFF] px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-wider text-[#8C5A3C]">
                    Altas set −15%
                  </span>
                  <span className="text-sm font-semibold text-[#8C5A3C]">
                    {formatNumber(report.summary.setAdds)}
                  </span>
                </div>
                <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-wider text-[#5E5A51]">
                    Compartidos
                  </span>
                  <span className="text-sm font-semibold text-[#161614]">
                    {formatNumber(report.summary.wallShares)}
                  </span>
                </div>
                <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-wider text-[#5E5A51]">
                    Salones
                  </span>
                  <span className="text-sm font-semibold text-[#161614]">
                    {formatNumber(report.summary.roomSwitches)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="overflow-x-auto lg:col-span-8">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#DDD6C8] font-mono text-[10px] uppercase tracking-wider text-[#5E5A51]">
                      <th className="py-2 pr-3">Set curado</th>
                      <th className="py-2 px-2">Salón base</th>
                      <th className="py-2 px-2 text-right">Vistas</th>
                      <th className="py-2 px-2 text-right">Compartidos</th>
                      <th className="py-2 pl-2 text-right">Altas carrito</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#FFFFFF]">
                    {report.curatedSets.map((s) => (
                      <tr key={s.id} className="hover:bg-[#FFFFFF]/70">
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-2.5">
                            <div className="flex -space-x-1.5 flex-shrink-0">
                              {s.images.slice(0, 3).map((imgUrl, idx) => (
                                <div
                                  key={`${s.id}-${idx}`}
                                  className="relative h-9 w-7 overflow-hidden rounded border border-[#DDD6C8] bg-[#F4F0E8]"
                                >
                                  <Image
                                    src={imgUrl}
                                    alt={s.title}
                                    fill
                                    sizes="28px"
                                    className="object-cover"
                                  />
                                </div>
                              ))}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-[#161614] max-w-[240px]">
                                {s.title}
                              </p>
                              <p className="font-mono text-[10px] text-[#5E5A51]">
                                {s.kind === "triptych" ? "Trío" : "Díptico"} ({s.photoCount})
                                {s.ctrPercent !== null ? ` · Conv. ${s.ctrPercent.toFixed(1)}%` : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-[11px] text-[#5E5A51] whitespace-nowrap">
                          {s.defaultRoomLabel}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-[#161614]">
                          {formatNumber(s.impressions)}
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono text-[#5E5A51]">
                          {formatNumber(s.shares)}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-mono font-semibold text-[#8C5A3C]">
                          {formatNumber(s.adds)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Salones más probados */}
              <div className="rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] p-4 lg:col-span-4">
                <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#8C5A3C]">
                  Salones más probados
                </h4>
                <div className="mt-3 space-y-2.5">
                  {report.mockupRooms.map((rm) => {
                    const maxRoomCount = Math.max(
                      1,
                      ...report.mockupRooms.map((item) => item.count)
                    );
                    const pct = Math.max(4, Math.round((rm.count / maxRoomCount) * 100));
                    return (
                      <div key={rm.id}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-2 text-[#161614]">
                            <span
                              style={{ backgroundColor: rm.swatchColor }}
                              className="h-2.5 w-2.5 rounded-full ring-1 ring-white/25"
                            />
                            <span>{rm.label}</span>
                          </span>
                          <span className="font-mono text-[#5E5A51]">
                            {formatNumber(rm.count)}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#F4F0E8]">
                          <div
                            className="h-full rounded-full bg-[#8C5A3C]/75"
                            style={{ width: rm.count > 0 ? `${pct}%` : "0%" }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Desgloses inferiores: Categorías, Páginas, Países/Orígenes, Idioma/Dispositivos */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Categorías */}
            <div className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4 sm:p-5">
              <h3 className="font-serif text-lg text-[#161614]">
                Interés por colección
              </h3>
              <div className="mt-3 space-y-3">
                {report.categories.map((cat) => {
                  const maxCatViews = Math.max(
                    1,
                    ...report.categories.map(
                      (c) => c.workViews + c.categoryPageviews
                    )
                  );
                  const combined = cat.workViews + cat.categoryPageviews;
                  const pct = Math.round((combined / maxCatViews) * 100);

                  return (
                    <div key={cat.category} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#161614]">
                          {cat.title}{" "}
                          <span className="text-[11px] text-[#6B665D]">
                            ({cat.workCount})
                          </span>
                        </span>
                        <span className="font-mono text-[11px] text-[#5E5A51]">
                          {formatNumber(cat.cardImpressions)} impr ·{" "}
                          {formatNumber(cat.workViews)} fichas ·{" "}
                          {formatNumber(cat.categoryPageviews)} pág ·{" "}
                          <span className="text-[#8C5A3C]">
                            {formatNumber(cat.printIntents)} print
                          </span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#FFFFFF]">
                        <div
                          className="h-full rounded-full bg-[#8C5A3C]"
                          style={{ width: `${Math.max(pct, combined > 0 ? 4 : 0)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Páginas más vistas */}
            <div className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4 sm:p-5">
              <h3 className="font-serif text-lg text-[#161614]">
                Páginas más visitadas
              </h3>
              <div className="mt-3 space-y-2.5">
                {report.topPaths.slice(0, 10).map((item) => {
                  const maxPath = Math.max(
                    1,
                    ...report.topPaths.slice(0, 10).map((p) => p.count)
                  );
                  const pct = Math.round((item.count / maxPath) * 100);
                  return (
                    <div key={item.key} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate text-[#161614]" title={item.key}>
                          {item.label}
                        </span>
                        <span className="flex-shrink-0 font-mono text-[11px] text-[#161614]">
                          {formatNumber(item.count)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#FFFFFF]">
                        <div
                          className="h-full rounded-full bg-sky-600/80"
                          style={{ width: `${Math.max(pct, 4)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                {report.topPaths.length === 0 && (
                  <p className="text-xs text-[#5E5A51]">
                    Sin páginas registradas en este rango.
                  </p>
                )}
              </div>
            </div>

            {/* Países y Orígenes */}
            <div className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4 sm:p-5">
              <h3 className="font-serif text-lg text-[#161614]">
                Países y procedencia
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <h4 className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#5E5A51]">
                    Países principales
                  </h4>
                  <div className="space-y-2">
                    {report.countries.slice(0, 8).map((c) => (
                      <div
                        key={c.key}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="truncate text-[#161614]">{c.label}</span>
                        <span className="font-mono text-[#161614]">
                          {formatNumber(c.count)}
                        </span>
                      </div>
                    ))}
                    {report.countries.length === 0 && (
                      <p className="text-xs text-[#6B665D]">Sin datos aún</p>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#5E5A51]">
                    Orígenes / Referrers
                  </h4>
                  <div className="space-y-2">
                    {report.referrers.slice(0, 8).map((r) => (
                      <div
                        key={r.key}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="truncate text-[#161614]">{r.label}</span>
                        <span className="font-mono text-[#161614]">
                          {formatNumber(r.count)}
                        </span>
                      </div>
                    ))}
                    {report.referrers.length === 0 && (
                      <p className="text-xs text-[#6B665D]">Sin datos aún</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Idioma y Dispositivos */}
            <div className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4 sm:p-5">
              <h3 className="font-serif text-lg text-[#161614]">
                Idioma y dispositivos
              </h3>
              <div className="mt-4 space-y-5">
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#5E5A51]">Idioma de lectura</span>
                    <span className="font-mono text-[#161614]">
                      ES {formatNumber(report.summary.langEs)} · EN{" "}
                      {formatNumber(report.summary.langEn)}
                    </span>
                  </div>
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#FFFFFF]">
                    <div
                      className="bg-[#8C5A3C]"
                      style={{
                        width: `${
                          langTotal > 0
                            ? Math.round((report.summary.langEs / langTotal) * 100)
                            : 50
                        }%`,
                      }}
                    />
                    <div
                      className="bg-sky-400/75"
                      style={{
                        width: `${
                          langTotal > 0
                            ? Math.round((report.summary.langEn / langTotal) * 100)
                            : 50
                        }%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="text-[#5E5A51]">Dispositivo</span>
                    <span className="font-mono text-[#161614]">
                      Móvil {formatNumber(report.devices.mobile)} · Escritorio{" "}
                      {formatNumber(report.devices.desktop)}
                    </span>
                  </div>
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#FFFFFF]">
                    <div
                      className="bg-emerald-400/80"
                      style={{
                        width: `${
                          deviceTotal > 0
                            ? Math.round((report.devices.mobile / deviceTotal) * 100)
                            : 50
                        }%`,
                      }}
                    />
                    <div
                      className="bg-[#5E5A51]"
                      style={{
                        width: `${
                          deviceTotal > 0
                            ? Math.round((report.devices.desktop / deviceTotal) * 100)
                            : 50
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
