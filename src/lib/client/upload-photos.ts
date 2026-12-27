import type { SignedUpload } from "../schemas";
import { apiFetch } from "./api";
import { compressImage } from "./compress-image";

let compressing: Promise<unknown> = Promise.resolve();

/** De una en una: decodificar 10 fotos de celular a la vez puede agotar la memoria. */
function compressInTurn(file: File, signal?: AbortSignal): Promise<File> {
  const turn = compressing.then(() => {
    signal?.throwIfAborted();
    return compressImage(file);
  });
  compressing = turn.catch(() => {});
  return turn;
}

/** Comprime, sube a R2 y devuelve la URL pública. Faltaría guardarla en `photos` o `avatar_url`. */
export async function uploadPhoto(file: File, signal?: AbortSignal): Promise<string> {
  const image = await compressInTurn(file, signal);
  signal?.throwIfAborted();

  const { uploads } = await apiFetch<{ uploads: SignedUpload[] }>("/api/upload-url", {
    method: "POST",
    body: { files: [{ content_type: image.type, size: image.size }] },
    signal,
  });
  const upload = uploads[0];
  if (!upload) throw new Error("No pudimos subir la foto. Inténtalo de nuevo.");

  let response: Response;
  try {
    response = await fetch(upload.upload_url, { method: "PUT", headers: upload.headers, body: image, signal });
  } catch {
    throw new Error("Se cortó la conexión al subir la foto.");
  }
  if (!response.ok) throw new Error("No pudimos subir la foto. Inténtalo de nuevo.");
  return upload.public_url;
}
