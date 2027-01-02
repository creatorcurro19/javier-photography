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
      "Regla de los dos tercios, comparativa 30×45, 50×70 y 70×100 cm, y selección de fotos horizontales en papel algodón Fine Art mate.",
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
        "tunel-de-laurisilva-en-la-bruma",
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
        titleEs: "Despachos, pasillos y rincones de lectura → Formato Estudio (30 × 45 cm)",
        titleEn: "Home Offices, Hallways & Reading Nooks → Studio Format (30 × 45 cm / 11.8 × 17.7 in)",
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
    seoTitleEs: "Láminas de Fauna Salvaje en 600mm para Salón | JARAL",
    seoTitleEn: "Large Wildlife Fine Art Prints (600mm) | JARAL",
    seoDescriptionEs:
      "Fotografía de fauna salvaje y aves a 600mm con luz natural: lince, lobo, gato montés, canario silvestre y rapaces en papel algodón mate.",
    seoDescriptionEn:
      "Limited wildlife prints shot in natural light at 600mm: lynx, wolf, wildcat, Atlantic canary, and birds of prey on matte cotton paper.",
    introEs:
      "Un teleobjetivo largo borra todo lo que distrae detrás del animal. Cuando cuelgas una foto así en un salón o un estudio, la pared respira mucho más que con una escena llena de ruido. Todas van sin flash ni cebos y en la ficha digo siempre si es campo abierto, reserva o santuario.",
    introEn:
      "A long 600mm lens strips away distracting backgrounds so the bird or animal stands out calmly against soft natural color. Every shot is taken in existing light with zero flash or bait, and each page states honestly whether it was in open country, a park, or a conservation sanctuary.",
    coverImage: "/images/portfolio/fauna-naturaleza/mirada-del-lince-boreal.jpg",
    filter: {
      category: "fauna-naturaleza",
      preferredSlugs: [
        "mirada-del-lince-boreal",
        "gato-montes-entre-follaje",
        "canario-sobre-tallo-verde",
        "zorzal-comun-sobre-musgo",
        "cuervo-canario-ante-las-cumbres",
        "despliegue-de-alas-en-la-cresta",
        "majestad-en-la-dehesa",
        "vuelvepiedras-en-la-orilla-volcanica",
      ],
    },
    tips: [
      {
        titleEs: "Papel algodón mate para texturas de pelaje y plumaje",
        titleEn: "Matte Archival Cotton Paper for Fur & Feather Detail",
        bodyEs:
          "El papel algodón mate de archivo evita los reflejos de las ventanas y deja ver el detalle fino de cada pluma o mirada sin brillos.",
        bodyEn:
          "Matte archival cotton paper cuts window glare while keeping crisp detail in eyes, fur, and feathers under natural room light.",
      },
      {
        titleEs: "Usa la Lupa 1:1 en cada ficha para comprobar el enfoque en el ojo",
        titleEn: "Use Our 1:1 Detail Loupe to Inspect Eye Sharpness",
        bodyEs:
          "Puedes inspeccionar la nitidez óptica real de cada captura (Canon EOS R7) directamente en su ficha antes de elegir entre Estudio, Galería o Gran Colección.",
        bodyEn:
          "You can inspect 1:1 optical detail directly inside every artwork page (captured on the Canon EOS R7) before choosing Studio, Gallery, or Collector sizes.",
      },
    ],
    faqs: [
      {
        qEs: "¿Cuántas copias existen de cada obra de fauna?",
        qEn: "How limited are JARAL wildlife editions?",
        aEs: "Cada obra está estrictamente limitada entre 12 y 25 ejemplares numerados en papel algodón Fine Art mate de archivo. Una vez cerrada la edición, no se vuelve a imprimir.",
        aEn: "Every wildlife piece is strictly capped between 12 and 25 numbered prints on matte archival cotton paper. Once sold out, the edition is permanently closed.",
      },
    ],
  },
  {
    slug: "fotografia-volcanica-minimalista",
    badgeEs: "Territorio · Teide, Anaga y Sahara",
    badgeEn: "Territory · Canary Islands & Sahara",
    titleEs: "Fotografía Volcánica y Paisajes Minimalistas",
    titleEn: "Minimalist Volcanic & Desert Landscape Fine Art Prints",
    seoTitleEs: "Láminas de Paisaje Volcánico y Sahara Minimal | JARAL",
    seoTitleEn: "Volcanic & Desert Landscape Art Prints | JARAL",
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
        "tunel-de-laurisilva-en-la-bruma",
        "luz-entre-la-niebla-del-monte",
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
        aEs: "Sí. Enviamos desde Canarias en tubo rígido de alta densidad (3–4 mm) con seguimiento y garantía legal de 3 años. Envío gratis en Canarias siempre y en pedidos desde 210 € (229 USD) a todo el mundo.",
        aEn: "Yes. Every print ships in a crush-proof 3–4 mm rigid tube with tracked air delivery and a 3-year legal warranty—FREE worldwide on orders over €210 ($229 USD).",
      },
    ],
  },
  {
    slug: "como-enmarcar-lamina-fine-art",
    badgeEs: "Enmarcado y Cuidado · Guía Práctica",
    badgeEn: "Archival Framing · Practical Guide",
    titleEs: "Cómo enmarcar una lámina sin cristal roto en casa",
    titleEn: "How to Frame an Unframed Fine Art Print (IKEA, Framebridge & Custom)",
    seoTitleEs: "Cómo Enmarcar Láminas Sin Marco (IKEA y Medida) | JARAL",
    seoTitleEn: "How to Frame an Unframed Fine Art Print | JARAL",
    seoDescriptionEs:
      "Por qué llegan sin marco en tubo rígido, cómo desenrollar papel algodón mate y marcos compatibles (IKEA 50×70, 70×100 cm o taller local).",
    seoDescriptionEn:
      "Why prints ship unframed in rigid tubes, how to flatten matte cotton paper safely, IKEA / Framebridge frame sizes, and UV glazing tips.",
    introEs:
      "Enviar sin marco en tubo rígido evita roturas de cristal, reduce el coste de transporte y te deja elegir la moldura que mejor va con tu pared (roble, nogal, negro mate o aluminio). Todas las láminas llegan con margen blanco de 3 a 5 cm listo para enmarcar.",
    introEn:
      "Shipping unframed in a crush-proof tube avoids broken glass, lowers shipping cost, and lets you match your own interior wood or matte-black finish. Every sheet arrives with a 3–5 cm archival white border ready for standard or custom frames.",
    coverImage: "/images/portfolio/arquitectura-urbana/artesonado-mudejar-la-laguna.jpg",
    filter: {
      preferredSlugs: [
        "mar-de-dunas-al-ocaso",
        "mirada-del-lince-boreal",
        "artesonado-mudejar-la-laguna",
        "cumbre-nevada-al-alba",
        "el-oficio-y-la-chispa",
        "tunel-de-laurisilva-en-la-bruma",
      ],
    },
    tips: [
      {
        titleEs: "1. Desenrollado suave sobre mesa limpia",
        titleEn: "1. Safe Unrolling on a Clean Flat Surface",
        bodyEs:
          "Al sacar la copia del tubo, manéjala solo por los márgenes blancos con manos limpias. Déjala reposar 24 h en plano bajo el propio papel tisú libre de ácido con unos libros sobre las esquinas.",
        bodyEn:
          "Handle the print only by its white archival borders with clean hands. Let it relax flat under the included acid-free tissue for 24 hours with soft weights on the corners before framing.",
      },
      {
        titleEs: "2. Compatibilidad directa con marcos estándar y servicios online",
        titleEn: "2. Direct Compatibility with Standard & Online Frames",
        bodyEs:
          "Nuestros tamaños Galería (50 × 70 cm) y Gran Colección (70 × 100 cm) encajan en marcos estándar de IKEA (RÖDALM, LOMVIKEN, HOVSTA), Leroy Merlin o tu taller habitual.",
        bodyEn:
          "Our Gallery (50 × 70 cm / 19.7 × 27.6 in) and Collector (70 × 100 cm / 27.6 × 39.4 in) sheets fit standard IKEA US frames (RÖDALM, LOMVIKEN, RIBBA) as well as mail-in framers like Framebridge or Simply Framed.",
      },
      {
        titleEs: "3. Conservación a largo plazo: cristal con filtro UV y luz indirecta",
        titleEn: "3. Long-Term Care: UV Glazing & Indirect Sunlight",
        bodyEs:
          "Si encargas enmarcado a medida en tienda local, pide trasera libre de ácido y cristal con filtro UV; evita la exposición directa al sol de mediodía para mantener los negros intactos.",
        bodyEn:
          "For custom framing at a local shop, ask for acid-free backing board and UV-filtering glass, and avoid harsh direct midday sun so deep blacks hold cleanly for decades.",
      },
    ],
    faqs: [
      {
        qEs: "¿Por qué no incluir el marco directamente desde el estudio?",
        qEn: "Why don't prints ship pre-framed from Tenerife?",
        aEs: "Un marco grande con cristal enviado por correo aéreo internacional triplica el coste de transporte y corre riesgo de rotura. En tubo rígido llega intacto y enmarcas en tu ciudad por mucho menos.",
        aEn: "Shipping large glazed frames internationally triples freight cost and risks shattered glass. Our 3–4 mm rigid tube arrives intact worldwide and lets you frame locally or via IKEA/Framebridge at far better value.",
      },
    ],
  },
  {
    slug: "papel-fine-art-edicion-limitada",
    badgeEs: "Papel y Tiradas · Qué Estás Comprando",
    badgeEn: "Cotton Paper & Editions · What You Buy",
    titleEs: "Qué es una lámina en papel algodón de edición limitada",
    titleEn: "Archival Matte Cotton Prints & Limited Editions Explained",
    seoTitleEs: "Papel Algodón Fine Art y Edición Limitada | JARAL",
    seoTitleEn: "Matte Cotton Fine Art Prints Explained | JARAL",
    seoDescriptionEs:
      "Qué significa una copia en papel algodón mate de archivo, tintas pigmentadas y edición limitada numerada de 12 a 30 ejemplares.",
    seoDescriptionEn:
      "What pigment printing on acid-free matte cotton paper means, why JARAL caps runs at 12–30 prints, and how tonal depth lasts decades.",
    introEs:
      "No todas las copias envejecen igual. Estas láminas no son pósters en papel estucado brillante: van impresas bajo pedido con tintas pigmentadas sobre papel algodón mate libre de ácido para conservar negros limpios y cero reflejos frente a una ventana.",
    introEn:
      "Not all prints age the same way. These are not glossy commercial posters: each copy is printed to order with archival pigment inks on acid-free matte cotton paper so shadows stay rich without window glare.",
    coverImage: "/images/portfolio/paisajes-documental/mar-de-dunas-al-ocaso.jpg",
    filter: {
      preferredSlugs: [
        "mar-de-dunas-al-ocaso",
        "mirada-del-lince-boreal",
        "cumbre-nevada-al-alba",
        "camino-del-atlantico-icod",
        "el-oficio-y-la-chispa",
        "zorzal-comun-sobre-musgo",
      ],
    },
    tips: [
      {
        titleEs: "Papel algodón mate libre de ácido + tintas pigmentadas",
        titleEn: "Acid-Free Matte Cotton Paper + Pigment Inks",
        bodyEs:
          "Cada lámina se imprime una a una bajo pedido en papel algodón mate con tintas pigmentadas de archivo y cero brillos molestos.",
        bodyEn:
          "Every piece is printed individually to order on acid-free matte archival cotton paper with pigment inks that eliminate harsh reflections under room light.",
      },
      {
        titleEs: "Tiradas estrictas de 12 a 30 copias numeradas",
        titleEn: "Strictly Capped Runs of 12 to 30 Numbered Prints",
        bodyEs:
          "Cada fotografía indica en tiempo real cuántas unidades quedan disponibles de su tirada (12 a 30 copias). Cuando se alcanza el límite, la edición queda cerrada definitivamente.",
        bodyEn:
          "Each artwork displays live remaining stock in its numbered run (12 to 30 prints). Once sold out, the edition is permanently closed.",
      },
      {
        titleEs: "Control técnico individual sin ampliaciones artificiales",
        titleEn: "Individual Optical Resolution Control Without Artificial Upscaling",
        bodyEs:
          "Limitamos el formato máximo disponible según la resolución real del archivo máster, el ISO y la nitidez óptica de cada captura para que cada lámina responda con detalle limpio.",
        bodyEn:
          "Maximum available sheet size is gated individually by each master file's real resolution, ISO, and optical sharpness so every print stays crisp.",
      },
    ],
    faqs: [
      {
        qEs: "¿Por qué una copia Fine Art cuesta más que una impresión estándar de tienda rápida?",
        qEn: "Why does an archival Fine Art edition cost more than a mass-market poster?",
        aEs: "Porque combina un archivo maestro calibrado por el autor, papel de conservación libre de blanqueadores ópticos, tintas pigmentadas de larga permanencia, revisión manual y una tirada limitada cerrada de solo 12 a 30 ejemplares.",
        aEn: "Because you receive an author-graded master reproduction on acid-free archival paper using archival pigment inks, individual inspection, and scarcity capped at 12–30 prints.",
      },
      {
        qEs: "¿Se vuelve a reimprimir una fotografía cuando la edición llega a 0?",
        qEn: "Will an edition ever be reprinted once it sells out?",
        aEs: "No. Una vez vendidos todos los ejemplares numerados de la serie, la obra queda marcada como agotada para proteger el valor de quienes ya coleccionan la edición.",
        aEn: "No. Once every numbered print in an edition is collected, no additional prints are issued.",
      },
    ],
  },
  {
    slug: "regalar-fotografia-de-autor",
    badgeEs: "Regalo Cultural · Láminas y Tarjeta Regalo",
    badgeEn: "Gift Guide · Collector Prints & Gift Cards",
    titleEs: "Guía para regalar fotografía Fine Art de autor sin equivocarte",
    titleEn: "Fine Art Photography Gift Guide: Collector Prints & Instant Gift Cards",
    seoTitleEs: "Regalar Fotografía Fine Art de Autor | JARAL",
    seoTitleEn: "Fine Art Photography Gift Guide | JARAL",
    seoDescriptionEs:
      "Cómo elegir una lámina Fine Art para regalar sin conocer la pared exacta, formato Estudio 30×45 cm o Tarjeta Regalo digital válida 12 meses.",
    seoDescriptionEn:
      "How to gift limited edition Fine Art photography confidently: versatile Studio 30×45 cm prints, subject selection tips, or instant 12-month Gift Cards.",
    introEs:
      "Regalar una obra fotográfica numerada convierte un regalo puntual en una pieza permanente para casa o despacho. Si conoces los gustos de la persona (naturaleza salvaje, paisaje volcánico, arquitectura o viajes) puedes regalar directamente una lámina en Formato Estudio o Galería; si prefieres que elija su obra y medidas exactas, la Tarjeta Regalo digital JARAL llega al instante y caduca a los 12 meses.",
    introEn:
      "Gifting a numbered Fine Art print turns an occasion into a lasting wall piece. When you know the recipient's taste—wildlife, volcanic peaks, Sahara dunes, or quiet architecture—choose a ready-to-frame Studio or Gallery edition; or send a digital JARAL Gift Card so they can test artworks right on their own wall and choose their favorite.",
    coverImage: "/images/portfolio/fauna-naturaleza/canario-sobre-tallo-verde.jpg",
    filter: {
      preferredSlugs: [
        "canario-sobre-tallo-verde",
        "mar-de-dunas-al-ocaso",
        "cumbre-nevada-al-alba",
        "el-oficio-y-la-chispa",
        "farola-y-sombra-en-la-cal",
        "cotorra-en-reposo",
      ],
    },
    tips: [
      {
        titleEs: "Si no conoces sus medidas: Formato Estudio (30 × 45 cm)",
        titleEn: "Unsure About Wall Size? Studio Format (30 × 45 cm / 11.8 × 17.7 in)",
        bodyEs:
          "Es el formato más versátil para regalar: encaja igual de bien en un escritorio, una estantería o un recibidor y no exige gran espacio de pared para brillar.",
        bodyEn:
          "Our Studio sheet fits bookshelves, desks, hallways, and gallery groupings effortlessly—making it the safest architectural choice when gifting a physical print.",
      },
      {
        titleEs: "¿Con dudas entre varias obras? Tarjeta Regalo instantánea",
        titleEn: "Let Them Choose: Instant Digital Fine Art Gift Card",
        bodyEs:
          "Disponible en importes de 120 €, 210 €, 350 € y 500 € en /regalar: funciona como saldo íntegro válido durante 12 meses para elegir obra, formato y probarla sobre su propia pared.",
        bodyEn:
          "Available in 120, 210, 350, and 500 EUR equivalents on our Gift Card page, delivered digitally with 12-month validity so the recipient can preview prints on their own wall.",
      },
      {
        titleEs: "Envío asegurado sin cristal ni riesgos",
        titleEn: "Safe Crush-Proof Tube Delivery Direct to Their Door",
        bodyEs:
          "Toda copia viaja protegida con papel tisú libre de ácido en tubo rígido de 3–4 mm, con margen blanco perimetral listo para enmarcar.",
        bodyEn:
          "Every print travels rolled in acid-free archival tissue inside a crush-proof 3–4 mm tube, complete with generous white framing borders.",
      },
    ],
    faqs: [
      {
        qEs: "¿Cuánto tarda en llegar una Tarjeta Regalo vs. una lámina física?",
        qEn: "How fast is Gift Card delivery compared to a printed edition?",
        aEs: "La Tarjeta Regalo digital incluye tu código inmediatamente tras completar la compra en /regalar. Las láminas físicas se imprimen bajo pedido en 7–10 días laborables más el tránsito asegurado en tubo rígido.",
        aEn: "Digital Gift Cards are issued immediately upon checkout completion. Physical archival prints take 7–10 business days to produce individually plus insured rigid-tube transit.",
      },
      {
        qEs: "¿Se puede devolver un regalo si no encaja en el espacio?",
        qEn: "Can a gifted print be returned if it doesn't fit the room?",
        aEs: "Sí: dispones de 14 días naturales desde la entrega para ejercer el derecho de desistimiento sin dar motivo (el coste de devolución corre a cargo del comprador y reembolsamos incluyendo el envío estándar de ida en un máximo de 14 días tras recibir la lámina o la prueba de envío). Si dudas entre obras o medidas, la Tarjeta Regalo permite elegir la lámina directamente.",
        aEn: "Yes—you have 14 calendar days from delivery to withdraw without giving a reason (return shipping is paid by the buyer, and we refund your payment including standard outbound shipping within 14 days max after receiving the print or proof of return shipment). If you're unsure of room size or taste, the Digital Gift Card lets them pick their own print.",
      },
    ],
  },
  {
    slug: "fotografia-arquitectura-luz-natural-interiores",
    badgeEs: "Arquitectura y Geometría · Interiores Contemporáneos",
    badgeEn: "Architectural Photography · Natural Light Studies",
    titleEs: "Láminas de arquitectura, piedra y luz natural para espacios serenos",
    titleEn: "Architectural Geometry & Natural Light Prints for Calm Interiors",
    seoTitleEs: "Láminas Fine Art de Arquitectura y Piedra | JARAL",
    seoTitleEn: "Architectural & Heritage Fine Art Wall Prints | JARAL",
    seoDescriptionEs:
      "Fotografía de arquitectura histórica, piedra y cal con luz natural para despachos, hoteles y salones minimalistas. Ediciones numeradas Fine Art.",
    seoDescriptionEn:
      "Architectural geometry, whitewashed walls, and twilight street studies shot strictly in natural light—curated limited-edition Fine Art wall prints.",
    introEs:
      "El cemento, la piedra y la madera quedan bien cuando las líneas de la pared respiran. Aquí tienes columnas, patios de cal al sol de Extremadura y callejones de noche hechos únicamente con la luz que había en el sitio, sin enderezar fachadas a la fuerza ni meter focos.",
    introEn:
      "Stone, limewash, and ironwork look best when geometry sits naturally. These prints—colonnades, whitewashed Extremadura walls, and twilight streets—were captured strictly in the light that was already there, without studio strobes or heavy artificial correction.",
    coverImage: "/images/portfolio/arquitectura-urbana/farola-y-sombra-en-la-cal.jpg",
    filter: {
      category: "arquitectura-urbana",
      preferredSlugs: [
        "artesonado-mudejar-la-laguna",
        "dintel-de-granito-y-madera",
        "fachada-rosa-al-crepusculo-tenerife",
        "farola-y-sombra-en-la-cal",
        "calleja-entre-muros-de-piedra",
        "paseo-nocturno-bajo-las-farolas",
        "balcon-canario-de-terracota",
        "ventanas-tomadas-por-el-bosque",
      ],
    },
    tips: [
      {
        titleEs: "Simetría e interiorismo: arcos, celosías y piedra",
        titleEn: "Symmetry & Rhythm: Arches, Latticework & Aged Stone",
        bodyEs:
          "Piezas como «Geometría del Cedro» (San Cristóbal de La Laguna), «Umbral de Granito» o «La Sombra y la Cal» ordenan visualmente paredes amplias con una paleta cálida de arena, granito tallado, madera y sombra profunda.",
        bodyEn:
          "Pieces like 'Cedar Geometry', 'Granite Threshold', and 'Shadow & Whitewash' anchor calm minimalist walls through balanced geometry and warm timber, dressed granite, and shadow tones.",
      },
      {
        titleEs: "Dípticos arquitectónicos con −15 % automático",
        titleEn: "Pair Architectural Works for 15% Collector Set Savings",
        bodyEs:
          "Combinar dos estudios nocturnos o dos láminas de piedra y cal de Villanueva de la Vera crea una secuencia expositiva continua en pasillos, salas de reuniones o cabeceros.",
        bodyEn:
          "Combining two nocturnal street studies or two stone-and-whitewash compositions builds a cohesive hallway or boardroom sequence while unlocking 15% off automatically.",
      },
      {
        titleEs: "Encargos de arquitectura y proyectos para estudios",
        titleEn: "Architectural Commissions & Studio Spec Projects",
        bodyEs:
          "Si buscas fotografía de obra nueva, hoteles o series de gran formato para un proyecto de interiorismo, consulta las opciones en Servicios e Interiorismo.",
        bodyEn:
          "For bespoke architectural documentation, boutique hotels, or multi-print interior specifications, explore our dedicated Architecture & Collector Services.",
      },
    ],
    faqs: [
      {
        qEs: "¿Qué marco funciona mejor para las láminas de arquitectura de JARAL?",
        qEn: "Which frame finish suits architectural Fine Art prints best?",
        aEs: "Moldura negra mate fina para acentuar el contraste arquitectónico (especialmente en escenas nocturnas y piedra oscura), o roble natural claro para escenas de cal y tonos tierra.",
        aEn: "A slim matte-black frame sharpens contrast on nocturnal and stonework studies, while natural oak brings warmth to sunlit plaster and sandstone hues.",
      },
      {
        qEs: "¿Pueden utilizarse estas imágenes también en gran mural corporativo bajo licencia?",
        qEn: "Can architectural works be licensed for large corporate murals?",
        aEs: "Sí. Además de las copias numeradas de 30 × 45 hasta 70 × 100 cm, nuestros archivos maestros TIFF en alta resolución permiten licencias para murales corporativos en /licensing.",
        aEn: "Yes. Alongside numbered editions up to 70 × 100 cm, uncompressed high-resolution TIFF masters can be licensed for custom large-scale corporate murals on /licensing.",
      },
    ],
  },
  {
    slug: "laminas-rallye-isla-tenerife-historico",
    badgeEs: "Motorsport · Tenerife · Ediciones Numeradas",
    badgeEn: "Historic Rally · Tenerife · Numbered Editions",
    titleEs: "Láminas del 52º Rallye Orvecame Isla Tenerife Histórico",
    titleEn: "Prints from the 52nd Rallye Orvecame Isla Tenerife Histórico",
    seoTitleEs: "Láminas Rallye Isla Tenerife Histórico · Vértice y Asistencia | JARAL",
    seoTitleEn: "Historic Rally Tenerife Fine Art Prints · Action & Paddock | JARAL",
    seoDescriptionEs:
      "Fotografías numeradas del tramo de El Tanque y asistencia del 52º Rallye Orvecame Isla Tenerife Histórico: clásicos al vértice, BMW E30, Golf MK1 y A112 Abarth.",
    seoDescriptionEn:
      "Numbered archival prints from El Tanque stage and service park at the 52nd Rallye Orvecame Isla Tenerife Histórico: cornering classics, BMW E30, Golf MK1, and A112 Abarth.",
    introEs:
      "Clásicos atacando el vértice a tres ruedas en el tramo de El Tanque, humo de neumático al salir de horquilla y calma mecánica en el parque de asistencia. Todas las láminas de la serie del 52º Rallye Orvecame Isla Tenerife Histórico se imprimen bajo pedido en papel algodón mate, sin brillos ni cristal roto.",
    introEn:
      "Classic rally cars lifting an inside wheel through El Tanque's hairpins, tire smoke off the apex, and quiet mechanical focus inside the service park. Every print from the 52nd Rallye Orvecame Isla Tenerife Histórico is made to order on matte archival cotton paper and shipped unframed in a rigid tube.",
    coverImage: "/images/portfolio/coches-rally/clasico-a-tres-ruedas.jpg",
    filter: {
      category: "coches-rally",
      preferredSlugs: [
        "clasico-a-tres-ruedas",
        "cruzada-sobre-el-asfalto",
        "rueda-en-el-aire",
        "apoyo-del-autobianchi-a112",
        "trazada-del-golf-mk1",
        "frontal-clasico-bmw-e30",
        "leyenda-con-librea-martini",
        "optica-clasica-en-el-box",
      ],
    },
    tips: [
      {
        titleEs: "Qué tamaño funciona en despacho, salón o garaje",
        titleEn: "Choosing the Right Size for Office, Living Room, or Garage",
        bodyEs:
          "Para un rincón junto al escritorio o regalo a un piloto, el formato Estudio (30 × 45 cm; 32 × 40 cm en el frontal del BMW E30) encaja fácil. Sobre un aparador o pared de garaje/salón, Galería (50 × 70 cm) o Gran Colección (70 × 100 cm) dejan leer bien el apoyo, el dorsal y el asfalto.",
        bodyEn:
          "For a desk corner or driver gift, Studio (30 × 45 cm; 32 × 40 cm on the BMW E30 front portrait) fits cleanly. Above a sideboard, garage bench, or living-room wall, Gallery (50 × 70 cm) or Grand Collection (70 × 100 cm) gives apex detail and asphalt texture room to breathe.",
      },
      {
        titleEs: "Acción en tramo + detalle de asistencia (−15 % en díptico)",
        titleEn: "Stage Action + Service Park Pairing (−15% Bundle)",
        bodyEs:
          "Combinar una cruzada o apoyo al vértice («Al Límite del Vértice», «Humo y Asfalto» o «Despegue en la Rasante» a 600mm) con una toma de parque cerrado («El Ritual de las Manos» o «Últimas Notas») cuenta el rally entero y aplica un 15 % automático al llevar 2 o más láminas.",
        bodyEn:
          "Pairing hard stage action ('On the Apex Limit', 'Smoke & Asphalt', or the 600mm 'Airborne Crest') with service-park quietness ('The Hand Ritual' or 'Final Pacenotes') tells the full weekend story and automatically unlocks 15% off on 2+ prints.",
      },
      {
        titleEs: "Papel mate sin reflejos y marco negro o aluminio",
        titleEn: "Glare-Free Matte Cotton Paper & Slim Black Framing",
        bodyEs:
          "El papel algodón mate mantiene limpios los negros de los neumáticos, los faros ámbar del BMW E30 y la carrocería sin reflejos de ventana. Queda especialmente sólido en marco negro mate fino (con paspartú blanco roto si quieres aire de galería).",
        bodyEn:
          "Matte cotton paper holds deep tire blacks, warm BMW E30 amber lamps, and painted bodywork without harsh glare. A slim matte-black frame works cleanly, with an optional off-white mat for a gallery finish.",
      },
    ],
    faqs: [
      {
        qEs: "¿Todas las obras de rally permiten llegar hasta Gran Colección (70 × 100 cm)?",
        qEn: "Are all historic rally prints available up to Grand Collection size?",
        aEs: "Sí. Las 16 láminas del 52º Rallye Orvecame Isla Tenerife Histórico están pensadas para formato máximo Colección (70 × 100 cm en las horizontales 3:2, 70 × 88 cm en el BMW E30 y 60 × 90 cm en las verticales).",
        aEn: "Yes. All 16 prints from the 52nd Rallye Orvecame Isla Tenerife Histórico support up to Grand Collection (70 × 100 cm on 3:2 horizontals, 70 × 88 cm on the BMW E30, and 60 × 90 cm on verticals).",
      },
      {
        qEs: "¿Cuánto cuesta el envío y cómo funcionan las devoluciones?",
        qEn: "What are the shipping rates and return terms?",
        aEs: "Envío incluido en tubo rígido para Canarias; Península y Baleares 18 € (gratis desde 210 €); Europa e internacional 29 € (gratis desde 210 € / $229 USD). Tienes 14 días naturales de desistimiento (devolución a cargo del comprador) y garantía legal de 3 años.",
        aEn: "Insured rigid-tube shipping is included in the Canary Islands; mainland Spain & Balearics €18 (free from €210); Europe & international €29 (free from €210 / $229 USD). You have a 14-day withdrawal right (buyer pays return shipping) and a 3-year legal warranty.",
      },
      {
        qEs: "¿Buscas otro dorsal o un coche concreto de esa edición?",
        qEn: "Looking for a specific car number or crew from that rally?",
        aEs: "Escríbenos desde /contact indicando el dorsal, el modelo o el tramo de El Tanque y reviso si tengo fotos sin publicar en mi archivo.",
        aEn: "Write to us via /contact with the car number, model, or El Tanque stage reference and I will check my unpublished archive.",
      },
    ],
  },
];

export function getCollectorGuideBySlug(slug: string): CollectorGuide | undefined {
  return COLLECTOR_GUIDES.find((g) => g.slug === slug);
}
