import type { PhotoCategory } from "@/types/photo";
import { getFormatPriceRanges } from "@/data/formatos";
import { PLAZOS } from "@/data/plazos";
import { WORKS } from "@/data/works";

const FORMAT_RANGES = getFormatPriceRanges(WORKS);

/**
 * Zonas geográficas verificadas en el archivo y biografía del autor.
 * Para ampliar o ajustar la cobertura geográfica, edita este objeto.
 */
export const SERVICE_AREA = {
  base: "Tenerife (Islas Canarias)",
  primaryRegions: [
    "Tenerife e Islas Canarias",
    "Madrid",
    "Salamanca y Castilla y León",
    "Extremadura y Sierra de Gredos",
  ],
  scope: "Canarias · Disponibilidad para desplazamientos",
} as const;

export interface ServiceLanding {
  slug: string;
  serviceId: string;
  kicker: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  subtitle: string;
  category: PhotoCategory;
  heroImage: string;
  intro: string[];
  deliverables: string[];
  idealFor: string;
  technicalSpecs: {
    label: string;
    value: string;
  }[];
  process: {
    step: string;
    title: string;
    description: string;
  }[];
  faqs: {
    q: string;
    a: string;
  }[];
  primaryCta: {
    label: string;
    href: string;
  };
  secondaryCta: {
    label: string;
    href: string;
  };
}

