import { formatPrice } from "@/lib/format";
import type { Property } from "@/lib/schemas";

export function PropertySummary({ property }: { property: Property }) {
  const facts = [
    property.area_m2 !== null && `${property.area_m2} m²`,
    property.bedrooms !== null && `${property.bedrooms} dorm.`,
    property.bathrooms !== null && `${property.bathrooms} baños`,
  ].filter(Boolean);
  return (
    <>
      <p className="text-2xl font-semibold">
        {formatPrice(property)}
        {property.operation === "alquiler" && " al mes"}
      </p>
      <p className="text-lg">{property.district}</p>
      <p className="text-stone">{[`${property.property_type} en ${property.operation}`, ...facts].join(" · ")}</p>
    </>
  );
}
