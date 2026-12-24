import { loadFont as cargarFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as cargarJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { Easing, interpolate } from "remotion";

export const SERIF = cargarFraunces("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
export const SANS = cargarJakarta("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;

/** Copia de los tokens de src/app/globals.css de la app. */
export const C = {
  paper: "#faf8f5",
  surface: "#ffffff",
  sand: "#e8e1d5",
  stone: "#645d54",
  ink: "#1a1816",
  clay: "#a4472a",
  emerald: "#0f3d3e",
  emeraldSoft: "#edf3f2",
  mint: "#7cc4b6",
  chat: "#0b141a",
  chatIn: "#1f2c34",
  chatOut: "#005c4b",
  chatText: "#e9edef",
  chatMeta: "#8696a0",
  blue: "#53bdeb",
} as const;

export const FIJO = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Entrada 0 → 1 con salida suave. */
export const entra = (frame: number, desde: number, dura = 12) =>
  interpolate(frame, [desde, desde + dura], [0, 1], { ...FIJO, easing: Easing.bezier(0.16, 1, 0.3, 1) });

/** Entrada 0 → 1 con rebote. */
export const rebota = (frame: number, desde: number, dura = 16) =>
  interpolate(frame, [desde, desde + dura], [0, 1], { ...FIJO, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });

/** Valor fijo entre 0 y 1 para una semilla; así cada render sale igual. */
export const azar = (semilla: number) => {
  const x = Math.sin(semilla * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
