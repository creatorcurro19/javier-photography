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
      label: t("Estudio y Despacho de Envíos", "Studio Base & Dispatch"),
      value: t(
        "Puerto de la Cruz, 38400 · Tenerife (España)",
        "Puerto de la Cruz, 38400 · Tenerife (Canary Islands, Spain)"
      ),
      note: t(
        "Titular: Javier Espinosa Martínez · Ediciones producidas bajo pedido y enviadas en tubo rígido asegurado",
        "Owner: Javier Espinosa Martínez · Prints made to order & shipped insured worldwide"
      ),
    },
    {
      label: t("Envíos, Devoluciones y Garantía", "Shipping & 30-Day Returns"),
      value: t("Devoluciones 30 días · Ver condiciones", "30-day return policy · View terms"),
      internalHref: "/condiciones",
      note: t(
        "Producción 7–10 días hábiles · Reembolso en 5–7 días hábiles · Reposición gratis por daño",
        "7–10 business days print lead time · 5–7 business days refund · 100% transit damage replacement"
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
            {t("Atención directa del autor", "Direct studio correspondence")}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#161614] sm:text-5xl">
            {t("Contacto", "Contact")}
          </h1>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5E5A51]">
            {t(
              "Escríbeme para encargar una lámina, pedir presupuesto para una sesión o hacer cualquier consulta.",
              "Write to commission a print, request a quote for a shoot, or ask any question."
            )}
          </p>
        </div>

        {/* Content Layout */}
        <div className="mt-12 grid grid-cols-1 gap-12 border-t border-[#DDD6C8] pt-10 lg:grid-cols-12">
          {/* Main Form (8 cols) */}
          <div className="lg:col-span-8 lg:pr-8">
            <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#161614]">
              {t("Envíame un mensaje", "Send me a message")}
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
                  <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#8A8378]">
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
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
