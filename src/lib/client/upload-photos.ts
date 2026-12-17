import type { SignedUpload } from "../schemas";
import { apiFetch } from "./api";
import { compressImage } from "./compress-image";

/** Comprime, sube a R2 y devuelve las URLs públicas en el mismo orden. Faltaría guardarlas en `photos`. */
export async function uploadPhotos(files: File[], propertyId?: string): Promise<string[]> {
  if (files.length === 0) return [];

  // De una en una: decodificar 10 fotos de celular a la vez puede agotar la memoria.
  const images: File[] = [];
  for (const file of files) images.push(await compressImage(file));

  const { uploads } = await apiFetch<{ uploads: SignedUpload[] }>("/api/upload-url", {
    method: "POST",
    body: {
      ...(propertyId && { property_id: propertyId }),
      files: images.map(({ type, size }) => ({ content_type: type, size })),
    },
  });

  return Promise.all(
    uploads.map(async ({ upload_url, public_url, headers }, index) => {
      const response = await fetch(upload_url, { method: "PUT", headers, body: images[index] });
      if (!response.ok) throw new Error("No pudimos subir una de las fotos. Inténtalo de nuevo.");
      return public_url;
    }),
  );
}
