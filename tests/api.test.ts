import { DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { Part } from "@google/genai";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AI_DAILY_LIMITS, type ApiErrorBody, type Property } from "@/lib/schemas";
import { DEMO_AGENT, DEMO_PROPERTIES } from "@/lib/server/demo/data";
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

/** Lo que responde Gemini y lo que la API entrega a partir de eso. */
const rawCopy = {
  whatsapp: "a",
  portal: "b",
  tiktok: { gancho: "Mira", recorrido: [{ foto: 1, ambiente: "Sala", texto: "amplia" }], cierre: "Escríbeme" },
  hashtags: { zona: ["#Surco"], intencion: ["CasaEnAlquilerLima"], rubro: ["BienesRaicesPeru"] },
};
const finalCopy = {
  whatsapp: "a",
  portal: "b",
  tiktok_script: "GANCHO (0–3 s)\nMira\n\nRECORRIDO\nToma 1 · Sala: amplia\n\nCIERRE\nEscríbeme",
  hashtags: expect.arrayContaining(["#SantiagoDeSurco", "#CasaEnAlquilerLima", "#BienesRaicesPeru"]),
};

describe("/api/generate-copy", () => {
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
    gemini.generateContent.mockResolvedValue({ text: JSON.stringify(rawCopy) });
    expect(await (await post()).json()).toEqual({ copy: finalCopy });
  });

  it("envía las fotos reducidas y numeradas, y omite las que no puede usar", async () => {
    vi.stubEnv("GEMINI_API_KEY", "clave");
    const big = await sharp({ create: { width: 2000, height: 1000, channels: 3, background: "#888" } }).jpeg().toBuffer();
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response(new Uint8Array(big)));
    const scene = (foto: number) => ({ foto, ambiente: `Ambiente ${foto}`, texto: "bonito" });
    gemini.generateContent.mockResolvedValue({
      text: JSON.stringify({ ...rawCopy, tiktok: { ...rawCopy.tiktok, recorrido: [scene(3), scene(2), scene(1)] } }),
    });
    const photo = "https://images.unsplash.com/photo-1";
    const photos = [photo, "http://169.254.169.254/latest/meta-data", photo];

    const response = await copyRoute.POST(request("POST", { ...body, photos }));
    const { copy: result } = (await response.json()) as { copy: { tiktok_script: string } };
    // La foto 2 no se descargó: no puede salir en el guion aunque el modelo la invente.
    expect(result.tiktok_script.match(/Foto \d/g)).toEqual(["Foto 1", "Foto 3"]);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([photo, photo]);

    const { parts } = gemini.generateContent.mock.calls[0]![0].contents[0] as { parts: Part[] };
    const images = parts.flatMap((part) => part.inlineData?.data ?? []);
    expect(images).toHaveLength(2);
    expect(await sharp(Buffer.from(images[0]!, "base64")).metadata()).toMatchObject({ width: 512, height: 256 });
  });

  it("usa un modelo estable que existe en la API v1 del SDK, salvo que GEMINI_MODEL lo cambie", async () => {
    vi.stubEnv("GEMINI_API_KEY", "clave");
    gemini.generateContent.mockResolvedValue({ text: JSON.stringify(rawCopy) });
    await post();
    expect(gemini.generateContent).toHaveBeenLastCalledWith(expect.objectContaining({ model: "gemini-3.5-flash-lite" }));

    vi.stubEnv("GEMINI_MODEL", "gemini-3.8-flash");
    await post();
    expect(gemini.generateContent).toHaveBeenLastCalledWith(expect.objectContaining({ model: "gemini-3.8-flash" }));
  });

  it("traduce los fallos sin filtrar detalles", async () => {
    vi.stubEnv("GEMINI_API_KEY", "clave");
    for (const text of [undefined, "no json", "{}", JSON.stringify({ ...rawCopy, portal: "" })]) {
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

describe("tope diario de IA en /api/generate-copy", () => {
  const post = (body: unknown = input) => copyRoute.POST(request("POST", body));
  const FREE_MESSAGE =
    "Alcanzaste tu límite diario de 5 generaciones en el plan gratis. Vuelve mañana o mejora a Pro.";

  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "clave");
    gemini.generateContent.mockResolvedValue({ text: JSON.stringify(rawCopy) });
  });
  afterEach(() => {
    DEMO_AGENT.plan = "free";
    vi.useRealTimers();
  });

  it("plan free: 5 generaciones; la sexta responde 429 sin llamar a Gemini", async () => {
    for (let attempt = 1; attempt <= AI_DAILY_LIMITS.free; attempt++) {
      const response = await post();
      expect(response.status, `intento ${attempt}`).toBe(200);
      expect(await response.json()).toEqual({ copy: finalCopy });
    }

    const blocked = await post();
    expect(blocked.status).toBe(429);
    expect(await errorOf(blocked)).toEqual({ code: "AI_RATE_LIMIT_REACHED", message: FREE_MESSAGE });
    expect(gemini.generateContent).toHaveBeenCalledTimes(AI_DAILY_LIMITS.free);
  });

  it("solo cuentan las generaciones exitosas", async () => {
    gemini.generateContent
      .mockResolvedValueOnce({ text: "no json" })
      .mockRejectedValueOnce(new GeminiError({ status: 503, message: "caído" }));
    expect((await post()).status).toBe(502);
    expect((await post()).status).toBe(502);
    expect((await post({ ...input, price: -1 })).status).toBe(400);

    for (let attempt = 1; attempt <= AI_DAILY_LIMITS.free; attempt++) {
      expect((await post()).status, `intento ${attempt}`).toBe(200);
    }
    expect((await post()).status).toBe(429);
  });

  it("plan pro: 50 generaciones; la 51 responde 429", async () => {
    DEMO_AGENT.plan = "pro";
    resetDemo();
    for (let attempt = 1; attempt <= AI_DAILY_LIMITS.pro; attempt++) {
      expect((await post()).status, `intento ${attempt}`).toBe(200);
    }

    const blocked = await post();
    expect(blocked.status).toBe(429);
    expect(await errorOf(blocked)).toEqual({
      code: "AI_RATE_LIMIT_REACHED",
      message: "Alcanzaste tu límite diario de 50 generaciones en el plan Pro. Vuelve mañana.",
    });
    expect(gemini.generateContent).toHaveBeenCalledTimes(AI_DAILY_LIMITS.pro);
  });

  it("el cupo se recupera 24 horas después de cada generación", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-18T10:00:00Z"));
    for (let attempt = 1; attempt <= AI_DAILY_LIMITS.free; attempt++) await post();
    expect((await post()).status).toBe(429);

    vi.setSystemTime(new Date("2026-12-19T09:59:59Z"));
    expect((await post()).status).toBe(429);
    vi.setSystemTime(new Date("2026-12-19T10:00:01Z"));
    expect((await post()).status).toBe(200);
  });
});

