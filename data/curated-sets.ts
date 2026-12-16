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
      "Trío de textura eólica en la arena, cresta dunar y cruce de huellas en el Erg Chebbi para presidir un sofá amplio, cabecero o salón.",
    descriptionEn:
      "Cohesive vertical triptych pairing wind-sculpted sand ripples, sculptural dune curves, and desert crossroads to anchor a wide sofa, headboard, or living-room wall.",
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
      "Pareja horizontal del canario silvestre entre cañas atlánticas al atardecer. Tonos ámbar, oliva y crema para comedores o zonas de lectura.",
    descriptionEn:
      "Paired horizontal portraits of wild Atlantic canaries bathed in warm Canary Island sunset light and olive bokeh—crafted for serene dining rooms or reading corners.",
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
    subtitleEs: "Arquitectura marroquí · Tres verticales cálidas de medina y kasbah",
    subtitleEn: "Moroccan architecture · Three warm vertical stone & kasbah studies",
    descriptionEs:
      "Tres estudios verticales de la arquitectura marroquí bajo luz cálida: escalinata de la kasbah, zellij tallado y arco de la medina en tonos tierra.",
    descriptionEn:
      "Vertical architectural triptych pairing sunlit kasbah stone steps, carved zellij geometry, and a historic medina archway—proportioned for hallways, entryways, and earth-toned interiors.",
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
    subtitleEs: "Tenerife esencial · Bosque de Anaga, Teide y costa atlántica",
    subtitleEn: "Wild Tenerife · Cloud-forest mist, basalt spires & Atlantic light",
    descriptionEs:
      "Recorrido vertical por los tres paisajes icónicos de Tenerife: niebla esmeralda en la laurisilva de Anaga, agujas volcánicas de Las Cañadas y reflejo solar en orilla negra.",
    descriptionEn:
      "Three distinct vertical landscapes of Tenerife uniting misty emerald Anaga laurel forest, golden volcanic spires on Mount Teide, and Atlantic sunset sand reflections.",
    roomNoteEs: "Pared recomendada: 180–260 cm en salón o estudio con luz cálida",
    roomNoteEn: "Recommended wall: 70–102 in in living room or bright study",
    defaultRoom: "roble",
    defaultFormat: "galeria",
    photoIds: ["au-05", "pd-17", "pd-06"],
  },
  {
    id: "claroscuro-botanico-diptico",
    kind: "diptych",
    titleEs: "Verde en Claroscuro · Díptico",
    titleEn: "Botanical Chiaroscuro & Meadow · Diptych",
    subtitleEs: "Follaje dorado y pradera · Dos verticales 4:5 en verde profundo",
    subtitleEn: "Lush foliage & wild stillness · Paired 4:5 emerald wall studies",
    descriptionEs:
      "Diálogo en verdes profundos y luz dorada entre las hojas tropicales de poto y una cigüeña en calma sobre pradera densa. Aporta frescura orgánica a salones blancos o de madera clara.",
    descriptionEn:
      "Serene vertical pairing combining sunlit tropical pothos leaves and a white stork nestled in deep emerald grass—balanced to bring organic depth to bright Nordic or oak interiors.",
    roomNoteEs: "Pared recomendada: 120–190 cm sobre aparador, mesa o rincón de lectura",
    roomNoteEn: "Recommended wall: 47–75 in above sideboard or reading corner",
    defaultRoom: "nordico",
    defaultFormat: "galeria",
    photoIds: ["pd-23", "vc-08"],
  },
  {
    id: "serenidad-atlantica-diptico",
    kind: "diptych",
    titleEs: "Aves en Azul y Sol · Díptico",
    titleEn: "Coastal Serenity in Blue · Diptych",
    subtitleEs: "Garza blanca y gaviota · Minimalismo en azul cobalto para dormitorio",
    subtitleEn: "Minimalist coastal birds · Deep blue sky & sunlit white plumage",
    descriptionEs:
      "Pareja vertical 4:5 minimalista en tonos azul profundo y plumaje blanco iluminado al sol. Pensada específicamente para aportar calma sobre cabeceros de lino o dormitorios tranquilos.",
    descriptionEn:
      "Minimalist 4:5 coastal bird diptych in deep cobalt blue and luminous warm ivory tones, designed specifically for tranquil bedrooms above a linen headboard.",
    roomNoteEs: "Pared recomendada: 120–180 cm sobre cabecero o cómoda tranquila",
    roomNoteEn: "Recommended wall: 47–70 in above linen headboard or dresser",
    defaultRoom: "dormitorio",
    defaultFormat: "estudio",
    photoIds: ["fn-03", "fn-20"],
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
