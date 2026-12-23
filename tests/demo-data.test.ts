import { existsSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_AGENT_PROFILE, DEMO_CATALOG_HREF, DEMO_LISTINGS, DEMO_PROPERTY_HREF } from "@/lib/demo-data";
import { whatsappLink } from "@/lib/format";
import { getPublicCatalog, getPublicProperty } from "@/lib/server/public";

const { createClient } = vi.hoisted(() => ({
  createClient: vi.fn(() => {
    throw new Error("La demo no debe consultar Supabase");
  }),
}));
vi.mock("@supabase/supabase-js", () => ({ createClient }));

describe("demo pública", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://proyecto.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "clave-de-prueba");
    createClient.mockClear();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("sirve las 3 fichas y el catálogo en producción sin consultar Supabase", async () => {
    for (const listing of DEMO_LISTINGS) {
      expect(await getPublicProperty(listing.slug)).toEqual({ property: listing, agent: DEMO_AGENT_PROFILE });
    }
    expect((await getPublicCatalog("demo"))?.properties).toHaveLength(3);
    expect(createClient).not.toHaveBeenCalled();
  });

  it("cualquier otro slug sí consulta Supabase", () => {
    expect(() => getPublicProperty("depa-miraflores-2d-a4f1")).toThrow("no debe consultar");
    expect(() => getPublicCatalog("sofia-mendoza")).toThrow("no debe consultar");
  });

  it("los enlaces de la portada apuntan a páginas que existen", async () => {
    expect(await getPublicProperty(DEMO_PROPERTY_HREF.replace("/p/", ""))).not.toBeNull();
    expect(await getPublicCatalog(DEMO_CATALOG_HREF.replace("/a/", ""))).not.toBeNull();
  });

  it("usa fotos locales que existen, en distinto orden", () => {
    for (const photo of DEMO_LISTINGS.flatMap((listing) => listing.photos)) {
      expect(existsSync(`public${photo}`), photo).toBe(true);
    }
    expect(new Set(DEMO_LISTINGS.map((listing) => listing.photos[0])).size).toBe(3);
  });

  it("el botón de WhatsApp no apunta a ningún número", () => {
    expect(whatsappLink(DEMO_AGENT_PROFILE.whatsapp_number, "Hola")).toBe("https://wa.me/?text=Hola");
  });
});
