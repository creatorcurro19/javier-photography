"use client";

import JaralEmblem from "@/components/ui/JaralEmblem";
import Link from "@/components/ui/LocalizedLink";
import { SITE_CONFIG, SITE_SETTINGS } from "@/data/site-config";
import { openCookiePreferences } from "@/lib/cookie-consent";
import { useLanguage } from "@/lib/i18n";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#0B0C0E] text-[#8E8A80] print:hidden">
      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10 md:px-16 lg:px-20 xl:px-24 py-12 lg:py-16">
        {/* Vista principal con arquitectura comercial completa (sin fuga a terceros ni enlaces rotos) */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <Link
              href="/"
              className="group inline-flex items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <JaralEmblem
                label={t("Emblema JARAL", "JARAL Emblem")}
                className="h-9 w-9 shrink-0 ring-1 ring-[#C5A880]/30"
              />
              <div className="flex flex-col">
                <span className="font-serif font-medium text-base tracking-[0.34em] text-[#F7F4EE] leading-none">
                  JARAL
                </span>
                <span className="mt-1 font-mono text-[9px] tracking-[0.2em] text-[#C5A880] uppercase">
                  {t(
                    "Ediciones Fine Art · Javier Espinosa",
                    "Fine Art Editions · by Javier Espinosa"
                  )}
                </span>
              </div>
            </Link>

            <p className="max-w-sm text-xs font-light leading-relaxed text-[#A39E93]">
              {t(
                "Nacido en Despeñaperros (Sierra Morena, Jaén), viviendo actualmente en Tenerife. Ediciones limitadas impresas bajo pedido y enviadas aseguradas desde Canarias (devolución en 30 días).",
                "Born in Despeñaperros (Sierra Morena, Andalusia), currently based in Tenerife. Limited-edition prints produced to order and shipped insured worldwide (30-day returns)."
              )}
            </p>
            <div className="space-y-1 font-mono text-[11px] text-[#EBE7DF]/80">
              <p>
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="underline decoration-[#C5A880]/45 underline-offset-4 hover:text-[#C5A880] transition"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
              </p>
              <p className="text-[#8E8A80]">
                {t(
                  "Puerto de la Cruz, 38400 · Tenerife (Islas Canarias, España)",
                  "Puerto de la Cruz, 38400 · Tenerife (Canary Islands, Spain)"
                )}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#C5A880]">
                {t("Galería y Tienda", "Gallery & Shop")}
              </p>
              <nav aria-label={t("Enlaces de galería", "Gallery links")} className="flex flex-col gap-2 text-[#EBE7DF]/85">
                {SITE_CONFIG.navigation.map((item) => (
                  <Link key={item.href} href={item.href} className="hover:text-[#C5A880] transition">
                    {t(item.labelEs, item.labelEn)}
                  </Link>
                ))}
                <Link href="/selected-work" className="hover:text-[#C5A880] transition">
                  {t("Obras Seleccionadas", "Selected Works")}
                </Link>
                {SITE_SETTINGS.showCuaderno && (
                  <Link href="/cuaderno" className="hover:text-[#C5A880] transition">
                    {t("Cuaderno", "Journal")}
                  </Link>
                )}
                <Link href="/regalar" className="text-[#E5D3B3] hover:text-[#C5A880] transition">
                  {t("Tarjeta Regalo Fine Art", "Fine Art Gift Card")}
                </Link>
                <Link href="/guias" className="hover:text-[#C5A880] transition">
                  {t("Guías de Compra y Enmarcado", "Sizing & Framing Guides")}
                </Link>
              </nav>
            </div>

            <div className="space-y-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#C5A880]">
                {t("Profesional", "Trade & Editorial")}
              </p>
              <nav aria-label={t("Enlaces profesionales", "Trade links")} className="flex flex-col gap-2 text-[#EBE7DF]/85">
                <Link href="/projects" className="hover:text-[#C5A880] transition">
                  {t("Series Monográficas", "Photo Series")}
                </Link>
                <Link href="/servicios" className="hover:text-[#C5A880] transition">
                  {t("Encargos y Coberturas", "Commissions")}
                </Link>
                <Link href="/servicios/copias-fine-art-coleccionismo" className="hover:text-[#C5A880] transition">
                  {t("Interiorismo y Colecciones", "Interiors & Collectors")}
                </Link>
                <Link href="/licensing" className="hover:text-[#C5A880] transition">
                  {t("Licencias de Imagen", "Image Licensing")}
                </Link>
                <Link href="/dossier" className="hover:text-[#C5A880] transition">
                  {t("Dossier de Prensa", "Press Dossier")}
                </Link>
              </nav>
            </div>

            <div className="space-y-2.5 col-span-2 sm:col-span-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#C5A880]">
                {t("Soporte y Redes", "Collector Care")}
              </p>
              <div className="flex flex-col gap-2 text-[#EBE7DF]/85">
                <Link href="/contact" className="hover:text-[#C5A880] transition">
                  {t("Contacto directo", "Contact & Support")}
                </Link>
                <Link href="/condiciones" className="hover:text-[#C5A880] transition">
                  {t("Envíos y Devoluciones (30 días)", "Shipping & 30-Day Returns")}
                </Link>
                <Link href="/legal" className="hover:text-[#C5A880] transition">
                  {t("Privacidad y Aviso Legal", "Privacy & Legal Notice")}
                </Link>
                <button
                  type="button"
                  onClick={openCookiePreferences}
                  className="text-left hover:text-[#C5A880] transition cursor-pointer"
                >
                  {t("Preferencias de Cookies", "Cookie Preferences")}
                </button>
                <a
                  href={SITE_CONFIG.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#C5A880] hover:text-white transition"
                >
                  Instagram ↗
                </a>
                <a
                  href={SITE_CONFIG.social.pinterest}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#C5A880] hover:text-white transition"
                >
                  Pinterest ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Barra Inferior */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-6 text-[11px] font-mono tracking-wider text-[#8E8A80]/80 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} JARAL — Javier Espinosa Martínez.{" "}
            {t(
              "Archivo fotográfico original protegido por derechos de autor.",
              "Original Fine Art photographic archive · All rights reserved."
            )}
          </p>
          <p className="text-[10px] text-[#A39E93]">
            {t(
              "Pago seguro Stripe · Visa · Mastercard · Apple Pay · Google Pay",
              "Secure USD Checkout · Visa · Mastercard · Amex · Apple Pay · Google Pay"
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
