"use client";

import { useState } from "react";
import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import { trackEvent } from "@/lib/analytics";
import { useLanguage } from "@/lib/i18n";

interface CollectorSignupProps {
  compact?: boolean;
}

export default function CollectorSignup({ compact = false }: CollectorSignupProps) {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(true);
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
                  "Círculo de Coleccionistas · Acceso Anticipado",
                  "Collector's Circle · Private Releases"
                )}
              </p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-light text-[#F7F4EE] tracking-tight">
                {t(
                  "10% en tu primera obra y aviso de nuevas tiradas",
                  "Get 10% off your first limited-edition print"
                )}
              </h2>
              <p className="mt-2.5 text-sm font-light leading-relaxed text-[#A39E93]">
                {isEn
                  ? "Not ready to pick a piece today? Join the studio list for early access to newly released signed editions (12–25 prints), framing tips, and an instant 10% collector welcome code."
                  : "Recibe acceso prioritario antes de abrir nuevas ediciones limitadas firmadas (12–25 ejemplares), notas de campo y un 10% de bienvenida en tu primera lámina."}
              </p>
            </div>

            <div className="lg:col-span-6">
              {status === "success" ? (
                <div className="rounded-lg border border-[#C5A880]/40 bg-[#0B0C0E] p-6 text-center">
                  <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C5A880]">
                    {t("✓ Bienvenido al Círculo", "✓ Welcome to the Collector's Circle")}
                  </p>
                  <p className="mt-2 font-serif text-xl text-[#F7F4EE]">
                    {t(
                      "Ya formas parte de la lista privada de estudio.",
                      "You're on the private studio list."
                    )}
                  </p>
                  {promoCode && (
                    <p className="mt-3 font-mono text-xs text-[#D4CEC3]">
                      {t("Código de bienvenida (10% DTO):", "Use at Stripe checkout for 10% off:")}{" "}
                      <span className="ml-1 inline-block rounded border border-[#C5A880]/40 bg-[#C5A880]/15 px-2.5 py-1 font-semibold tracking-[0.2em] text-[#C5A880]">
                        {promoCode}
                      </span>
                    </p>
                  )}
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
                        ? t("Enviando...", "Joining...")
                        : t("Unirme · 10% DTO →", "Unlock 10% Off →")}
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
