import { afterEach, describe, expect, it, vi } from "vitest";
import { formatPrice, whatsappLink } from "@/lib/format";
import { safeNext } from "@/lib/safe-next";
import { createPropertySchema, updateAgentSchema, updatePropertySchema } from "@/lib/schemas";
import { createSignedUploads, isOwnImageUrl } from "@/lib/server/r2";
import { propertySlug } from "@/lib/server/slug";

const AGENT = "11111111-1111-4111-8111-111111111111";

afterEach(() => vi.unstubAllEnvs());

describe("propertySlug", () => {
  it("genera slugs amigables", () => {
    expect(propertySlug({ property_type: "departamento", district: "Miraflores", bedrooms: 2 }, "a4f1")).toBe(
      "depa-miraflores-2d-a4f1",
    );
    expect(propertySlug({ property_type: "terreno", district: "San Martín de Porres", bedrooms: null }, "00ff")).toBe(
      "terreno-san-martin-de-porres-00ff",
    );
    expect(propertySlug({ property_type: "casa", district: "Ñaña", bedrooms: 0 })).toMatch(/^casa-nana-[0-9a-f]{4}$/);
  });

  it("siempre cumple el formato que exige la base de datos", () => {
    for (const district of ["漢字", "a".repeat(80), `${"a".repeat(59)} b`]) {
      const slug = propertySlug({ property_type: "otro", district, bedrooms: 3 });
      expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(slug.length).toBeLessThanOrEqual(120);
    }
  });
});

describe("esquemas", () => {
  const valid = {
    title: "Casa en Surco",
    operation: "venta",
    property_type: "casa",
    price: 1000,
    currency: "PEN",
    district: "Surco",
  };

  it("aplica valores por defecto solo al crear", () => {
    expect(createPropertySchema.parse(valid)).toMatchObject({ photos: [], status: "active", area_m2: null });
    expect(updatePropertySchema.parse({ price: 5 })).toEqual({ price: 5 });
  });

  it("rechaza datos inválidos", () => {
    const bad = [
      { price: 0 },
      { price: "1000" },
      { currency: "EUR" },
      { plan: "pro" },
      { agent_id: AGENT },
      { photos: ["javascript:alert(1)"] },
      { photos: Array(11).fill("https://x.test/a.webp") },
    ];
    for (const extra of bad) {
      expect(createPropertySchema.safeParse({ ...valid, ...extra }).success, JSON.stringify(extra)).toBe(false);
    }
    expect(updatePropertySchema.safeParse({}).success).toBe(false);
  });

  it("normaliza el WhatsApp y exige código de país", () => {
    expect(updateAgentSchema.parse({ whatsapp_number: "+51 987-654-321", agency_name: " " })).toEqual({
      whatsapp_number: "+51987654321",
      agency_name: null,
    });
    expect(updateAgentSchema.safeParse({ whatsapp_number: "987654321" }).success).toBe(false);
    expect(updateAgentSchema.safeParse({ plan: "pro" }).success).toBe(false);
  });
});

describe("R2", () => {
  const configure = () => {
    vi.stubEnv("R2_ENDPOINT", "https://cuenta.r2.cloudflarestorage.com");
    vi.stubEnv("R2_ACCESS_KEY_ID", "id");
    vi.stubEnv("R2_SECRET_ACCESS_KEY", "secreto");
    vi.stubEnv("R2_BUCKET", "fotos");
    vi.stubEnv("R2_PUBLIC_URL", "https://fotos.test/");
  };

  it("firma tipo y tamaño, sin checksum que el navegador no enviaría", async () => {
    configure();
    const [upload] = await createSignedUploads(AGENT, [{ content_type: "image/webp", size: 1234 }]);
    const url = new URL(upload!.upload_url);
    expect(url.pathname).toMatch(new RegExp(`^/fotos/agents/${AGENT}/[0-9a-f-]{36}\\.webp$`));
    expect(url.searchParams.get("X-Amz-SignedHeaders")).toBe("content-length;content-type;host");
    expect(url.searchParams.get("X-Amz-Expires")).toBe("300");
    expect([...url.searchParams.keys()].filter((key) => /checksum/i.test(key))).toEqual([]);
    expect(isOwnImageUrl(AGENT, upload!.public_url)).toBe(true);
  });

  it("solo acepta imágenes del propio agente", () => {
    configure();
    const file = "22222222-2222-4222-8222-222222222222.webp";
    expect(isOwnImageUrl(AGENT, `https://fotos.test/agents/${AGENT}/${file}`)).toBe(true);
    expect(isOwnImageUrl(AGENT, `https://fotos.test/agents/otro/${file}`)).toBe(false);
    expect(isOwnImageUrl(AGENT, `https://fotos.test/agents/${AGENT}/../otro/${file}`)).toBe(false);
    expect(isOwnImageUrl(AGENT, `https://fotos.test.evil.com/agents/${AGENT}/${file}`)).toBe(false);
  });

  it("sin configurar responde STORAGE_NOT_CONFIGURED", async () => {
    vi.stubEnv("R2_ENDPOINT", "");
    await expect(createSignedUploads(AGENT, [{ content_type: "image/webp", size: 1 }])).rejects.toMatchObject({
      code: "STORAGE_NOT_CONFIGURED",
    });
  });
});

it("safeNext solo permite rutas internas", () => {
  expect(safeNext("/dashboard/nueva?x=1")).toBe("/dashboard/nueva?x=1");
  for (const bad of [null, "", "https://evil.com", "//evil.com", "/\\evil.com", "/\t/evil.com", "javascript:x"]) {
    expect(safeNext(bad), String(bad)).toBe("/dashboard");
  }
});

it("formatea precios y enlaces de WhatsApp", () => {
  expect(formatPrice({ price: 245000, currency: "USD" })).toBe("US$ 245,000");
  expect(formatPrice({ price: 1500.5, currency: "PEN" })).toBe("S/ 1,500.50");
  expect(whatsappLink("+51900000000", "Hola ¿qué tal?")).toBe("https://wa.me/51900000000?text=Hola%20%C2%BFqu%C3%A9%20tal%3F");
  expect(whatsappLink(null, "x")).toBeNull();
});
