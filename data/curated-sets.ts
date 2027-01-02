import type { PrintFormatId } from "@/data/formatos";
import type { MockupRoomId } from "@/data/wall-mockups";
import type { Photo } from "@/types/photo";

export type CuratedSetKind = "diptych" | "triptych";

export interface CuratedWallSet {
  id: string;
  projectSlug?: string;
  kind: CuratedSetKind;
  titleEs: string;
  titleEn: string;
  subtitleEs: string;
  subtitleEn: string;
  descriptionEs: string;
  descriptionEn: string;
  roomNoteEs: string;
  roomNoteEn: string;
  defaultRoom: MockupRoomId;
  defaultFormat: PrintFormatId;
  photoIds: string[];
}

/**
 * Sets curados de pared (Dípticos y Trípticos) sincronizados con el descuento
 * automático Collector Bundle (-15 %) de /types/cart.ts y Stripe Checkout.
 * Cada combinación es validada automáticamente en build por scripts/check-sets.mjs
 * para garantizar variedad visual y evitar pares repetitivos.
 */
export const CURATED_WALL_SETS: CuratedWallSet[] = [
  {
    id: "silencio-del-desierto-trio",
    projectSlug: "silencio-del-desierto",
    kind: "triptych",
    titleEs: "El Silencio del Desierto · Tríptico",
    titleEn: "The Silence of the Desert · Triptych",
    subtitleEs: "Erg Chebbi al alba · Tres láminas verticales en armonía",
    subtitleEn: "Erg Chebbi at dawn · Three vertical desert studies",
    descriptionEs:
      "Tres verticales del Erg Chebbi al final de la tarde: rastro del viento en la arena, cresta de duna y un viajero abajo. Pensado para paredes anchas encima de un sofá.",
    descriptionEn:
      "Three vertical Erg Chebbi desert prints: wind-rippled sand, a high dune curve, and two riders below. Sized for wide living-room walls or above a sofa.",
    roomNoteEs: "Pared recomendada: 180–260 cm sobre sofá o consola",
    roomNoteEn: "Recommended wall: 70–102 in above sofa or console",
    defaultRoom: "mediterraneo",
    defaultFormat: "galeria",
    photoIds: ["pd-07", "pd-21", "pd-22"],
  },
  {
    id: "canarios-tenerife-diptico",
    projectSlug: "biodiversidad-canaria",
    kind: "diptych",
    titleEs: "Canarios en Luz Dorada · Díptico",
    titleEn: "Atlantic Canaries in Golden Light · Diptych",
    subtitleEs: "Tenerife silvestre · Dos formatos horizontales pareados",
    subtitleEn: "Wild Tenerife · Paired horizontal wildlife portraits",
    descriptionEs:
      "Dos fotos horizontales de canarios silvestres entre cañas al atardecer en Tenerife. Tienen el mismo amarillo suave y fondo verde apagado.",
    descriptionEn:
      "Two horizontal portraits of wild Atlantic canaries among reeds at sunset in Tenerife, matching warm amber light and muted olive tones.",
    roomNoteEs: "Pared recomendada: 140–220 cm en pareja paralela o vertical apilada",
    roomNoteEn: "Recommended wall: 55–86 in side-by-side or stacked",
    defaultRoom: "roble",
    defaultFormat: "galeria",
    photoIds: ["fn-43", "fn-31"],
  },
  {
    id: "marrakech-arquitectura-trio",
    projectSlug: "medina-y-kasbah",
    kind: "triptych",
    titleEs: "Geometría y Piedra en Marrakech · Tríptico",
    titleEn: "Marrakech Geometry & Shadow · Triptych",
    subtitleEs: "Marrakech · Tres verticales cálidas de piedra y cal",
    subtitleEn: "Morocco · Three warm vertical stone & archway prints",
    descriptionEs:
      "Tres verticales en tonos tierra de Marrakech: una escalinata de la kasbah, azulejo tallado y un arco de la medina a media tarde.",
    descriptionEn:
      "Three vertical Marrakech prints in earthy stone tones: kasbah steps, carved zellij tilework, and a sunlit medina arch.",
    roomNoteEs: "Pared recomendada: 170–240 cm con 5–8 cm entre marcos",
    roomNoteEn: "Recommended wall: 67–95 in with 2–3 in spacing between frames",
    defaultRoom: "nordico",
    defaultFormat: "galeria",
    photoIds: ["vc-36", "vc-29", "au-08"],
  },
  {
    id: "entre-la-bruma-y-el-volcan-trio",
    projectSlug: "entre-la-bruma-y-el-volcan",
    kind: "triptych",
    titleEs: "Laurisilva, Volcán y Océano · Tríptico",
    titleEn: "Laurel Mist, Volcano & Ocean · Triptych",
    subtitleEs: "Tenerife · Anaga, Teide y costa norte",
    subtitleEn: "Tenerife · Anaga forest mist, Teide & Atlantic coast",
    descriptionEs:
      "Tres verticales de Tenerife desde el monte hasta el mar: niebla entre laureles en Anaga, agujas de roca en el Teide y carabela atlántica en azul cobalto sobre la orilla.",
    descriptionEn:
      "Three vertical Tenerife views from high ridges to the sea: Anaga cloud mist, volcanic spires in Las Cañadas, and translucent cobalt-blue marine life along the Atlantic shore.",
    roomNoteEs: "Pared recomendada: 180–260 cm en salón o estudio con luz cálida",
    roomNoteEn: "Recommended wall: 70–102 in in living room or bright study",
    defaultRoom: "roble",
    defaultFormat: "galeria",
    photoIds: ["au-05", "pd-17", "fn-17"],
  },
  {
    id: "claroscuro-botanico-diptico",
    kind: "diptych",
    titleEs: "Verde en Claroscuro · Díptico",
    titleEn: "Botanical Chiaroscuro & Meadow · Diptych",
    subtitleEs: "Follaje dorado y pradera · Dos verticales 4:5 en verde",
    subtitleEn: "Golden leaves & meadow · Paired 4:5 deep green prints",
    descriptionEs:
      "Dos verticales muy verdes con luz de tarde: hojas de poto y una cigüeña quieta en mitad de un prado después de llover. Funcionan muy bien sobre paredes blancas o madera clara.",
    descriptionEn:
      "Two deep-green vertical photographs in late afternoon light: backlit pothos leaves and a white stork standing in damp meadow grass.",
    roomNoteEs: "Pared recomendada: 120–190 cm sobre aparador, mesa o rincón de lectura",
    roomNoteEn: "Recommended wall: 47–75 in above sideboard or reading corner",
    defaultRoom: "nordico",
    defaultFormat: "galeria",
    photoIds: ["pd-23", "vc-08"],
  },
  {
    id: "serenidad-atlantica-diptico",
    kind: "diptych",
    titleEs: "Azul Atlántico · Díptico",
    titleEn: "Atlantic Blue Serenity · Diptych",
    subtitleEs: "Carabela portuguesa y gaviota · Azul limpio para dormitorio",
    subtitleEn: "Portuguese man-of-war & gull · Clean Atlantic blue for quiet walls",
    descriptionEs:
      "Dos estudios verticales de fauna atlántica en Tenerife con paleta limpia de azul cobalto y luz de costa. Quedan serenos encima de un cabecero sin recargar la habitación.",
    descriptionEn:
      "Two vertical Atlantic wildlife studies from Tenerife sharing a calm cobalt-blue palette—serene enough to sit above a bedroom headboard without visual clutter.",
    roomNoteEs: "Pared recomendada: 120–180 cm sobre cabecero o cómoda tranquila",
    roomNoteEn: "Recommended wall: 47–70 in above linen headboard or dresser",
    defaultRoom: "dormitorio",
    defaultFormat: "estudio",
    photoIds: ["fn-17", "fn-20"],
  },
];

export function resolveCuratedSetPhotos(
  set: CuratedWallSet,
  catalog: Photo[]
): Photo[] {
  const byId = new Map(catalog.map((photo) => [photo.id, photo]));
  return set.photoIds
    .map((id) => byId.get(id))
    .filter((photo): photo is Photo => Boolean(photo));
}

export function getCuratedSetForProject(
  projectSlug: string
): CuratedWallSet | undefined {
  return CURATED_WALL_SETS.find((set) => set.projectSlug === projectSlug);
}
