import type { PhotoCategory } from "@/types/photo";

export interface EditorialPinSpec {
  id: string;
  board: Exclude<PhotoCategory, "fauna-naturaleza" | "coches-rally">;
  imageSlug: string;
  photoSlug: string;
  room:
    | "oscuro"
    | "nordico"
    | "terracota"
    | "travertino"
    | "roble"
    | "dormitorio"
    | "oliva"
    | "pizarra"
    | "caliza"
    | "madera"
    | "azul"
    | "chimenea"
    | "burdeos"
    | "lino"
    | "estudio"
    | "salvia";
  targetPath: string;
  pubDateIso: string;
  titleOverrideEn: string;
  subtitleOverrideEn: string;
  pinTitle: string;
  pinDescription: string;
}

/**
 * Pines editoriales inéditos (guías de decoración, ensayos del cuaderno y series)
 * programados de forma espaciada para mantener activos los tableros de paisaje,
 * arquitectura y viajes sin repetir obras individuales ya publicadas en el feed.
 */
export const PINTEREST_EDITORIAL_PINS: EditorialPinSpec[] = [
  {
    id: "ed-guia-tamanos",
    board: "paisajes-documental",
    imageSlug: "editorial-guia-tamanos-sobre-sofa",
    photoSlug: "horizonte-de-dunas-al-atardecer",
    room: "caliza",
    targetPath: "/en/guias/guia-tamanos-sobre-sofa",
    pubDateIso: "2026-12-26T18:30:00.000Z",
    titleOverrideEn: "Sizing Wall Art Above a Sofa",
    subtitleOverrideEn: "Interior Scale Guide · Erg Chebbi Dune Print",
    pinTitle: "How to Choose Wall Art Size Above Your Sofa — 2/3 Living Room Rule",
    pinDescription:
      "Most living room prints end up too small for the wall. Explore our practical scale guide comparing 12×16, 20×28, and 28×40 inch fine art prints above sofas, beds, and credenzas—featured here with warm Erg Chebbi Sahara photography on matte cotton paper.",
  },
  {
    id: "ed-guia-regalar",
    board: "viajes-cultura",
    imageSlug: "editorial-regalar-fotografia-de-autor",
    photoSlug: "secadero-de-pimientos-en-la-vera",
    room: "dormitorio",
    targetPath: "/en/guias/regalar-fotografia-de-autor",
    pubDateIso: "2026-12-26T19:10:00.000Z",
    titleOverrideEn: "Documentary Wall Art Gifting",
    subtitleOverrideEn: "Collector Prints · La Vera, Spain",
    pinTitle: "Fine Art Photography Gift Guide — Warm Documentary Prints for Quiet Homes",
    pinDescription:
      "Choosing wall art as a thoughtful home gift comes down to natural light and timeless color. Browse small-batch documentary photographs from rural Spain and Morocco, shipped flat or rolled worldwide on museum cotton rag paper.",
  },
  {
    id: "ed-guia-enmarcar",
    board: "arquitectura-urbana",
    imageSlug: "editorial-como-enmarcar-lamina-fine-art",
    photoSlug: "artesonado-mudejar-la-laguna",
    room: "chimenea",
    targetPath: "/en/guias/como-enmarcar-lamina-fine-art",
    pubDateIso: "2026-12-27T18:30:00.000Z",
    titleOverrideEn: "Framing Fine Art Prints",
    subtitleOverrideEn: "Oak, Matte Black & Museum Mat Guide",
    pinTitle: "How to Frame an Unframed Fine Art Print (Mats, Glass & Oak Profiles)",
    pinDescription:
      "A clear visual walkthrough on pairing unframed 30×45, 50×70, and 70×100 cm archival photography prints with natural oak or matte black frames, anti-reflective glazing, and acid-free borders—illustrated above a limestone mantel.",
  },
  {
    id: "ed-serie-custodios",
    board: "viajes-cultura",
    imageSlug: "editorial-custodios",
    photoSlug: "el-oficio-y-la-chispa",
    room: "pizarra",
    targetPath: "/en/projects/custodios",
    pubDateIso: "2026-12-28T18:30:00.000Z",
    titleOverrideEn: "Custodians of Craft",
    subtitleOverrideEn: "Blacksmith Forge & Traditional Workshops Series",
    pinTitle: "Custodians of Craft — Documentary Workshop Wall Art Prints",
    pinDescription:
      "Inside traditional blacksmith forges, spice alleys, and neighborhood craft workshops photographed on location in Spain and Morocco. Explore the full documentary fine art series by Javier Espinosa.",
  },
  {
    id: "ed-guia-volcanica",
    board: "paisajes-documental",
    imageSlug: "editorial-fotografia-volcanica-minimalista",
    photoSlug: "estratos-volcanicos-junto-al-mar",
    room: "oliva",
    targetPath: "/en/guias/fotografia-volcanica-minimalista",
    pubDateIso: "2026-12-29T18:30:00.000Z",
    titleOverrideEn: "Minimalist Volcanic Wall Art",
    subtitleOverrideEn: "Basalt Coast & Teide Studies · Tenerife",
    pinTitle: "Minimalist Volcanic & Desert Landscape Prints for Earth-Toned Rooms",
    pinDescription:
      "Mineral textures, black basalt cliffs, and Sahara dunes bring grounded contrast to warm limewash, wood, and linen interiors. See how quiet Atlantic landscape prints pair with olive, oak, and terracotta rooms.",
  },
  {
    id: "ed-guia-arquitectura",
    board: "arquitectura-urbana",
    imageSlug: "editorial-fotografia-arquitectura-luz-natural-interiores",
    photoSlug: "farola-y-sombra-en-la-cal",
    room: "estudio",
    targetPath: "/en/guias/fotografia-arquitectura-luz-natural-interiores",
    pubDateIso: "2026-12-30T18:30:00.000Z",
    titleOverrideEn: "Architectural Light & Shadow",
    subtitleOverrideEn: "Minimalist Geometric Wall Art",
    pinTitle: "Architectural Geometry & Morning Light Prints for Calm Studios",
    pinDescription:
      "Clean geometric shadows on limewashed stone walls photographed early in the morning without artificial lighting. Ideal neutral focal points for minimalist studies, dining spaces, and quiet hallways.",
  },
  {
    id: "ed-cuaderno-oficios",
    board: "viajes-cultura",
    imageSlug: "editorial-oficios-y-calle-luz-natural",
    photoSlug: "artesana-de-sombreros-masca",
    room: "azul",
    targetPath: "/en/cuaderno/oficios-y-calle-luz-natural",
    pubDateIso: "2026-12-31T18:30:00.000Z",
    titleOverrideEn: "Street Craft in Ambient Light",
    subtitleOverrideEn: "Field Journal · Marrakech Alleyways",
    pinTitle: "Street Markets & Artisans — Documentary Photography Wall Art",
    pinDescription:
      "How ambient window light in covered medina alleys and local markets preserves shadow depth and human atmosphere—notes from the field journal of photographer Javier Espinosa.",
  },
  {
    id: "ed-cuaderno-tenerife",
    board: "paisajes-documental",
    imageSlug: "editorial-luz-y-bruma-en-tenerife",
    photoSlug: "tunel-de-laurisilva-en-la-bruma",
    room: "madera",
    targetPath: "/en/cuaderno/luz-y-bruma-en-tenerife",
    pubDateIso: "2027-01-01T18:30:00.000Z",
    titleOverrideEn: "Laurel Fog & Volcanic Peaks",
    subtitleOverrideEn: "Field Journal · Anaga & Mount Teide",
    pinTitle: "Dawn Light Between Mount Teide and Anaga Laurel Forest — Field Essay",
    pinDescription:
      "Trade-wind mist drifting through twisted Anaga laurel trees meets sub-zero pre-dawn frost on Mount Teide. Read the field notes on exposing subtle volcanic mist for matte archival prints.",
  },
  {
    id: "ed-cuaderno-arquitectura",
    board: "arquitectura-urbana",
    imageSlug: "editorial-geometria-silencio-arquitectura",
    photoSlug: "aleros-convergentes",
    room: "salvia",
    targetPath: "/en/cuaderno/geometria-silencio-arquitectura",
    pubDateIso: "2027-01-02T18:30:00.000Z",
    titleOverrideEn: "Timber Eaves & Quiet Angles",
    subtitleOverrideEn: "Field Journal · Architectural Framing",
    pinTitle: "Minimalist Architecture Wall Art — Timber Eaves & Quiet Light",
    pinDescription:
      "Converging timber eaves, granite sills, and late-afternoon shadows shape rhythmic minimalist architecture prints for modern living rooms, studies, and quiet hallways.",
  },
  {
    id: "ed-serie-medina",
    board: "viajes-cultura",
    imageSlug: "editorial-medina-y-kasbah",
    photoSlug: "almuerzo-en-la-medina",
    room: "terracota",
    targetPath: "/en/projects/medina-y-kasbah",
    pubDateIso: "2027-01-03T18:30:00.000Z",
    titleOverrideEn: "Medina, Atlas & Kasbah",
    subtitleOverrideEn: "Morocco Documentary Photo Series",
    pinTitle: "Morocco Wall Art Prints — Ochre Stone, Medina & High Atlas",
    pinDescription:
      "Warm ochre archways, High Atlas earthen villages, and shaded medina courtyards gathered in a cohesive Morocco fine art photography series on matte archival cotton paper.",
  },
  {
    id: "ed-guia-papel",
    board: "paisajes-documental",
    imageSlug: "editorial-papel-fine-art-edicion-limitada",
    photoSlug: "roque-cinchado-al-sol-teide",
    room: "lino",
    targetPath: "/en/guias/papel-fine-art-edicion-limitada",
    pubDateIso: "2027-01-04T18:30:00.000Z",
    titleOverrideEn: "Archival Matte Cotton Paper",
    subtitleOverrideEn: "Numbered Collector Editions Explained",
    pinTitle: "Matte Cotton Fine Art Prints — Mount Teide Volcanic Wall Art",
    pinDescription:
      "Why heavyweight acid-free matte cotton paper eliminates glare in sunlit living rooms and preserves deep volcanic rock textures—paired with Mount Teide fine art prints from Tenerife.",
  },
  {
    id: "ed-serie-villanueva",
    board: "arquitectura-urbana",
    imageSlug: "editorial-villanueva-de-la-vera",
    photoSlug: "entramados-de-villanueva-de-la-vera",
    room: "burdeos",
    targetPath: "/en/projects/villanueva-de-la-vera",
    pubDateIso: "2027-01-05T18:30:00.000Z",
    titleOverrideEn: "Timber, Adobe & Granite",
    subtitleOverrideEn: "Villanueva de la Vera Series",
    pinTitle: "Rustic European Village Wall Art — Timber & Stone Architecture Prints",
    pinDescription:
      "Centuries-old timber-framed facades, weathered chestnut eaves, and quiet granite alleys in Extremadura, Spain — warm neutral wall art prints for calm modern homes.",
  },
];

const EDITORIAL_BY_IMAGE_SLUG = new Map(
  PINTEREST_EDITORIAL_PINS.map((item) => [item.imageSlug, item])
);

export function getEditorialPinByImageSlug(
  imageSlug: string
): EditorialPinSpec | undefined {
  return EDITORIAL_BY_IMAGE_SLUG.get(imageSlug);
}

export function getEditorialPinsForBoard(board: string): EditorialPinSpec[] {
  return PINTEREST_EDITORIAL_PINS.filter((item) => item.board === board);
}
