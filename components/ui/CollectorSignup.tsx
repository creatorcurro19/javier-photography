"use client";

import { useState } from "react";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import { AndalusianStarMark } from "@/components/ui/AndalusianMotif";
import { trackEvent } from "@/lib/analytics";
import { useLanguage } from "@/lib/i18n";

interface CollectorSignupProps {
  compact?: boolean;
}

const FREE_WALLPAPERS = [
  {
    id: "lynx",
    thumb: "/images/portfolio/fauna-naturaleza/mirada-del-lince-boreal.jpg",
    href: "/downloads/wallpapers/jaral-ojos-de-ambar-4k.jpg",
    fileName: "JARAL-Ojos-de-Ambar-4K.jpg",
    titleEs: "Ojos de Ámbar",
    titleEn: "Amber Eyes",
    formatEs: "4K Escritorio",
    formatEn: "4K Desktop",
  },
  {
    id: "teide",
    thumb: "/images/portfolio/paisajes-documental/cumbre-nevada-al-alba.jpg",
    href: "/downloads/wallpapers/jaral-alba-sobre-el-volcan-4k.jpg",
    fileName: "JARAL-Alba-sobre-el-Volcan-4K.jpg",
    titleEs: "Alba sobre el Volcán",
    titleEn: "Dawn over Teide",
    formatEs: "4K Escritorio",
    formatEn: "4K Desktop",
  },
  {
    id: "dunes",
    thumb: "/images/portfolio/paisajes-documental/dunas-en-el-crepusculo.jpg",
    href: "/downloads/wallpapers/jaral-dunas-crepusculo-mobile.jpg",
    fileName: "JARAL-Dunas-Crepusculo-Mobile.jpg",
    titleEs: "Dunas en el Crepúsculo",
    titleEn: "Dunes at Dusk",
    formatEs: "Retina Móvil",
    formatEn: "Mobile Retina",
  },
] as const;

export default function CollectorSignup({ compact = false }: CollectorSignupProps) {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const promoCode = process.env.NEXT_PUBLIC_WELCOME_PROMO_CODE?.trim() || "COLLECTOR10";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg(
        t("Introduce un correo electrónico válido.", "Please enter a valid email address.")
      );
      setStatus("error");
      return;
    }

    if (!consent) {
      setErrorMsg(
        t(
          "Debes aceptar la política de privacidad para suscribirte.",
          "Please accept the privacy policy to join."
        )
      );
      setStatus("error");
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          consent,
          lang,
          _gotcha: honeypot,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        trackEvent("newsletter_alta", { origen: compact ? "compact" : "section", idioma: lang });
        setStatus("success");
        setEmail("");
        return;
      }
      setErrorMsg(
        data?.error ||
          t(
            "No pudimos completar el alta ahora mismo. Inténtalo de nuevo en unos minutos.",
            "We couldn't complete your signup right now. Please try again in a moment."
          )
      );
      setStatus("error");
    } catch {
      setErrorMsg(
        t("Error de conexión. Inténtalo de nuevo.", "Connection error. Please try again.")
      );
      setStatus("error");
    }
  };

  return (
    <section
      aria-label={t("Círculo de Coleccionistas", "Collector's Circle")}
      className={
        compact
          ? "border-t border-[#DDD6C8] bg-[#FAF7F2] py-12 text-[#161614]"
          : "border-t border-[#DDD6C8] bg-[#FAF7F2] py-16 sm:py-20 text-[#161614]"
      }
    >
      <Container>
        <div className="pt-2">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <p className="mb-1.5 inline-flex items-center gap-2 text-xs font-medium text-[#8C5A3C]">
                <AndalusianStarMark className="h-2.5 w-2.5 text-[#8C5A3C]/70" />
                <span>{t("Correo, muy de vez en cuando", "Occasional notes")}</span>
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#161614] tracking-tight">
                {t(
                  "Cuando suba fotos nuevas te aviso",
                  "I'll email you when new prints go up"
                )}
              </h2>
              <p className="mt-2.5 max-w-md text-xs sm:text-sm font-light leading-relaxed text-[#5E5A51]">
                {isEn
                  ? "Only when a new series drops or an edition runs low. Signing up gets you 10% off your first print and three 4K wallpapers."
                  : "Solo escribo si saco serie nueva o alguna tirada corta. Al apuntarte te llevas un 10 % para tu primera copia y tres fondos en 4K."}
              </p>
            </div>

            <div className="lg:col-span-6">
              {status === "success" ? (
                <div className="border-l-2 border-[#8C5A3C] pl-5 space-y-4">
                  <div>
                    <p className="font-serif text-xl text-[#161614]">
                      {t(
                        "Ya los tienes",
                        "Here you go"
                      )}
                    </p>
                    {promoCode && (
                      <p className="mt-1.5 text-xs text-[#5E5A51]">
                        {t("Código para el 10 %:", "10% code:")}{" "}
                        <span className="ml-1 font-medium text-[#8C5A3C]">
                          {promoCode}
                        </span>
                      </p>
                    )}
                  </div>

                  {/* Descarga directa de los 3 fondos 4K */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-2">
                    {FREE_WALLPAPERS.map((wp) => (
                      <a
                        key={wp.id}
                        href={wp.href}
                        download={wp.fileName}
                        className="flex flex-col gap-0.5 border-t border-[#DDD6C8] pt-2.5 text-left transition hover:border-[#8C5A3C]"
                      >
                        <span className="font-serif text-base text-[#161614]">
                          {isEn ? wp.titleEn : wp.titleEs}
                        </span>
                        <span className="text-xs font-medium text-[#8C5A3C]">
                          ↓ {isEn ? wp.formatEn : wp.formatEs}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                  <input
                    type="text"
                    name="_gotcha"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                  />

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <label htmlFor="collector-email" className="sr-only">
                      {t("Tu correo electrónico", "Your email address")}
                    </label>
                    <input
                      id="collector-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={t("tu@correo.com", "Enter your email address")}
                      className="min-h-[46px] flex-1 border-b border-[#BFB7A9] bg-transparent px-1 py-2.5 text-sm text-[#161614] placeholder-[#8A8378] focus:border-[#8C5A3C] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="min-h-[46px] shrink-0 bg-[#161614] px-6 py-2.5 text-xs font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C] disabled:opacity-60 cursor-pointer"
                    >
                      {status === "loading"
                        ? t("Enviando...", "Unlocking...")
                        : t("Descargar 4K + 10 % →", "Unlock 4K + 10% →")}
                    </button>
                  </div>

                  {status === "error" && errorMsg && (
                    <p className="text-xs font-medium text-red-700">{errorMsg}</p>
                  )}

                  <div className="flex items-start gap-2.5 pt-1">
                    <input
                      id="collector-consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-3.5 w-3.5 accent-[#8C5A3C]"
                    />
                    <label htmlFor="collector-consent" className="text-xs font-light text-[#6B665D]">
                      {t("Acepto recibir avisos ocasionales de tiradas y la ", "No spam — only new limited editions & collector offers. I accept the ")}
                      <Link
                        href="/legal#privacidad"
                        className="font-medium text-[#161614] underline underline-offset-2 hover:text-[#8C5A3C]"
                      >
                        {t("Política de Privacidad", "Privacy Policy")}
                      </Link>
                      .
                    </label>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
