import type { Metadata } from "next";

/** Nombre comercial. En textos va con mayúscula; el logo lo escribe en minúsculas. */
export const BRAND_NAME = "Vitri";

export const BRAND_TAGLINE = "Tu vitrina inmobiliaria, lista en minutos.";

export const BRAND_DESCRIPTION =
  "Convierte tus fotos de WhatsApp en una ficha web editorial, textos listos para redes y flyers descargables en 30 segundos.";

/**
 * Campos de OpenGraph comunes a todas las páginas. Next reemplaza `openGraph` entero cuando una
 * página define el suyo (no lo combina con el del layout), así que cada página debe esparcir este objeto.
 */
export const BRAND_OPEN_GRAPH = {
  type: "website",
  siteName: BRAND_NAME,
  locale: "es_PE",
} as const satisfies NonNullable<Metadata["openGraph"]>;
