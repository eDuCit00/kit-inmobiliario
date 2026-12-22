import { BRAND_NAME } from "@/lib/brand";

/*
 * Isotipo de Vitri: una casa de vidrio. Grilla de 32×32.
 * Un solo trazado con fill-rule evenodd: los dos reflejos son huecos, así se ve el fondo
 * (paper, surface o el relleno de la loseta) y no hace falta un segundo color ni máscaras con id.
 */
const HOUSE =
  "M4 13.4A1.5 1.5 0 0 1 4.56 12.23L15.06 3.83A1.5 1.5 0 0 1 16.94 3.83L27.44 12.23A1.5 1.5 0 0 1 28 13.4V26.5A1.5 1.5 0 0 1 26.5 28H5.5A1.5 1.5 0 0 1 4 26.5Z";
const GLINTS =
  "M11.42 23.92L19.92 15.42A1.3 1.3 0 0 0 18.08 13.58L9.58 22.08A1.3 1.3 0 0 0 11.42 23.92Z" +
  "M17.92 24.42L22.42 19.92A1.3 1.3 0 0 0 20.58 18.08L16.08 22.58A1.3 1.3 0 0 0 17.92 24.42Z";

/** Solo el isotipo. Toma `currentColor`: dale color con una clase de texto (text-emerald, text-on-accent…). */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className={`shrink-0 ${className}`}>
      <path fill="currentColor" fillRule="evenodd" d={HOUSE + GLINTS} />
    </svg>
  );
}

/** Isotipo blanco sobre loseta `accent`, como el favicon. Decorativo: el enlace que lo envuelve lleva el nombre. */
export function BrandTile({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-accent text-on-accent ${className}`}
    >
      <BrandMark className="h-[62%] w-[62%]" />
    </span>
  );
}

const SIZES = {
  xs: { gap: "gap-1", mark: "h-3.5 w-3.5", text: "text-sm" },
  sm: { gap: "gap-1.5", mark: "h-5 w-5", text: "text-lg" },
  md: { gap: "gap-2", mark: "h-6.5 w-6.5", text: "text-xl" },
  lg: { gap: "gap-3", mark: "h-10 w-10", text: "text-4xl" },
} as const;

export type BrandLogoSize = keyof typeof SIZES;

/**
 * Isotipo + wordmark. Sigue el tema solo: el isotipo usa `emerald` y el texto `ink`,
 * tokens que ya tienen valor claro y oscuro en globals.css. No usar en el lienzo de flyers,
 * que solo admite tokens fijos `flyer-*`.
 */
export function BrandLogo({ size = "md", className = "" }: { size?: BrandLogoSize; className?: string }) {
  const s = SIZES[size];
  return (
    <span className={`inline-flex items-center ${s.gap} ${className}`}>
      <BrandMark className={`${s.mark} text-emerald`} />
      <span className={`font-sans leading-none font-bold tracking-[-0.035em] text-ink ${s.text}`}>
        {BRAND_NAME.toLowerCase()}
      </span>
    </span>
  );
}
