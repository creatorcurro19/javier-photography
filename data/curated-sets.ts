import type { PrintFormatId } from "@/data/formatos";
import type { Photo } from "@/types/photo";

export type CuratedSetKind = "diptych" | "triptych";

export interface CuratedWallSet {
  id: string;
  projectSlug: string;
  kind: CuratedSetKind;
  titleEs: string;
  titleEn: string;
  subtitleEs: string;
  subtitleEn: string;
  descriptionEs: string;
  descriptionEn: string;
  roomNoteEs: string;
  roomNoteEn: string;
  defaultFormat: PrintFormatId;
  photoIds: string[];
}

/**
 * Sets curados de pared (Dípticos y Trípticos) sincronizados con el descuento
 * automático Collector Bundle (-15 %) de /types/cart.ts y Stripe Checkout.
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
      "Trío de dunas saharianas en ocres cálidos y sombra limpia pensado para presidir un sofá amplio, cabecero o salón en ritmo continuo.",
    descriptionEn:
      "Cohesive vertical triptych of Sahara sand architecture in warm ochre and clean shadow, composed to anchor a wide sofa, headboard, or living-room wall.",
    roomNoteEs: "Pared recomendada: 180–260 cm sobre sofá o consola",
    roomNoteEn: "Recommended wall: 70–102 in above sofa or console",
    defaultFormat: "galeria",
    photoIds: ["pd-20", "pd-21", "pd-22"],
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
    defaultFormat: "galeria",
    photoIds: ["fn-43", "fn-31"],
  },
  {
    id: "marrakech-arquitectura-trio",
    projectSlug: "medina-y-kasbah",
    kind: "triptych",
    titleEs: "Geometría y Piedra en Marrakech · Tríptico",
    titleEn: "Marrakech Geometry & Shadow · Triptych",
    subtitleEs: "Arquitectura marroquí · Tres verticales cálidas de medina",
    subtitleEn: "Moroccan architecture · Three warm vertical courtyard studies",
    descriptionEs:
      "Tres estudios verticales de columnata, zellij y arcos de adobe en luz oblicua. Composiciones serenas para pasillos, recibidores o salones cálidos.",
    descriptionEn:
      "Vertical study in carved stucco, zellij geometry, and sunlit medina arches—proportioned for gallery hallways, entryways, and earth-toned interiors.",
    roomNoteEs: "Pared recomendada: 170–240 cm con 5–8 cm entre marcos",
    roomNoteEn: "Recommended wall: 67–95 in with 2–3 in spacing between frames",
    defaultFormat: "galeria",
    photoIds: ["vc-16", "vc-29", "au-08"],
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
