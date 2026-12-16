export type MockupRoomId =
  | "nordico"
  | "mediterraneo"
  | "roble"
  | "dormitorio"
  | "oscuro";

export interface MockupRoomSpec {
  id: MockupRoomId;
  image: string;
  labelEs: string;
  labelEn: string;
  furnitureRefEs: string;
  furnitureRefEn: string;
  isDarkWall: boolean;
  swatchColor: string;
  /** Porcentaje inferior libre por encima del mueble/sofá/cabecero */
  artworkBottomPct: number;
}

/**
 * Escenarios arquitectónicos reales (elevación frontal 3:2) compartidos entre
 * el probador individual de obra y los sets curados de pared.
 */
export const MOCKUP_ROOMS: MockupRoomSpec[] = [
  {
    id: "nordico",
    image: "/images/mockups/salon-nordico.jpg",
    labelEs: "Salón nórdico",
    labelEn: "Bright lounge",
    furnitureRefEs: "Sofá lino ~200 cm · Luz mañana",
    furnitureRefEn: "79 in linen sofa · Morning light",
    isDarkWall: false,
    swatchColor: "#EAE6DF",
    artworkBottomPct: 37,
  },
  {
    id: "mediterraneo",
    image: "/images/mockups/salon-mediterraneo.jpg",
    labelEs: "Villa terracota",
    labelEn: "Terracotta villa",
    furnitureRefEs: "Banco travertino ~190 cm · Caliza cálida",
    furnitureRefEn: "75 in travertine plinth · Warm clay",
    isDarkWall: false,
    swatchColor: "#C8AF97",
    artworkBottomPct: 31,
  },
  {
    id: "roble",
    image: "/images/mockups/estudio-roble.jpg",
    labelEs: "Estudio roble",
    labelEn: "Oak studio",
    furnitureRefEs: "Aparador roble ~185 cm · Luz difusa",
    furnitureRefEn: "73 in oak credenza · Diffused light",
    isDarkWall: false,
    swatchColor: "#C2BDB0",
    artworkBottomPct: 38,
  },
  {
    id: "dormitorio",
    image: "/images/mockups/dormitorio-lino.jpg",
    labelEs: "Dormitorio",
    labelEn: "Linen bedroom",
    furnitureRefEs: "Cabecero lino ~180 cm · Calma suave",
    furnitureRefEn: "71 in linen headboard · Quiet morning",
    isDarkWall: false,
    swatchColor: "#D6CEC2",
    artworkBottomPct: 38,
  },
  {
    id: "oscuro",
    image: "/images/mockups/galeria-oscura.jpg",
    labelEs: "Galería oscura",
    labelEn: "Dark gallery",
    furnitureRefEs: "Consola nogal ~180 cm · Estuco oscuro",
    furnitureRefEn: "71 in walnut console · Charcoal wall",
    isDarkWall: true,
    swatchColor: "#2C2926",
    artworkBottomPct: 32,
  },
];

export const MOCKUP_ROOM_MAP: Record<MockupRoomId, MockupRoomSpec> = Object.fromEntries(
  MOCKUP_ROOMS.map((room) => [room.id, room])
) as Record<MockupRoomId, MockupRoomSpec>;
