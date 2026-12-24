import type { Plan } from "./schemas";

/** Reglas del estudio de flyers, sin React: formatos, zonas seguras, paletas y diferencias por plan. */

export type FlyerFormat = "post" | "story";
export type FlyerTemplate = "impacto" | "mosaico" | "resumen";
export type Insets = { top: number; right: number; bottom: number; left: number };

export const FLYER_FORMATS: Record<
  FlyerFormat,
  { label: string; sub: string; width: number; height: number; safe: Insets }
> = {
  post: {
    label: "Post 4:5",
    sub: "1080 × 1350",
    width: 1080,
    height: 1350,
    safe: { top: 80, right: 80, bottom: 80, left: 80 },
  },
  // Lo que tapan TikTok, Reels y Stories: barra superior, descripción y columna de botones.
  story: {
    label: "Story / TikTok 9:16",
    sub: "1080 × 1920",
    width: 1080,
    height: 1920,
    safe: { top: 250, right: 170, bottom: 420, left: 60 },
  },
};

/**
 * Colores del lienzo. Cada clave sobrescribe el token `--color-flyer-*` del mismo nombre.
 * `emerald` es el acento: se usa como texto sobre `paper`/`surface` y como relleno bajo `on-emerald`.
 */
export type FlyerColors = {
  paper: string;
  surface: string;
  sand: string;
  stone: string;
  ink: string;
  emerald: string;
  "emerald-dark": string;
  "emerald-soft": string;
  "on-emerald": string;
};

export type FlyerPalette = { id: string; label: string; pro: boolean; colors: FlyerColors };

const LIGHT: FlyerColors = {
  paper: "#faf8f5",
  surface: "#ffffff",
  sand: "#e8e1d5",
  stone: "#645d54",
  ink: "#1a1816",
  emerald: "#0f3d3e",
  "emerald-dark": "#0a2c2d",
  "emerald-soft": "#edf3f2",
  "on-emerald": "#ffffff",
};

const DARK: FlyerColors = {
  paper: "#12110f",
  surface: "#1c1a17",
  sand: "#3a352e",
  stone: "#a8a095",
  ink: "#f3efe8",
  emerald: "#7cc4b6",
  "emerald-dark": "#5fa598",
  "emerald-soft": "#18302c",
  "on-emerald": "#12110f",
};

export const FLYER_PALETTES = [
  { id: "claro", label: "Claro", pro: false, colors: LIGHT },
  { id: "oscuro", label: "Oscuro", pro: false, colors: DARK },
  {
    id: "medianoche",
    label: "Medianoche",
    pro: true,
    colors: {
      paper: "#0f1626",
      surface: "#18213a",
      sand: "#2e3a58",
      stone: "#a9b3c9",
      ink: "#f4f1ea",
      emerald: "#d9b878",
      "emerald-dark": "#bd9b5b",
      "emerald-soft": "#1f2a47",
      "on-emerald": "#0f1626",
    },
  },
  {
    id: "terracota",
    label: "Terracota",
    pro: true,
    colors: {
      paper: "#fbf4ee",
      surface: "#ffffff",
      sand: "#ecdccd",
      stone: "#6b574b",
      ink: "#2a1a13",
      emerald: "#9a4326",
      "emerald-dark": "#7a331b",
      "emerald-soft": "#f6e5db",
      "on-emerald": "#ffffff",
    },
  },
  {
    id: "oliva",
    label: "Oliva",
    pro: true,
    colors: {
      paper: "#f6f5ec",
      surface: "#ffffff",
      sand: "#dedcc6",
      stone: "#5c5d4a",
      ink: "#1f2115",
      emerald: "#4c5a27",
      "emerald-dark": "#39441c",
      "emerald-soft": "#e9ebd9",
      "on-emerald": "#ffffff",
    },
  },
  {
    id: "borgona",
    label: "Borgoña",
    pro: true,
    colors: {
      paper: "#1d0f14",
      surface: "#2a171e",
      sand: "#4a2c36",
      stone: "#c2a7ae",
      ink: "#f8eef0",
      emerald: "#e6a4b0",
      "emerald-dark": "#c98693",
      "emerald-soft": "#38202a",
      "on-emerald": "#1d0f14",
    },
  },
] as const satisfies readonly FlyerPalette[];

