import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ApiErrorBody, Property } from "@/lib/schemas";
import { DEMO_PROPERTIES } from "@/lib/server/demo/data";
import { resetDemo } from "@/lib/server/demo/store";

const gemini = vi.hoisted(() => ({ generateContent: vi.fn() }));
vi.mock("@google/genai", async (original) => ({
  ...(await original<typeof import("@google/genai")>()),
  GoogleGenAI: class {
    models = gemini;
  },
}));

const { ApiError: GeminiError } = await import("@google/genai");
const agentRoute = await import("@/app/api/agent/route");
const listRoute = await import("@/app/api/properties/route");
const itemRoute = await import("@/app/api/properties/[id]/route");
const uploadRoute = await import("@/app/api/upload-url/route");
const copyRoute = await import("@/app/api/generate-copy/route");

const [FIRST] = DEMO_PROPERTIES as [Property, Property];
const URL_BASE = "http://localhost/api";
const request = (method: string, body?: unknown, path = "") =>
  new Request(URL_BASE + path, { method, body: typeof body === "string" ? body : JSON.stringify(body) });
const context = (id: string) => ({ params: Promise.resolve({ id }) });
const errorOf = async (response: Response) => ((await response.json()) as ApiErrorBody).error;

const input = {
  title: "Casa en Surco",
  operation: "alquiler",
  property_type: "casa",
  price: 3500,
  currency: "PEN",
  district: "Santiago de Surco",
};

