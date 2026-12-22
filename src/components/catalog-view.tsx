"use client";

import { Building2, Share2 } from "lucide-react";
import { useState } from "react";
import type { Property } from "@/lib/schemas";
import { PropertyCard } from "./property-card";
import { CopyButton, useOrigin } from "./ui";

type Filter = "all" | "venta" | "alquiler";

export function CatalogShareButton({ slug }: { slug: string }) {
  const origin = useOrigin();
  const url = origin ? `${origin}/a/${slug}` : `/a/${slug}`;

  return (
    <CopyButton
      text={url}
      label="Copiar enlace"
      copiedLabel="Enlace copiado"
      variant="secondary"
      className="w-full sm:w-auto"
    />
  );
}

export function CatalogView({
  properties,
  isDemoPreview = false,
}: {
  properties: Property[];
  isDemoPreview?: boolean;
}) {
  const [filter, setFilter] = useState<Filter>("all");

  const ventaCount = properties.filter((p) => p.operation === "venta").length;
  const alquilerCount = properties.filter((p) => p.operation === "alquiler").length;

  const filtered =
    filter === "all" ? properties : properties.filter((property) => property.operation === filter);

  const tabs: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "Todas", count: properties.length },
    { key: "venta", label: "Venta", count: ventaCount },
    { key: "alquiler", label: "Alquiler", count: alquilerCount },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Quick filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" aria-label="Filtrar propiedades por operación" className="flex flex-wrap gap-2">
          {tabs.map(({ key, label, count }) => {
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(key)}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-accent text-on-accent"
                    : "border border-sand bg-surface text-ink hover:border-emerald/40 hover:bg-paper"
                }`}
              >
                <span>{label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                    active ? "bg-on-accent/20 text-on-accent" : "bg-paper text-stone"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="hidden items-center gap-1.5 text-xs text-stone sm:inline-flex">
          <Share2 className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
          Catálogo actualizado en tiempo real
        </p>
      </div>

      {/* Property grid or empty state */}
      {filtered.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-sand bg-surface px-6 py-16 text-center">
          <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-soft text-emerald">
            <Building2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-ink">
            {properties.length === 0
              ? "Aún no hay propiedades publicadas"
              : `No hay propiedades en ${filter === "venta" ? "venta" : "alquiler"} por ahora`}
          </h2>
          <p className="mt-2 max-w-sm text-sm text-stone">
            {properties.length === 0
              ? "Vuelve pronto o escribe directamente por WhatsApp para consultar opciones disponibles."
              : "Prueba viendo todas las propiedades disponibles en este catálogo."}
          </p>
          {filter !== "all" && (
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
            >
              Ver todas las propiedades
            </button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((property, index) => (
            <PropertyCard
              key={property.id}
              property={property}
              preload={index < 2}
              hrefSuffix={isDemoPreview ? "?demo=1" : ""}
            />
          ))}
        </div>
      )}
    </section>
  );
}