export type FlyerPaletteId = (typeof FLYER_PALETTES)[number]["id"] | "custom";

/**
 * Oferta de entrada: el Plan Gratis también puede quitar "Creado con vitri".
 * Con `false` pasa a ser exclusivo de Pro y el estudio muestra la invitación en su lugar.
 */
export const FREE_WATERMARK_REMOVAL: boolean = true;

export function canHideWatermark(plan: Plan, freeRemoval = FREE_WATERMARK_REMOVAL): boolean {
  return plan === "pro" || freeRemoval;
}

export function canUsePalette(plan: Plan, id: FlyerPaletteId): boolean {
  if (plan === "pro") return true;
  return FLYER_PALETTES.some((palette) => palette.id === id && !palette.pro);
}

/** "0F3D3E", "#0f3d3e" o "#fa0" => "#rrggbb". Devuelve null si no es un color hexadecimal. */
export function normalizeHex(input: string): string | null {
  const value = input.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{6}$/.test(value)) return `#${value}`;
  if (/^[0-9a-f]{3}$/.test(value)) return `#${[...value].map((char) => char + char).join("")}`;
  return null;
}

type Rgb = [number, number, number];

function channels(hex: string): Rgb {
  const at = (start: number) => Number.parseInt(hex.slice(start, start + 2), 16);
  return [at(1), at(3), at(5)];
}

/** Mezcla `amount` (0 a 1) de `b` en `a`. */
function mix(a: string, b: string, amount: number): string {
  const from = channels(a);
  const to = channels(b);
  const blend = (i: 0 | 1 | 2) =>
    Math.round(from[i] + (to[i] - from[i]) * amount)
      .toString(16)
      .padStart(2, "0");
  return `#${blend(0)}${blend(1)}${blend(2)}`;
}

function luminance(hex: string): number {
  const linear = (value: number) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = channels(hex);
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** Contraste WCAG entre dos colores `#rrggbb`. */
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const AA = 4.5;

/**
 * Paleta a partir de un solo color. Los colores claros van sobre la base oscura y los oscuros sobre
 * la clara, así se respeta el tono elegido. Los intermedios se oscurecen lo justo para cumplir AA.
 */
export function paletteFromHex(hex: string): FlyerColors {
  const isLegible = (color: string, base: FlyerColors) =>
    contrast(color, base.paper) >= AA && contrast(color, base.surface) >= AA;

  const base = !isLegible(hex, LIGHT) && isLegible(hex, DARK) ? DARK : LIGHT;
  let accent = hex;
  for (let step = 1; step <= 20 && !isLegible(accent, base); step++) accent = mix(hex, "#000000", step * 0.05);

  return {
    ...base,
    emerald: accent,
    "emerald-dark": mix(accent, "#000000", 0.2),
    "emerald-soft": mix(base.paper, accent, 0.12),
  };
}

export function flyerColors(id: FlyerPaletteId, customHex: string): FlyerColors {
  if (id === "custom") return paletteFromHex(customHex);
  return FLYER_PALETTES.find((palette) => palette.id === id)?.colors ?? LIGHT;
}

export function flyerColorVars(colors: FlyerColors): Record<`--${string}`, string> {
  return Object.fromEntries(Object.entries(colors).map(([name, value]) => [`--color-flyer-${name}`, value]));
}

/** Tamaño de letra para que un texto de una línea quepa en `width`. 0.64em cubre la cifra más ancha en extrabold. */
export function fitFontSize(text: string, width: number, max: number): number {
  return Math.min(max, Math.floor(width / (Math.max(1, text.length) * 0.64)));
}
