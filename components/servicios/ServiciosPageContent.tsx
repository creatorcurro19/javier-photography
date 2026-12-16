"use client";

import Link from "@/components/ui/LocalizedLink";
import Container from "@/components/ui/Container";
import SectionHeader from "@/components/ui/SectionHeader";
import CommissionConfigurator from "@/components/servicios/CommissionConfigurator";
import UpcomingEventsSection from "@/components/events/UpcomingEventsSection";
import {
  AndalusianCenefa,
  AndalusianPageBackdrop,
  AndalusianStarMark,
} from "@/components/ui/AndalusianMotif";
import { getPlazos } from "@/data/plazos";
import { useLanguage } from "@/lib/i18n";

export default function ServiciosPageContent() {
  const { lang, t } = useLanguage();
  const plazos = getPlazos(lang);

  const servicios = [
    {
      id: "rally-motor",
      landingSlug: "fotografo-rally-motorsport",
      title: t(
        "Automovilismo y Rally Histórico",
        "Motorsport & Historic Rally"
      ),
      kicker: t("Competición y motor", "Motorsport"),
      description: t(
        "Voy a tramos cronometrados y al parque de asistencia. Me gusta tanto coger el coche cruzando en la curva con el 600mm como quedarme bajo la carpa cuando el mecánico revisa el coche y el piloto repasa las notas.",
        "I shoot both trackside at special stages with the 600mm telephoto and inside the service park where mechanics tune cars under the canopy and crews check their pacenotes."
      ),
      features: [
        t(
          "Cobertura en curvas, horquillas y salida de tramo",
          "Coverage across hairpins, loaded bends, and stage starts"
        ),
        t(
          "Fotos en parque de trabajo, mecánicos y detalles de cada coche",
          "Service park coverage, mechanics, and car detail shots"
        ),
        t(
          "Adelanto rápido tras la carrera para redes, equipos o prensa",
          "Quick post-stage selection for drivers, crews, or press"
        ),
        t(
          "Archivos en máxima resolución listos para cartel o web",
          "Full-resolution master files ready for posters or web"
        ),
      ],
      ideal: t(
        "Pilotos privados, escuderías pequeñas, organizadores locales y dueños de clásicos.",
        "Privateer drivers, small rally teams, local organizers, and classic car owners."
      ),
    },
    {
      id: "arquitectura-territorio",
      landingSlug: "fotografo-arquitectura-espacio-urbano",
      title: t(
        "Espacios, Casas y Arquitectura con Luz Natural",
        "Spaces, Homes & Natural-Light Architecture"
      ),
      kicker: t("Espacios reales", "Natural-light spaces"),
      description: t(
        "Soy transparente con esto: no tengo focos ni equipo de estudio comercial. Si tienes una casa rural, una tienda, un taller o un estudio y buscas fotos con la luz real que entra por tus ventanas, sin poses forzadas ni cielos falsos, podemos trabajar bien juntos.",
        "I'm straightforward about this: I don't carry studio strobes or artificial lighting setups. If you run a workshop, studio, shop, or rural house and want honest photographs using the natural light already in your space, we'll work well together."
      ),
      features: [
        t(
          "Trabajo solo con la luz natural de la hora buena del sitio",
          "Shot purely in the natural light coming through your space"
        ),
        t(
          "Tomas de día o al anochecer cuidando líneas y proporciones",
          "Daylight and twilight exposures keeping lines clean and natural"
        ),
        t(
          "Detalles de piedra, madera, metal y entorno alrededor",
          "Material detail of stone, timber, metalwork, and surroundings"
        ),
        t(
          "Archivos grandes listos para tu web, portfolio o prensa",
          "Full-resolution images ready for your website, portfolio, or press"
        ),
      ],
      ideal: t(
        "Talleres, pequeños estudios, casas rurales, tiendas locales o arquitectos que busquen luz natural sin postureo.",
        "Independent architects, workshops, rural stays, local shops, or anyone wanting honest natural-light photos."
      ),
    },
    {
      id: "documental-editorial",
      landingSlug: "proyectos-documentales-fotografia-editorial",
      title: t(
        "Documental, Oficios y Reportaje",
        "Documentary, Crafts & Reportage"
      ),
      kicker: t("Reportaje sin poses", "Unstaged reportage"),
      description: t(
        "Meterme en una fragua, un taller o una fiesta de pueblo sin molestar ni pedir a nadie que repita un gesto. Si una foto funciona, funciona con la luz que ya hay en la habitación.",
        "Stepping quietly into a workshop, forge, or village street without asking anyone to pose. If a frame works, it works in the light already in the room."
      ),
      features: [
        t(
          "Reportajes sin flashes ni puestas en escena",
          "Discreet shoots without flash or staged poses"
        ),
        t(
          "Series completas ordenadas para revistas o libros",
          "Sequenced photo stories suited for print magazines or books"
        ),
        t(
          "Pies de foto y contexto real de quién aparece",
          "Context notes and captions from each place"
        ),
        t(
          "Copias sueltas en papel algodón si después quieres colgar la serie",
          "Optional cotton archival prints if the series goes on a wall"
        ),
      ],
      ideal: t(
        "Revistas, editoriales independientes, asociaciones, museos locales o artesanos.",
        "Independent magazines, publishers, local associations, museums, or craftspeople."
      ),
    },
    {
      id: "prints-interiorismo",
      landingSlug: "copias-fine-art-coleccionismo",
      title: t(
        "Láminas para Viviendas y Estudios",
        "Prints for Homes & Studios"
      ),
      kicker: "Copias en papel",
      description: t(
        "Si te llevas varias fotos para una casa, un despacho o un pequeño alojamiento rural, miramos juntos cuáles combinan mejor en tu pared y cerramos un paquete con el 15 % ya aplicado o presupuesto directo si son muchas.",
        "If you're ordering several prints for a home, office, or small guesthouse, we can pick pairs or triptychs that sit well together with 15% off or a straight multi-print price."
      ),
      features: [
        t(
          "Ayuda para elegir tamaños sobre el sofá o las paredes",
          "Practical help picking the right size for your wall"
        ),
        t(
          "Papel algodón mate de museo con tintas pigmentadas",
          "Matte archival cotton paper with pigment inks"
        ),
        t(
          "Envío sin marco en tubo duro para que no rompa cristal en el camino",
          "Unframed delivery in a tough tube so no glass gets broken in transit"
        ),
        t(
          "Tiradas cortas numeradas entre 12 y 30 copias",
          "Short numbered runs between 12 and 30 copies per photo"
        ),
      ],
      ideal: t(
        "Cualquier casa, pequeño estudio, cafetería o alojamiento que quiera fotografía real en la pared.",
        "Homes, design offices, cafés, and small guesthouses looking for genuine photography on the wall."
      ),
    },
  ];

  const faqItems = [
    {
      q: t(
        "¿Cómo se planifica la cobertura de un rally o evento de motor?",
        "How is coverage of a rally or motorsport event planned?"
      ),
      a: t(
        "Antes de la prueba se estudian el rutómetro, los horarios de corte y la orientación solar de cada tramo. Se combinan tomas en el parque de asistencia (ambiente, detalles mecánicos y pilotos) con disparos en curva y horquilla hasta 600mm.",
        "Before the rally, the roadbook, road-closure schedules, and sun position at each stage are mapped out. Coverage combines service park atmosphere, mechanical details, and driver portraits with cornering action up to 600mm."
      ),
    },
    {
      q: t(
        "¿En qué formato y plazo se entregan los reportajes?",
        "In what format and timeframe are commissioned shoots delivered?"
      ),
      a: t(
        `Se entrega una galería privada en alta resolución (archivos máster de 32,5 MP revelados individualmente y versiones optimizadas para prensa/web). ${plazos.rallyPrensa} ${plazos.reportajes}`,
        `Delivered via a private high-resolution gallery (individually graded 32.5 MP master files plus web/press-ready versions). ${plazos.rallyPrensa} ${plazos.reportajes}`
      ),
    },
    {
      q: t(
        "¿Realizas desplazamientos fuera de tu provincia o a las islas?",
        "Do you travel outside Tenerife or internationally for commissions?"
      ),
      a: t(
        "Sí. Con base en Tenerife (Islas Canarias), tengo disponibilidad para desplazamientos a Península y otras localizaciones bajo encargo.",
        "Yes. Based in Tenerife (Canary Islands), I am available to travel to mainland Spain and other destinations on commission."
      ),
    },
    {
      q: t(
        "¿Los encargos de arquitectura y turismo incluyen licencia de uso comercial?",
        "Do architectural and tourism commissions include commercial usage licensing?"
      ),
      a: t(
        "Sí, cada presupuesto incluye por escrito la cesión de derechos adaptada a las necesidades del cliente (web corporativa, catálogos impresos, campañas editoriales o promoción institucional).",
        "Yes. Every quote specifies written usage licensing tailored to your project scope (corporate website, printed catalogs, editorial campaigns, or institutional promotion)."
      ),
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F0E8] pt-36 pb-28 text-[#161614]">
      <AndalusianPageBackdrop variant="sebka" />
      <Container className="relative z-10">
        {/* Header */}
        <header className="max-w-3xl">
          <div className="flex items-center gap-2.5">
            <AndalusianStarMark className="h-3.5 w-3.5 text-[#8C5A3C]" />
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
              {t("Encargos", "Commissions")}
            </p>
          </div>
          <h1 className="mt-4 font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight text-[#161614]">
            {t("Si quieres que vaya a hacer fotos", "Working together on a shoot")}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-[#4E4A42]">
            {t(
              "Trabajo solo, en Tenerife y desplazándome si el proyecto me encaja. No llevo equipo de iluminación de estudio ni focos: disparo con luz natural, una Canon R7 y tres objetivos. Por eso mis precios son razonables y las fotos salen como es el sitio de verdad, sin postureo.",
              "I work solo from Tenerife and travel when a project makes sense. I don't carry heavy studio strobes or artificial backdrops: just natural light, a Canon R7, and three lenses. That keeps prices honest and photos true to how the place actually feels."
            )}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/dossier"
              className="inline-flex items-center gap-2 bg-[#161614] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
            >
              <span>{t("Dossier de Autor (PDF)", "Author Dossier (PDF)")}</span>
              <span>→</span>
            </Link>
            <Link
              href="/cliente"
              rel="nofollow"
              className="inline-flex items-center gap-2 border border-[#D5CDBA] bg-[#FAF7F2] px-5 py-2.5 text-sm font-medium text-[#161614] transition hover:border-[#161614]"
            >
              <span>{t("Portal Privado de Clientes", "Private Client Portal")}</span>
              <span>→</span>
            </Link>
          </div>
        </header>

        <AndalusianCenefa
          variant="sebka"
          className="mt-10 text-[#8C5A3C]"
        />

        {/* Interactive Commission Brief Builder */}
        <CommissionConfigurator />

        {/* Calendario de próximas coberturas confirmadas (se oculta automáticamente si no hay eventos futuros) */}
        <UpcomingEventsSection />

        {/* Services Grid — abierto con filetes finos, sin cajas redondeadas */}
        <div className="mt-20 space-y-16 border-t border-[#DDD6C8] pt-12">
          {servicios.map((s) => (
            <section
              key={s.id}
              className="border-b border-[#DDD6C8] pb-14 last:border-b-0"
            >
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
                <div className="lg:max-w-xl">
                  <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#8C5A3C]">
                    {s.kicker}
                  </span>
                  <h2 className="mt-2 font-serif text-3xl font-normal text-[#161614] md:text-4xl">
                    {s.title}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-[#4E4A42]">
                    {s.description}
                  </p>

                  <p className="mt-5 border-l-2 border-[#8C5A3C] pl-4 text-xs text-[#6B665D]">
                    <span className="font-medium text-[#161614]">
                      {t("Pensado para:", "Ideal for:")}
                    </span>{" "}
                    {s.ideal}
                  </p>
                </div>

                <div className="lg:max-w-md w-full border-t border-[#DDD6C8] pt-6 lg:border-t-0 lg:border-l lg:border-[#DDD6C8] lg:pl-8 lg:pt-0">
                  <h3 className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B665D]">
                    {t("Qué incluye", "Scope & deliverables")}
                  </h3>
                  <ul className="mt-4 space-y-3 text-sm text-[#4E4A42]">
                    {s.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="text-[#8C5A3C] mt-0.5">—</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 space-y-2.5">
                    <Link
                      href={`/contact?servicio=${s.id}`}
                      rel="nofollow"
                      className="inline-flex w-full items-center justify-center bg-[#161614] px-6 py-3 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
                    >
                      {t("Solicitar propuesta", "Request Proposal")}
                    </Link>
                    <Link
                      href={`/servicios/${s.landingSlug}`}
                      className="inline-flex w-full items-center justify-center border border-[#D5CDBA] bg-[#FAF7F2] px-6 py-2.5 text-xs font-medium text-[#8C5A3C] transition hover:border-[#161614] hover:text-[#161614]"
                    >
                      {t(
                        "Ver ficha técnica y detalles →",
                        "View Dossier & Specifications →"
                      )}
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          ))}
        </div>

        {/* Methodology */}
        <section className="mt-24 border-t border-[#DDD6C8] pt-16">
          <SectionHeader
            label={t("Proceso de trabajo", "Workflow & Methodology")}
            title={t("Cómo trabajamos cada encargo", "How Every Commission Unfolds")}
            description={t(
              "Un proceso claro para cuidar la luz, el criterio técnico y los plazos desde el primer contacto.",
              "A clear process ensuring consistent craft and careful delivery on every assignment."
            )}
          />

          <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="border-t border-[#DDD6C8] pt-4">
              <h3 className="font-serif text-lg font-normal text-[#161614]">
                {t("Planificación previa", "Briefing & Planning")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5E5A51]">
                {t(
                  "Definición de objetivos, horarios de luz, localizaciones y estilo visual antes de salir al campo.",
                  "Defining goals, daylight windows, locations, and visual direction prior to going on location."
                )}
              </p>
            </div>

            <div className="border-t border-[#DDD6C8] pt-4">
              <h3 className="font-serif text-lg font-normal text-[#161614]">
                {t("Producción en campo", "On-Location Production")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5E5A51]">
                {t(
                  "Jornada de disparo con equipo Canon EOS R7, ópticas profesionales y luz natural.",
                  "Field production with Canon EOS R7 systems, pro glass, and natural light."
                )}
              </p>
            </div>

            <div className="border-t border-[#DDD6C8] pt-4">
              <h3 className="font-serif text-lg font-normal text-[#161614]">
                {t("Edición de autor", "Author Color Grading")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5E5A51]">
                {t(
                  "Selección cuidadosa, calibración de color en Lightroom Classic y corrección óptica individual.",
                  "Digital editing in Lightroom Classic, calibrated color grading, and individual optical correction."
                )}
              </p>
            </div>

            <div className="border-t border-[#DDD6C8] pt-4">
              <h3 className="font-serif text-lg font-normal text-[#161614]">
                {t("Entrega y licencia", "Delivery & Licensing")}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5E5A51]">
                {t(
                  "Galería privada con archivos maestros en alta resolución y formatos web con cesión clara.",
                  "Private gallery for downloading full-resolution masters and web-ready derivatives."
                )}
              </p>
            </div>
          </div>
        </section>

        {/* CTA Banner abierto */}
        <section className="mt-20 border-y border-[#DDD6C8] py-14 text-center">
          <h2 className="font-serif text-3xl font-normal text-[#161614] md:text-4xl">
            {t("Cuéntame qué tienes pensado", "Tell me what you have in mind")}
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-sm text-[#5E5A51]">
            {t(
              "Dime fecha, sitio y para qué necesitas las fotos. Si veo que hace falta iluminación artificial de estudio, te lo digo claro.",
              "Send me dates, place, and what the photos are for. If your project really calls for heavy studio lighting, I'll tell you upfront."
            )}{" "}
            {plazos.respuesta}
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              href="/contact"
              className="bg-[#161614] px-8 py-3 text-sm font-medium text-[#FAF7F2] transition hover:bg-[#8C5A3C]"
            >
              {t("Escríbeme", "Write to me")}
            </Link>
          </div>
        </section>

        {/* FAQ de Clientes y Encargos */}
        <section aria-labelledby="servicios-faq" className="mt-24 border-t border-[#DDD6C8] pt-16">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8C5A3C]">
              {t(
                "Preguntas Frecuentes sobre Coberturas y Encargos",
                "Frequently Asked Questions on Coverage & Commissions"
              )}
            </p>
            <h2 id="servicios-faq" className="mt-2 font-serif text-3xl font-normal text-[#161614]">
              {t(
                "Metodología de trabajo, entregas y licencias",
                "Workflow, deliverables & licensing"
              )}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {faqItems.map((item) => (
              <details
                key={item.q}
                className="group border border-[#DDD6C8] bg-[#FAF7F2] p-6 transition hover:border-[#161614]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-lg font-normal text-[#161614]">
                  <span>{item.q}</span>
                  <span className="text-sm text-[#8C5A3C] transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 text-sm leading-relaxed text-[#5E5A51]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </Container>
    </div>
  );
}
