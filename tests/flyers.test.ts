import { describe, expect, it } from "vitest";
import {
  canHideWatermark,
  canUsePalette,
  contrast,
  FLYER_FORMATS,
  FLYER_PALETTES,
  fitFontSize,
  flyerColors,
  flyerColorVars,
  normalizeHex,
  paletteFromHex,
  type FlyerColors,
} from "@/lib/flyers";

function expectLegible(colors: FlyerColors) {
  for (const base of [colors.paper, colors.surface]) {
    for (const text of [colors.ink, colors.stone, colors.emerald]) {
      expect(contrast(text, base), `${text} sobre ${base}`).toBeGreaterThanOrEqual(4.5);
    }
  }
  expect(contrast(colors["on-emerald"], colors.emerald)).toBeGreaterThanOrEqual(4.5);
}

describe("formatos de flyer", () => {
  it("exporta a las medidas de IG/TikTok con su zona segura", () => {
    expect(FLYER_FORMATS.story).toMatchObject({
      width: 1080,
      height: 1920,
      safe: { top: 250, right: 170, bottom: 420, left: 60 },
    });
    expect(FLYER_FORMATS.post).toMatchObject({
      width: 1080,
      height: 1350,
      safe: { top: 80, right: 80, bottom: 80, left: 80 },
    });
  });

  it("reduce la letra de los precios largos", () => {
    expect(fitFontSize("US$ 245,000", 762, 72)).toBe(72);
    expect(fitFontSize("US$ 999,999,999,999 / mes", 762, 72)).toBeLessThan(50);
  });
});

describe("paletas por plan", () => {
  it("gratis: 2 paletas base; Pro: 4 más y color propio", () => {
    const ids = FLYER_PALETTES.map((palette) => palette.id);
    expect(ids.filter((id) => canUsePalette("free", id))).toEqual(["claro", "oscuro"]);
    expect(canUsePalette("free", "custom")).toBe(false);
    expect(ids.filter((id) => canUsePalette("pro", id))).toHaveLength(6);
    expect(canUsePalette("pro", "custom")).toBe(true);
  });

  it("quitar la marca de agua es gratis solo mientras dure la oferta de entrada", () => {
    expect(canHideWatermark("free")).toBe(true);
    expect(canHideWatermark("free", false)).toBe(false);
    expect(canHideWatermark("pro", false)).toBe(true);
  });

  it("todas las paletas cumplen contraste AA", () => {
    for (const { colors } of FLYER_PALETTES) expectLegible(colors);
  });
});

describe("color personalizado", () => {
  it("acepta hexadecimales y rechaza lo demás", () => {
    expect(normalizeHex(" 0F3D3E ")).toBe("#0f3d3e");
    expect(normalizeHex("#fa0")).toBe("#ffaa00");
    for (const value of ["", "#12", "#12345", "red", "#gggggg", "url(x)"]) expect(normalizeHex(value)).toBeNull();
  });

  it("cumple AA con cualquier color", () => {
    const steps = ["00", "33", "66", "80", "99", "cc", "ff"];
    for (const r of steps) for (const g of steps) for (const b of steps) expectLegible(paletteFromHex(`#${r}${g}${b}`));
  });

  it("respeta el tono elegido si ya es legible", () => {
    expect(paletteFromHex("#1f4e8c").emerald).toBe("#1f4e8c");
    expect(paletteFromHex("#ffd400").emerald).toBe("#ffd400");
  });

  it("genera las variables CSS del lienzo", () => {
    expect(flyerColorVars(flyerColors("custom", "#1f4e8c"))).toMatchObject({
      "--color-flyer-emerald": "#1f4e8c",
      "--color-flyer-on-emerald": "#ffffff",
    });
  });
});
