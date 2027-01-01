import type { FaunaCondiciones } from "@/types/photo";

export type SiteLang = "es" | "en";

export function normalizeRoutePath(rawPath: string): string {
  const clean = rawPath.split("#")[0].split("?")[0] || "/";
  if (clean === "/en" || clean === "/en/") return "/";
  if (clean.startsWith("/en/")) {
    const rest = clean.slice(3);
    return rest || "/";
  }
  return clean;
}

export function localizeHref(href: string, lang: SiteLang): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;

  const match = href.match(/^([^?#]*)(.*)$/);
  const rawPathname = match?.[1] || "/";
  const suffix = match?.[2] || "";

  if (
    rawPathname.startsWith("/api/") ||
    rawPathname.startsWith("/images/") ||
    rawPathname.startsWith("/_next/") ||
    /\.(xml|txt|html|ico|svg|png|jpg|jpeg|webp|avif)$/i.test(rawPathname)
  ) {
    return href;
  }

  const normalized = normalizeRoutePath(rawPathname);
  if (lang === "en") {
    const enPath = normalized === "/" ? "/en" : `/en${normalized}`;
    return `${enPath}${suffix}`;
  }
  return `${normalized}${suffix}`;
}

export function pickLang<T>(lang: SiteLang, es: T, en: T): T {
  return lang === "en" ? en : es;
}

const COUNTRY_EN: Record<string, string> = {
  España: "Spain",
  Alemania: "Germany",
  Marruecos: "Morocco",
  Austria: "Austria",
  Francia: "France",
};

export function translateCountry(country: string | undefined, lang: SiteLang): string | undefined {
  if (!country || lang !== "en") return country;
  return COUNTRY_EN[country] ?? country;
}

const CONDICIONES_EN: Record<FaunaCondiciones, string> = {
  silvestre: "Wild",
  santuario: "Sanctuary",
  cautiverio: "Captivity",
  "sin indicar": "Unspecified",
};

export function translateCondiciones(
  condiciones: FaunaCondiciones | undefined,
  lang: SiteLang
): string | undefined {
  if (!condiciones || condiciones === "sin indicar") return undefined;
  if (lang !== "en") return condiciones;
  return CONDICIONES_EN[condiciones] ?? condiciones;
}

const LOCATION_EN: Record<string, string> = {
  "Tenerife, Islas Canarias": "Tenerife, Canary Islands",
  "Tenerife, Islas Canarias (entorno natural abierto)":
    "Tenerife, Canary Islands (wild open habitat)",
  "Tenerife, Islas Canarias (entorno arbolado)":
    "Tenerife, Canary Islands (wooded habitat)",
  Alemania: "Germany",
  "Alemania (entorno natural abierto)": "Germany (wild open habitat)",
  "Desierto del Sahara, Marruecos": "Sahara Desert, Morocco",
  "Humedal Ibérico": "Iberian Wetland",
  "Santuario de Fauna Salvaje, Austria": "Wildlife Sanctuary, Austria",
  "Parque Nacional de Monfragüe, Cáceres": "Monfragüe National Park, Cáceres",
  "Parque Natural de Despeñaperros, Jaén": "Despeñaperros Natural Park, Jaén",
  "Sierra de Gredos": "Sierra de Gredos",
  "Costa de Tenerife, Islas Canarias": "Coast of Tenerife, Canary Islands",
  "Parque Nacional del Teide, Tenerife": "Teide National Park, Tenerife",
  "Litoral Atlántico, Canarias": "Atlantic Coast, Canary Islands",
  "Costa Norte de Tenerife, Canarias": "North Coast of Tenerife, Canary Islands",
  "Costa Atlántica, Tenerife": "Atlantic Coast, Tenerife",
  "Desierto del Sahara": "Sahara Desert",
  "Cordillera Ibérica": "Iberian System",
  "52º Rallye Orvecame Isla Tenerife Histórico · Tenerife":
    "52nd Rallye Orvecame Isla Tenerife Histórico · Tenerife",
  "Tramo de El Tanque · 52º Rallye Orvecame Isla Tenerife Histórico":
    "El Tanque Stage · 52nd Rallye Orvecame Isla Tenerife Histórico",
  "El Puerto de Santa María, Cádiz": "El Puerto de Santa María, Cádiz",
  "Monte de Laurisilva, Canarias": "Laurel Forest, Canary Islands",
  "Macizo de Anaga, Tenerife": "Anaga Massif, Tenerife",
  "Jardín Histórico": "Historic Garden",
  "Paseo Urbano": "Urban Promenade",
  "Cruces de Mayo · Los Realejos, Tenerife": "May Crosses · Los Realejos, Tenerife",
  "Plaza Jemaa el-Fna, Marrakech": "Jemaa el-Fna Square, Marrakech",
  "Bosque Caducifolio Ibérico": "Iberian Deciduous Forest",
  "Selva Negra, Alemania": "Black Forest, Germany",
  "Medina de Marrakech": "Medina of Marrakech",
  "Garganta de la Sierra de Gredos": "Sierra de Gredos Gorge",
  "Dehesa Ibérica, Extremadura": "Iberian Dehesa, Extremadura",
  "Villanueva de la Vera, Cáceres": "Villanueva de la Vera, Cáceres",
  "Comarca de La Vera, Cáceres": "La Vera Region, Cáceres",
  "Basílica de Nuestra Señora de la Candelaria, Candelaria, Tenerife":
    "Basilica of Our Lady of Candelaria, Candelaria, Tenerife",
  "Madrasa de Marrakech": "Marrakech Madrasa",
  "Monte Mediterráneo": "Mediterranean Scrubland",
  "Zoco de Marrakech": "Marrakech Souk",
  "Costa Volcánica, Islas Canarias": "Volcanic Coast, Canary Islands",
  Marrakech: "Marrakech",
  "Kasbah del Alto Atlas": "High Atlas Kasbah",
  "Palacio de la Bahía, Marrakech": "Bahia Palace, Marrakech",
  "Zoco de los Carpinteros, Marrakech": "Carpenters' Souk, Marrakech",
  "Cordillera del Alto Atlas": "High Atlas Mountains",
  "Valle del Sur y Alto Atlas": "Southern Valley & High Atlas",
  "Costa Atlántica, Islas Canarias": "Atlantic Coast, Canary Islands",
  "Costa Volcánica, Tenerife": "Volcanic Coast, Tenerife",
  "Encinar Ibérico": "Iberian Holm Oak Woodland",
  "Puerto de la Cruz, Tenerife": "Puerto de la Cruz, Tenerife",
  "Bocacangrejo, Tenerife": "Bocacangrejo, Tenerife",
  "Bocacangrejo, Tenerife, Islas Canarias": "Bocacangrejo, Tenerife, Canary Islands",
  "Güímar, Tenerife": "Güímar, Tenerife",
  "Güímar, Tenerife, Islas Canarias": "Güímar, Tenerife, Canary Islands",
  "Garachico, Tenerife": "Garachico, Tenerife",
  "Garachico, Tenerife, Islas Canarias": "Garachico, Tenerife, Canary Islands",
  "Puerto de la Cruz, Tenerife, Islas Canarias":
    "Puerto de la Cruz, Tenerife, Canary Islands",
  "Marrakech, Marruecos": "Marrakech, Morocco",
  "Hausach, Alemania": "Hausach, Germany",
  "Fischerbach, Alemania": "Fischerbach, Germany",
  "Triberg, Alemania": "Triberg, Germany",
  "París, Francia": "Paris, France",
  Marruecos: "Morocco",
  "San Cristóbal de La Laguna, Tenerife": "San Cristóbal de La Laguna, Tenerife",
  "Basílica de Nuestra Señora de la Candelaria, Tenerife":
    "Basilica of Our Lady of Candelaria, Tenerife",
  "Recinto botánico y aviario en Tenerife, Islas Canarias":
    "Botanical aviary & park in Tenerife, Canary Islands",
  // realLocation / lugar / evento
  "Tenerife, Islas Canarias (medianías y zonas arboladas)":
    "Tenerife, Canary Islands (midlands & wooded areas)",
  "Tenerife, Islas Canarias (costas y zonas arboladas)":
    "Tenerife, Canary Islands (coasts & wooded areas)",
  "Humedal acuático en medio natural": "Natural wetland habitat",
  "Santuario de fauna salvaje, Austria": "Wildlife sanctuary, Austria",
  "Parque Nacional de Monfragüe, Cáceres (Salto del Gitano)":
    "Monfragüe National Park, Cáceres (Salto del Gitano)",
  "Sierra de Gredos, Ávila / Cáceres": "Sierra de Gredos, Ávila / Cáceres",
  "Puerto de la Cruz / Norte de Tenerife, Islas Canarias":
    "Puerto de la Cruz / North Tenerife, Canary Islands",
  "Estanque y humedal natural, Península Ibérica":
    "Natural pond & wetland, Iberian Peninsula",
  "Bosque caducifolio, Península Ibérica": "Deciduous forest, Iberian Peninsula",
  "Selva Negra (Schwarzwald), Alemania": "Black Forest (Schwarzwald), Germany",
  "Garganta de la Sierra de Gredos, Cáceres / Ávila":
    "Sierra de Gredos Gorge, Cáceres / Ávila",
  "Dehesa de Extremadura": "Extremadura Dehesa",
  "Sierra de Gredos / La Vera, Cáceres": "Sierra de Gredos / La Vera, Cáceres",
  "Parque Rural de Anaga, Tenerife": "Anaga Rural Park, Tenerife",
  "Costa Norte de Tenerife, Islas Canarias": "North Coast of Tenerife, Canary Islands",
  "Costa Volcánica de Tenerife, Islas Canarias": "Volcanic Coast of Tenerife, Canary Islands",
  "Litoral Atlántico de Tenerife, Islas Canarias": "Atlantic Coast of Tenerife, Canary Islands",
  "Encinar y dehesa ibérica": "Iberian holm oak woodland & dehesa",
  "Tenerife, Islas Canarias (zonas arboladas)": "Tenerife, Canary Islands (wooded areas)",
  "Tramo de El Tanque, Tenerife": "El Tanque Stage, Tenerife",
  Tenerife: "Tenerife",
  "52º Rallye Orvecame Isla Tenerife Histórico":
    "52nd Rallye Orvecame Isla Tenerife Histórico",
  "Mariposario en Tenerife, Islas Canarias (recinto botánico cubierto)":
    "Butterfly house in Tenerife, Canary Islands (covered botanical enclosure)",
};

export function translateLocation(loc: string | undefined, lang: SiteLang): string | undefined {
  if (!loc || lang !== "en") return loc;
  if (LOCATION_EN[loc]) return LOCATION_EN[loc];
  return loc
    .replace(/,\s*Alemania\b/g, ", Germany")
    .replace(/,\s*Marruecos\b/g, ", Morocco")
    .replace(/,\s*España\b/g, ", Spain")
    .replace(/,\s*Islas Canarias\b/g, ", Canary Islands");
}

export function translatePaper(paper: string, lang: SiteLang): string {
  if (lang !== "en") return paper;
  if (paper.includes("Baritado") || paper.toLowerCase().includes("baryta")) {
    return "Professional Satin Archival Fine Art Paper";
  }
  return "Professional Archival Fine Art Paper";
}

function dimsWithInches(dims: string): string {
  const nums = dims.match(/\d+(?:[.,]\d+)?/g);
  if (!nums || nums.length < 2) return dims;
  const wIn = Math.round((parseFloat(nums[0].replace(",", ".")) / 2.54) * 10) / 10;
  const hIn = Math.round((parseFloat(nums[1].replace(",", ".")) / 2.54) * 10) / 10;
  return `${dims} / ${wIn} × ${hIn} in`;
}

export function translateMaxFormatReason(
  reason: string | undefined,
  lang: SiteLang
): string | undefined {
  if (!reason || lang !== "en") return reason;

  let m = reason.match(
    /^Archivo máster de ([\d,]+ MP)(?: con reducción de ruido AI)? \(([^)]+)\) apto para ampliación(?: limpia)? hasta Gran Colección \(([^)]+)\)\.$/
  );
  if (m) {
    const aiNote = reason.includes("con reducción de ruido AI") ? " with AI noise reduction" : "";
    return `${m[1].replace(",", ".")} master file${aiNote} (${m[2]}) suitable for enlargement up to Grand Collection (${dimsWithInches(m[3])}).`;
  }

  m = reason.match(
    /^Archivo máster de ([\d,]+ MP)(?: a ISO (\d+))? apto para ampliación(?: limpia)? hasta Gran Colección \(([^)]+)\)\.$/
  );
  if (m) {
    const isoPart = m[2] ? ` at ISO ${m[2]}` : "";
    return `${m[1].replace(",", ".")} master file${isoPart} suitable for enlargement up to Grand Collection (${dimsWithInches(m[3])}).`;
  }

  m = reason.match(
    /^Archivo máster (?:vertical |horizontal )?de ([\d,]+ MP) \((?:([^,)]+),\s*)?ISO (\d+)\):\s*apto para ampliación(?: limpia)? hasta Gran Colección \(([^)]+)\).*$/i
  );
  if (m) {
    const pxPart = m[2] ? `${m[2]}, ` : "";
    return `${m[1].replace(",", ".")} master file (${pxPart}ISO ${m[3]}): suitable for enlargement up to Grand Collection (${dimsWithInches(m[4])}) with clean optical sharpness.`;
  }

  m = reason.match(
    /^Archivo máster (?:vertical |horizontal )?de ([\d,]+ MP) \((?:([^,)]+),\s*)?ISO (\d+)\)(?: con reducción de ruido AI)?:\s*formato máximo recomendado Galería \(([^)]+)\).*$/i
  );
  if (m) {
    const orientation = /vertical/i.test(reason)
      ? "vertical "
      : /horizontal/i.test(reason)
      ? "horizontal "
      : "";
    const pxPart = m[2] ? `${m[2]}, ` : "";
    const aiNote = reason.includes("con reducción de ruido AI") ? " with AI noise reduction" : "";
    return `${m[1].replace(",", ".")} ${orientation}master file${aiNote} (${pxPart}ISO ${m[3]}): maximum recommended format is Gallery (${dimsWithInches(m[4])}) to preserve crisp detail and clean texture.`;
  }

  m = reason.match(
    /^Formato panorámico ([^ ]+) capturado a ISO (\d+):\s*recomendado hasta Galería \(([^)]+)\).*$/i
  );
  if (m) {
    return `${m[1]} panoramic capture at ISO ${m[2]}: recommended up to Gallery (${dimsWithInches(m[3])}) to preserve clean mineral texture.`;
  }

  m = reason.match(
    /^Captura (?:nocturna o en penumbra|nocturna(?: a 600mm)?|en sombra densa|en luz suave|en penumbra arbolada|al atardecer costero|costera|urbana al crepúsculo|en contraluz arbolado)?\s*(?:\(?\s*a ISO (\d+)|a ISO (\d+)|\(?ISO (\d+)\)?)(?:[^)]*?\(([\d,]+ MP)\))?[^:]*:\s*formato máximo recomendado Galería \(([^)]+)\).*$/i
  );
  if (m) {
    const iso = m[1] || m[2] || m[3] || "";
    const mpNote = m[4] ? ` (${m[4].replace(",", ".")})` : "";
    const dims = m[5];
    return `Low-light or high-shutter capture at ISO ${iso}${mpNote}: maximum recommended format is Gallery (${dimsWithInches(dims)}) to preserve organic texture and crisp detail.`;
  }

  if (/Obra exclusiva de archivo documental/i.test(reason)) {
    return "Documentary portfolio archive edition only (not offered for commercial print sales or licensing).";
  }

  return reason;
}

const DISCIPLINE_EN: Record<string, string> = {
  DOCUMENTAL: "DOCUMENTARY",
  PAISAJE: "LANDSCAPE",
  MOTOR: "MOTORSPORT",
  FAUNA: "WILDLIFE",
  ARQUITECTURA: "ARCHITECTURE",
};

export function translateDiscipline(discipline: string, lang: SiteLang): string {
  if (lang !== "en") return discipline;
  return DISCIPLINE_EN[discipline] ?? discipline;
}
