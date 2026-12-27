import "server-only";
import {
  ApiError as GeminiError,
  GoogleGenAI,
  type GenerateContentParameters,
  type GenerateContentResponse,
} from "@google/genai";
import { z } from "zod";
import { ApiError } from "./errors";

/** Llama a Gemini con timeout. Los fallos salen como ApiError y quedan registrados con `[tag]`, sin la clave. */
export async function callGemini(
  tag: string,
  apiKey: string,
  timeoutMs: number,
  { config, ...params }: GenerateContentParameters,
): Promise<GenerateContentResponse> {
  const signal = AbortSignal.timeout(timeoutMs);
  try {
    return await new GoogleGenAI({ apiKey }).models.generateContent({
      ...params,
      config: { ...config, abortSignal: signal },
    });
  } catch (error) {
    if (signal.aborted) {
      console.error(`[${tag}] Gemini no respondió en ${timeoutMs / 1000} s · modelo=${params.model}`);
      throw new ApiError("AI_TIMEOUT");
    }
    const reason = describeFailure(error).split(apiKey).join("[clave]").slice(0, 600);
    console.error(`[${tag}] Gemini falló: ${reason} · modelo=${params.model} · clave=${describeKey(apiKey)}`);
    throw new ApiError(error instanceof GeminiError && error.status === 429 ? "AI_RATE_LIMITED" : "AI_FAILED");
  }
}

const googleErrorSchema = z.object({
  error: z.object({
    status: z.string().optional(),
    message: z.string().optional(),
    details: z.array(z.object({ reason: z.string().optional() })).optional(),
  }),
});

/** El motivo en una línea, p. ej. `HTTP 400 INVALID_ARGUMENT (API_KEY_INVALID): API key not valid...`. */
function describeFailure(error: unknown): string {
  if (!(error instanceof GeminiError)) return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  let body: unknown;
  try {
    body = JSON.parse(error.message);
  } catch {
    return `HTTP ${error.status}: ${error.message}`;
  }
  const parsed = googleErrorSchema.safeParse(body);
  if (!parsed.success) return `HTTP ${error.status}: ${error.message}`;
  const { status, message, details = [] } = parsed.data.error;
  const reasons = details.flatMap((detail) => detail.reason ?? []);
  const head = [`HTTP ${error.status}`, status, reasons.length > 0 && `(${reasons.join(", ")})`].filter(Boolean);
  return `${head.join(" ")}: ${message ?? ""}`;
}

/** Forma de la clave sin revelarla: delata comillas, espacios o un valor que no es una clave de AI Studio. */
function describeKey(key: string): string {
  const format = key.startsWith("AQ.") ? "AQ." : key.startsWith("AIza") ? "AIza" : "ni AQ. ni AIza";
  const notes = [`${key.length} caracteres`];
  if (/^["']|["']$/.test(key)) notes.push("entre comillas");
  if (/\s/.test(key)) notes.push("con espacios");
  return `${format} (${notes.join(", ")})`;
}