describe("limpieza de fotos en R2", () => {
  const BASE = "https://fotos.test";
  const own = (n: number) => `${BASE}/agents/${DEMO_AGENT.id}/0000000${n}-0000-4000-8000-000000000000.webp`;
  const keyOf = (url: string) => url.slice(BASE.length + 1);
  const external = "https://images.unsplash.com/photo-1?w=1600";
  let deleted: string[];

  const create = async (photos: string[]) => {
    const response = await listRoute.POST(request("POST", { ...input, status: "sold", photos }));
    return ((await response.json()) as { property: Property }).property.id;
  };
  const patchPhotos = (id: string, photos: string[]) =>
    itemRoute.PATCH(request("PATCH", { photos }), context(id));

  beforeEach(() => {
    vi.stubEnv("R2_ENDPOINT", "https://cuenta.r2.cloudflarestorage.com");
    vi.stubEnv("R2_ACCESS_KEY_ID", "id");
    vi.stubEnv("R2_SECRET_ACCESS_KEY", "secreto");
    vi.stubEnv("R2_BUCKET", "fotos");
    vi.stubEnv("R2_PUBLIC_URL", BASE);
    deleted = [];
    vi.spyOn(S3Client.prototype, "send").mockImplementation((async (command: DeleteObjectCommand) => {
      expect(command).toBeInstanceOf(DeleteObjectCommand);
      expect(command.input.Bucket).toBe("fotos");
      deleted.push(command.input.Key ?? "");
      return {};
    }) as unknown as S3Client["send"]);
  });

  it("al quitar fotos borra solo las propias que ya nadie usa", async () => {
    const a = await create([own(1), own(2), external]);
    await create([own(2)]);

    expect((await patchPhotos(a, [external])).status).toBe(200);
    expect(deleted).toEqual([keyOf(own(1))]);

    deleted = [];
    expect((await itemRoute.PATCH(request("PATCH", { price: 1 }), context(a))).status).toBe(200);
    expect((await patchPhotos(a, [external])).status).toBe(200);
    expect(deleted).toEqual([]);
  });

  it("al borrar una propiedad borra sus fotos, salvo las que siguen en otra o en el avatar", async () => {
    const a = await create([own(1), own(2), own(3), external]);
    await create([own(2)]);
    await agentRoute.PATCH(request("PATCH", { avatar_url: own(3) }));

    expect((await itemRoute.DELETE(request("DELETE"), context(a))).status).toBe(204);
    expect(deleted).toEqual([keyOf(own(1))]);
  });

  it("al cambiar el avatar borra el anterior", async () => {
    await agentRoute.PATCH(request("PATCH", { avatar_url: own(1) }));
    await agentRoute.PATCH(request("PATCH", { avatar_url: own(2) }));
    await agentRoute.PATCH(request("PATCH", { avatar_url: null }));
    expect(deleted).toEqual([keyOf(own(1)), keyOf(own(2))]);
  });

  it("si R2 falla, la operación responde igual y queda registrado", async () => {
    vi.mocked(S3Client.prototype.send).mockRejectedValue(new Error("R2 no disponible"));
    const a = await create([own(1)]);

    expect((await itemRoute.DELETE(request("DELETE"), context(a))).status).toBe(204);
    expect((await itemRoute.GET(request("GET"), context(a))).status).toBe(404);
    const logged = vi.mocked(console.error).mock.calls.flat().map(String).join("\n");
    expect(logged).toContain("[r2] no se pudieron borrar 1 de 1 fotos");
    expect(logged).toContain("R2 no disponible");
  });

  it("no toca nada si R2 no está configurado", async () => {
    const a = await create([own(1)]);
    vi.stubEnv("R2_ENDPOINT", "");
    expect((await itemRoute.DELETE(request("DELETE"), context(a))).status).toBe(204);
    expect(S3Client.prototype.send).not.toHaveBeenCalled();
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