beforeEach(() => {
  resetDemo();
  gemini.generateContent.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
  for (const name of ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "GEMINI_API_KEY", "GEMINI_MODEL", "R2_ENDPOINT"]) {
    vi.stubEnv(name, "");
  }
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("/api/properties", () => {
  it("aplica el límite al crear y al reactivar, y libera el cupo al vender", async () => {
    const blocked = await listRoute.POST(request("POST", input));
    expect(blocked.status).toBe(403);
    expect((await errorOf(blocked)).code).toBe("PLAN_LIMIT_REACHED");

    const sell = await itemRoute.PATCH(request("PATCH", { status: "sold" }), context(FIRST.id));
    expect(sell.status).toBe(200);
    const created = await listRoute.POST(request("POST", input));
    expect(created.status).toBe(201);
    const { property } = (await created.json()) as { property: Property };
    expect(property.slug).toMatch(/^casa-santiago-de-surco-[0-9a-f]{4}$/);
    expect(property).toMatchObject({ ...input, photos: [], status: "active", ai_copy: null });

    const reactivated = await itemRoute.PATCH(request("PATCH", { status: "active" }), context(FIRST.id));
    expect((await errorOf(reactivated)).code).toBe("PLAN_LIMIT_REACHED");
  });

  it("permite guardar como vendida aunque no haya cupo", async () => {
    expect((await listRoute.POST(request("POST", { ...input, status: "sold" }))).status).toBe(201);
  });

  it("un PATCH parcial no toca el resto", async () => {
    const response = await itemRoute.PATCH(request("PATCH", { price: 200000 }), context(FIRST.id));
    expect(await response.json()).toEqual({ property: { ...FIRST, price: 200000 } });
  });

  it("filtra por estado, borra y responde 404", async () => {
    await itemRoute.PATCH(request("PATCH", { status: "sold" }), context(FIRST.id));
    const list = await listRoute.GET(request("GET", undefined, "/properties?status=sold"));
    expect(((await list.json()) as { properties: Property[] }).properties.map((p) => p.id)).toEqual([FIRST.id]);
    expect((await listRoute.GET(request("GET", undefined, "/properties?status=x"))).status).toBe(400);

    expect((await itemRoute.DELETE(request("DELETE"), context(FIRST.id))).status).toBe(204);
    expect((await itemRoute.GET(request("GET"), context(FIRST.id))).status).toBe(404);
    expect((await itemRoute.GET(request("GET"), context("no-es-uuid"))).status).toBe(404);
  });

  it("explica los errores de validación en español", async () => {
    const response = await listRoute.POST(request("POST", { ...input, price: -1 }));
    expect(response.status).toBe(400);
    const error = await errorOf(response);
    expect(error.code).toBe("VALIDATION_ERROR");
    expect(error.details?.[0]?.path).toBe("price");
    expect(error.details?.[0]?.message).toMatch(/demasiado pequeño/i);
    expect((await listRoute.POST(request("POST", "{roto"))).status).toBe(400);
  });
});

describe("/api/agent", () => {
  it("edita el perfil, pero no el plan", async () => {
    const ok = await agentRoute.PATCH(request("PATCH", { whatsapp_number: "+52 55 1234 5678" }));
    expect(((await ok.json()) as { agent: unknown }).agent).toMatchObject({ whatsapp_number: "+525512345678" });
    expect((await agentRoute.PATCH(request("PATCH", { plan: "pro" }))).status).toBe(400);
  });
});

describe("/api/upload-url", () => {
  const file = { content_type: "image/webp", size: 1000 };
  const code = async (body: unknown) => (await errorOf(await uploadRoute.POST(request("POST", body)))).code;

  it("valida tipo, peso y cantidad", async () => {
    expect(await code({ files: [{ ...file, content_type: "image/png" }] })).toBe("VALIDATION_ERROR");
    expect(await code({ files: [{ ...file, size: 2 * 1024 * 1024 + 1 }] })).toBe("VALIDATION_ERROR");
    expect(await code({ files: [] })).toBe("VALIDATION_ERROR");
    expect(await code({ files: Array(11).fill(file) })).toBe("PHOTO_LIMIT_REACHED");
    expect(await code({ property_id: FIRST.id, files: Array(8).fill(file) })).toBe("PHOTO_LIMIT_REACHED");
    expect(await code({ property_id: "99999999-9999-4999-8999-999999999999", files: [file] })).toBe("NOT_FOUND");
    expect(await code({ property_id: FIRST.id, files: Array(7).fill(file) })).toBe("STORAGE_NOT_CONFIGURED");
  });
});

describe("/api/generate-copy", () => {
  const copy = { whatsapp: "a", portal: "b", tiktok_script: "c" };
  const body = { ...input, title: undefined };
  const post = () => copyRoute.POST(request("POST", body));

  it("en demo sin clave devuelve un ejemplo", async () => {
    const response = await post();
    expect(response.status).toBe(200);
    expect(JSON.stringify(await response.json())).toContain("S/ 3,500 al mes");
    expect(gemini.generateContent).not.toHaveBeenCalled();
  });

  it("devuelve la respuesta validada de Gemini", async () => {
    vi.stubEnv("GEMINI_API_KEY", "clave");
    gemini.generateContent.mockResolvedValue({ text: JSON.stringify(copy) });
    expect(await (await post()).json()).toEqual({ copy });
  });

  it("usa un modelo estable que existe en la API v1 del SDK, salvo que GEMINI_MODEL lo cambie", async () => {
    vi.stubEnv("GEMINI_API_KEY", "clave");
    gemini.generateContent.mockResolvedValue({ text: JSON.stringify(copy) });
    await post();
    expect(gemini.generateContent).toHaveBeenLastCalledWith(expect.objectContaining({ model: "gemini-3.5-flash-lite" }));

    vi.stubEnv("GEMINI_MODEL", "gemini-3.8-flash");
    await post();
    expect(gemini.generateContent).toHaveBeenLastCalledWith(expect.objectContaining({ model: "gemini-3.8-flash" }));
  });

  it("traduce los fallos sin filtrar detalles", async () => {
    vi.stubEnv("GEMINI_API_KEY", "clave");
    for (const text of [undefined, "no json", "{}", JSON.stringify({ ...copy, portal: "" })]) {
      gemini.generateContent.mockResolvedValueOnce({ text });
      expect((await post()).status, String(text)).toBe(502);
    }
    gemini.generateContent.mockRejectedValueOnce(new GeminiError({ status: 429, message: "cuota secreta" }));
    const limited = await post();
    expect(limited.status).toBe(429);
    expect(JSON.stringify(await limited.json())).not.toContain("secreta");

    vi.spyOn(AbortSignal, "timeout").mockReturnValueOnce(AbortSignal.abort());
    gemini.generateContent.mockRejectedValueOnce(new Error("aborted"));
    expect((await post()).status).toBe(504);
  });

  it("registra el motivo del rechazo de Google sin exponer la clave", async () => {
    vi.stubEnv("GEMINI_API_KEY", '"AQ.clave-secreta-123"');
    const googleBody = {
      error: {
        code: 400,
        message: "API key not valid. Please pass a valid API key.",
        status: "INVALID_ARGUMENT",
        details: [{ "@type": "type.googleapis.com/google.rpc.ErrorInfo", reason: "API_KEY_INVALID" }],
      },
    };
    gemini.generateContent.mockRejectedValueOnce(new GeminiError({ status: 400, message: JSON.stringify(googleBody) }));

    expect((await post()).status).toBe(502);
    const logged = vi.mocked(console.error).mock.calls.flat().map(String).join("\n");
    expect(logged).toContain("[generate-copy]");
    expect(logged).toContain("HTTP 400 INVALID_ARGUMENT (API_KEY_INVALID)");
    expect(logged).toContain("API key not valid");
    expect(logged).toContain("modelo=gemini-3.5-flash-lite");
    expect(logged).toContain("entre comillas");
    expect(logged).not.toContain("clave-secreta-123");
  });

  it("registra el timeout", async () => {
    vi.stubEnv("GEMINI_API_KEY", "clave");
    vi.spyOn(AbortSignal, "timeout").mockReturnValueOnce(AbortSignal.abort());
    gemini.generateContent.mockRejectedValueOnce(new Error("aborted"));
    expect((await post()).status).toBe(504);
    expect(vi.mocked(console.error).mock.calls.flat().map(String).join("\n")).toContain("[generate-copy] Gemini no respondió");
  });
});

describe("en producción sin claves", () => {
  it("responde CONFIG_MISSING en lugar de datos de demo", async () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const response of [
      await agentRoute.GET(request("GET")),
      await listRoute.GET(request("GET")),
      await copyRoute.POST(request("POST", body())),
    ]) {
      expect(response.status).toBe(503);
      expect((await errorOf(response)).code).toBe("CONFIG_MISSING");
    }
  });
  const body = () => input;
});
