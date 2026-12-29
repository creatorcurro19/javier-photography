"use client";

import JaralEmblem from "@/components/ui/JaralEmblem";
import { AndalusianBackgroundPattern, AndalusianStarMark } from "@/components/ui/AndalusianMotif";
import Link from "@/components/ui/LocalizedLink";
import { SITE_CONFIG, SITE_SETTINGS } from "@/data/site-config";
import { openCookiePreferences } from "@/lib/cookie-consent";
import { useLanguage } from "@/lib/i18n";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#121210] text-[#A9A296] print:hidden">
      <AndalusianBackgroundPattern
        variant="sebka"
        mask="edges"
        className="text-[#F4F0E8] opacity-[0.032]"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-10 md:px-16 lg:px-20 xl:px-24 py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <Link
              href="/"
              className="group inline-flex items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F4F0E8]"
            >
              <JaralEmblem
                label={t("Emblema JARAL", "JARAL Emblem")}
                className="h-8 w-8 shrink-0 text-[#F4F0E8] transition-transform duration-300 group-hover:scale-105"
              />
              <div className="flex flex-col">
                <span className="font-serif font-medium text-lg tracking-[0.14em] text-[#FAF7F2] leading-none">
                  JARAL
                </span>
                <span className="mt-1 text-xs text-[#A9A296]">
                  {t(
                    "Ediciones Fine Art · Javier Espinosa",
                    "Fine Art Editions · by Javier Espinosa"
                  )}
                </span>
              </div>
            </Link>

            <p className="max-w-sm text-xs font-light leading-relaxed text-[#A9A296]">
              {t(
                "Javier Espinosa. De Despeñaperros (Jaén), viviendo en Tenerife. Hago fotos de campo sin artificios e imprimo cada copia bajo pedido en tubo rígido, con 14 días para desistir y garantía legal de 3 años.",
                "Javier Espinosa. Born in Andalusia, based in Tenerife. Natural-light field photography, printed individually to order and shipped unframed worldwide, with 14-day withdrawal rights and a 3-year legal warranty."
              )}
            </p>
            <div className="space-y-1 text-xs text-[#F4F0E8]/85">
              <p>
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="underline decoration-[#8C5A3C]/70 underline-offset-4 hover:text-white transition"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
              </p>
              <p className="text-[#8F897D]">
                {t(
                  "Puerto de la Cruz, 38400 · Tenerife (Islas Canarias, España)",
                  "Puerto de la Cruz, 38400 · Tenerife (Canary Islands, Spain)"
                )}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
            <div className="space-y-2.5">
              <p className="font-medium text-[#F4F0E8]">
                {t("Galería y tienda", "Gallery & shop")}
              </p>
              <nav aria-label={t("Enlaces de galería", "Gallery links")} className="flex flex-col gap-2 text-[#B5AEA1]">
                {SITE_CONFIG.navigation.map((item) => (
                  <Link key={item.href} href={item.href} className="hover:text-[#FAF7F2] transition">
                    {t(item.labelEs, item.labelEn)}
                  </Link>
                ))}
                <Link href="/selected-work" className="hover:text-[#FAF7F2] transition">
                  {t("Obras seleccionadas", "Selected works")}
                </Link>
                {SITE_SETTINGS.showCuaderno && (
                  <Link href="/cuaderno" className="hover:text-[#FAF7F2] transition">
                    {t("Cuaderno", "Journal")}
                  </Link>
                )}
                <Link href="/regalar" className="text-[#E2B99C] hover:text-white transition">
                  {t("Tarjeta regalo", "Gift card")}
                </Link>
                <Link href="/guias" className="hover:text-[#FAF7F2] transition">
                  {t("Guías de compra y enmarcado", "Sizing & framing guides")}
                </Link>
              </nav>
            </div>

            <div className="space-y-2.5">
              <p className="font-medium text-[#F4F0E8]">
                {t("Profesional", "Trade & editorial")}
              </p>
              <nav aria-label={t("Enlaces profesionales", "Trade links")} className="flex flex-col gap-2 text-[#B5AEA1]">
                <Link href="/projects" className="hover:text-[#FAF7F2] transition">
                  {t("Series monográficas", "Photo series")}
                </Link>
                <Link href="/servicios" className="hover:text-[#FAF7F2] transition">
                  {t("Encargos y coberturas", "Commissions")}
                </Link>
                <Link href="/servicios/copias-fine-art-coleccionismo" className="hover:text-[#FAF7F2] transition">
                  {t("Interiorismo y colecciones", "Interiors & collectors")}
                </Link>
                <Link href="/licensing" className="hover:text-[#FAF7F2] transition">
                  {t("Licencias de imagen", "Image licensing")}
                </Link>
                <Link href="/dossier" className="hover:text-[#FAF7F2] transition">
                  {t("Dossier de prensa", "Press dossier")}
                </Link>
              </nav>
            </div>

            <div className="space-y-2.5 col-span-2 sm:col-span-1">
              <p className="font-medium text-[#F4F0E8]">
                {t("Atención y redes", "Collector care")}
              </p>
              <div className="flex flex-col gap-2 text-[#B5AEA1]">
                <Link href="/contact" className="hover:text-[#FAF7F2] transition">
                  {t("Contacto directo", "Contact & support")}
                </Link>
                <Link href="/condiciones" className="hover:text-[#FAF7F2] transition">
                  {t("Envíos, devoluciones y garantía", "Shipping, returns & warranty")}
                </Link>
                <Link href="/desistimiento" className="hover:text-[#FAF7F2] transition">
                  {t("Desistir del contrato aquí", "Withdraw from contract here")}
                </Link>
                <Link href="/legal" className="hover:text-[#FAF7F2] transition">
                  {t("Privacidad y aviso legal", "Privacy & legal notice")}
                </Link>
                <button
                  type="button"
                  onClick={openCookiePreferences}
                  className="text-left hover:text-[#FAF7F2] transition cursor-pointer"
                >
                  {t("Preferencias de cookies", "Cookie preferences")}
                </button>
                <a
                  href={SITE_CONFIG.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E2B99C] hover:text-white transition"
                >
                  {t("Instagram · Estudio ↗", "Instagram · Studio ↗")}
                </a>
                {SITE_CONFIG.social.instagramFauna && (
                  <a
                    href={SITE_CONFIG.social.instagramFauna}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#E2B99C] hover:text-white transition"
                  >
                    {t("Instagram · Fauna (@Javier.roots) ↗", "Instagram · Wildlife (@Javier.roots) ↗")}
                  </a>
                )}
                <a
                  href={SITE_CONFIG.social.pinterest}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E2B99C] hover:text-white transition"
                >
                  Pinterest ↗
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-[#8F897D] sm:flex-row sm:items-center">
          <p className="inline-flex items-center gap-2">
            <AndalusianStarMark className="h-3 w-3 text-[#8C5A3C]/70" />
            <span>
              © {new Date().getFullYear()} JARAL — Javier Espinosa Martínez.{" "}
              {t(
                "Archivo fotográfico original protegido por derechos de autor.",
                "Original Fine Art photographic archive · All rights reserved."
              )}
            </span>
          </p>
          <p className="text-[11px] text-[#A9A296]">
            {t(
              "Pago seguro Stripe · Visa · Mastercard · Apple Pay · Google Pay",
              "Secure Checkout · Visa · Mastercard · Amex · Apple Pay · Google Pay"
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
