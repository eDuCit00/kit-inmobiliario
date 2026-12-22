import {
  ArrowLeft,
  ArrowUpRight,
  Bath,
  BedDouble,
  Building2,
  MapPin,
  Maximize2,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { DemoPreviewBar } from "@/components/demo-preview-bar";
import { Reveal } from "@/components/motion";
import { PropertyGallery } from "@/components/property-gallery";
import { PropertyShareButton } from "@/components/property-share-button";
import { ThemeToggle } from "@/components/theme";
import { AgentAvatar, OperationBadge } from "@/components/ui";
import { WhatsappFloatingCta } from "@/components/whatsapp-floating-cta";
import { BRAND_OPEN_GRAPH } from "@/lib/brand";
import { formatPrice, whatsappLink } from "@/lib/format";
import { formatArea, OPERATION_LABELS, PROPERTY_TYPE_LABELS } from "@/lib/labels";
import { getPublicProperty } from "@/lib/server/public";
import { getBackend } from "@/lib/supabase/config";

// Siempre con datos frescos: al venderse, la ficha debe desaparecer de inmediato.
export const dynamic = "force-dynamic";

type MetadataProps = { params: Promise<{ slug: string }> };
type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ demo?: string | string[] }>;
};

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";

export async function generateMetadata({ params }: MetadataProps): Promise<Metadata> {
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

export default async function PropertyPage({ params, searchParams }: PageProps) {
  const [{ slug }, { demo }] = await Promise.all([params, searchParams]);
  const data = await getPublicProperty(slug);
  if (!data) notFound();
  const { property, agent } = data;

  const isDemoPreview =
    (typeof demo === "string" && demo === "1") ||
    (Array.isArray(demo) && demo.includes("1")) ||
    getBackend().kind === "demo";
  const agentCatalogHref = isDemoPreview ? `/a/${agent.slug}?demo=1` : `/a/${agent.slug}`;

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

  const directWhatsapp = whatsappLink(
    agent.whatsapp_number,
    `Hola ${agent.full_name}, vi la ficha de "${property.title}" en ${property.district} (${formatPrice(property)}) y me gustaría coordinar una visita.`,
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
      {isDemoPreview && <DemoPreviewBar context="property" />}

      {/* Editorial header (sticky solo en vista normal para no apilar dos barras fijas en móvil) */}
      <header
        className={`border-b border-sand/80 bg-paper/85 ${
          isDemoPreview ? "" : "sticky top-0 z-30 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <Link
            href={agentCatalogHref}
            className={`group inline-flex min-h-11 min-w-0 items-center gap-2 rounded-xl px-1 text-sm font-medium text-stone transition-colors hover:text-ink ${FOCUS_RING}`}
          >
            <ArrowLeft
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            <span className="truncate">{agent.full_name}</span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden rounded-full border border-sand bg-surface px-3 py-1 text-xs font-medium text-stone md:inline-flex">
              {PROPERTY_TYPE_LABELS[property.property_type]} · {property.district}
            </span>
            <PropertyShareButton title={property.title} district={property.district} />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main content with generous bottom clearance for mobile fixed WhatsApp CTA */}
      <main className="mx-auto max-w-6xl pb-32 sm:px-6 sm:pt-7 lg:pb-20">
        <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left column: Gallery + Magazine Editorial Layout */}
          <div className="lg:col-span-8">
            <div className="sm:rounded-[28px] sm:shadow-xl sm:shadow-emerald/10">
              <PropertyGallery photos={property.photos} title={property.title} />
            </div>

            <div className="px-4 pt-6 sm:px-0 sm:pt-8">
              {/* Operation + Type + Live status */}
              <div className="flex flex-wrap items-center gap-2">
                <OperationBadge operation={property.operation} />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-surface px-3 py-1 text-xs font-semibold text-stone">
                  <Building2 className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                  {PROPERTY_TYPE_LABELS[property.property_type]}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-soft px-3 py-1 text-xs font-semibold text-emerald">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald" aria-hidden="true" />
                  Disponible
                </span>
              </div>

              {/* Price + Reference price/m² + District hierarchy */}
              <div className="mt-4">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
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

              {/* Architectural divided specs bar */}
              <Reveal delay={0.03}>
                {specTiles.length > 0 ? (
                  <dl
                    className={`mt-6 grid ${specsGridCols} divide-x divide-sand rounded-2xl border border-sand bg-surface py-4 shadow-2xs`}
                  >
                    {specTiles.map(({ key, icon: Icon, value, label }) => (
                      <div key={key} className="flex flex-col items-center justify-center gap-1.5 px-2 text-center sm:px-4">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-soft text-emerald">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <dd className="text-lg font-bold tracking-tight text-ink tabular-nums sm:text-xl">{value}</dd>
                        <dt className="text-xs font-medium text-stone">{label}</dt>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <div className="mt-6 rounded-2xl border border-sand bg-surface px-4 py-3.5 text-sm text-stone">
                    {PROPERTY_TYPE_LABELS[property.property_type]} en {OPERATION_LABELS[property.operation].toLowerCase()}{" "}
                    en <strong className="font-semibold text-ink">{property.district}</strong>.
                  </div>
                )}
              </Reveal>

              {/* Editorial narrative block (magazine rhythm without repetitive box fatigue) */}
              <Reveal delay={0.05}>
                <section className="mt-8 border-t border-sand pt-7">
                  <div className="border-l-2 border-emerald pl-4">
                    <p className="text-xs font-semibold tracking-wider text-emerald">Detalle de la propiedad</p>
                    <h1 className="mt-1 font-serif text-2xl leading-[1.18] font-semibold text-balance text-ink sm:text-3xl">
                      {property.title}
                    </h1>
                  </div>

                  {description ? (
                    <p className="mt-5 max-w-prose text-base leading-[1.75] whitespace-pre-line text-ink/90">
                      {description}
                    </p>
                  ) : (
                    <p className="mt-5 text-sm leading-relaxed text-stone">
                      Consulta directamente por WhatsApp para recibir todos los detalles, planos y disponibilidad de
                      visitas.
                    </p>
                  )}
                </section>
              </Reveal>

              {/* Bespoke architectural district location card (no paid map APIs) */}
              <Reveal delay={0.07}>
                <section className="card-interactive mt-8 overflow-hidden rounded-3xl border border-sand bg-surface shadow-2xs">
                  <div className="flex flex-col sm:flex-row">
                    {/* Minimalist architectural street & park map SVG */}
                    <div
                      aria-hidden="true"
                      className="relative h-28 w-full shrink-0 border-b border-sand bg-paper sm:h-auto sm:w-52 sm:border-r sm:border-b-0"
                    >
                      <svg viewBox="0 0 220 120" preserveAspectRatio="xMidYMid slice" className="h-full w-full text-sand">
                        {/* Park block accent */}
                        <rect x="18" y="16" width="54" height="34" rx="6" className="text-emerald" fill="currentColor" fillOpacity="0.1" />
                        <rect x="148" y="68" width="50" height="36" rx="6" className="text-emerald" fill="currentColor" fillOpacity="0.08" />
                        {/* Architectural grid avenues */}
                        <path
                          d="M0 28 H220 M0 64 H220 M0 96 H220 M48 0 V120 M110 0 V120 M168 0 V120 M14 120 L108 0"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          fill="none"
                        />
                        {/* Layered pin */}
                        <g className="text-emerald" fill="currentColor">
                          <circle cx="110" cy="60" r="26" fillOpacity="0.12" />
                          <circle cx="110" cy="60" r="13" fillOpacity="0.24" />
                          <circle cx="110" cy="60" r="5.5" />
                        </g>
                      </svg>
                      <span className="absolute bottom-2.5 left-3 rounded-full border border-sand bg-surface/90 px-2.5 py-0.5 text-xs font-medium text-stone backdrop-blur-xs">
                        Zona referencial
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                      <div>
                        <p className="text-xs font-semibold tracking-wider text-emerald">Ubicación en distrito</p>
                        <p className="mt-1 font-serif text-xl font-semibold text-ink sm:text-2xl">{property.district}</p>
                        <p className="mt-1.5 text-sm leading-relaxed text-stone">
                          Por seguridad del propietario, la dirección exacta se envía por WhatsApp al coordinar la visita.
                        </p>
                      </div>

                      {locationWhatsapp && (
                        <div>
                          <a
                            href={locationWhatsapp}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-sand bg-paper px-4 py-2 text-xs font-semibold text-ink transition-[background-color,border-color,color,transform] duration-150 hover:border-emerald/40 hover:text-emerald active:scale-[0.98] sm:text-sm ${FOCUS_RING}`}
                          >
                            <MessageCircle className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
                            Solicitar ubicación exacta
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              </Reveal>

              {/* Elevated Agent Authority Card */}
              <Reveal delay={0.09}>
                <section className="card-interactive mt-6 overflow-hidden rounded-3xl border border-sand bg-surface shadow-2xs">
                  <div className="h-1.5 w-full bg-accent" aria-hidden="true" />
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <AgentAvatar name={agent.full_name} avatarUrl={agent.avatar_url} size="lg" />
                        <div className="min-w-0">
                          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald">
                            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            Agente verificado · Atención directa
                          </p>
                          <p className="mt-0.5 font-serif text-xl leading-tight font-semibold text-ink sm:text-2xl">
                            {agent.full_name}
                          </p>
                          {agent.agency_name && <p className="mt-0.5 text-sm text-stone">{agent.agency_name}</p>}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2.5 sm:shrink-0">
                        <Link
                          href={agentCatalogHref}
                          className={`group inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-sand bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition-[background-color,border-color,color,transform] duration-150 hover:border-emerald/40 hover:bg-emerald-soft/60 active:scale-[0.98] ${FOCUS_RING}`}
                        >
                          Ver catálogo completo
                          <ArrowUpRight
                            className="h-4 w-4 text-emerald transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                        {directWhatsapp && (
                          <a
                            href={directWhatsapp}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-soft px-4 py-2.5 text-sm font-semibold text-emerald transition-[background-color,color,transform] duration-150 hover:bg-accent hover:text-on-accent active:scale-[0.98] lg:hidden ${FOCUS_RING}`}
                          >
                            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            Escribir al agente
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              </Reveal>

              {/* Discreet footer (Opción A) */}
              <footer className="mt-10 border-t border-sand/80 pt-6 text-center">
                <Link
                  href="/"
                  className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-xs font-medium text-stone transition-colors hover:text-emerald ${FOCUS_RING}`}
                >
                  <span>Ficha creada en 30s con</span>
                  <BrandLogo size="xs" />
                </Link>
              </footer>
            </div>
          </div>

          {/* Right column: Desktop sticky WhatsApp CTA */}
          <div className="lg:col-span-4 lg:self-stretch">
            <WhatsappFloatingCta property={property} agent={agent} mode="desktop-card" isDemoPreview={isDemoPreview} />
          </div>
        </div>
      </main>

      {/* Mobile fixed bottom WhatsApp CTA */}
      <WhatsappFloatingCta property={property} agent={agent} mode="mobile-bar" isDemoPreview={isDemoPreview} />
    </div>
  );
}
