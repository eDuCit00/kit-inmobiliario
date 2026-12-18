import "server-only";
import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { SignedUpload, UploadUrlInput } from "../schemas";
import { ApiError } from "./errors";

const EXPIRES_IN = 300;
const DELETE_TIMEOUT_MS = 5_000;
const EXTENSION = { "image/webp": "webp", "image/jpeg": "jpg" } as const;

function publicBase(): string | null {
  return process.env.R2_PUBLIC_URL?.replace(/\/+$/, "") || null;
}

function getConfig() {
  const { R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  const base = publicBase();
  if (!R2_ENDPOINT || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET || !base) {
    throw new ApiError("STORAGE_NOT_CONFIGURED");
  }
  return {
    bucket: R2_BUCKET,
    base,
    client: new S3Client({
      region: "auto",
      endpoint: R2_ENDPOINT,
      forcePathStyle: true,
      credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
      // Sin esto el SDK firma un checksum que el navegador no envía.
      requestChecksumCalculation: "WHEN_REQUIRED",
    }),
  };
}

export async function createSignedUploads(
  agentId: string,
  files: UploadUrlInput["files"],
): Promise<SignedUpload[]> {
  const { bucket, base, client } = getConfig();
  return Promise.all(
    files.map(async ({ content_type, size }) => {
      const key = `agents/${agentId}/${randomUUID()}.${EXTENSION[content_type]}`;
      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        ContentType: content_type,
        ContentLength: size,
      });
      // Tipo y tamaño quedan firmados: R2 rechaza cualquier archivo distinto al declarado.
      const upload_url = await getSignedUrl(client, command, {
        expiresIn: EXPIRES_IN,
        signableHeaders: new Set(["host", "content-type", "content-length"]),
      });
      return {
        upload_url,
        public_url: `${base}/${key}`,
        headers: { "Content-Type": content_type },
        expires_in: EXPIRES_IN,
      };
    }),
  );
}

/** Clave del objeto en el bucket si la URL es exactamente de una imagen que este agente subió; si no, null. */
export function ownImageKey(agentId: string, url: string): string | null {
  const base = publicBase();
  if (base === null) return null;
  const prefix = `${base}/agents/${agentId}/`;
  if (!url.startsWith(prefix) || !/^[0-9a-f-]{36}\.(webp|jpg)$/.test(url.slice(prefix.length))) return null;
  return url.slice(base.length + 1);
}

/** true si la URL es exactamente de una imagen que este agente subió a nuestro bucket. */
export function isOwnImageUrl(agentId: string, url: string): boolean {
  return ownImageKey(agentId, url) !== null;
}

/**
 * Borra objetos del bucket. Nunca lanza: si R2 falla o no responde en 5 s, lo registra y el archivo
 * queda huérfano, pero la operación del usuario sigue adelante.
 */
export async function deleteImages(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  let config: ReturnType<typeof getConfig>;
  try {
    config = getConfig();
  } catch {
    console.error(`[r2] R2 no está configurado; no se borraron: ${keys.join(", ")}`);
    return;
  }

  const { bucket, client } = config;
  // Un DeleteObject por foto (máximo 10): a diferencia de DeleteObjects, no exige checksum.
  const results = await Promise.allSettled(
    keys.map((Key) =>
      client.send(new DeleteObjectCommand({ Bucket: bucket, Key }), {
        abortSignal: AbortSignal.timeout(DELETE_TIMEOUT_MS),
      }),
    ),
  );
  const failed = keys.flatMap((key, index) => {
    const result = results[index];
    if (result?.status !== "rejected") return [];
    const reason: unknown = result.reason;
    return [`${key} (${reason instanceof Error ? `${reason.name}: ${reason.message}` : String(reason)})`];
  });
  if (failed.length > 0) {
    console.error(`[r2] no se pudieron borrar ${failed.length} de ${keys.length} fotos; quedan huérfanas: ${failed.join(", ")}`);
  }
}
