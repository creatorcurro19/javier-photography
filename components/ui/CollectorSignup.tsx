"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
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
          ? "border-t border-white/[0.08] bg-[#101114] py-12"
          : "border-t border-white/[0.08] bg-[#0B0C0E] py-14 sm:py-20"
      }
    >
      <Container>
        <div className="relative overflow-hidden rounded-xl border border-[#C5A880]/25 bg-[#141519] px-6 py-9 sm:px-10 sm:py-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#C5A880]">
                {t(
                  "JARAL · Círculo de Coleccionistas",
                  "JARAL · Collector's Circle"
                )}
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-light text-[#F7F4EE] tracking-tight">
                {t(
                  "Descarga gratis 3 fondos 4K firmados + 10 % en tu primera obra",
                  "Get 3 free 4K JARAL wallpapers + 10% off your first print"
                )}
              </h2>
              <p className="mt-2.5 text-sm font-light leading-relaxed text-[#A39E93]">
                {isEn
                  ? "Join the private studio list to instantly unlock 3 signed 4K wallpapers (desktop & mobile) from Tenerife and wildlife expeditions, plus early access to limited editions and a 10% collector welcome code."
                  : "Únete a la lista privada del estudio y desbloquea al instante 3 fondos 4K firmados (escritorio y móvil) de Tenerife y fauna, acceso anticipado a nuevas tiradas y un 10 % en tu primera lámina."}
              </p>

              {/* Mini previsualización visual de los 3 fondos 4K incluidos */}
              <div className="mt-4 flex items-center gap-2.5">
                {FREE_WALLPAPERS.map((wp) => (
                  <div
                    key={wp.id}
                    className="relative h-12 w-16 overflow-hidden rounded border border-white/15 bg-[#0B0C0E]"
                    title={isEn ? `${wp.titleEn} (${wp.formatEn})` : `${wp.titleEs} (${wp.formatEs})`}
                  >
                    <Image
                      src={wp.thumb}
                      alt={isEn ? wp.titleEn : wp.titleEs}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                ))}
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C5A880]">
                  {t("3 fondos 4K · Descarga directa", "3 × 4K Wallpapers · Instant download")}
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              {status === "success" ? (
                <div className="rounded-lg border border-[#C5A880]/40 bg-[#0B0C0E] p-6 space-y-4">
                  <div className="text-center">
                    <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C5A880]">
                      {t("✓ Bienvenido al Círculo", "✓ Welcome to the Collector's Circle")}
                    </p>
                    <p className="mt-1.5 font-serif text-xl text-[#F7F4EE]">
                      {t(
                        "Aquí tienes tu regalo de estudio y tu 10 %",
                        "Your free 4K wallpapers & 10% code are ready"
                      )}
                    </p>
                    {promoCode && (
                      <p className="mt-2.5 font-mono text-xs text-[#D4CEC3]">
                        {t("Código 10 % DTO:", "10% Off Code:")}{" "}
                        <span className="ml-1 inline-block rounded border border-[#C5A880]/40 bg-[#C5A880]/15 px-2.5 py-0.5 font-semibold tracking-[0.2em] text-[#C5A880]">
                          {promoCode}
                        </span>
                      </p>
                    )}
                  </div>

                  {/* Descarga directa de los 3 fondos 4K firmados */}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 pt-2 border-t border-white/[0.08]">
                    {FREE_WALLPAPERS.map((wp) => (
                      <a
                        key={wp.id}
                        href={wp.href}
                        download={wp.fileName}
                        className="flex flex-col items-center gap-1 rounded border border-white/15 bg-[#151618] px-3 py-2.5 text-center transition hover:border-[#C5A880] hover:bg-[#C5A880]/10"
                      >
                        <span className="font-serif text-xs text-[#F7F4EE]">
                          {isEn ? wp.titleEn : wp.titleEs}
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-wider text-[#C5A880]">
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
                      className="min-h-[48px] flex-1 rounded-lg border border-white/15 bg-[#0B0C0E] px-4 py-3 text-sm text-[#EBE7DF] placeholder-[#8E8A80]/60 focus:border-[#C5A880] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="min-h-[48px] shrink-0 rounded-lg border border-[#C5A880] bg-[#C5A880] px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] font-semibold text-[#0B0C0E] transition hover:bg-white hover:border-white disabled:opacity-60 cursor-pointer"
                    >
                      {status === "loading"
                        ? t("Enviando...", "Unlocking...")
                        : t("Descargar 4K + 10 % →", "Unlock 4K + 10% →")}
                    </button>
                  </div>

                  {status === "error" && errorMsg && (
                    <p className="font-mono text-xs text-red-300">{errorMsg}</p>
                  )}

                  <div className="flex items-start gap-2.5 pt-1">
                    <input
                      id="collector-consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-3.5 w-3.5 accent-[#C5A880]"
                    />
                    <label htmlFor="collector-consent" className="text-[11px] font-light text-[#8E8A80]">
                      {t("Acepto recibir avisos ocasionales de tiradas y la ", "No spam — only new limited editions & collector offers. I accept the ")}
                      <Link
                        href="/legal#privacidad"
                        className="text-[#EBE7DF] underline underline-offset-2 hover:text-[#C5A880]"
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
