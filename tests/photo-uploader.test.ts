import { describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/lib/client/api";
import { PhotoUploader, photoSummary } from "@/lib/client/photo-uploader";
import { MAX_PHOTOS } from "@/lib/schemas";

const file = (name: string) => new File(["x"], name, { type: "image/jpeg" });

type Pending = { resolve: (url: string) => void; reject: (error: Error) => void; signal: AbortSignal };

/** Subidas controladas a mano, para mirar los estados intermedios. */
function setup(saved: string[] = []) {
  const pending = new Map<string, Pending>();
  const upload = vi.fn(
    (item: File, signal: AbortSignal) =>
      new Promise<string>((resolve, reject) => pending.set(item.name, { resolve, reject, signal })),
  );
  const uploader = new PhotoUploader(saved, upload);
  const summary = () => photoSummary(uploader.getSnapshot());
  const settle = () => new Promise((resolve) => setTimeout(resolve));
  return { uploader, pending, upload, summary, settle };
}

describe("PhotoUploader", () => {
  it("sube en paralelo al elegir y conserva el orden de la pantalla", async () => {
    const { uploader, pending, upload, summary, settle } = setup(["https://r2/guardada.webp"]);
    uploader.add([file("a"), file("b"), file("c")]);
    expect(upload).toHaveBeenCalledTimes(3);
    expect(summary()).toMatchObject({ uploading: 3, label: "Subiendo fotos (0/3)..." });

    pending.get("c")!.resolve("https://r2/c.webp");
    await settle();
    expect(summary().label).toBe("Subiendo fotos (1/3)...");
    pending.get("a")!.resolve("https://r2/a.webp");
    pending.get("b")!.resolve("https://r2/b.webp");
    await settle();
    expect(summary()).toMatchObject({ uploading: 0, failed: 0, label: "" });

    uploader.move(uploader.getSnapshot()[3]!.id, -1);
    expect(summary().urls).toEqual([
      "https://r2/guardada.webp",
      "https://r2/a.webp",
      "https://r2/c.webp",
      "https://r2/b.webp",
    ]);
  });

  it("si una falla no bloquea y se puede reintentar", async () => {
    const { uploader, pending, upload, summary, settle } = setup();
    uploader.add([file("a")]);
    pending.get("a")!.reject(new Error("Sin conexión"));
    await settle();
    expect(summary()).toMatchObject({ uploading: 0, failed: 1, urls: [], storageMissing: false });

    uploader.retry(uploader.getSnapshot()[0]!.id);
    expect(summary().uploading).toBe(1);
    pending.get("a")!.resolve("https://r2/a.webp");
    await settle();
    expect(summary()).toMatchObject({ failed: 0, urls: ["https://r2/a.webp"] });
    uploader.retry(uploader.getSnapshot()[0]!.id);
    expect(upload).toHaveBeenCalledTimes(2);
  });

  it("quitar una foto cancela su subida y su resultado se ignora", async () => {
    const { uploader, pending, summary, settle } = setup();
    uploader.add([file("a"), file("b")]);
    uploader.remove(uploader.getSnapshot()[0]!.id);
    expect(pending.get("a")!.signal.aborted).toBe(true);
    expect(pending.get("b")!.signal.aborted).toBe(false);
    pending.get("a")!.resolve("https://r2/a.webp");
    await settle();
    expect(summary()).toMatchObject({ uploading: 1, urls: [] });
  });

  it("respeta el máximo, distingue R2 sin configurar y al salir cancela todo", async () => {
    const { uploader, pending, summary, settle } = setup(["https://r2/1.webp"]);
    const files = Array.from({ length: MAX_PHOTOS }, (_, index) => file(String(index)));
    expect(uploader.add(files)).toBe(MAX_PHOTOS - 1);
    expect(uploader.add([file("extra")])).toBe(0);
    pending.get("0")!.reject(new ApiRequestError("STORAGE_NOT_CONFIGURED", "x"));
    await settle();
    expect(summary().storageMissing).toBe(true);
    uploader.dispose();
    expect(pending.get("1")!.signal.aborted).toBe(true);
    expect(summary().urls).toEqual(["https://r2/1.webp"]);
  });
});
