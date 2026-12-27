import { useEffect, useState, useSyncExternalStore } from "react";
import { MAX_PHOTOS } from "../schemas";
import { ApiRequestError, errorMessage } from "./api";
import { uploadPhoto } from "./upload-photos";

export type PhotoItem = {
  id: string;
  /** URL para la miniatura: `blob:` si se eligió ahora, la pública si ya estaba guardada. */
  previewUrl: string;
  /** null si ya estaba guardada en la propiedad. */
  file: File | null;
  status: "uploading" | "done" | "error";
  /** URL pública. Solo con `done`. */
  url: string | null;
  error: string;
  storageMissing: boolean;
};

type Upload = (file: File, signal: AbortSignal) => Promise<string>;

/** Sube cada foto en cuanto se elige, sin depender del formulario. Es un store externo de React. */
export class PhotoUploader {
  private items: PhotoItem[];
  private readonly listeners = new Set<() => void>();
  private readonly controllers = new Map<string, AbortController>();

  constructor(
    savedUrls: string[] = [],
    private readonly upload: Upload = uploadPhoto,
  ) {
    this.items = savedUrls.map((url, index) => ({
      id: `saved-${index}`,
      previewUrl: url,
      file: null,
      status: "done",
      url,
      error: "",
      storageMissing: false,
    }));
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = () => this.items;

  /** Agrega y empieza a subir. Devuelve cuántas entraron: el resto superaba MAX_PHOTOS. */
  add(files: File[]): number {
    const accepted = files.slice(0, Math.max(0, MAX_PHOTOS - this.items.length));
    const added = accepted.map(
      (file): PhotoItem => ({
        id: crypto.randomUUID(),
        previewUrl: URL.createObjectURL(file),
        file,
        status: "uploading",
        url: null,
        error: "",
        storageMissing: false,
      }),
    );
    this.set([...this.items, ...added]);
    for (const item of added) void this.start(item.id);
    return accepted.length;
  }

  retry(id: string): void {
    if (this.items.find((item) => item.id === id)?.status !== "error") return;
    void this.start(id);
  }

  /** Quita la foto y, si estaba subiendo, cancela la subida. */
  remove(id: string): void {
    const item = this.items.find((current) => current.id === id);
    if (!item) return;
    this.controllers.get(id)?.abort();
    this.controllers.delete(id);
    if (item.file) URL.revokeObjectURL(item.previewUrl);
    this.set(this.items.filter((current) => current.id !== id));
  }

  move(id: string, direction: -1 | 1): void {
    const from = this.items.findIndex((item) => item.id === id);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= this.items.length) return;
    const next = [...this.items];
    next.splice(to, 0, ...next.splice(from, 1));
    this.set(next);
  }

  /** Al salir de la pantalla: cancela lo pendiente y libera las miniaturas. */
  dispose(): void {
    for (const item of this.items) if (item.file) this.remove(item.id);
  }

  private async start(id: string): Promise<void> {
    const file = this.items.find((item) => item.id === id)?.file;
    if (!file) return;
    const controller = new AbortController();
    this.controllers.set(id, controller);
    this.patch(id, { status: "uploading", error: "", storageMissing: false });
    try {
      const url = await this.upload(file, controller.signal);
      if (!controller.signal.aborted) this.patch(id, { status: "done", url });
    } catch (error) {
      if (controller.signal.aborted) return;
      this.patch(id, {
        status: "error",
        error: errorMessage(error),
        storageMissing: error instanceof ApiRequestError && error.code === "STORAGE_NOT_CONFIGURED",
      });
    }
  }

  private patch(id: string, change: Partial<PhotoItem>): void {
    this.set(this.items.map((item) => (item.id === id ? { ...item, ...change } : item)));
  }

  private set(items: PhotoItem[]): void {
    this.items = items;
    for (const listener of this.listeners) listener();
  }
}

export function photoSummary(items: PhotoItem[]) {
  const fresh = items.filter((item) => item.file);
  const count = (status: PhotoItem["status"]) => fresh.filter((item) => item.status === status).length;
  const uploading = count("uploading");
  const done = count("done");
  return {
    uploading,
    failed: count("error"),
    storageMissing: fresh.some((item) => item.storageMissing),
    /** URLs listas para guardar, en el orden de la pantalla. */
    urls: items.flatMap((item) => (item.status === "done" && item.url ? [item.url] : [])),
    label: uploading > 0 ? `Subiendo fotos (${done}/${done + uploading})...` : "",
  };
}

export function usePhotoUploader(savedUrls?: string[]) {
  const [uploader] = useState(() => new PhotoUploader(savedUrls));
  const photos = useSyncExternalStore(uploader.subscribe, uploader.getSnapshot, uploader.getSnapshot);
  useEffect(() => () => uploader.dispose(), [uploader]);
  return { uploader, photos, ...photoSummary(photos) };
}
