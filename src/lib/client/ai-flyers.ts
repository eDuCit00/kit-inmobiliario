import type { AiFlyerEvent } from "../ai-flyers";
import type { GenerateFlyersInput } from "../schemas";
import { toRequestError } from "./api";

/** POST /api/flyers/ai: llama a `onEvent` por cada línea NDJSON, en cuanto llega. */
export async function requestAiFlyers(input: GenerateFlyersInput, onEvent: (event: AiFlyerEvent) => void): Promise<void> {
  const response = await fetch("/api/flyers/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw await toRequestError(response);
  if (!response.body) throw new Error("Tu navegador no pudo recibir los flyers.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) if (line) onEvent(JSON.parse(line) as AiFlyerEvent);
    if (done) return;
  }
}

/** Convierte la imagen a PNG y la descarga. */
export async function downloadAsPng(src: string, name: string): Promise<void> {
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  canvas.getContext("2d")?.drawImage(image, 0, 0);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("No pudimos crear el PNG.");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = name;
  link.href = url;
  link.click();
  // Safari necesita que la URL siga viva un momento después del clic.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
