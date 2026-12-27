import "server-only";
import type { GenerateContentResponse } from "@google/genai";
import sharp from "sharp";
import { AI_FLYER_STYLES, ASPECT_RATIOS, buildAiFlyerPrompt, type AiFlyerEvent, type AiFlyerStyle } from "../ai-flyers";
import { FLYER_FORMATS } from "../flyers";
import { AI_FLYER_MONTHLY_LIMIT, type Agent, type GenerateFlyersInput, type Property } from "../schemas";
import { getOwnAgent } from "./agents";
import type { Session } from "./auth";
import { ApiError } from "./errors";
import { callGemini } from "./gemini-client";
import { loadPhotoForAi } from "./photos";
import { getOwnProperty } from "./properties";

/**
 * Modelo por defecto; `GEMINI_IMAGE_MODEL` lo sustituye. Precio por imagen 1K (dic-2026):
 * gemini-3.1-flash-image US$ 0.067 · gemini-3.1-flash-lite-image US$ 0.0336. Cada generación son 3 imágenes.
 */
const DEFAULT_IMAGE_MODEL = "gemini-3.1-flash-image";
const TIMEOUT_MS = 90_000;
const SOURCE_PHOTO = { maxDimension: 1536, quality: 88 };

const remainingFrom = (used: number) => Math.max(0, AI_FLYER_MONTHLY_LIMIT - used);

/** Generaciones que quedan este mes. null si no aplica (Gratis) o no se pudo saber: no debe tumbar la página. */
export async function getRemainingAiFlyers(session: Session, agent: Agent): Promise<number | null> {
  if (agent.plan !== "pro") return null;
  try {
    return remainingFrom(await session.repo.countAiFlyers());
  } catch (error) {
    console.error("[flyers-ai] no se pudo leer el cupo; ¿falta la migración 003_ai_flyers.sql?", error);
    return null;
  }
}

/**
 * Valida todo y reserva el cupo antes de devolver el stream: esos errores salen como JSON normal.
 * Luego emite una línea NDJSON por opción en cuanto está lista.
 */
export async function streamAiFlyers(session: Session, input: GenerateFlyersInput): Promise<ReadableStream<Uint8Array>> {
  const agent = await getOwnAgent(session);
  if (agent.plan !== "pro") throw new ApiError("PRO_REQUIRED");
  const property = await getOwnProperty(session, input.property_id);
  const cover = property.photos[0];
  if (!cover) {
    throw new ApiError("VALIDATION_ERROR", undefined, "Agrega al menos una foto a la propiedad para crear flyers con IA.");
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new ApiError("AI_NOT_CONFIGURED", undefined, "Los flyers con IA no están configurados.");

  const photo = await loadPhotoForAi(session.agentId, cover, SOURCE_PHOTO);
  if (!photo) throw new ApiError("AI_FAILED", undefined, "No pudimos leer la foto principal. Prueba con otra portada.");

  // La base de datos vuelve a comprobar el plan y cuenta con el agente bloqueado.
  const reservation = await session.repo.reserveAiFlyer();

  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      // Si el usuario cerró la página, las imágenes ya se están pagando: se termina y el cupo cuenta.
      const send = (event: AiFlyerEvent) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {}
      };

      const results = await Promise.all(
        AI_FLYER_STYLES.map(async ({ id }) => {
          try {
            send({ type: "flyer", style: id, image: await generateFlyer(apiKey, id, input, property, agent, photo) });
            return true;
          } catch (error) {
            if (!(error instanceof ApiError)) console.error("[flyers-ai] fallo inesperado", error);
            send({ type: "error", style: id, message: failureMessage(error) });
            return false;
          }
        }),
      );

      if (!results.includes(true)) {
        await session.repo.releaseAiFlyer(reservation).catch((error: unknown) => {
          console.error("[flyers-ai] no se pudo devolver el cupo de una generación fallida", error);
        });
      }
      const remaining = await getRemainingAiFlyers(session, agent);
      if (remaining !== null) send({ type: "done", remaining });
      try {
        controller.close();
      } catch {}
    },
  });
}

function failureMessage(error: unknown): string {
  // El texto por defecto de AI_FAILED habla de textos, no de flyers.
  if (error instanceof ApiError && error.code !== "AI_FAILED") return error.message;
  return "No pudimos crear esta opción.";
}

async function generateFlyer(
  apiKey: string,
  style: AiFlyerStyle,
  { format }: GenerateFlyersInput,
  property: Property,
  agent: Agent,
  photo: string,
): Promise<string> {
  const response = await callGemini("flyers-ai", apiKey, TIMEOUT_MS, {
    model: process.env.GEMINI_IMAGE_MODEL || DEFAULT_IMAGE_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          { text: buildAiFlyerPrompt(style, format, property, agent) },
          { inlineData: { mimeType: "image/jpeg", data: photo } },
        ],
      },
    ],
    // Sin `imageSize`: el valor por defecto es 1K, el más barato que sirve para redes.
    config: { imageConfig: { aspectRatio: ASPECT_RATIOS[format] } },
  });

  const { width, height } = FLYER_FORMATS[format];
  // Medida exacta de IG/TikTok. JPEG para que las 3 opciones viajen livianas; el navegador descarga PNG.
  const jpeg = await sharp(extractImage(response, style))
    .resize({ width, height, fit: "cover" })
    .jpeg({ quality: 92, chromaSubsampling: "4:4:4" })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

function extractImage(response: GenerateContentResponse, style: AiFlyerStyle): Buffer {
  const candidate = response.candidates?.[0];
  // Las imágenes con `thought` son borradores del razonamiento del modelo.
  const data = candidate?.content?.parts?.findLast((part) => part.inlineData?.data && !part.thought)?.inlineData?.data;
  if (!data) {
    console.error(`[flyers-ai] Gemini no devolvió imagen · estilo=${style} · motivo=${candidate?.finishReason ?? "?"}`);
    throw new ApiError("AI_FAILED");
  }
  return Buffer.from(data, "base64");
}
