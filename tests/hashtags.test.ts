import { describe, expect, it } from "vitest";
import { buildHashtags, hashtagWord } from "@/lib/hashtags";
import { aiCopySchema, OPERATIONS, PROPERTY_TYPES, type GenerateCopyInput } from "@/lib/schemas";

const input: GenerateCopyInput = {
  operation: "venta",
  property_type: "departamento",
  price: 1,
  currency: "PEN",
  district: "Jesús María",
};
const stored = { whatsapp: "a", portal: "b", tiktok_script: "c" };

describe("hashtags", () => {
  it("siempre son de 10 a 12, válidos y sin repetir, aunque la IA no proponga nada", () => {
    for (const operation of OPERATIONS) {
      for (const property_type of PROPERTY_TYPES) {
        for (const district of ["Jesús María", "a".repeat(80), "Ñaña", "¡¡"]) {
          const hashtags = buildHashtags({ ...input, operation, property_type, district });
          expect(hashtags.length).toBeGreaterThanOrEqual(10);
          expect(hashtags.length).toBeLessThanOrEqual(12);
          expect(new Set(hashtags.map((tag) => tag.toLowerCase())).size).toBe(hashtags.length);
          expect(aiCopySchema.safeParse({ ...stored, hashtags }).success, hashtags.join(" ")).toBe(true);
        }
      }
    }
  });

  it("combina las 3 capas, limpia lo que propone la IA y empieza por el distrito", () => {
    const tags = buildHashtags(input, {
      zona: ["#depas en Lima", "#JesúsMaría", "!!"],
      intencion: ["DepartamentoEnVentaLima"],
      rubro: ["#BienesRaicesPerú"],
    });
    expect(tags.slice(0, 2)).toEqual(["#JesusMaria", "#DepasEnLima"]);
    expect(tags).toHaveLength(12);
    expect(tags).toEqual(
      expect.arrayContaining(["#DepartamentoEnVentaLima", "#BienesRaicesPeru", "#AgenteInmobiliario"]),
    );
  });

  it("hashtagWord quita tildes, espacios y signos", () => {
    expect(hashtagWord("#Santiago de Surco!")).toBe("SantiagoDeSurco");
  });

  it("los textos guardados sin hashtags siguen siendo válidos", () => {
    expect(aiCopySchema.safeParse(stored).success).toBe(true);
  });
});
