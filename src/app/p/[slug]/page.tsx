import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyGallery } from "@/components/property-gallery";
import { ThemeToggle } from "@/components/theme";
import { AgentAvatar, OperationBadge, PropertySpecs } from "@/components/ui";
import { WhatsappFloatingCta } from "@/components/whatsapp-floating-cta";
import { formatPrice } from "@/lib/format";
import { PROPERTY_TYPE_LABELS } from "@/lib/labels";
import { getPublicProperty } from "@/lib/server/public";

// Siempre con datos frescos: al venderse, la ficha debe desaparecer de inmediato.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getPublicProperty((await params).slug);
  if (!data) return { title: "Propiedad no disponible" };
  const { property } = data;
  const title = `${formatPrice(property)} · ${property.district}`;
  const cover = property.photos[0];
  return {
    title,
    description: property.title,
    openGraph: { title, description: property.title, ...(cover && { images: [cover] }) },
  };
}

export default async function PropertyPage({ params }: Props) {
  const data = await getPublicProperty((await params).slug);
  if (!data) notFound();
  const { property, agent } = data;

  const description = property.ai_copy?.portal ?? property.description_raw;

  return (
    <div className="min-h-dvh bg-paper text-ink">
      {/* Subtle top bar */}
      <header className="border-b border-sand/80 bg-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href={`/a/${agent.slug}`}
            className="inline-flex min-h-11 min-w-0 items-center gap-2 text-sm font-medium text-stone hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Catálogo de {agent.full_name}</span>
          </Link>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden text-xs font-medium text-stone sm:inline">
              {PROPERTY_TYPE_LABELS[property.property_type]} · {property.district}
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main content with generous bottom clearance for mobile fixed WhatsApp CTA */}
      <main className="mx-auto max-w-6xl pb-28 sm:px-6 sm:pt-6 lg:pb-16">
        <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left column: Gallery + Editorial Details */}
          <div className="lg:col-span-8">
            <PropertyGallery photos={property.photos} title={property.title} />

            <div className="px-4 pt-6 sm:px-0 sm:pt-8">
              {/* Operation + Type */}
              <div className="flex flex-wrap items-center gap-2.5">
                <OperationBadge operation={property.operation} />
                <span className="text-xs font-semibold tracking-wider text-stone uppercase">
                  {PROPERTY_TYPE_LABELS[property.property_type]}
                </span>
              </div>

              {/* Price & District hierarchy (SPEC.md §7) */}
              <div className="mt-3">
                <p className="text-4xl font-bold tracking-tight text-ink tabular-nums sm:text-5xl">
                  {formatPrice(property)}
                  {property.operation === "alquiler" && (
                    <span className="text-lg font-medium text-stone sm:text-xl"> al mes</span>
                  )}
                </p>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-base font-semibold text-emerald sm:text-lg">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{property.district}</span>
                </p>
              </div>

              {/* Specs row */}
              <div className="mt-4 border-y border-sand py-4">
                <PropertySpecs property={property} className="text-sm sm:text-base" />
                {property.area_m2 === null && property.bedrooms === null && property.bathrooms === null && (
                  <p className="text-sm text-stone">
                    {PROPERTY_TYPE_LABELS[property.property_type]} en {property.operation}
                  </p>
                )}
              </div>

              {/* Property title */}
              <h1 className="mt-6 font-serif text-2xl leading-snug font-semibold text-ink sm:text-3xl">
                {property.title}
              </h1>

              {/* Description */}
              <section className="mt-5">
                <h2 className="text-xs font-semibold tracking-widest text-stone uppercase">Descripción</h2>
                {description ? (
                  <p className="mt-2.5 text-base leading-relaxed whitespace-pre-line text-ink/90">{description}</p>
                ) : (
                  <p className="mt-2.5 text-sm text-stone">
                    Consulta directamente por WhatsApp para recibir más detalles y coordinar una visita.
                  </p>
                )}
              </section>

              {/* Referential district location block (no paid map APIs) */}
              <section className="mt-8 rounded-2xl border border-sand bg-surface p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-soft text-emerald">
                      <MapPin className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold tracking-widest text-stone uppercase">Ubicación referencial</p>
                      <p className="mt-0.5 font-serif text-xl font-semibold text-ink">{property.district}</p>
                      <p className="mt-1 text-sm text-stone">
                        La dirección exacta se comparte al coordinar una visita con el agente.
                      </p>
                    </div>
                  </div>

                  {/* Minimal architectural grid motif */}
                  <div
                    aria-hidden="true"
                    className="relative hidden h-20 w-32 shrink-0 overflow-hidden rounded-xl border border-sand bg-paper sm:block"
                  >
                    <svg viewBox="0 0 128 80" className="h-full w-full text-sand">
                      <path
                        d="M0 24 H128 M0 52 H128 M36 0 V80 M84 0 V80 M18 80 L64 0"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        fill="none"
                      />
                      <g className="text-emerald" fill="currentColor">
                        <circle cx="64" cy="40" r="14" fillOpacity="0.14" />
                        <circle cx="64" cy="40" r="5" />
                      </g>
                    </svg>
                  </div>
                </div>
              </section>

              {/* Agent card (visible on mobile & desktop) */}
              <section className="mt-8 rounded-2xl border border-sand bg-surface p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3.5">
                    <AgentAvatar name={agent.full_name} avatarUrl={agent.avatar_url} size="md" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold tracking-wider text-stone uppercase">Agente inmobiliario</p>
                      <p className="truncate font-serif text-xl font-semibold text-ink">{agent.full_name}</p>
                      {agent.agency_name && <p className="truncate text-sm text-stone">{agent.agency_name}</p>}
                    </div>
                  </div>
                  <Link
                    href={`/a/${agent.slug}`}
                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-sand bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-emerald/40 hover:bg-emerald-soft/60"
                  >
                    Ver catálogo completo
                    <ArrowUpRight className="h-4 w-4 text-emerald" aria-hidden="true" />
                  </Link>
                </div>
              </section>

              {/* Discreet footer (Opción A) */}
              <footer className="mt-10 border-t border-sand/80 pt-6 text-center">
                <Link
                  href="/"
                  className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-stone transition-colors hover:text-emerald"
                >
                  <span>Ficha creada en 30s</span>
                  <span aria-hidden="true">·</span>
                  <span className="underline underline-offset-4">Kit Inmobiliario</span>
                </Link>
              </footer>
            </div>
          </div>

          {/* Right column: Desktop sticky WhatsApp CTA */}
          <div className="lg:col-span-4">
            <WhatsappFloatingCta property={property} agent={agent} mode="desktop-card" />
          </div>
        </div>
      </main>

      {/* Mobile fixed bottom WhatsApp CTA */}
      <WhatsappFloatingCta property={property} agent={agent} mode="mobile-bar" />
    </div>
  );
}
