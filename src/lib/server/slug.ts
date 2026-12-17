import "server-only";
import { randomBytes } from "node:crypto";
import type { CreatePropertyInput } from "../schemas";

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-+|-+$/g, "");
}

const TYPE_LABEL: Record<CreatePropertyInput["property_type"], string> = {
  departamento: "depa",
  casa: "casa",
  oficina: "oficina",
  local: "local",
  terreno: "terreno",
  otro: "inmueble",
};

/** Ej.: depa-miraflores-2d-a4f1 */
export function propertySlug(
  input: Pick<CreatePropertyInput, "property_type" | "district" | "bedrooms">,
  suffix = randomBytes(2).toString("hex"),
): string {
  return [
    TYPE_LABEL[input.property_type],
    slugify(input.district),
    input.bedrooms ? `${input.bedrooms}d` : "",
    suffix,
  ]
    .filter(Boolean)
    .join("-");
}
