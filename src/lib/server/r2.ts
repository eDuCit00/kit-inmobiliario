import "server-only";
import { randomUUID } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { SignedUpload, UploadUrlInput } from "../schemas";
import { ApiError } from "./errors";

const EXPIRES_IN = 300;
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

/** true si la URL es exactamente de una imagen que este agente subió a nuestro bucket. */
export function isOwnImageUrl(agentId: string, url: string): boolean {
  const base = publicBase();
  const prefix = `${base}/agents/${agentId}/`;
  return base !== null && url.startsWith(prefix) && /^[0-9a-f-]{36}\.(webp|jpg)$/.test(url.slice(prefix.length));
}
