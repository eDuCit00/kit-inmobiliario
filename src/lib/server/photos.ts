import "server-only";
import sharp from "sharp";
import { isOwnImageUrl } from "./r2";

const DOWNLOAD_TIMEOUT_MS = 6_000;
const MAX_DOWNLOAD_BYTES = 8 * 1024 * 1024;

/**
 * Solo se descargan fotos subidas por el propio agente y las de Unsplash del seed y la demo.
 * `photos` se puede escribir con la anon key: sin este filtro, el servidor pediría cualquier URL (SSRF).
 */
function canDownload(agentId: string, url: string): boolean {
  if (isOwnImageUrl(agentId, url)) return true;
  return URL.canParse(url) && new URL(url).origin === "https://images.unsplash.com";
}

async function download(url: string): Promise<Buffer> {
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) });
  if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > MAX_DOWNLOAD_BYTES) throw new Error("La foto pesa demasiado");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

/** Foto en JPEG reducida a `maxDimension`, en base64 para Gemini. null si no se puede usar; nunca lanza. */
export async function loadPhotoForAi(
  agentId: string,
  url: string,
  { maxDimension, quality }: { maxDimension: number; quality: number },
): Promise<string | null> {
  if (!canDownload(agentId, url)) return null;
  try {
    const jpeg = await sharp(await download(url), { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: maxDimension, height: maxDimension, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality })
      .toBuffer();
    return jpeg.toString("base64");
  } catch (error) {
    console.error("[photos] no se pudo preparar una foto para la IA", error);
    return null;
  }
}
