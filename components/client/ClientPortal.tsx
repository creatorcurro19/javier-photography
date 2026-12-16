"use client";

import { useState } from "react";
import Image from "next/image";
import JaralEmblem from "@/components/ui/JaralEmblem";
import type { UnlockedClientGallery } from "@/types/client-gallery";
import {
  AndalusianCenefa,
  AndalusianCornerOrnaments,
  AndalusianStarMark,
} from "@/components/ui/AndalusianMotif";
import LightboxModal from "@/components/ui/LightboxModal";
import TurnstileWidget from "@/components/ui/TurnstileWidget";
import { SITE_CONFIG } from "@/data/site-config";
import { trackEvent } from "@/lib/analytics";
import { useLanguage } from "@/lib/i18n";
import { getLocalizedPhoto } from "@/lib/i18n-works";

interface ClientPortalProps {
  initialCode?: string;
}

const DEMO_EN = {
  clientName: "Historic Rally Team · Sample Room",
  projectTitle: "Special Stage & Service Park Coverage",
  date: "2026 Season",
  location: "Tenerife · Canary Islands",
  note: "Private high-resolution selection for team review. Mark your preferred frames and press \"Submit Selection\" to receive calibrated master files (16-bit TIFF / 300 DPI JPEG).",
};

export default function ClientPortal({ initialCode = "" }: ClientPortalProps) {
  const { lang, t } = useLanguage();
  const [codeInput, setCodeInput] = useState(initialCode);
  const [unlocked, setUnlocked] = useState<UnlockedClientGallery | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [clientEmail, setClientEmail] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState(false);
  const [sendError, setSendError] = useState("");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const unlockWithCode = async (rawCode: string) => {
    const code = rawCode.trim();
    if (!code) return;
    setError("");
    setVerifying(true);
    try {
      const res = await fetch("/api/client-gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok || !data?.gallery) {
        setError(
          data?.error ??
            t(
              "Clave no reconocida. Verifica el código proporcionado por el estudio (o prueba «DEMO» para ver una muestra).",
              "Access code not recognized. Verify the studio code (or try \"DEMO\" to preview a sample)."
            )
        );
        return;
      }
      setUnlocked(data.gallery as UnlockedClientGallery);
      setFavorites([]);
      setSentOk(false);
      setSendError("");
      trackEvent("portal_cliente_acceso", { codigo: data.gallery.code });
    } catch {
      setError(
        t(
          "Error de conexión verificando la clave. Inténtalo de nuevo.",
          "Connection error while verifying the code. Please try again."
        )
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    await unlockWithCode(codeInput);
  };

  const toggleFavorite = (photoId: string) => {
    setFavorites((prev) =>
      prev.includes(photoId)
        ? prev.filter((id) => id !== photoId)
        : [...prev, photoId]
    );
  };

  const handleSendSelection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlocked || favorites.length === 0) return;
    setSending(true);
    setSendError("");

    const galleryPhotos = unlocked.photos;
    const selectedTitles = galleryPhotos
      .filter((p) => favorites.includes(p.id))
      .map((p, idx) => `${idx + 1}. ${p.title} (${p.slug})`)
      .join("\n");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: unlocked.clientName,
          email: clientEmail.trim(),
          motivo: "Selección Galería Privada",
          referencia: `${unlocked.projectTitle} [${unlocked.code}]`,
          mensaje: `Selección final de ${favorites.length} fotografías desde el Portal de Clientes:\n\n${selectedTitles}`,
          turnstileToken,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setSendError(
          data?.error ??
            t(
              `No se pudo enviar automáticamente. Escríbenos a ${SITE_CONFIG.contactEmail} con tu selección.`,
              `Could not send automatically. Email ${SITE_CONFIG.contactEmail} with your selection.`
            )
        );
        return;
      }
      trackEvent("portal_cliente_seleccion", {
        codigo: unlocked.code,
        cantidad: favorites.length,
      });
      setSentOk(true);
    } catch {
      setSendError(
        t(
          "Error de red al enviar la selección. Inténtalo de nuevo.",
          "Network error sending your selection. Please try again."
        )
      );
    } finally {
      setSending(false);
    }
  };

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-xl">
        <div className="relative border border-[#DFD8CA] bg-[#FAF7F2] p-8 sm:p-12 shadow-sm">
          <AndalusianCornerOrnaments className="text-[#8C5A3C]" />

          <div className="flex flex-col items-center text-center">
            <JaralEmblem
              label={t("Emblema JARAL", "JARAL Emblem")}
              className="h-12 w-12 text-[#161614]"
            />
            <div className="mt-5 flex items-center gap-2">
              <AndalusianStarMark className="h-3 w-3 text-[#8C5A3C]" />
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
                {t("Sala Privada de Entrega", "Private Client Delivery Room")}
              </p>
              <AndalusianStarMark className="h-3 w-3 text-[#8C5A3C]" />
            </div>

            <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-normal text-[#161614]">
              {t("Acceso Clientes", "Client Access")}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5E5A51]">
              {t(
                "Introduce la clave facilitada por Javier Espinosa para revisar tu reportaje privado, marcar tus fotografías favoritas y solicitar los archivos máster.",
                "Enter the access code provided by Javier Espinosa to review your private shoot gallery, mark favorites, and request master files."
              )}
            </p>
          </div>

          <form onSubmit={handleUnlock} className="mt-8 space-y-4">
            <div>
              <label
                htmlFor="client-code"
                className="block text-xs font-medium uppercase tracking-[0.12em] text-[#5E5A51] mb-2"
              >
                {t("Clave de Galería Privada", "Private Gallery Access Code")}
              </label>
              <input
                id="client-code"
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder={t("Ej. RALLY2026 o DEMO", "e.g. RALLY2026 or DEMO")}
                className="w-full border border-[#D5CDBA] bg-white px-4 py-3 font-mono text-sm uppercase tracking-[0.18em] text-[#161614] placeholder-[#8A8378] focus:border-[#8C5A3C] focus:outline-none"
                required
              />
            </div>

            {error && (
              <p className="border border-red-700/30 bg-red-50 px-4 py-2.5 text-xs text-red-900">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={verifying}
              className="w-full bg-[#161614] py-3.5 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] disabled:opacity-50 cursor-pointer"
            >
              {verifying
                ? t("Verificando clave...", "Verifying code...")
                : t("Desbloquear Sala Privada →", "Unlock Private Room →")}
            </button>

            <div className="pt-3 text-center">
              <button
                type="button"
                disabled={verifying}
                onClick={() => {
                  setCodeInput("DEMO");
                  void unlockWithCode("DEMO");
                }}
                className="text-xs font-medium text-[#8C5A3C] underline underline-offset-4 hover:text-[#161614] disabled:opacity-50 cursor-pointer"
              >
                {t("Ver galería de demostración (DEMO)", "Preview sample gallery (DEMO)")}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const galleryPhotos = unlocked.photos;
  const isDemoEn = lang === "en" && unlocked.code === "RALLY2026";
  const projectTitle = isDemoEn ? DEMO_EN.projectTitle : unlocked.projectTitle;
  const clientName = isDemoEn ? DEMO_EN.clientName : unlocked.clientName;
  const galleryLocation = isDemoEn ? DEMO_EN.location : unlocked.location;
  const galleryDate = isDemoEn ? DEMO_EN.date : unlocked.date;
  const galleryNote = isDemoEn ? DEMO_EN.note : unlocked.note;

  return (
    <div>
      {/* Cabecera de sala desbloqueada */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#DDD6C8] pb-8 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2.5">
            <AndalusianStarMark className="h-3.5 w-3.5 text-[#8C5A3C]" />
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
              {t(`Entrega Privada · Clave ${unlocked.code}`, `Private Delivery · Code ${unlocked.code}`)}
            </p>
          </div>
          <h1 className="mt-3 font-serif text-3xl sm:text-5xl font-normal text-[#161614]">
            {projectTitle}
          </h1>
          <p className="mt-2 text-xs font-medium text-[#6B665D]">
            {clientName} · {galleryLocation} · {galleryDate}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#5E5A51]">
            {galleryNote}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setUnlocked(null);
            setCodeInput("");
          }}
          className="self-start border border-[#D5CDBA] bg-[#FAF7F2] px-4 py-2 text-xs font-medium text-[#5E5A51] transition hover:border-[#161614] hover:text-[#161614] cursor-pointer"
        >
          {t("Salir de la Sala", "Exit Gallery")}
        </button>
      </div>

      <AndalusianCenefa variant="estrella" className="my-8 text-[#8C5A3C]" />

      {/* Cuadrícula de selección del cliente */}
      <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
        {galleryPhotos.map((rawPhoto, idx) => {
          const photo = getLocalizedPhoto(rawPhoto, lang);
          const isFav = favorites.includes(photo.id);
          return (
            <div
              key={photo.id}
              className={`group mb-6 break-inside-avoid overflow-hidden border bg-white p-2.5 transition ${
                isFav
                  ? "border-[#8C5A3C] shadow-md ring-1 ring-[#8C5A3C]"
                  : "border-[#DFD8CA] hover:border-[#161614]"
              }`}
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  setLightboxIndex(idx);
                  setLightboxOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setLightboxIndex(idx);
                    setLightboxOpen(true);
                  }
                }}
                className="relative w-full cursor-pointer overflow-hidden bg-[#F4F0E8]"
              >
                <Image
                  src={photo.image}
                  alt={photo.alt}
                  width={rawPhoto.width}
                  height={rawPhoto.height}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="block h-auto w-full transition duration-500 group-hover:scale-[1.03]"
                />
                {isFav && (
                  <span className="absolute top-3 right-3 bg-[#8C5A3C] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.08em] text-[#FAF7F2] shadow">
                    {t("★ Seleccionada", "★ Selected")}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 px-1 pb-1">
                <div className="min-w-0">
                  <p className="truncate font-serif text-base font-normal text-[#161614]">
                    {photo.title}
                  </p>
                  <p className="text-xs text-[#6B665D]">
                    {photo.camera} · {photo.focalLength}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFavorite(photo.id)}
                  className={`shrink-0 border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    isFav
                      ? "border-[#8C5A3C] bg-[#8C5A3C] text-[#FAF7F2]"
                      : "border-[#D5CDBA] bg-[#FAF7F2] text-[#161614] hover:border-[#161614]"
                  }`}
                >
                  {isFav ? t("✓ Elegida", "✓ Chosen") : t("+ Elegir", "+ Select")}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Barra de envío de selección final */}
      <div className="relative mt-14 border border-[#DDD6C8] bg-[#FAF7F2] p-6 sm:p-10">
        <AndalusianCornerOrnaments className="text-[#8C5A3C]" />
        {sentOk ? (
          <div className="text-center py-4">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
              {t("Selección Recibida", "Selection Received")}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-normal text-[#161614]">
              {t(
                `Hemos enviado tus ${favorites.length} fotografías elegidas al estudio`,
                `Your ${favorites.length} selected photographs have been sent to the studio`
              )}
            </h2>
            <p className="mt-2 text-xs text-[#5E5A51]">
              {t(
                "Javier preparará los archivos máster calibrados y te enviará el enlace de descarga directa.",
                "Javier will prepare your calibrated master files and send you a direct download link."
              )}
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSendSelection}
            className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
                {t(
                  `Resumen de Selección (${favorites.length} / ${unlocked.maxSelection})`,
                  `Selection Summary (${favorites.length} / ${unlocked.maxSelection})`
                )}
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-normal text-[#161614]">
                {t("Enviar selección final al fotógrafo", "Submit final selection to photographer")}
              </h2>
              <p className="mt-1 text-xs text-[#5E5A51]">
                {t(
                  "Marca las obras que deseas recibir en máxima resolución y confirma tu correo.",
                  "Mark the frames you wish to receive in full resolution and confirm your email."
                )}
              </p>
              {sendError && (
                <p className="mt-2 text-xs font-medium text-red-700">{sendError}</p>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder={t("Tu correo electrónico...", "Your email address...")}
                  className="border border-[#D5CDBA] bg-white px-4 py-3 text-sm text-[#161614] placeholder-[#8A8378] focus:border-[#8C5A3C] focus:outline-none sm:w-64"
                />
                <button
                  type="submit"
                  disabled={favorites.length === 0 || sending}
                  className="bg-[#161614] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  {sending
                    ? t("Enviando...", "Submitting...")
                    : t(`Enviar Selección (${favorites.length}) →`, `Submit Selection (${favorites.length}) →`)}
                </button>
              </div>
              <TurnstileWidget onToken={setTurnstileToken} lang={lang} />
            </div>
          </form>
        )}
      </div>

      <LightboxModal
        photos={galleryPhotos}
        currentIndex={lightboxIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
