"use client";

import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import {
  AndalusianCenefa,
  AndalusianPageBackdrop,
} from "@/components/ui/AndalusianMotif";
import { SITE_CONFIG } from "@/data/site-config";
import { openCookiePreferences } from "@/lib/cookie-consent";
import { useLanguage } from "@/lib/i18n";

export default function LegalPageContent() {
  const { t } = useLanguage();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-36 pb-28 text-[#161614]">
      <AndalusianPageBackdrop variant="laceria" />
      <Container className="relative z-10">
        <div className="mx-auto max-w-4xl">
          <div className="pb-8">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
              {t("Marco Normativo & Derechos de Autor", "Legal Framework & Copyright")}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-normal text-[#161614] sm:text-5xl">
              {t("Aviso Legal, Privacidad y Copyright", "Legal Notice, Privacy & Copyright")}
            </h1>
            <p className="mt-4 text-xs text-[#5E5A51]">
              {t(
                "Marca: JARAL · Titular: Javier Espinosa Martínez · Contacto oficial: ",
                "Brand: JARAL · Studio Owner: Javier Espinosa Martínez · Official contact: "
              )}
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="font-medium text-[#161614] underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#8C5A3C]"
              >
                {SITE_CONFIG.contactEmail}
              </a>
            </p>
          </div>

          <AndalusianCenefa
            variant="estrella"
            className="text-[#8C5A3C]"
          />

          <div className="mt-12 space-y-14 text-sm leading-relaxed text-[#4E4A42]">
            {/* 1. Titularidad */}
            <section id="aviso-legal" className="space-y-4">
              <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
                <span>01</span>
                <span>/</span>
                <h2>
                  {t("Identificación del Titular (LSSI-CE)", "Owner Identification (LSSI-CE)")}
                </h2>
              </div>
              <p>
                {t(
                  "En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa de los datos identificativos del titular de este sitio web:",
                  "In compliance with Article 10 of Spanish Law 34/2002 of July 11 on Information Society Services and Electronic Commerce (LSSI-CE), the identifying details of the website owner are provided below:"
                )}
              </p>
              <div className="grid grid-cols-1 gap-4 border border-[#DDD6C8] bg-[#FAF7F2] p-6 sm:grid-cols-2 text-xs">
                <div>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t("Titular / Autor", "Owner / Author")}
                  </span>
                  <span className="mt-1 block font-medium text-[#161614]">Javier Espinosa Martínez</span>
                </div>
                <div>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t("NIF / Documento Fiscal", "Tax ID / NIF")}
                  </span>
                  <span className="mt-1 block font-semibold text-[#8C5A3C]">26505129K</span>
                </div>
                <div>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t("Domicilio Fiscal / Estudio", "Registered Address / Studio")}
                  </span>
                  <span className="mt-1 block font-medium text-[#161614]">
                    {t(
                      "Cruz Roja 2, 38400 Puerto de la Cruz (Santa Cruz de Tenerife, Islas Canarias, España)",
                      "Cruz Roja 2, 38400 Puerto de la Cruz (Santa Cruz de Tenerife, Canary Islands, Spain)"
                    )}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t("Correo Electrónico de Contacto", "Contact Email")}
                  </span>
                  <span className="mt-1 block font-medium text-[#161614]">
                    {SITE_CONFIG.contactEmail}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t("Teléfono de Atención al Cliente", "Customer Service Phone")}
                  </span>
                  <a
                    href="tel:+34680285548"
                    className="mt-1 block font-medium text-[#161614] underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#8C5A3C]"
                  >
                    +34 680 285 548
                  </a>
                </div>
              </div>
              <p className="text-xs text-[#6B665D]">
                {t(
                  "Consulta también nuestras ",
                  "See full details on pricing, insured shipping, 14-day withdrawal rights, 3-year legal warranty, and licensing in our "
                )}
                <Link
                  href="/condiciones"
                  className="font-medium text-[#161614] underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#8C5A3C]"
                >
                  {t(
                    "Condiciones de Compra, Envíos, Devoluciones y Garantía",
                    "Purchasing, Shipping, Returns & Warranty Terms"
                  )}
                </Link>
                .
              </p>
            </section>

            {/* 2. Propiedad Intelectual y Reserva TDM / IA */}
            <section
              id="copyright"
              className="space-y-4 border-t border-[#DDD6C8] pt-12"
            >
              <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
                <span>02</span>
                <span>/</span>
                <h2>
                  {t(
                    "Propiedad Intelectual, Derechos de Autor y Reserva frente a IA",
                    "Intellectual Property, Copyright & AI Training Opt-Out"
                  )}
                </h2>
              </div>
              <p>
                {t(
                  "La totalidad de las fotografías, textos curatoriales, ensayos documentales, logotipos y diseño visual de este sitio web están protegidos por el Texto Refundido de la Ley de Propiedad Intelectual (Real Decreto Legislativo 1/1996) y los tratados internacionales de derechos de autor (Convenio de Berna).",
                  "All photographs, curatorial texts, documentary essays, monograms, and visual design elements on this website are protected by Spain's Intellectual Property Law (Royal Legislative Decree 1/1996) and international copyright treaties (Berne Convention)."
                )}
              </p>
              <ul className="list-disc space-y-2 pl-5 text-[#4E4A42]">
                <li>
                  {t(
                    "Queda estrictamente prohibida la reproducción, distribución, comunicación pública, transformación o descarga comercial de cualquier fotografía sin licencia escrita previa del autor o adquisición a través de los canales oficiales (",
                    "Any reproduction, distribution, public communication, modification, or commercial download of any photograph without prior written license from the author or official acquisition channels ("
                  )}
                  <a
                    href={SITE_CONFIG.social.getty}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#8C5A3C]"
                  >
                    Getty Images / iStock
                  </a>{" "}
                  {t("o licencia directa).", "or direct licensing) is strictly prohibited.")}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Reserva expresa de derechos frente a minería de datos e Inteligencia Artificial (Art. 4 Directiva UE 2019/790 DSM):",
                      "Express reservation of rights regarding Text & Data Mining and Artificial Intelligence (Art. 4 EU DSM Directive 2019/790):"
                    )}
                  </strong>{" "}
                  {t(
                    "El autor reserva expresamente todos los derechos sobre las imágenes y metadatos de este archivo, prohibiendo su extracción automatizada (scraping) o utilización para el entrenamiento de modelos de inteligencia artificial generativa.",
                    "The author expressly reserves all rights over the images and metadata in this archive, prohibiting automated scraping or any use for training generative artificial intelligence models."
                  )}
                </li>
              </ul>
            </section>

            {/* 3. Privacidad y RGPD */}
            <section
              id="privacidad"
              className="space-y-4 border-t border-[#DDD6C8] pt-12"
            >
              <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
                <span>03</span>
                <span>/</span>
                <h2>
                  {t(
                    "Política de Privacidad y Protección de Datos (RGPD / LOPDGDD)",
                    "Privacy Policy & Data Protection (GDPR / LOPDGDD)"
                  )}
                </h2>
              </div>
              <p>
                {t(
                  "De conformidad con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), los datos personales facilitados a través de este sitio web (formulario de contacto, pedidos de láminas o tarjetas regalo, suscripción al boletín de coleccionistas y envío voluntario de opiniones o testimonios) se tratan bajo las siguientes garantías:",
                  "In accordance with EU Regulation 2016/679 (GDPR) and Spanish Organic Law 3/2018 (LOPDGDD), personal data provided through this website (contact forms, print or gift card orders, collector newsletter sign-up, and voluntary customer reviews or testimonials) is processed under the following safeguards:"
                )}
              </p>
              <div className="grid grid-cols-1 gap-4 border border-[#DDD6C8] bg-[#FAF7F2] p-6 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t("Responsable del Tratamiento", "Data Controller")}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#161614]">
                    {SITE_CONFIG.authorName} · NIF 26505129K ({SITE_CONFIG.contactEmail})
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t("Contacto, Encargos y Licencias", "Contact, Commissions & Licensing")}
                  </p>
                  <p className="mt-1 text-xs text-[#4E4A42]">
                    {t(
                      "Nombre, correo, teléfono y consulta para responder presupuestos o solicitudes. Legitimación: consentimiento / medidas precontractuales. Conservación: duración de la consulta o relación comercial.",
                      "Name, email, phone, and inquiry details to answer quotes or requests. Legal basis: consent / pre-contractual steps. Retention: duration of inquiry or commercial relationship."
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t("Pedidos, Envíos y Tarjetas Regalo", "Orders, Shipping & Gift Cards")}
                  </p>
                  <p className="mt-1 text-xs text-[#4E4A42]">
                    {t(
                      "Nombre, dirección postal, email, teléfono y datos de facturación/aduana para producir, enviar y facturar tu compra (los pagos con tarjeta/Apple Pay se procesan únicamente en Stripe; no almacenamos datos bancarios). Legitimación: ejecución de contrato y obligación fiscal. Conservación: 5–6 años según normativa tributaria y mercantil española.",
                      "Name, delivery address, email, phone, and billing/customs data to produce, ship, and invoice your purchase (card/Apple Pay payments are processed solely by Stripe; we never store card numbers). Legal basis: contract performance and statutory tax obligation. Retention: 5–6 years under Spanish tax and commercial law."
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t("Boletín (Newsletter) y Opiniones", "Newsletter & Customer Reviews")}
                  </p>
                  <p className="mt-1 text-xs text-[#4E4A42]">
                    {t(
                      "Boletín: tu correo se usa únicamente para avisos de nuevas obras o ediciones con tu consentimiento expreso y puedes darte de baja en cualquier momento. Opiniones o valoraciones: si nos envías voluntariamente una reseña o testimonio, solo se publicará (con tu nombre o inicial) previa autorización expresa y podrás solicitar su retirada en cualquier momento.",
                      "Newsletter: your email is used solely for new-work and edition updates based on your explicit consent, and you may unsubscribe at any time. Reviews & testimonials: any feedback you voluntarily share is published (using your name or initials) only with your explicit permission and may be removed upon request at any time."
                    )}
                  </p>
                </div>
                <div className="sm:col-span-2 border-t border-[#DDD6C8] pt-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t(
                      "Derechos del Usuario y Reclamación ante la AEPD",
                      "Data Subject Rights & Supervisory Authority (AEPD)"
                    )}
                  </p>
                  <p className="mt-1 text-xs text-[#4E4A42]">
                    {t(
                      `Acceso, rectificación, supresión, limitación, oposición, retirada de consentimiento y portabilidad escribiendo a ${SITE_CONFIG.contactEmail}. Asimismo, tiene derecho a presentar una reclamación ante la `,
                      `Right of access, rectification, erasure, restriction, objection, withdrawal of consent, and portability by writing to ${SITE_CONFIG.contactEmail}. You also have the right to lodge a complaint with the `
                    )}
                    <a
                      href="https://www.aepd.es"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#161614] underline decoration-[#D5CDBA] underline-offset-4 hover:text-[#8C5A3C]"
                    >
                      {t(
                        "Agencia Española de Protección de Datos (AEPD · www.aepd.es)",
                        "Spanish Data Protection Agency (AEPD · www.aepd.es)"
                      )}
                    </a>
                    .
                  </p>
                </div>
                <div className="sm:col-span-2 border-t border-[#DDD6C8] pt-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#6B665D]">
                    {t(
                      "Encargados del Tratamiento y Destinatarios Técnicos",
                      "Data Processors & Technical Infrastructure"
                    )}
                  </p>
                  <p className="mt-1 text-xs text-[#4E4A42] leading-relaxed">
                    {t(
                      "No se ceden ni venden datos personales a terceros salvo obligación legal o necesidad logística para entregar tu pedido (operadores postales/mensajería y despacho aduanero). Actúan como encargados técnicos del tratamiento: ",
                      "Personal data is never sold or shared with third-party data brokers unless legally required or strictly necessary to deliver your order (postal/courier carriers and customs clearance). Technical data processors are: "
                    )}
                    <strong className="font-semibold text-[#161614]">Vercel Inc.</strong>{" "}
                    {t(
                      "(alojamiento web, CDN y analítica agregada sin cookies), ",
                      "(web hosting, CDN, and cookieless aggregate analytics), "
                    )}
                    <strong className="font-semibold text-[#161614]">Stripe Payments Europe, Ltd.</strong>{" "}
                    {t(
                      "(procesamiento seguro de pagos con tarjeta, Apple Pay y Google Pay bajo certificación PCI-DSS), ",
                      "(PCI-DSS certified payment processing for cards, Apple Pay & Google Pay), "
                    )}
                    <strong className="font-semibold text-[#161614]">Resend / ImprovMX</strong>{" "}
                    {t(
                      "(envío de confirmaciones automáticas y recepción de consultas en studio@jaraleditions.com), ",
                      "(transactional order/inquiry emails and routing for studio@jaraleditions.com), "
                    )}
                    <strong className="font-semibold text-[#161614]">Cloudflare, Inc.</strong>{" "}
                    {t(
                      "(protección antispam Turnstile en formularios) y —únicamente si aceptas cookies de analítica— ",
                      "(Turnstile anti-spam verification on forms), and —strictly upon your analytics cookie consent— "
                    )}
                    <strong className="font-semibold text-[#161614]">Google Ireland Ltd. (Google Analytics 4 / Tag Manager)</strong>,{" "}
                    <strong className="font-semibold text-[#161614]">Microsoft Corporation (Microsoft Clarity)</strong>{" "}
                    {t("y ", "and ")}
                    <strong className="font-semibold text-[#161614]">Pinterest Europe Ltd. (Pinterest Tag)</strong>.
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#6B665D]">
                {t(
                  "No vendemos datos personales a intermediarios publicitarios (conforme al RGPD europeo y estándares de privacidad estadounidenses como CCPA/CPRA).",
                  "We never sell personal data to third-party data brokers (consistent with EU GDPR and US state privacy standards including CCPA/CPRA)."
                )}
              </p>
            </section>

            {/* 4. Política de Cookies (LSSI-CE) */}
            <section
              id="cookies"
              className="space-y-4 border-t border-[#DDD6C8] pt-12"
            >
              <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
                <span>04</span>
                <span>/</span>
                <h2>
                  {t(
                    "Política de Cookies y Almacenamiento Local (LSSI-CE)",
                    "Cookie Policy & Local Storage (LSSI-CE / ePrivacy)"
                  )}
                </h2>
              </div>
              <p>
                {t(
                  "En cumplimiento del artículo 22.2 de la LSSI-CE y las directrices de la AEPD, las cookies opcionales de analítica permanecen desactivadas hasta que otorgues tu consentimiento expreso.",
                  "In compliance with Article 22.2 of Spain's LSSI-CE and EU ePrivacy guidelines, optional analytics cookies remain disabled until you grant explicit consent."
                )}
              </p>
              <ul className="list-disc space-y-2 pl-5 text-[#4E4A42]">
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t("Técnicas y estrictamente necesarias (siempre activas):", "Strictly necessary technical storage (always active):")}
                  </strong>{" "}
                  {t(
                    "Almacenamiento local (`localStorage`) para conservar tu cesta de láminas, obras guardadas y tu elección de cookies (`jaral_cookie_consent`), cookie de idioma (`javier_lang_pref`), validación antispam Cloudflare Turnstile y cookie de sesión segura en el área privada de administración.",
                    "Browser `localStorage` to retain your collector bag, saved works, and cookie preference (`jaral_cookie_consent`), language preference cookie (`javier_lang_pref`), Cloudflare Turnstile anti-spam validation, and secure session cookie for the private admin area."
                  )}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t("Analítica opcional (solo tras pulsar «Aceptar analítica»):", "Optional analytics (loaded only after clicking 'Accept analytics'):")}
                  </strong>{" "}
                  {t(
                    "Google Analytics 4 (`_ga`, `_ga_*`, anonimización de IP activa), Google Tag Manager y Microsoft Clarity (`_clck`, `_clsk`) para medir qué colecciones y formatos de lámina resultan más útiles y detectar fricciones en la compra.",
                    "Google Analytics 4 (`_ga`, `_ga_*`, IP anonymization enabled), Google Tag Manager, and Microsoft Clarity (`_clck`, `_clsk`) to understand which collections and print formats resonate most and remove checkout friction."
                  )}
                </li>
              </ul>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={openCookiePreferences}
                  className="inline-flex border border-[#D5CDBA] bg-[#FAF7F2] px-5 py-2.5 text-xs font-medium text-[#161614] transition hover:border-[#161614] hover:bg-[#161614] hover:text-[#FAF7F2] cursor-pointer"
                >
                  {t("Gestionar preferencias de cookies", "Manage cookie preferences")}
                </button>
              </div>
            </section>

            {/* 5. Derechos de Imagen de Personas y Marcas/Libreas de Vehículos */}
            <section
              id="derechos-imagen-marcas"
              className="space-y-4 border-t border-[#DDD6C8] pt-12"
            >
              <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
                <span>05</span>
                <span>/</span>
                <h2>
                  {t(
                    "Derechos de Imagen de Personas y Marcas / Libreas de Automóviles",
                    "Personality Rights and Automotive Trademarks / Liveries"
                  )}
                </h2>
              </div>
              <p>
                {t(
                  "Las fotografías de corte documental, etnográfico, urbano y de competición automovilística (rally histórico, parque de asistencia y vehículos clásicos) han sido capturadas en contextos públicos, culturales o deportivos con finalidad artística, documental e informativa.",
                  "Documentary, ethnographic, urban, and motorsport photographs (historic rallies, service parks, and classic cars) were captured in public, cultural, or sporting settings for artistic, documentary, and editorial reporting purposes."
                )}
              </p>
              <ul className="list-disc space-y-2 pl-5 text-[#4E4A42]">
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Derechos de imagen de personas (LO 1/1982):",
                      "Personality rights of individuals (Spanish Organic Law 1/1982):"
                    )}
                  </strong>{" "}
                  {t(
                    "Las obras en las que aparecen personas reconocibles trabajando en oficios tradicionales o escenas públicas se comercializan como obra artística de colección privada o para uso estrictamente editorial/documental. Para cualquier uso publicitario o promocional comercial (",
                    "Photographs featuring recognizable people engaged in traditional crafts or public scenes are offered strictly as private Fine Art editions or for editorial/documentary use. Any commercial advertising or promotional campaign ("
                  )}
                  <em>Commercial Advertising</em>
                  {t(
                    "), el licenciatario deberá verificar previamente con el autor la existencia de autorización expresa de imagen (",
                    ") requires the licensee to confirm prior written model authorization ("
                  )}
                  <em>Model Release</em>
                  {t(").", ").")}
                </li>
                <li>
                  <strong className="font-semibold text-[#161614]">
                    {t(
                      "Marcas, logotipos, dorsales y libreas de automóviles (Ley 17/2001 de Marcas):",
                      "Automotive trademarks, logos, race numbers & liveries (Spanish Trademark Law 17/2001):"
                    )}
                  </strong>{" "}
                  {t(
                    "Las fotografías de vehículos clásicos y de rally muestran marcas de fabricantes, libreas históricas y patrocinadores tal como participan en la prueba deportiva. La adquisición de una copia Fine Art o de una licencia editorial no otorga derecho alguno sobre las marcas registradas de los fabricantes o patrocinadores reproducidos; para campañas publicitarias comerciales de terceros se requiere autorización de marca o eliminación previa de signos distintivos bajo encargo.",
                    "Photographs of historic and rally cars show manufacturer emblems, heritage liveries, and event sponsors as entered in competition. Purchasing a Fine Art print or editorial license grants no rights over any depicted registered trademarks; third-party commercial advertising requires brand authorization or commissioned retouching of distinctive marks."
                  )}
                </li>
              </ul>
            </section>

            {/* 6. Condiciones de Obra Gráfica */}
            <section
              id="condiciones-prints"
              className="space-y-4 border-t border-[#DDD6C8] pt-12"
            >
              <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
                <span>06</span>
                <span>/</span>
                <h2>
                  {t(
                    "Condiciones de Compra, Envío, Desistimiento, Garantía y Licencias",
                    "Purchasing, Shipping, Returns, Warranty & Licensing Terms"
                  )}
                </h2>
              </div>
              <p>
                {t(
                  "Consulta el detalle completo de producción bajo pedido, envío en tubo rígido, impuestos aplicables, derecho de desistimiento de 14 días naturales (devolución a cargo del comprador), garantía legal de 3 años y términos de licencia en la página específica de ",
                  "Read the complete terms covering made-to-order Fine Art production, rigid tube shipping, applicable taxes, 14-calendar-day withdrawal rights (buyer pays return shipping), 3-year legal warranty, and reproduction licenses on the dedicated "
                )}
                <Link
                  href="/condiciones"
                  className="font-medium text-[#161614] underline underline-offset-4 decoration-[#D5CDBA] hover:text-[#161614]"
                >
                  {t(
                    "Condiciones de Compra, Envío, Devoluciones y Licencias →",
                    "Shipping, Returns, Warranty & Licensing Terms →"
                  )}
                </Link>
              </p>
            </section>
          </div>

          <div className="mt-16 flex flex-wrap gap-4 border-t border-[#DDD6C8] pt-8">
            <Link
              href="/contact"
              className="inline-flex bg-[#161614] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
            >
              {t("Formulario de Contacto", "Contact Form")}
            </Link>
            <Link
              href="/portfolio"
              className="inline-flex border border-[#D5CDBA] bg-[#FAF7F2] px-6 py-3 text-sm font-medium text-[#161614] transition hover:border-[#161614]"
            >
              {t("Volver al Archivo", "Back to Archive")}
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
