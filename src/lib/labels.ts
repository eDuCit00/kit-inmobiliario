import type { Property } from "@/lib/schemas";

// Fuera de cualquier módulo "use client": un Server Component que importa una constante desde un
// módulo de cliente recibe una referencia de cliente, no el objeto, y el texto sale vacío.

export const OPERATION_LABELS: Record<Property["operation"], string> = {
  venta: "Venta",
  alquiler: "Alquiler",
};

export const PROPERTY_TYPE_LABELS: Record<Property["property_type"], string> = {
  departamento: "Departamento",
  casa: "Casa",
  oficina: "Oficina",
  local: "Local comercial",
  terreno: "Terreno",
  otro: "Propiedad",
};

export function formatArea(area: number): string {
  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: Number.isInteger(area) ? 0 : 1,
    maximumFractionDigits: 2,
  }).format(area)} m²`;
}
