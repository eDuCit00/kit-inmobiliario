"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, RotateCw, X } from "lucide-react";
import Image from "next/image";
import type { PhotoItem, PhotoUploader } from "@/lib/client/photo-uploader";

const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;
const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";
const ARROW = `inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink transition-transform duration-150 active:scale-[0.94] disabled:opacity-30 ${FOCUS_RING}`;

/** Miniaturas con el estado de cada subida. Quitar una foto que está subiendo la cancela. */
export function PhotoGrid({ photos, uploader }: { photos: PhotoItem[]; uploader: PhotoUploader }) {
  if (photos.length === 0) return null;

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      {photos.map((item, index) => (
        <motion.div
          key={item.id}
          layout="position"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2, ease: LINEAR_EASE }}
          aria-busy={item.status === "uploading"}
          className={`relative aspect-square overflow-hidden rounded-xl border bg-paper ${
            item.status === "error" ? "border-clay" : "border-sand"
          }`}
        >
          <Image
            src={item.previewUrl}
            alt={`Foto ${index + 1}`}
            fill
            unoptimized={item.file !== null}
            sizes="160px"
            className="object-cover"
          />

          <AnimatePresence>
            {item.status !== "done" && (
              <motion.div
                key={item.status}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: LINEAR_EASE }}
                className={`absolute inset-0 flex items-center justify-center ${
                  item.status === "error" ? "bg-scrim/60" : "bg-scrim/35"
                }`}
              >
                {item.status === "uploading" ? (
                  <Loader2 className="h-6 w-6 animate-spin text-white" role="img" aria-label="Subiendo" />
                ) : (
                  <button
                    type="button"
                    onClick={() => uploader.retry(item.id)}
                    aria-label={`Reintentar foto ${index + 1}: ${item.error}`}
                    title={item.error}
                    className={`inline-flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-2 text-xs font-semibold text-white ${FOCUS_RING}`}
                  >
                    <RotateCw className="h-4 w-4" aria-hidden="true" />
                    Reintentar
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {index === 0 && (
            <span className="absolute top-1.5 left-1.5 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-on-accent">
              Portada
            </span>
          )}
          <button
            type="button"
            onClick={() => uploader.remove(item.id)}
            aria-label={item.status === "uploading" ? `Cancelar subida de la foto ${index + 1}` : `Quitar foto ${index + 1}`}
            className={`absolute top-1.5 right-1.5 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-scrim/75 text-on-accent transition-[background-color,transform] duration-150 hover:bg-danger active:scale-[0.94] ${FOCUS_RING}`}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <div className="pointer-events-none absolute inset-x-1 bottom-1 flex justify-between gap-1 *:pointer-events-auto">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => uploader.move(item.id, -1)}
              aria-label="Mover a la izquierda"
              className={ARROW}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={index === photos.length - 1}
              onClick={() => uploader.move(item.id, 1)}
              aria-label="Mover a la derecha"
              className={ARROW}
            >
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/** Aviso bajo las miniaturas cuando alguna no subió. */
export function PhotoUploadNotice({ failed, storageMissing }: { failed: number; storageMissing: boolean }) {
  if (failed === 0) return null;
  return (
    <p role="alert" className="rounded-xl border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
      {storageMissing
        ? "El almacenamiento de fotos no está configurado en este entorno. Puedes continuar: se guardará sin las fotos nuevas."
        : `${failed === 1 ? "1 foto no se subió" : `${failed} fotos no se subieron`}. Reintenta o quítala; si continúas, no se incluirá.`}
    </p>
  );
}
