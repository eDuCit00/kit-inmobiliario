import { Building2, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Property } from "@/lib/schemas";
import { OperationBadge, PROPERTY_TYPE_LABELS, PropertySpecs } from "./ui";

export function PropertyCard({
  property,
  preload = false,
  hrefSuffix = "",
}: {
  property: Property;
  preload?: boolean;
  hrefSuffix?: string;
}) {
  const cover = property.photos[0];

  return (
    <Link
      href={`/p/${property.slug}${hrefSuffix}`}
      className="card-interactive group flex flex-col overflow-hidden rounded-2xl border border-sand bg-surface"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-emerald-soft">
        {cover ? (
          <Image
            src={cover}
            alt={property.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            preload={preload}
            className="object-cover motion-safe:transition-transform motion-safe:duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-emerald/60">
            <Building2 className="h-10 w-10" aria-hidden="true" />
            <span className="text-xs font-medium">Sin fotos todavía</span>
          </div>
        )}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <OperationBadge operation={property.operation} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
        <div>
          <p className="text-2xl font-bold tracking-tight text-ink tabular-nums">
            {formatPrice(property)}
            {property.operation === "alquiler" && (
              <span className="text-sm font-medium text-stone"> / mes</span>
            )}
          </p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-medium text-emerald">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{property.district}</span>
            <span className="text-stone/60">·</span>
            <span className="text-stone">{PROPERTY_TYPE_LABELS[property.property_type]}</span>
          </p>
        </div>

        <PropertySpecs property={property} />

        <h3 className="mt-auto line-clamp-2 pt-1 font-serif text-lg leading-snug font-medium text-ink group-hover:text-emerald">
          {property.title}
        </h3>
      </div>
    </Link>
  );
}
