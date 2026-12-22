import { ArrowLeft, ArrowUpRight, Bath, BedDouble, MapPin, Maximize2, MessageCircle, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { PropertyGallery } from "@/components/property-gallery";
import { ThemeToggle } from "@/components/theme";
import { AgentAvatar, OperationBadge } from "@/components/ui";
import { WhatsappFloatingCta } from "@/components/whatsapp-floating-cta";
import { BRAND_OPEN_GRAPH } from "@/lib/brand";
import { formatPrice, whatsappLink } from "@/lib/format";
import { formatArea, PROPERTY_TYPE_LABELS } from "@/lib/labels";
import { getPublicProperty } from "@/lib/server/public";

// Siempre con datos frescos: al venderse, la ficha debe desaparecer de inmediato.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getPublicProperty((await params).slug);
  if (!data) return { title: "Propiedad no disponible" };
  const { property } = data;
  const title = `${formatPrice(property)} · ${property.district}`;
  const cover = property.photos[0];
  return {
    title,
    description: property.title,
    openGraph: { ...BRAND_OPEN_GRAPH, title, description: property.title, ...(cover && { images: [cover] }) },
  };
}

export default async function PropertyPage({ params }: Props) {
  const data = await getPublicProperty((await params).slug);
  if (!data) notFound();
  const { property, agent } = data;

  const description = property.ai_copy?.portal ?? property.description_raw;

  const pricePerM2 =
    property.operation === "venta" && property.area_m2 !== null && property.area_m2 > 0
      ? formatPrice({
          price: Math.round(property.price / property.area_m2),
          currency: property.currency,
        })
      : null;

  const locationWhatsapp = whatsappLink(
    agent.whatsapp_number,
    `Hola ${agent.full_name}, me interesa "${property.title}" en ${property.district} (${formatPrice(property)}). ¿Podrías compartir la ubicación exacta para coordinar una visita?`,
  );

  const specTiles = [
    property.area_m2 !== null
      ? { key: "area", icon: Maximize2, value: formatArea(property.area_m2), label: "Área total" }
      : null,
    property.bedrooms !== null
      ? {
          key: "bed",
          icon: BedDouble,
          value: String(property.bedrooms),
          label: property.bedrooms === 1 ? "Dormitorio" : "Dormitorios",
        }
      : null,
    property.bathrooms !== null
      ? {
          key: "bath",
          icon: Bath,
          value: String(property.bathrooms),
          label: property.bathrooms === 1 ? "Baño" : "Baños",
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const specsGridCols =
    specTiles.length === 3 ? "grid-cols-3" : specTiles.length === 2 ? "grid-cols-2" : "grid-cols-1";

  return (
    <div className="min-h-dvh bg-paper text-ink">
      {/* Sticky frosted topbar */}
      <header className="sticky top-0 z-30 border-b border-sand/80 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <Link
            href={`/a/${agent.slug}`}
            className={`inline-flex min-h-11 min-w-0 items-center gap-2 rounded-xl px-1 text-sm font-medium text-stone transition-colors hover:text-ink ${FOCUS_RING}`}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Catálogo de {agent.full_name}</span>
          </Link>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden rounded-full border border-sand bg-surface px-3 py-1 text-xs font-medium text-stone sm:inline-flex">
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
              {/* Operation + Type + Live availability */}
              <div className="flex flex-wrap items-center gap-2">
                <OperationBadge operation={property.operation} />
                <span className="rounded-full border border-sand bg-surface px-3 py-1 text-xs font-semibold tracking-wide text-stone uppercase">
                  {PROPERTY_TYPE_LABELS[property.property_type]}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-soft px-3 py-1 text-xs font-semibold text-emerald">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald" aria-hidden="true" />
                  Disponible
                </span>
              </div>

              {/* Price & District hierarchy (SPEC.md §7) */}
              <div className="mt-4">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
                  <p className="text-4xl font-bold tracking-tight text-ink tabular-nums sm:text-5xl">
                    {formatPrice(property)}
                    {property.operation === "alquiler" && (
                      <span className="text-lg font-medium text-stone sm:text-xl"> al mes</span>
                    )}
                  </p>
                  {pricePerM2 && (
                    <span className="inline-flex items-center rounded-full border border-sand bg-surface px-3 py-1 text-xs font-semibold text-stone tabular-nums">
                      {pricePerM2} / m²
                    </span>
                  )}
                </div>

                <p className="mt-2 inline-flex items-center gap-1.5 text-base font-semibold text-emerald sm:text-lg">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{property.district}</span>
                </p>
              </div>

              {/* Divided architectural specs bar (adapted from 21st Property Preview Card) */}
              {specTiles.length > 0 ? (
                <dl
                  className={`mt-5 grid ${specsGridCols} divide-x divide-sand rounded-2xl border border-sand bg-surface py-4`}
                >
                  {specTiles.map(({ key, icon: Icon, value, label }) => (
                    <div key={key} className="flex flex-col items-center justify-center gap-1 px-2 text-center sm:px-4">
                      <Icon className="h-4 w-4 text-emerald" aria-hidden="true" />
                      <dd className="text-base font-bold tracking-tight text-ink tabular-nums sm:text-lg">{value}</dd>
                      <dt className="text-xs font-medium text-stone">{label}</dt>
                    </div>
                  ))}
                </dl>
              ) : (
                <div className="mt-5 rounded-2xl border border-sand bg-surface px-4 py-3.5 text-sm text-stone">
                  {PROPERTY_TYPE_LABELS[property.property_type]} disponible en {property.operation} en{" "}
                  <strong className="font-semibold text-ink">{property.district}</strong>.
                </div>
              )}

              {/* Title + Editorial Description Card */}
              <section className="mt-6 rounded-3xl border border-sand bg-surface p-5 sm:p-7">
                <h1 className="font-serif text-2xl leading-snug font-semibold text-balance text-ink sm:text-3xl">
                  {property.title}
                </h1>

                <div className="mt-5 border-t border-sand pt-5">
                  <h2 className="text-xs font-semibold tracking-widest text-emerald uppercase">
                    Sobre esta propiedad
                  </h2>
                  {description ? (
                    <p className="mt-3 max-w-prose text-base leading-relaxed whitespace-pre-line text-ink/90">
                      {description}
                    </p>
                  ) : (
                    <p className="mt-3 text-sm leading-relaxed text-stone">
                      Consulta directamente por WhatsApp para recibir todos los detalles y coordinar una visita.
                    </p>
                  )}
                </div>
              </section>

              {/* Referential district location block (visible SVG motif on mobile & desktop, zero paid APIs) */}
              <section className="mt-6 overflow-hidden rounded-3xl border border-sand bg-surface">
                <div className="flex flex-col sm:flex-row">
                  {/* Minimal architectural grid motif */}
                  <div
                    aria-hidden="true"
                    className="relative h-24 w-full shrink-0 border-b border-sand bg-paper sm:h-auto sm:w-44 sm:border-r sm:border-b-0"
                  >
                    <svg viewBox="0 0 180 96" preserveAspectRatio="xMidYMid slice" className="h-full w-full text-sand">
                      <path
                        d="M0 24 H180 M0 56 H180 M0 82 H180 M42 0 V96 M96 0 V96 M142 0 V96 M16 96 L88 0"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        fill="none"
                      />
                      <g className="text-emerald" fill="currentColor">
                        <circle cx="96" cy="48" r="22" fillOpacity="0.12" />
                        <circle cx="96" cy="48" r="11" fillOpacity="0.24" />
                        <circle cx="96" cy="48" r="5" />
                      </g>
                    </svg>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-5 sm:p-6">
                    <div>
                      <p className="text-xs font-semibold tracking-widest text-emerald uppercase">
                        Ubicación referencial
                      </p>
                      <p className="mt-1 font-serif text-xl font-semibold text-ink">{property.district}</p>
                      <p className="mt-1 text-sm leading-relaxed text-stone">
                        Por privacidad del propietario, la dirección exacta se comparte al coordinar tu visita.
                      </p>
                    </div>

                    {locationWhatsapp && (
                      <div>
                        <a
                          href={locationWhatsapp}
                          target="_blank"
                          rel="noreferrer"
                          className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-sand bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-emerald/40 hover:text-emerald sm:text-sm ${FOCUS_RING}`}
                        >
                          <MessageCircle className="h-4 w-4 text-emerald" aria-hidden="true" />
                          Solicitar ubicación exacta
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* Agent authority card */}
              <section className="mt-6 rounded-3xl border border-sand bg-surface p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3.5">
                    <AgentAvatar name={agent.full_name} avatarUrl={agent.avatar_url} size="md" />
                    <div className="min-w-0">
                      <p className="inline-flex items-center gap-1 text-xs font-semibold tracking-wider text-emerald uppercase">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Atención directa
                      </p>
                      <p className="truncate font-serif text-xl font-semibold text-ink">{agent.full_name}</p>
                      {agent.agency_name && <p className="truncate text-sm text-stone">{agent.agency_name}</p>}
                    </div>
                  </div>
                  <Link
                    href={`/a/${agent.slug}`}
                    className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-sand bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-emerald/40 hover:bg-emerald-soft/60 ${FOCUS_RING}`}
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
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-stone transition-colors hover:text-emerald ${FOCUS_RING}`}
                >
                  <span>Ficha creada en 30s con</span>
                  <BrandLogo size="xs" />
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