export const SERVICE_LANDINGS: ServiceLanding[] = [
  {
    slug: "fotografo-rally-motorsport",
    serviceId: "rally-motor",
    kicker: "Motorsport · Rally Histórico & Competición",
    title: "Fotografía de Rally, Motorsport y Automovilismo Clásico",
    seoTitle: "Fotógrafo de Rally Histórico y Motorsport | JARAL",
    seoDescription:
      "Cobertura fotográfica de rallyes, tramos cronometrados, parques de asistencia y vehículos clásicos en Tenerife y bajo encargo.",
    subtitle: `Cobertura integral de tramo cronometrado, asistencia y paddock para escuderías, pilotos y organizadores desde ${SERVICE_AREA.base} con desplazamientos a toda España.`,
    category: "coches-rally",
    heroImage: "/images/portfolio/coches-rally/parque-de-trabajo.jpg",
    intro: [
      "En un rally de tramo las cosas pasan muy deprisa y conviene conocer bien el terreno antes de que pase el primer coche. Trabajo tanto a pie de curva como dentro del parque de asistencia para recoger no solo la frenada o el apoyo del vehículo, sino también el ambiente del equipo: los mecánicos bajo la carpa, las notas sobre el capó y los detalles de cada coche.",
      "Desde Tenerife (Islas Canarias) y con desplazamientos a pruebas en la Península, combino el teleobjetivo de 600mm en tramo con ópticas más abiertas en el paddock para entregar un reportaje completo pensado para pilotos, escuderías, organizadores y prensa.",
    ],
    deliverables: [
      "Cobertura en múltiples ubicaciones de tramo (horquillas, apoyos, rasantes y salidas)",
      "Reportaje documental en parque de asistencia, verificaciones técnicas y briefing",
      PLAZOS.rallyPrensa,
      "Entrega en Sala Privada (/cliente) con archivos máster calibrados de 32,5 MP (TIFF/JPEG 300 DPI)",
      "Opción de ampliación en papel algodón Fine Art mate de archivo",
    ],
    idealFor:
      "Escuderías de rally histórico y velocidad, pilotos privados, organizadores de pruebas automovilísticas, patrocinadores técnicos y propietarios de clásicos de competición.",
    technicalSpecs: [
      { label: "Cuerpo principal", value: "Canon EOS R7 (32,5 MP · Ráfaga de alta velocidad AF II)" },
      { label: "Teleobjetivo de tramo", value: "Sigma 150-600mm f/5-6.3 DG OS HSM Contemporary" },
      { label: "Óptica de paddock", value: "Canon RF-S 18-150mm & EF-S 10-18mm" },
      { label: "Ámbito geográfico", value: SERVICE_AREA.scope },
    ],
    process: [
      {
        step: "01",
        title: "Estudio de Rutómetro y Dorsales",
        description:
          "Análisis previo de los tramos, horarios de cierre de carretera, orientación solar y dorsales prioritarios del equipo o evento.",
      },
      {
        step: "02",
        title: "Paddock y Tramo Cronometrado",
        description:
          "Seguimiento desde las verificaciones y el parque de trabajo hasta los puntos técnicos clave de cada pasada.",
      },
      {
        step: "03",
        title: "Adelanto Rápido para Prensa",
        description: `${PLAZOS.rallyPrensa} Selección prioritaria para comunicación con patrocinadores y medios.`,
      },
      {
        step: "04",
        title: "Galería Máster Privada",
        description:
          "Acceso con clave al Portal de Clientes para elegir las fotografías finales en máxima resolución o encargar obra impresa.",
      },
    ],
    faqs: [
      {
        q: "¿Podemos contratar la cobertura para un único coche o dorsal durante un rally?",
        a: "Sí. Se puede contratar tanto el seguimiento dedicado a un dorsal o escudería concreta (incluyendo su carpa de asistencia, mecánicos y todas las pasadas por tramo) como la cobertura completa de una prueba para la organización.",
      },
      {
        q: "¿En cuánto tiempo recibimos las fotos para nuestros patrocinadores?",
        a: `${PLAZOS.rallyPrensa} ${PLAZOS.reportajes} Acceso mediante el Portal Privado de Clientes.`,
      },
      {
        q: "¿Realizas coberturas fuera de Tenerife?",
        a: "Sí. Con base en Tenerife (Islas Canarias), tengo disponibilidad para desplazamientos bajo encargo a pruebas de rally histórico.",
      },
    ],
    primaryCta: {
      label: "Solicitar Cobertura de Rally",
      href: "/contact?servicio=rally-motor&motivo=Encargo",
    },
    secondaryCta: {
      label: "Ver Archivo de Coches y Rally",
      href: "/portfolio/coches-rally",
    },
  },
  {
    slug: "fotografo-arquitectura-espacio-urbano",
    serviceId: "arquitectura-territorio",
    kicker: "Espacios y Arquitectura · Luz Natural",
    title: "Fotografía de Arquitectura, Interiorismo y Espacios con Luz Natural",
    seoTitle: "Fotógrafo de Arquitectura e Interiorismo · Tenerife | JARAL",
    seoDescription:
      "Fotógrafo de arquitectura e interiorismo en Tenerife y España: viviendas rurales, hoteles y estudios con luz natural real, sin focos.",
    subtitle:
      "Fotos de arquitectura, talleres y espacios pequeños hechas solo con la luz natural que entra por las ventanas, cuidando las líneas sin artificios.",
    category: "arquitectura-urbana",
    heroImage: "/images/portfolio/arquitectura-urbana/ventanas-tomadas-por-el-bosque.jpg",
    intro: [
      "Soy transparente con esto: no tengo focos ni equipo de estudio publicitario, así que no prometo acabados de revista de lujo hechos con flashes de relleno. Disparo solo con la luz que ya está en el sitio.",
      "Si tienes una casa rural, un taller, una tienda o un proyecto de arquitectura pequeña en Canarias o península y prefieres que el lugar salga tal como es cuando entra la luz de tarde, trabajo bien contigo. Estoy ampliando esta parte del archivo, así que hablamos claro de alcance y presupuesto desde el primer mensaje.",
    ],
    deliverables: [
      "Elegir las horas en que entra mejor luz natural en el espacio",
      "Líneas rectas, verticales bien alineadas y colores tal como son",
      "Vistas generales de la estancia junto a detalles de materiales reales",
      "Archivos de 32,5 MP listos para web, dossier o prensa",
      "Cesión de uso por escrito adaptada a lo que necesite tu estudio o negocio",
    ],
    idealFor:
      "Estudios pequeños, casas rurales, talleres, tiendas y hoteles que busquen fotos honestas con luz natural.",
    technicalSpecs: [
      { label: "Angular de espacios", value: "Canon EF-S 10-18mm f/4.5-5.6 IS STM" },
      { label: "Detalles y plano medio", value: "Canon RF-S 18-150mm f/3.5-6.3 IS STM" },
      { label: "Cámara", value: "Canon EOS R7 (RAW 14-bit · 32,5 MP)" },
      { label: "Iluminación", value: "100% luz natural (sin focos ni flashes)" },
    ],
    process: [
      {
        step: "01",
        title: "Ver el espacio y la hora",
        description:
          "Me mandas unas fotos rápidas con el móvil o un croquis y buscamos la hora del día con mejor luz.",
      },
      {
        step: "02",
        title: "Sesión con calma y luz natural",
        description:
          "Encuadres cuidados habitación por habitación, trabajando solo con la luz que entra por puertas y ventanas.",
      },
      {
        step: "03",
        title: "Revelado limpio y fiel",
        description:
          "Corrección de perspectiva y color natural sin HDR exagerados ni rellenos artificiales.",
      },
      {
        step: "04",
        title: "Galería privada y entrega",
        description:
          "Descarga en alta resolución y versión web con el uso acordado por escrito.",
      },
    ],
    faqs: [
      {
        q: "¿Llevas focos o flashes para estancias oscuras?",
        a: "No. Trabajo solo con la luz natural disponible y trípode, para que el sitio salga tal como se siente en persona y no como un catálogo artificial.",
      },
      {
        q: "¿Se pueden compartir las fotos con carpinteros, interioristas o colaboradores?",
        a: "Sí. Dejamos acordado por escrito quién puede usar las imágenes (estudio, propiedad o proveedores) para que todo quede claro.",
      },
    ],
    primaryCta: {
      label: "Consultar Reportaje de Arquitectura",
      href: "/contact?servicio=arquitectura-territorio&motivo=Encargo",
    },
    secondaryCta: {
      label: "Ver Archivo de Arquitectura",
      href: "/portfolio/arquitectura-urbana",
    },
  },
  {
    slug: "proyectos-documentales-fotografia-editorial",
    serviceId: "documental-editorial",
    kicker: "Documental · Oficios, Territorio y Editorial",
    title: "Proyectos Documentales y Fotografía Editorial",
    seoTitle: "Proyectos Documentales y Fotografía Editorial | JARAL",
    seoDescription:
      "Encargos de fotografía documental, reportajes de oficios tradicionales, memoria rural y cobertura editorial por Javier Espinosa Martínez desde Tenerife.",
    subtitle:
      "Reportajes de media y larga duración sobre oficios manuales, patrimonio vivo y territorio para editoriales, instituciones culturales y publicaciones.",
    category: "viajes-cultura",
    heroImage: "/images/portfolio/viajes-cultura/el-oficio-y-la-chispa.jpg",
    intro: [
      "El trabajo documental pide tiempo y discreción: entrar en un taller o en una plaza sin alterar lo que ocurre, aprovechar la luz que hay y dejar que las personas sigan con su tarea habitual sin posar para la cámara.",
      "Desarrollo ensayos fotográficos y reportajes por encargo para revistas culturales, editoriales, fundaciones e instituciones públicas que necesitan documentar oficios artesanales, arquitectura vernácula y vida cotidiana con rigor y mirada propia.",
    ],
    deliverables: [
      "Inmersión y documentación en campo con luz natural sin puestas en escena forzadas",
      "Reportajes completos editados y secuenciados para publicación impresa o exposición",
      "Archivos máster calibrados (TIFF 16-bit / JPEG 300 DPI) con metadatos y pies de foto contextuales",
      "Cesión de derechos editoriales o institucionales por escrito según el alcance del proyecto",
    ],
    idealFor:
      "Editoriales, revistas culturales y de viajes, instituciones públicas, museos etnográficos y fundaciones culturales.",
    technicalSpecs: [
      { label: "Cuerpo principal", value: "Canon EOS R7 (RAW 14-bit · 32,5 MP)" },
      { label: "Ópticas de reportaje", value: "Canon RF-S 18-150mm & EF 50mm f/1.8 STM" },
      { label: "Entrega máster", value: "TIFF 16-bit / JPEG 300 DPI en Sala Privada (/cliente)" },
      { label: "Ámbito geográfico", value: "Tenerife, Canarias, Península Ibérica y desplazamientos" },
    ],
    process: [
      {
        step: "01",
        title: "Documentación Previa y Guion Visual",
        description:
          "Definición del enfoque narrativo, localización de talleres o protagonistas y planificación de jornadas de trabajo.",
      },
      {
        step: "02",
        title: "Rodaje Discreto en Terreno",
        description:
          "Trabajo pausado con luz ambiente para recoger tanto los gestos del oficio como el contexto espacial que lo rodea.",
      },
      {
        step: "03",
        title: "Edición y Secuencia Narrativa",
        description:
          "Selección y revelado coherente de la serie junto a notas de campo sobre cada escena fotografiada.",
      },
      {
        step: "04",
        title: "Entrega Editorial o Expositiva",
        description:
          "Acceso privado para descarga de másters de imprenta y opción de producción de copias Fine Art para exposición.",
      },
    ],
    faqs: [
      {
        q: "¿Se pueden encargar reportajes de varios días fuera de Tenerife?",
        a: "Sí. Realizo desplazamientos tanto entre islas como a la Península Ibérica y el extranjero para proyectos documentales y reportajes editoriales.",
      },
      {
        q: "¿El reportaje puede adaptarse después a una exposición o catálogo impreso?",
        a: "Sí. Todos los archivos se trabajan en RAW de 32,5 MP y pueden entregarse tanto para maquetación editorial como en copias sobre papel algodón Fine Art mate de archivo.",
      },
    ],
    primaryCta: {
      label: "Solicitar Propuesta Documental",
      href: "/contact?servicio=documental-editorial&motivo=Encargo",
    },
    secondaryCta: {
      label: "Ver Archivo Documental",
      href: "/portfolio/viajes-cultura",
    },
  },
  {
    slug: "licencias-fotografia-fauna-naturaleza",
    serviceId: "licencias-fauna",
    kicker: "Fauna y Naturaleza · Archivo a 600mm",
    title: "Fotografía de Fauna y Licencias Editoriales de Naturaleza",
    seoTitle: "Licencias Editoriales de Fauna 600mm y Naturaleza | JARAL",
    seoDescription:
      "Archivo fotográfico y licencias editoriales de fauna a 600mm (Tenerife, Monfragüe, Despeñaperros, Gredos, Alemania y Austria) en luz natural.",
    subtitle:
      "Licencias de reproducción editorial y encargos de documentación ambiental a 600mm, indicando en cada obra el lugar real y las condiciones de la toma.",
    category: "fauna-naturaleza",
    heroImage: "/images/portfolio/fauna-naturaleza/mirada-del-lince-boreal.jpg",
    intro: [
      "Todas las imágenes de fauna y naturaleza de este archivo han sido tomadas con luz natural y sin manipulaciones generativas, trabajando a distancia con teleobjetivo de 600mm tanto en entorno natural abierto como en parques y centros de fauna, detallando con transparencia en cada ficha el lugar y las condiciones de captura.",
      "El catálogo está disponible bajo licencia Rights-Managed (RM) para editoriales, revistas científicas y de naturaleza, centros de interpretación ambiental, parques naturales y publicaciones culturales.",
    ],
    deliverables: [
      "Licencias Rights-Managed (RM) de archivo con exclusividad sectorial o temporal opcional",
      "Archivos máster a 300 DPI con registro EXIF íntegro y trazabilidad geográfica",
      "Encargos de documentación de biodiversidad, reservas naturales y turismo ornitológico",
      "Textos técnicos y notas de cuaderno de campo sobre las condiciones reales de captura",
    ],
    idealFor:
      "Editoriales científicas y de viajes, fundaciones de conservación, parques naturales, museos, agencias de comunicación ambiental y publicaciones culturales.",
    technicalSpecs: [
      { label: "Alcance óptico", value: "Sigma 150-600mm f/5-6.3 Contemporary (960mm equiv. APS-C)" },
      { label: "Resolución de archivo", value: "32,5 Megapíxeles · RAW sin alteración generativa" },
      { label: "Enclaves documentados", value: "Canarias, Monfragüe, Despeñaperros, Sierra de Gredos, Alemania, Austria" },
      { label: "Modalidad de cesión", value: "Licencia Editorial y Comercial Rights-Managed" },
    ],
    process: [
      {
        step: "01",
        title: "Identificación de Obras o Especie",
        description:
          "Selección directa desde el archivo online (/portfolio/fauna-naturaleza) o definición de un encargo de campo específico.",
      },
      {
        step: "02",
        title: "Cálculo de Licencia RM",
        description:
          "Presupuesto transparente según tirada, soporte (impreso, digital, expositivo), territorio y duración temporal.",
      },
      {
        step: "03",
        title: "Entrega de Máster TIFF / JPEG",
        description:
          "Envío inmediato del archivo de máxima resolución calibrado junto al certificado de licencia de reproducción.",
      },
    ],
    faqs: [
      {
        q: "¿En qué condiciones están tomadas las fotografías de fauna y llevan IA?",
        a: "Sin alteraciones ni elementos generados por IA: todas las imágenes cuentan con metadatos EXIF verificables y revelado respetuoso con la luz natural original. Lugar y condiciones se indican en cada ficha.",
      },
      {
        q: "¿Cómo puedo solicitar una licencia urgente para una revista o libro?",
        a: "Puedes indicar el título o código de la obra desde la página de Licencias (/licensing) o el formulario de contacto. La disponibilidad y envío de los archivos se coordinan directamente al formalizar la licencia.",
      },
    ],
    primaryCta: {
      label: "Solicitar Licencia o Encargo",
      href: "/licensing",
    },
    secondaryCta: {
      label: "Explorar Archivo de Fauna y Naturaleza",
      href: "/portfolio/fauna-naturaleza",
    },
  },
  {
    slug: "copias-fine-art-coleccionismo",
    serviceId: "prints-interiorismo",
    kicker: "Ediciones Limitadas · Papel Algodón Mate",
    title: "Láminas en Papel Algodón para Casas y Estudios",
    seoTitle: "Láminas Fine Art para Coleccionismo y Decoración | JARAL",
    seoDescription:
      "Láminas numeradas en tiradas cortas sobre papel algodón mate de archivo para casas, interioristas y hoteles pequeños.",
    subtitle:
      "Copias numeradas de 12 a 30 unidades en papel algodón mate, pensadas para colgar en casa o en estudios sin brillos ni tiradas industriales.",
    category: "paisajes-documental",
    heroImage: "/images/portfolio/paisajes-documental/cumbre-nevada-al-alba.jpg",
    intro: [
      "Cada copia se imprime bajo pedido con tintas pigmentadas sobre papel algodón mate de archivo. Sin barnices ni reflejos que molesten cuando le da la luz lateral de una ventana.",
      "Si estás amueblando una casa, un estudio pequeño o un hotel rural y quieres elegir una foto suelta o un juego de dos o tres para la misma pared, me mandas una foto del espacio y te digo qué tamaños funcionan mejor.",
    ],
    deliverables: [
      `Precios claros según tamaño: Estudio (${FORMAT_RANGES.estudio.min}–${FORMAT_RANGES.estudio.max} €), Galería (${FORMAT_RANGES.galeria.min}–${FORMAT_RANGES.galeria.max} €) y Gran Colección (${FORMAT_RANGES.coleccion.min}–${FORMAT_RANGES.coleccion.max} €)`,
      "Papel algodón mate de archivo (285–310 g/m²) elegido para cada fotografía",
      "Tiradas cortas y numeradas (máximo 12 a 30 copias por foto)",
      "Prueba visual a escala en la pared en la propia tienda (/prints)",
      "Envío asegurado sin marco dentro de tubo rígido con papel tisú libre de ácido",
    ],
    idealFor:
      "Personas que buscan una lámina de verdad para su casa, interioristas, pequeños hoteles y estudios de arquitectura.",
    technicalSpecs: [
      { label: "Papel", value: "Papel algodón Fine Art mate de archivo" },
      { label: "Tintas", value: "Tintas pigmentadas profesionales de archivo" },
      { label: "Tiradas máximas", value: "12 a 30 copias por foto" },
      { label: "Cómo llega", value: "Con margen blanco, sin marco · Tubo rígido asegurado" },
    ],
    process: [
      {
        step: "01",
        title: "Elegir foto y tamaño",
        description:
          "Puedes ver la escala real en el simulador de /prints o escribirme si tienes dudas entre dos fotos para una misma pared.",
      },
      {
        step: "02",
        title: "Impresión bajo pedido",
        description:
          "Imprimo cada copia por encargo con el perfil de color calibrado para papel algodón mate.",
      },
      {
        step: "03",
        title: "Numeración de la tirada",
        description:
          "Apunto tu copia en el registro de ediciones y queda numerada dentro de su tirada limitada.",
      },
      {
        step: "04",
        title: "Tubo rígido hasta tu puerta",
        description:
          "Sale enrollada en tubo rígido con tisú neutro y seguimiento; si llega dañada, se repone sin coste.",
      },
    ],
    faqs: [
      {
        q: "¿Por qué las obras se envían únicamente en tubo rígido sin enmarcar?",
        a: "Enviar la lámina Fine Art enrollada con papel tisú libre de ácido en un tubo rígido de alta densidad evita roturas de cristal en tránsito desde Tenerife, elimina sobrecostes volumétricos de transporte y permite al coleccionista enmarcar la obra en su ciudad con total seguridad.",
      },
      {
        q: "¿Ofreces condiciones especiales para estudios de interiorismo o proyectos de varias obras?",
        a: "Sí. Para proyectos de interiorismo, hoteles o adquisiciones de 3 o más obras (series y dípticos), se elabora una propuesta a medida con asesoramiento de formatos y papeles.",
      },
      {
        q: `¿Puedo adquirir cualquiera de las ${WORKS.length} obras directamente online?`,
        a: `Sí. Las ${WORKS.length} obras del archivo cuentan con valoración individual desde su ficha o desde el catálogo Fine Art (/prints).`,
      },
    ],
    primaryCta: {
      label: "Abrir Catálogo y Simulador Fine Art",
      href: "/prints",
    },
    secondaryCta: {
      label: "Consultar Proyecto de Interiorismo",
      href: "/contact?servicio=prints-interiorismo&motivo=Print%20Fine%20Art",
    },
  },
];

export function getServiceLandingBySlug(slug: string): ServiceLanding | undefined {
  return SERVICE_LANDINGS.find((s) => s.slug === slug);
}
