import type { GenerateCopyInput } from "./schemas";

/** Hashtags en 3 capas. La IA propone; aquí se limpian y se completan para que siempre salgan entre 10 y 12. */

export type HashtagLayers = { zona: string[]; intencion: string[]; rubro: string[] };

const PER_LAYER = 4;

const TYPE_WORDS: Record<GenerateCopyInput["property_type"], { one: string; many: string }> = {
  departamento: { one: "Departamento", many: "Depas" },
  casa: { one: "Casa", many: "Casas" },
  oficina: { one: "Oficina", many: "Oficinas" },
  local: { one: "LocalComercial", many: "Locales" },
  terreno: { one: "Terreno", many: "Terrenos" },
  otro: { one: "Inmueble", many: "Inmuebles" },
};

/** "Santiago de Surco" => "SantiagoDeSurco". Sin tildes, espacios ni signos: así se busca en redes. */
export function hashtagWord(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/#/g, " ")
    .split(/[^\p{L}\p{N}_]+/u)
    .filter(Boolean)
    .map((word) => word[0]!.toUpperCase() + word.slice(1))
    .join("")
    .slice(0, 60);
}

function defaults(input: GenerateCopyInput): HashtagLayers {
  const place = hashtagWord(input.district);
  const { one, many } = TYPE_WORDS[input.property_type];
  const deal = input.operation === "venta" ? "EnVenta" : "EnAlquiler";
  const action = input.operation === "venta" ? "Venta" : "Alquiler";
  return {
    zona: [place, `${many}En${place}`, `Vivir${place}`, `Inmuebles${place}`, `${place}Inmobiliaria`],
    intencion: [`${one}${deal}`, `${one}${deal}${place}`, `${many}${deal}`, `${action}De${many}`, `Busco${one}`],
    rubro: [
      // El sol solo se usa en Perú; con dólares no se puede asumir el país.
      ...(input.currency === "PEN" ? ["BienesRaicesPeru"] : []),
      "BienesRaices",
      "AgenteInmobiliario",
      "Inmobiliaria",
      "AsesorInmobiliario",
    ],
  };
}

export function buildHashtags(input: GenerateCopyInput, suggested?: HashtagLayers): string[] {
  const base = defaults(input);
  const seen = new Set<string>();
  return (["zona", "intencion", "rubro"] as const).flatMap((layer) => {
    const picked: string[] = [];
    // El distrito exacto va siempre primero.
    const candidates = [...(layer === "zona" ? base.zona.slice(0, 1) : []), ...(suggested?.[layer] ?? []), ...base[layer]];
    for (const candidate of candidates) {
      const word = hashtagWord(candidate);
      if (picked.length === PER_LAYER) break;
      if (word.length < 2 || seen.has(word.toLowerCase())) continue;
      seen.add(word.toLowerCase());
      picked.push(`#${word}`);
    }
    return picked;
  });
}
