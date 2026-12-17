import { MAX_UPLOAD_BYTES } from "../schemas";

export type CompressOptions = { maxDimension?: number; maxBytes?: number };

/** El mensaje está en español y se puede mostrar al usuario. */
export class ImageCompressionError extends Error {
  override name = "ImageCompressionError";
}

const QUALITIES = [0.82, 0.7, 0.55];
const SCALES = [1, 0.75, 0.5];

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Redimensiona y convierte a WebP en el navegador. Si el navegador no sabe codificar
 * WebP (algunos Safari), devuelve JPEG. El resultado nunca supera `maxBytes`.
 * Usa `type` y `size` del archivo devuelto al pedir POST /api/upload-url.
 */
export async function compressImage(file: File, options: CompressOptions = {}): Promise<File> {
  const { maxDimension = 1600, maxBytes = MAX_UPLOAD_BYTES } = options;

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new ImageCompressionError("No pudimos leer esta imagen. Prueba con una foto JPG, PNG o WebP.");
  }

  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new ImageCompressionError("Tu navegador no permite procesar imágenes.");

    const fit = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    let type = "image/webp";

    for (const scale of SCALES) {
      canvas.width = Math.max(1, Math.round(bitmap.width * fit * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * fit * scale));
      // Fondo blanco: JPEG no admite transparencia.
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const quality of QUALITIES) {
        let blob = await toBlob(canvas, type, quality);
        if (type === "image/webp" && blob?.type !== "image/webp") {
          type = "image/jpeg";
          blob = await toBlob(canvas, type, quality);
        }
        if (!blob || blob.type !== type) {
          throw new ImageCompressionError("No pudimos convertir esta imagen.");
        }
        if (blob.size <= maxBytes) {
          const name = file.name.replace(/\.[^.]+$/, "") || "foto";
          return new File([blob], `${name}.${type === "image/webp" ? "webp" : "jpg"}`, { type });
        }
      }
    }
    throw new ImageCompressionError("La imagen es demasiado pesada incluso comprimida.");
  } finally {
    bitmap.close();
  }
}
