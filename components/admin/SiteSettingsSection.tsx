"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import type { CuadernoPost, SiteSettings } from "@/data/site-config";
import type { AdminSectionTab } from "./AdminMobileTabBar";
import { BellIcon, BookOpenIcon, CheckIcon, UploadIcon } from "./AdminIcons";
import { processImageFileClient } from "./categoryEditorConfig";

interface SiteSettingsSectionProps {
  initialSettings: SiteSettings;
  posts: CuadernoPost[];
  isSaving: boolean;
  alertsReady: boolean | null;
  onOpenSection: (section: AdminSectionTab) => void;
  onSaveConfig: (
    settings: SiteSettings,
    posts: CuadernoPost[],
    portraitBase64?: string
  ) => Promise<void>;
}

const inputClass =
  "w-full rounded-xl border border-[#D5CDBA] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#161614] placeholder-[#6B665D] focus:border-[#8C5A3C] focus:outline-none";
const labelClass =
  "block text-[11px] font-mono uppercase tracking-wider text-[#5E5A51] mb-1.5";

export default function SiteSettingsSection({
  initialSettings,
  posts,
  isSaving,
  alertsReady,
  onOpenSection,
  onSaveConfig,
}: SiteSettingsSectionProps) {
  const [settings, setSettings] = useState<SiteSettings>({ ...initialSettings });
  const [portraitDataUrl, setPortraitDataUrl] = useState<string | null>(null);
  const [processingPortrait, setProcessingPortrait] = useState(false);
  const portraitInputRef = useRef<HTMLInputElement | null>(null);

  const setSetting = <K extends keyof SiteSettings>(
    key: K,
    val: SiteSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: val }));
  };

  const handlePortraitSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessingPortrait(true);
    try {
      const processed = await processImageFileClient(file);
      setPortraitDataUrl(processed.dataUrl);
      setSetting("showAuthorPortrait", true);
    } catch {
      // ignore
    } finally {
      setProcessingPortrait(false);
    }
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveConfig(settings, posts, portraitDataUrl ?? undefined);
  };

  const previewPortrait = portraitDataUrl || settings.authorPortraitUrl;

  return (
    <div className="space-y-5">
      {/* Accesos rápidos desde Ajustes (ideal en móvil para Avisos y Cuaderno) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onOpenSection("cuaderno")}
          className="flex items-center justify-between gap-3 rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4 text-left hover:border-[#8C5A3C]/50 transition cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-[#8C5A3C]/30 bg-[#8C5A3C]/10 text-[#8C5A3C]">
              <BookOpenIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#161614]">
                Cuaderno de Campo ({posts.length})
              </p>
              <p className="truncate text-xs text-[#5E5A51]">
                Escribir, traducir y publicar artículos SEO
              </p>
            </div>
          </div>
          <span className="flex-shrink-0 whitespace-nowrap font-mono text-xs text-[#8C5A3C]">Abrir →</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenSection("alerts")}
          className="flex items-center justify-between gap-3 rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-4 text-left hover:border-[#8C5A3C]/50 transition cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-[#D5CDBA] bg-[#FFFFFF] text-[#8C5A3C]">
              <BellIcon className="h-5 w-5" />
              {alertsReady === true && (
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400" />
              )}
              {alertsReady === false && (
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-600" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#161614]">
                App y Avisos Móvil
              </p>
              <p className="truncate text-xs text-[#5E5A51]">
                {alertsReady === true
                  ? "Notificaciones push activas"
                  : "Configurar avisos de pedidos en el móvil"}
              </p>
            </div>
          </div>
          <span className="flex-shrink-0 whitespace-nowrap font-mono text-xs text-[#8C5A3C]">Abrir →</span>
        </button>
      </div>

      <form onSubmit={handleSaveAll} className="space-y-5">
        {/* 1. CONTACTO, UBICACIÓN Y TARIFAS BASE */}
        <section className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-5 sm:p-6 space-y-4">
          <div className="border-b border-[#DDD6C8] pb-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#8C5A3C]">
              1 · Contacto, Redes y Tarifas Públicas
            </span>
            <h3 className="font-serif text-lg font-medium text-[#161614]">
              Datos visibles en tu web
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Email de contacto *</label>
              <input
                type="email"
                required
                value={settings.contactEmail}
                onChange={(e) => setSetting("contactEmail", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Teléfono / WhatsApp (vacío = oculto)
              </label>
              <input
                type="text"
                value={settings.whatsappNumber}
                onChange={(e) => setSetting("whatsappNumber", e.target.value)}
                placeholder="Ej. 34600000000 (o vacío para solo email)"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Instagram Estudio URL</label>
              <input
                type="url"
                value={settings.instagramUrl}
                onChange={(e) => setSetting("instagramUrl", e.target.value)}
                placeholder="https://www.instagram.com/Javier.espinosa19/"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Instagram Fauna URL (@Javier.roots)</label>
              <input
                type="url"
                value={settings.instagramFaunaUrl}
                onChange={(e) => setSetting("instagramFaunaUrl", e.target.value)}
                placeholder="https://www.instagram.com/Javier.roots/"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Ubicación pública (pie y contacto)
            </label>
            <input
              type="text"
              value={settings.locationLabel}
              onChange={(e) => setSetting("locationLabel", e.target.value)}
              placeholder="Puerto de la Cruz · Tenerife (Islas Canarias)"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            <div>
              <label className={labelClass}>Láminas «Desde €»</label>
              <input
                type="number"
                inputMode="numeric"
                value={settings.basePrintPrice}
                onChange={(e) =>
                  setSetting(
                    "basePrintPrice",
                    parseInt(e.target.value, 10) || 95
                  )
                }
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>Encargos «Desde €»</label>
              <input
                type="number"
                inputMode="numeric"
                value={settings.baseCommissionPrice}
                onChange={(e) =>
                  setSetting(
                    "baseCommissionPrice",
                    parseInt(e.target.value, 10) || 150
                  )
                }
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className={labelClass}>Licencias «Desde €»</label>
              <input
                type="number"
                inputMode="numeric"
                value={settings.baseLicensePrice}
                onChange={(e) =>
                  setSetting(
                    "baseLicensePrice",
                    parseInt(e.target.value, 10) || 45
                  )
                }
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>
        </section>

        {/* 2. FOTO DE RETRATO PARA "SOBRE MÍ" */}
        <section className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDD6C8] pb-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#8C5A3C]">
                2 · Retrato del Autor (Página «Sobre mí» e Inicio)
              </span>
              <h3 className="font-serif text-lg font-medium text-[#161614]">
                Tu fotografía de retrato
              </h3>
            </div>
            <label className="flex items-center gap-2.5 rounded-xl border border-[#DDD6C8] bg-[#FFFFFF] px-3.5 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showAuthorPortrait}
                onChange={(e) =>
                  setSetting("showAuthorPortrait", e.target.checked)
                }
                className="h-4 w-4 accent-[#8C5A3C]"
              />
              <span className="text-xs font-medium text-[#161614]">
                {settings.showAuthorPortrait
                  ? "Retrato activado en la web"
                  : "Retrato pospuesto (usando paisaje)"}
              </span>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative flex h-24 w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#D5CDBA] bg-[#F4F0E8] p-1">
                {previewPortrait && previewPortrait.startsWith("data:") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewPortrait}
                    alt="Retrato de Javier Espinosa"
                    className="max-h-full max-w-full h-auto w-auto object-contain"
                  />
                ) : (
                  <Image
                    src={previewPortrait || "/images/portfolio/hero/hero.jpg"}
                    alt="Retrato de Javier Espinosa"
                    width={120}
                    height={120}
                    sizes="96px"
                    className="max-h-full max-w-full h-auto w-auto object-contain"
                  />
                )}
              </div>
              <div className="text-xs text-[#5E5A51] space-y-1">
                <p className="font-medium text-[#161614]">
                  {portraitDataUrl
                    ? "Nuevo retrato listo para publicar"
                    : settings.showAuthorPortrait
                    ? "Mostrando tu retrato personalizado"
                    : "Actualmente oculto hasta que subas tu foto"}
                </p>
                <p>
                  Sube tu retrato desde el móvil u ordenador y se colocará automáticamente en «Sobre mí».
                </p>
              </div>
            </div>

            <div>
              <input
                ref={portraitInputRef}
                type="file"
                accept="image/*"
                onChange={handlePortraitSelect}
                className="hidden"
              />
              <button
                type="button"
                disabled={processingPortrait}
                onClick={() => portraitInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#8C5A3C]/40 bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#8C5A3C] hover:bg-[#161614] hover:text-[#FAF7F2] transition cursor-pointer"
              >
                <UploadIcon className="h-4 w-4" />
                <span>
                  {processingPortrait
                    ? "Procesando…"
                    : "Subir foto de retrato"}
                </span>
              </button>
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving || processingPortrait}
            className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#161614] hover:bg-[#8C5A3C] px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#FAF7F2] shadow-xl transition hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            <CheckIcon className="h-5 w-5 text-[#161614]" />
            <span>
              {isSaving
                ? "Guardando ajustes…"
                : "Guardar y publicar ajustes"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
