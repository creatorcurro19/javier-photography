"use client";

import Container from "@/components/ui/Container";
import Link from "@/components/ui/LocalizedLink";
import ContactForm from "@/components/contact/ContactForm";
import { getPlazos } from "@/data/plazos";
import { SITE_CONFIG } from "@/data/site-config";
import { useLanguage } from "@/lib/i18n";

export default function ContactPageContent() {
  const { lang, t } = useLanguage();
  const plazos = getPlazos(lang);

  const contactInfo = [
    {
      label: t("Correo Electrónico de Contacto", "Contact Email"),
      value: SITE_CONFIG.contactEmail,
      href: `mailto:${SITE_CONFIG.contactEmail}`,
      note: `${t("Atención directa por el autor", "Direct author response")} · ${plazos.respuesta}`,
    },
    {
      label: t("Teléfono de Atención al Cliente", "Customer Service Phone"),
      value: "+34 680 285 548",
      href: "tel:+34680285548",
      note: t("Contacto directo · España / Islas Canarias", "Direct contact · Spain / Canary Islands"),
    },
    {
      label: t("Estudio y Despacho de Envíos", "Studio Base & Dispatch"),
      value: t(
        "Cruz Roja 2, 38400 Puerto de la Cruz · Tenerife (España)",
        "Cruz Roja 2, 38400 Puerto de la Cruz · Tenerife (Canary Islands, Spain)"
      ),
      note: t(
        "Titular: Javier Espinosa Martínez · Ediciones producidas bajo pedido y enviadas en tubo rígido asegurado",
        "Owner: Javier Espinosa Martínez · Prints made to order & shipped insured worldwide"
      ),
    },
    {
      label: t("Envíos, Devoluciones y Garantía", "Shipping, Returns & Warranty"),
      value: t("14 días desistimiento · Ver condiciones", "14-day withdrawal · View terms"),
      internalHref: "/condiciones",
      note: t(
        "Producción 7–10 días hábiles · Devolución a cargo del comprador · Garantía legal de 3 años",
        "7–10 business days lead time · Buyer pays return shipping · 3-year legal warranty"
      ),
    },
    {
      label: t("Identificación Legal y Privacidad", "Legal & Business Identity"),
      value: t("JARAL · NIF 26505129K · Aviso Legal", "JARAL · Tax ID 26505129K · Legal Notice"),
      internalHref: "/legal",
      note: t(
        "Información fiscal, derechos de autor y RGPD",
        "LSSI-CE business identity, copyright & GDPR notice"
      ),
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-28 pb-24 text-[#161614]">
      <Container className="relative z-10">
        {/* Header */}
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
            {t("Responde Javier, sin intermediarios", "Direct reply from Javier")}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#161614] sm:text-5xl">
            {t("Escríbeme", "Contact")}
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5E5A51]">
            {t(
              "Para preguntar por una lámina, pedir presupuesto para unas fotos o comentarme cualquier cosa.",
              "Ask about a print, send details for a shoot, or get in touch directly."
            )}
          </p>
        </div>

        {/* Content Layout */}
        <div className="mt-12 grid grid-cols-1 gap-12 border-t border-[#DDD6C8] pt-10 lg:grid-cols-12">
          {/* Main Form (8 cols) */}
          <div className="lg:col-span-8 lg:pr-8">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#161614]">
              {t("Mándame un mensaje", "Send a message")}
            </h2>

            <div className="mt-6">
              <ContactForm />
            </div>
          </div>

          {/* Sidebar Info (4 cols) */}
          <div className="border-t border-[#DDD6C8] pt-8 lg:col-span-4 lg:border-t-0 lg:border-l lg:border-[#DDD6C8] lg:pl-8 lg:pt-0">
            <h2 className="font-serif text-lg font-normal text-[#161614]">
              {t("Contacto directo", "Direct contact")}
            </h2>
            <div className="mt-5 space-y-5">
              {contactInfo.map((item) => (
                <div
                  key={item.label}
                  className="border-b border-[#DDD6C8] pb-4 last:border-b-0 last:pb-0"
                >
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B665D]">
                    {item.label}
                  </p>
                  {item.internalHref ? (
                    <Link
                      href={item.internalHref}
                      className="mt-1.5 block text-sm font-medium text-[#161614] transition hover:text-[#8C5A3C] hover:underline underline-offset-4"
                    >
                      {item.value}
                    </Link>
                  ) : item.href ? (
                    <a
                      href={item.href}
                      className="mt-1.5 block text-sm font-medium text-[#161614] transition hover:text-[#8C5A3C] hover:underline underline-offset-4"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="mt-1.5 text-sm font-medium text-[#161614]">{item.value}</p>
                  )}
                  <p className="mt-1 text-xs text-[#6B665D]">{item.note}</p>
                </div>
              ))}

              <div className="pt-1">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B665D]">
                  Instagram
                </p>
                <div className="mt-1.5 flex flex-col gap-1 text-sm font-medium text-[#161614]">
                  <a
                    href={SITE_CONFIG.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-[#8C5A3C] hover:underline underline-offset-4"
                  >
                    @Javier.espinosa19 · {t("Estudio y obra", "Studio & general work")} ↗
                  </a>
                  {SITE_CONFIG.social.instagramFauna && (
                    <a
                      href={SITE_CONFIG.social.instagramFauna}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition hover:text-[#8C5A3C] hover:underline underline-offset-4"
                    >
                      @Javier.roots · {t("Cuenta personal de fauna", "Wildlife & nature account")} ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
