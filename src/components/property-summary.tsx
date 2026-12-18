import { formatPrice } from "@/lib/format";
import type { Property } from "@/lib/schemas";
import { OPERATION_LABELS, PROPERTY_TYPE_LABELS, PropertySpecs } from "./ui";

export function PropertySummary({ property }: { property: Property }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-2xl font-bold tracking-tight text-ink tabular-nums">
        {formatPrice(property)}
        {property.operation === "alquiler" && <span className="text-sm font-medium text-stone"> / mes</span>}
      </p>
      <p className="text-sm font-medium text-emerald">
        {property.district} · {PROPERTY_TYPE_LABELS[property.property_type]} en {OPERATION_LABELS[property.operation].toLowerCase()}
      </p>
      <PropertySpecs property={property} />
    </div>
  );
}
