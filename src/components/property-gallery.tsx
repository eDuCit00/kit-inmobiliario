"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Building2, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;

export function PropertyGallery({ photos, title }: { photos: string[]; title: string }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const count = photos.length;

  const scrollTo = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(count - 1, index));
      setActiveIndex(clamped);
      const el = scrollerRef.current;
      if (el) {
        el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
      }
    },
    [count],
  );

  function onScroll() {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== activeIndex && next >= 0 && next < count) {
      setActiveIndex(next);
    }
  }

  useEffect(() => {
    if (lightboxIndex === null) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowRight") setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % count));
      if (event.key === "ArrowLeft") setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + count) % count));
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIndex, count]);

  if (count === 0) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-emerald-soft text-emerald/70 sm:rounded-3xl sm:border sm:border-sand">
        <Building2 className="h-12 w-12" aria-hidden="true" />
        <p className="text-sm font-medium">Sin fotografías cargadas</p>
      </div>
    );
  }

  const activeLightboxPhoto = lightboxIndex !== null ? photos[lightboxIndex] : undefined;

  return (
    <>
      <div className="relative overflow-hidden bg-ink/5 sm:rounded-3xl sm:border sm:border-sand">
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto scroll-smooth"
        >
          {photos.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setLightboxIndex(index)}
              aria-label={`Ampliar foto ${index + 1} de ${count}`}
              className="group relative aspect-[4/3] w-full shrink-0 cursor-zoom-in snap-start overflow-hidden bg-emerald-soft sm:aspect-[16/10]"
            >
              <Image
                src={src}
                alt={`Foto ${index + 1} de ${title}`}
                fill
                sizes="(max-width: 1024px) 100vw, 760px"
                preload={index === 0}
                className="object-cover motion-safe:transition-transform motion-safe:duration-500 ease-out group-hover:scale-[1.03]"
              />
            </button>
          ))}
        </div>

        {/* Position indicator */}
        <div className="pointer-events-none absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-scrim/75 px-3 py-1 text-xs font-semibold text-white tabular-nums backdrop-blur-xs">
          <span>
            {activeIndex + 1} / {count}
          </span>
        </div>

        {/* Lightbox trigger pill */}
        <button
          type="button"
          onClick={() => setLightboxIndex(activeIndex)}
          className="absolute right-3.5 bottom-3.5 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-surface/90 px-3 py-1.5 text-xs font-semibold text-ink shadow-xs backdrop-blur-xs transition-[background-color,transform] duration-150 hover:bg-surface active:scale-[0.96]"
        >
          <Expand className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
          Ampliar
        </button>

        {/* Desktop prev/next arrows */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => scrollTo(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Foto anterior"
              className="absolute top-1/2 left-3 hidden min-h-11 min-w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink shadow-xs transition-[background-color,opacity,transform] duration-150 hover:bg-surface active:scale-[0.96] disabled:opacity-30 sm:inline-flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollTo(activeIndex + 1)}
              disabled={activeIndex === count - 1}
              aria-label="Foto siguiente"
              className="absolute top-1/2 right-3 hidden min-h-11 min-w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink shadow-xs transition-[background-color,opacity,transform] duration-150 hover:bg-surface active:scale-[0.96] disabled:opacity-30 sm:inline-flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Dots / Thumbnails */}
      {count > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2 px-4 sm:justify-start sm:px-0">
          {photos.map((src, index) => (
            <button
              key={`thumb-${src}-${index}`}
              type="button"
              onClick={() => scrollTo(index)}
              aria-label={`Ir a foto ${index + 1}`}
              aria-current={index === activeIndex ? "true" : undefined}
              className={`relative h-2.5 cursor-pointer rounded-full transition-[width,background-color,border-color,opacity] duration-200 sm:h-14 sm:w-20 sm:overflow-hidden sm:rounded-xl sm:border-2 ${
                index === activeIndex
                  ? "w-7 bg-emerald sm:w-20 sm:border-emerald sm:bg-transparent"
                  : "w-2.5 bg-sand hover:bg-stone/50 sm:w-20 sm:border-transparent sm:opacity-70 sm:hover:opacity-100"
              }`}
            >
              <span className="absolute inset-0 hidden sm:block">
                <Image src={src} alt="" fill sizes="80px" className="object-cover" />
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <MotionConfig reducedMotion="user">
        <AnimatePresence>
          {lightboxIndex !== null && activeLightboxPhoto && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: LINEAR_EASE }}
              className="fixed inset-0 z-50 flex flex-col bg-scrim/95 text-white backdrop-blur-xs"
              role="dialog"
              aria-modal="true"
              aria-label="Galería de fotos ampliada"
            >
              <div className="flex items-center justify-between px-4 py-3 sm:px-6">
                <span className="text-sm font-semibold tabular-nums text-white/90">
                  {lightboxIndex + 1} / {count}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  autoFocus
                  aria-label="Cerrar galería"
                  className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-[background-color,transform] duration-150 hover:bg-white/20 active:scale-[0.96]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative flex flex-1 items-center justify-center px-4 pb-6 sm:px-14">
                <motion.div
                  key={lightboxIndex}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.2, ease: LINEAR_EASE }}
                  className="relative h-full max-h-[82dvh] w-full max-w-5xl"
                >
                  <Image
                    src={activeLightboxPhoto}
                    alt={`Foto ${lightboxIndex + 1} de ${title}`}
                    fill
                    sizes="100vw"
                    className="object-contain"
                  />
                </motion.div>

                {count > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex((lightboxIndex - 1 + count) % count)}
                      aria-label="Foto anterior"
                      className="absolute top-1/2 left-3 inline-flex min-h-11 min-w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-[background-color,transform] duration-150 hover:bg-white/25 active:scale-[0.96] sm:left-5"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setLightboxIndex((lightboxIndex + 1) % count)}
                      aria-label="Foto siguiente"
                      className="absolute top-1/2 right-3 inline-flex min-h-11 min-w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-[background-color,transform] duration-150 hover:bg-white/25 active:scale-[0.96] sm:right-5"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </>
  );
}
