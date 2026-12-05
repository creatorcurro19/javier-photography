import type { PhotoColorTone } from "@/data/photo-palettes";
import type { PhotoCategory } from "@/types/photo";

export interface CollectorGuide {
  slug: string;
  badgeEs: string;
  badgeEn: string;
  titleEs: string;
  titleEn: string;
  seoTitleEs: string;
  seoTitleEn: string;
  seoDescriptionEs: string;
  seoDescriptionEn: string;
  introEs: string;
  introEn: string;
  coverImage: string;
  filter: {
    category?: PhotoCategory;
    orientation?: "landscape" | "portrait";
    colorTone?: PhotoColorTone;
    preferredSlugs?: string[];
  };
  tips: {
    titleEs: string;
    titleEn: string;
    bodyEs: string;
    bodyEn: string;
  }[];
  faqs: {
    qEs: string;
    qEn: string;
    aEs: string;
    aEn: string;
  }[];
}

export const COLLECTOR_GUIDES: CollectorGuide[] = [
  {
    slug: "guia-tamanos-sobre-sofa",
    badgeEs: "Guía de Interiorismo · Escala Real",
    badgeEn: "Interior Sizing Guide · True Scale",
    titleEs: "Guía de tamaños: cómo elegir tu lámina sobre el sofá o cama",
    titleEn: "Print Sizing Guide: How to Choose Wall Art Above Your Sofa",
    seoTitleEs: "Guía de Tamaños de Láminas sobre Sofá y Pared | JARAL",
    seoTitleEn: "Wall Art Sizing Guide Above a Sofa or Bed | JARAL",
    seoDescriptionEs:
      "Regla de los dos tercios, comparativa 30×40, 50×70 y 70×100 cm, y selección de fotografías horizontales en papel Fine Art profesional de archivo.",
    seoDescriptionEn:
      "The 2/3 wall-art rule explained for 12×16, 20×28, and 28×40 in limited-edition Fine Art prints on archival paper, plus curated horizontal statement pieces.",
    introEs:
      "Elegir una lámina demasiado pequeña es el error más frecuente al decorar un salón. Sigue la regla de galería (ocupar entre el 60 % y el 75 % del ancho del sofá o aparador) y usa la herramienta «Tu propia pared» dentro de cualquier ficha para ver el encaje exacto.",
    introEn:
      "Choosing a print that is too small is the most common wall-art mistake. Follow the gallery 2/3 rule—covering 60% to 75% of your sofa or console width—and test any photograph directly on a photo of your own room.",
    coverImage: "/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg",
    filter: {
      orientation: "landscape",
      preferredSlugs: [
        "mar-de-dunas-al-ocaso",
        "mirada-del-lince-boreal",
        "cumbre-nevada-al-alba",
        "cuervo-canario-ante-las-cumbres",
        "el-paso-del-lobo",
        "paseo-nocturno-bajo-las-farolas",
      ],
    },
    tips: [
      {
        titleEs: "Sofá de 180–220 cm → Gran Colección (70 × 100 cm) o Díptico 50 × 70 cm",
        titleEn: "70–85 in Sofa → Collector (28 × 40 in) or a 20 × 28 in Diptych",
        bodyEs:
          "Una sola pieza de 70 × 100 cm enmarcada alcanza ~80 × 110 cm con paspartú, equilibrando el mueble sin recargar. Alternativamente, dos piezas Galería (50 × 70 cm) juntas con 6 cm de separación cubren ~115 cm y desbloquean el 15 % de descuento automático de Pack Coleccionista.",
        bodyEn:
          "A single 28 × 40 in print framed with its white border creates commanding presence without visual clutter. Alternatively, pairing two Gallery (20 × 28 in) prints 2–3 inches apart fills wide walls effortlessly and unlocks our automatic 15% Collector Set discount.",
      },
      {
        titleEs: "Altura perfecta de colgado: centro a 145–150 cm del suelo",
        titleEn: "Museum Hanging Height: 57–60 in Center from the Floor",
        bodyEs:
          "Mantén entre 20 y 25 cm entre el borde superior del respaldo del sofá y el borde inferior del marco para que la obra dialogue con el mobiliario en lugar de flotar demasiado alta.",
        bodyEn:
          "Leave 8 to 10 inches between the top of your sofa back and the bottom of the frame so the artwork feels visually anchored to the room.",
      },
      {
        titleEs: "Despachos, pasillos y rincones de lectura → Formato Estudio (30 × 40 cm)",
        titleEn: "Home Offices, Hallways & Reading Nooks → Studio Format (12 × 16 in)",
        bodyEs:
          "Ideal sobre escritorios, estanterías o en composiciones de tríptico vertical de 3 piezas del mismo lenguaje cromático.",
        bodyEn:
          "Ideal above a desk, sideboard corner, or grouped as a cohesive vertical triptych sharing a warm or volcanic palette.",
      },
    ],
    faqs: [
      {
        qEs: "¿El tamaño indicado incluye el margen blanco de conservación?",
        qEn: "Does the listed size include the archival white border?",
        aEs: "Sí. El formato del papel (ej. 50 × 70 cm) corresponde a la hoja completa con margen blanco de 3 a 5 cm alrededor de la imagen, pensado para encajar directamente en marcos estándar sin necesidad de paspartú extra.",
        aEn: "Yes. The paper size (e.g. 50 × 70 cm / 19.7 × 27.6 in) is the full sheet including a 3–5 cm archival white border, ready to drop into standard IKEA or custom frames without extra matting.",
      },
      {
        qEs: "¿Puedo probar la lámina en mi propia pared antes de comprar?",
        qEn: "Can I preview a print on my actual wall before ordering?",
        aEs: "Sí: en la ficha de cualquier obra pulsa «+ Tu propia pared» dentro del simulador de escala para cargar una foto de tu salón en tu navegador y mover la obra con marco negro o roble.",
        aEn: "Yes—on any artwork page, click '+ Upload your wall' inside the scale previewer to drag and resize the print (unframed, black frame, or natural oak) directly over a private photo of your room.",
      },
    ],
  },
  {
    slug: "laminas-fauna-salvaje-salon",
    badgeEs: "Colección Curada · Teleobjetivo 600mm",
    badgeEn: "Curated Collection · 600mm Natural Light",
    titleEs: "Láminas Fine Art de Fauna Salvaje para Salón y Despacho",
    titleEn: "Large Wildlife Fine Art Prints for Modern Interiors",
    seoTitleEs: "Láminas Fine Art de Fauna Salvaje en 600mm | JARAL",
    seoTitleEn: "Large Wildlife Fine Art Photography Prints (600mm) | JARAL",
    seoDescriptionEs:
      "Fotografía de fauna salvaje y aves en luz natural a 600mm: lince boreal, lobo, venado y aves atlánticas en papel Fine Art profesional de archivo.",
    seoDescriptionEn:
      "Numbered limited-edition wildlife fine art prints shot in natural light with a 600mm lens: boreal lynx, wolf, red stag, and birds on archival Fine Art paper.",
    introEs:
      "La fotografía de fauna con teleobjetivo largo (600mm) y fondos desenfocados limpia visualmente la pared y aporta una presencia serena y orgánica a salones contemporáneos y despachos. Todas nuestras capturas se realizan con luz natural, sin flash ni cebos, y detallan con transparencia su contexto documental.",
    introEn:
      "Long-telephoto (600mm) wildlife photography isolates wild subjects against clean, painterly natural bokeh—bringing quiet organic presence to modern living rooms and executive offices. Every frame is shot in 100% natural light with honest documentary provenance.",
    coverImage: "/images/portfolio/fauna-naturaleza/mirada-del-lince-boreal.jpg",
    filter: {
      category: "fauna-naturaleza",
      preferredSlugs: [
        "mirada-del-lince-boreal",
        "el-paso-del-lobo",
        "cuervo-canario-ante-las-cumbres",
        "despliegue-de-alas-en-la-cresta",
        "majestad-en-la-dehesa",
        "vuelvepiedras-en-la-orilla-volcanica",
      ],
    },
    tips: [
      {
        titleEs: "Papel Fine Art de archivo para texturas de pelaje y plumaje",
        titleEn: "Archival Fine Art Paper Enhances Fur & Feather Detail",
        bodyEs:
          "El papel Fine Art profesional de archivo absorbe reflejos de ventanas y realza la tridimensionalidad de cada pluma o mirada sin brillos molestos.",
        bodyEn:
          "Professional archival Fine Art paper eliminates window glare while rendering micro-contrast in eyes, fur, and feathers with subtle tonal depth.",
      },
      {
        titleEs: "Usa la Lupa 1:1 en cada ficha para comprobar el enfoque en el ojo",
        titleEn: "Use Our 1:1 Detail Loupe to Inspect Eye Sharpness",
        bodyEs:
          "Con 32,5 MP nativos (Canon EOS R7) puedes inspeccionar la nitidez real antes de encargar tamaños grandes de 50 × 70 o 70 × 100 cm.",
        bodyEn:
          "Captured at 32.5 MP on the Canon EOS R7, you can inspect 1:1 optical detail right inside every artwork page before choosing large Gallery or Collector sizes.",
      },
    ],
    faqs: [
      {
        qEs: "¿Cuántas copias existen de cada obra de fauna?",
        qEn: "How limited are JARAL wildlife editions?",
        aEs: "Cada obra está estrictamente limitada entre 12 y 25 ejemplares numerados en papel Fine Art profesional de archivo. Una vez cerrada la edición, no se vuelve a imprimir.",
        aEn: "Every wildlife piece is strictly capped between 12 and 25 numbered prints on professional archival Fine Art paper. Once sold out, the edition is permanently closed.",
      },
    ],
  },
  {
    slug: "fotografia-volcanica-minimalista",
    badgeEs: "Territorio · Teide, Anaga y Sahara",
    badgeEn: "Territory · Canary Islands & Sahara",
    titleEs: "Fotografía Volcánica y Paisajes Minimalistas",
    titleEn: "Minimalist Volcanic & Desert Landscape Fine Art Prints",
    seoTitleEs: "Láminas de Paisajes Volcánicos y Desierto Minimalista | JARAL",
    seoTitleEn: "Minimalist Volcanic & Desert Landscape Fine Art Prints | JARAL",
    seoDescriptionEs:
      "Láminas de paisajes volcánicos de Tenerife (Teide y Anaga) y dunas doradas del Sahara en tonos tierra y azul atlántico. Ediciones limitadas numeradas.",
    seoDescriptionEn:
      "Numbered limited-edition landscape prints of Tenerife volcanic peaks, misty laurel forests, and Sahara sand dunes in warm earth and Atlantic tones.",
    introEs:
      "De la piedra volcánica helada del Teide al amanecer a las aristas doradas del desierto del Sahara y la bruma húmeda de Anaga. Composiciones limpias de líneas puras que encajan con arquitectura minimalista, maderas naturales y paredes en tonos cálidos o piedra.",
    introEn:
      "From pre-dawn frost on Mount Teide to sculpted Sahara dune ridges and misty Canary laurel forests—clean, quiet compositions tailored for minimalist interiors, warm oak, limewash walls, and stone architecture.",
    coverImage: "/images/portfolio/paisajes-documental/cumbre-nevada-al-alba.jpg",
    filter: {
      category: "paisajes-documental",
      preferredSlugs: [
        "mar-de-dunas-al-ocaso",
        "cumbre-nevada-al-alba",
        "dunas-en-el-crepusculo",
        "luz-en-la-laurisilva",
        "el-aliento-del-monte",
        "roques-de-garcia-al-ocaso",
      ],
    },
    tips: [
      {
        titleEs: "Tonos arena y volcánicos: el trío ganador con marco de roble",
        titleEn: "Warm Sand & Basalt Tones Pair Effortlessly with Natural Oak Frames",
        bodyEs:
          "Las dunas doradas y la lava atlántica ganan calidez inmediata en moldura fina de roble natural o negro mate sobre paredes beige, blancas o gris piedra.",
        bodyEn:
          "Sahara ochres and volcanic basalt blacks harmonize effortlessly with thin natural oak or matte black gallery frames against warm white, cream, or concrete walls.",
      },
      {
        titleEs: "Díptico vertical o tríptico de horizonte (-15 % automático)",
        titleEn: "Build a Horizon Diptych or Triptych (Automatic 15% Off)",
        bodyEs:
          "Combina una amanecida del Teide con la bruma de Anaga o dos estudios de dunas para crear un relato geográfico continuo en tu salón.",
        bodyEn:
          "Pair Mount Teide at dawn with Anaga mist or two Sahara dune studies to create a cohesive architectural narrative across your wall.",
      },
    ],
    faqs: [
      {
        qEs: "¿Hacen envíos asegurados a Estados Unidos y toda Europa?",
        qEn: "Do you ship insured to the United States and Europe?",
        aEs: "Sí. Enviamos desde Canarias en tubo rígido de alta densidad (3–4 mm) con seguimiento y reposición gratuita por daño. Envío gratis en Canarias siempre y en pedidos desde 220 € (~240 USD) a todo el mundo.",
        aEn: "Yes. Every print ships in a crush-proof 3–4 mm rigid tube with tracked air delivery and 100% free damage replacement—FREE worldwide on orders over €220 (~$240 USD).",
      },
    ],
  },
  {
    slug: "como-enmarcar-lamina-fine-art",
    badgeEs: "Conservación de Museo · Guía Práctica",
    badgeEn: "Archival Framing · Practical Guide",
    titleEs: "Cómo enmarcar una lámina Fine Art sin perder calidad de museo",
    titleEn: "How to Frame an Unframed Fine Art Print (IKEA, Framebridge & Custom)",
    seoTitleEs: "Cómo Enmarcar Láminas Fine Art Sin Marco (Guía 2026) | JARAL",
    seoTitleEn: "How to Frame an Unframed Fine Art Print (Museum Guide) | JARAL",
    seoDescriptionEs:
      "Por qué enviamos sin marco en tubo rígido, cómo desenrollar papel Fine Art de archivo, marcos compatibles (IKEA 50×70 / 70×100, Framebridge) y conservación UV.",
    seoDescriptionEn:
      "Why archival prints ship unframed in rigid tubes, how to unroll Fine Art paper safely, compatible IKEA / Framebridge frame sizes, and UV glazing tips.",
    introEs:
      "Enviar sin marco en tubo rígido evita roturas de cristal, reduce la huella de transporte y te permite elegir la moldura exacta de tu decoración (roble, nogal, negro mate o aluminio). Todas las láminas JARAL llegan con un margen blanco de conservación de 3 a 5 cm listo para enmarcar sin recortar ni un milímetro de la fotografía.",
    introEn:
      "Shipping unframed in a crush-proof tube eliminates broken glass, lowers shipping fees, and lets you match your exact interior wood or matte-black finish. Every JARAL sheet arrives with a crisp 3–5 cm archival white border ready for off-the-shelf or custom museum framing.",
    coverImage: "/images/portfolio/arquitectura-urbana/columnata-de-la-madrasa.jpg",
    filter: {
      preferredSlugs: [
        "mar-de-dunas-al-ocaso",
        "mirada-del-lince-boreal",
        "columnata-de-la-madrasa",
        "cumbre-nevada-al-alba",
        "el-oficio-y-la-chispa",
        "luz-en-la-laurisilva",
      ],
    },
    tips: [
      {
        titleEs: "1. Desenrollado suave sobre mesa limpia",
        titleEn: "1. Safe Unrolling on a Clean Flat Surface",
        bodyEs:
          "Al sacar la copia del tubo, manéjala solo por los márgenes blancos con manos limpias (o guantes limpios sin pelusa). Déjala reposar 24 h en plano bajo el propio papel tisú libre de ácido con unos libros sobre las esquinas.",
        bodyEn:
          "Handle the print only by its white archival borders with clean hands. Let it relax flat under the included acid-free tissue for 24 hours with soft weights on the corners before framing.",
      },
      {
        titleEs: "2. Compatibilidad directa con marcos estándar y servicios online",
        titleEn: "2. Direct Compatibility with Standard & Online Frames",
        bodyEs:
          "Nuestros tamaños Galería (50 × 70 cm) y Gran Colección (70 × 100 cm) coinciden con marcos estándar de IKEA (RÖDALM, LOMVIKEN, HOVSTA), Leroy Merlin o enmarcadores online como Framebridge en EE. UU.",
        bodyEn:
          "Our Gallery (50 × 70 cm / 19.7 × 27.6 in) and Collector (70 × 100 cm / 27.6 × 39.4 in) sheets fit standard IKEA US frames (RÖDALM, LOMVIKEN, RIBBA) as well as mail-in framers like Framebridge or Simply Framed.",
      },
      {
        titleEs: "3. Conservación 100+ años: cristal antirreflejo UV y luz indirecta",
        titleEn: "3. 100+ Year Longevity: UV Glazing & Indirect Sunlight",
        bodyEs:
          "Si encargas enmarcado a medida en tienda local, pide trasera libre de ácido y cristal museo con filtro UV; evita la exposición directa al sol de mediodía para preservar los negros profundos décadas enteras.",
        bodyEn:
          "For custom framing at a local shop, ask for acid-free backing board and UV-filtering museum glass, and avoid harsh direct midday sun for lifetime archival permanence.",
      },
    ],
    faqs: [
      {
        qEs: "¿Por qué no incluir el marco directamente desde el estudio?",
        qEn: "Why don't prints ship pre-framed from Tenerife?",
        aEs: "Un marco grande con cristal enviado por correo aéreo internacional triplica el coste de transporte y tiene alto riesgo de rotura. Con nuestro tubo rígido de 3–4 mm el 99,8 % llega impecable y enmarcas en tu ciudad por una fracción del precio.",
        aEn: "Shipping large glazed frames internationally triples freight cost and risks shattered glass. Our 3–4 mm rigid tube arrives intact worldwide and lets you frame locally or via IKEA/Framebridge at far better value.",
      },
    ],
  },
];

export function getCollectorGuideBySlug(slug: string): CollectorGuide | undefined {
  return COLLECTOR_GUIDES.find((g) => g.slug === slug);
}
