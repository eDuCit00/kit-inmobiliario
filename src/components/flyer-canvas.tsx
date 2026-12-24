"use client";

import { Bath, BedDouble, Building2, MapPin, Maximize2, MessageCircle } from "lucide-react";
import Image from "next/image";
import { FLYER_FORMATS, fitFontSize, type FlyerFormat, type FlyerTemplate } from "@/lib/flyers";
import { formatPrice } from "@/lib/format";
import { formatArea, OPERATION_LABELS, PROPERTY_TYPE_LABELS } from "@/lib/labels";
import type { Agent, Property } from "@/lib/schemas";

/*
 * Diseño del flyer en píxeles reales (1080 de ancho). Solo usa tokens `flyer-*` y `scrim`.
 * `data-flyer-text` marca los bloques que deben quedar dentro de la zona segura del formato;
 * las fotos y los fondos sí llegan al borde.
 */

type Props = {
  property: Property;
  agent: Agent;
  photos: string[];
  format: FlyerFormat;
  template: FlyerTemplate;
  watermark: boolean;
};

/** Corta en una palabra completa. El PNG no dibuja los puntos suspensivos de `line-clamp`. */
function shorten(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/[\s,;:]+\S*$/, "")}…`;
}

function extractHighlights(property: Property): string[] {
  const source = property.ai_copy?.portal ?? property.description_raw ?? "";
  return source
    .split(/\n+|\.(?=\s|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10)
    .slice(0, 2)
    .map((s) => shorten(s, 110));
}

function FlyerPhoto({ src, alt }: { src: string | undefined; alt: string }) {
  if (!src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-flyer-emerald to-flyer-emerald-dark text-flyer-on-emerald">
        <Building2 className="h-20 w-20" aria-hidden="true" />
        <span className="text-2xl font-medium">Sin fotografía</span>
      </div>
    );
  }
  return <Image src={src} alt={alt} fill loading="eager" sizes="1080px" className="object-cover" />;
}

function Pills({ property }: { property: Property }) {
  return (
    <div data-flyer-text className="flex items-center gap-4 text-2xl whitespace-nowrap">
      <span className="rounded-full bg-flyer-emerald px-8 py-3.5 font-bold tracking-[0.16em] text-flyer-on-emerald">
        {OPERATION_LABELS[property.operation].toUpperCase()}
      </span>
      <span className="rounded-full bg-flyer-surface px-7 py-3.5 font-semibold text-flyer-ink">
        {PROPERTY_TYPE_LABELS[property.property_type]}
      </span>
    </div>
  );
}

function District({ name }: { name: string }) {
  return (
    <p data-flyer-text className="flex items-center gap-3 text-3xl font-semibold text-flyer-emerald">
      <MapPin className="h-8 w-8 shrink-0" aria-hidden="true" />
      <span className="truncate">{name}</span>
    </p>
  );
}

function Price({ property, width, max }: { property: Property; width: number; max: number }) {
  const text = `${formatPrice(property)}${property.operation === "alquiler" ? " / mes" : ""}`;
  return (
    <p
      data-flyer-text
      className="leading-tight font-extrabold tracking-tight whitespace-nowrap text-flyer-ink tabular-nums"
      style={{ fontSize: fitFontSize(text, width, max) }}
    >
      {text}
    </p>
  );
}

function Title({ children, size }: { children: string; size: number }) {
  return (
    <h3
      data-flyer-text
      className="line-clamp-3 font-serif leading-snug font-semibold text-flyer-ink"
      style={{ fontSize: children.length > 60 ? Math.round(size * 0.82) : size }}
    >
      {children}
    </h3>
  );
}

function Specs({ property, className }: { property: Property; className: string }) {
  const { area_m2: area, bedrooms, bathrooms } = property;
  const items = [
    area !== null && { icon: Maximize2, label: formatArea(area) },
    bedrooms !== null && { icon: BedDouble, label: `${bedrooms} dorm.` },
    bathrooms !== null && { icon: Bath, label: `${bathrooms} ${bathrooms === 1 ? "baño" : "baños"}` },
  ].filter((item) => item !== false);
  if (items.length === 0) return null;
  return (
    <div
      data-flyer-text
      className={`flex flex-wrap items-center gap-x-9 gap-y-2 text-[28px] font-semibold text-flyer-stone tabular-nums ${className}`}
    >
      {items.map(({ icon: Icon, label }) => (
        <span key={label} className="inline-flex items-center gap-3 whitespace-nowrap">
          <Icon className="h-7 w-7 text-flyer-emerald" aria-hidden="true" />
          {label}
        </span>
      ))}
    </div>
  );
}

/** `inverted`: sobre el bloque de color de la Ficha Resumen. */
function Contact({ agent, inverted = false }: { agent: Agent; inverted?: boolean }) {
  return (
    <div data-flyer-text className="flex items-center justify-between gap-6">
      <div className="min-w-0">
        <p
          className={`line-clamp-2 text-3xl leading-tight font-bold ${inverted ? "text-flyer-on-emerald" : "text-flyer-ink"}`}
        >
          {agent.full_name}
        </p>
        {agent.agency_name && (
          <p className={`mt-1 truncate text-2xl ${inverted ? "text-flyer-on-emerald" : "text-flyer-stone"}`}>
            {agent.agency_name}
          </p>
        )}
      </div>
      <div
        className={`inline-flex shrink-0 items-center gap-3 rounded-2xl px-6 py-4 text-2xl font-bold whitespace-nowrap tabular-nums ${
          inverted ? "bg-flyer-surface text-flyer-emerald" : "bg-flyer-emerald text-flyer-on-emerald"
        }`}
      >
        <MessageCircle className="h-7 w-7 shrink-0" aria-hidden="true" />
        <span>{agent.whatsapp_number ?? "Consulta por WhatsApp"}</span>
      </div>
    </div>
  );
}

function Watermark({ inverted = false }: { inverted?: boolean }) {
  return (
    <p
      data-flyer-text
      data-flyer-watermark
      className={`mt-4 text-center text-xl leading-normal font-medium ${inverted ? "text-flyer-on-emerald" : "text-flyer-stone"}`}
    >
      Creado con vitri
    </p>
  );
}

function Impacto({ property, agent, photos, format, watermark }: Props) {
  const { safe, width } = FLYER_FORMATS[format];
  const cardWidth = width - safe.left - safe.right;
  return (
    <div className="relative h-full w-full">
      <FlyerPhoto src={photos[0]} alt={property.title} />
      <div className="absolute inset-0 bg-gradient-to-t from-scrim/85 via-scrim/15 to-scrim/30" />
      <div className="absolute" style={{ top: safe.top, left: safe.left }}>
        <Pills property={property} />
      </div>
      <div
        className="absolute rounded-[36px] bg-flyer-paper p-11"
        style={{ left: safe.left, right: safe.right, bottom: safe.bottom }}
      >
        <District name={property.district} />
        <div className="mt-2">
          <Price property={property} width={cardWidth - 88} max={72} />
        </div>
        <div className="mt-3">
          <Title size={36}>
            {property.title}
          </Title>
        </div>
        <Specs property={property} className="mt-6 border-t border-flyer-sand pt-6" />
        <div className="mt-6 border-t border-flyer-sand pt-6">
          <Contact agent={agent} />
        </div>
        {watermark && <Watermark />}
      </div>
    </div>
  );
}

function Mosaico({ property, agent, photos, format, watermark }: Props) {
  const { safe, width } = FLYER_FORMATS[format];
  const textWidth = width - safe.left - safe.right;
  const second = photos[1] ?? photos[0];
  const third = photos[2] ?? photos[0];

  // 9:16: las fotos ocupan las franjas que tapa la app y el texto queda en el centro libre.
  if (format === "story") {
    return (
      <div className="flex h-full w-full flex-col gap-5 bg-flyer-paper">
        <div className="relative h-[700px] shrink-0 overflow-hidden">
          <FlyerPhoto src={photos[0]} alt={property.title} />
          <div className="absolute" style={{ top: safe.top, left: safe.left }}>
            <Pills property={property} />
          </div>
        </div>
        <div className="shrink-0 py-3" style={{ paddingLeft: safe.left, paddingRight: safe.right }}>
          <District name={property.district} />
          <div className="mt-2">
            <Price property={property} width={textWidth} max={72} />
          </div>
          <div className="mt-2">
            <Title size={36}>
              {property.title}
            </Title>
          </div>
          <Specs property={property} className="mt-5" />
          <div className="mt-6 border-t border-flyer-sand pt-6">
            <Contact agent={agent} />
          </div>
          {watermark && <Watermark />}
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-2 gap-5">
          <div className="relative overflow-hidden">
            <FlyerPhoto src={second} alt={property.title} />
          </div>
          <div className="relative overflow-hidden">
            <FlyerPhoto src={third} alt={property.title} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col bg-flyer-paper" style={{ padding: safe.top }}>
      <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-[3fr_2fr] gap-5">
        <div className="relative col-span-2 overflow-hidden rounded-[28px]">
          <FlyerPhoto src={photos[0]} alt={property.title} />
          <div className="absolute top-6 left-6">
            <Pills property={property} />
          </div>
        </div>
        <div className="relative overflow-hidden rounded-[28px]">
          <FlyerPhoto src={second} alt={property.title} />
        </div>
        <div className="relative overflow-hidden rounded-[28px]">
          <FlyerPhoto src={third} alt={property.title} />
        </div>
      </div>
      <div className="mt-7 shrink-0">
        <District name={property.district} />
        <div className="mt-1">
          <Price property={property} width={textWidth} max={64} />
        </div>
        <div className="mt-1">
          <Title size={34}>
            {property.title}
          </Title>
        </div>
        <Specs property={property} className="mt-4" />
        <div className="mt-5 border-t border-flyer-sand pt-5">
          <Contact agent={agent} />
        </div>
        {watermark && <Watermark />}
      </div>
    </div>
  );
}

function Resumen({ property, agent, photos, format, watermark }: Props) {
  const { safe, width } = FLYER_FORMATS[format];
  const isStory = format === "story";
  const textWidth = width - safe.left - safe.right;
  const highlights = isStory ? extractHighlights(property) : [];
  const sides = { paddingLeft: safe.left, paddingRight: safe.right };
  const specs = [
    { label: "Área", value: property.area_m2 !== null ? formatArea(property.area_m2) : "—" },
    { label: "Dormitorios", value: property.bedrooms ?? "—" },
    { label: "Baños", value: property.bathrooms ?? "—" },
  ];

  return (
    <div className="flex h-full w-full flex-col bg-flyer-paper">
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <FlyerPhoto src={photos[0]} alt={property.title} />
        <div className="absolute" style={{ top: safe.top, left: safe.left }}>
          <Pills property={property} />
        </div>
      </div>

      <div className="shrink-0 py-8" style={sides}>
        <District name={property.district} />
        <div className="mt-2">
          <Price property={property} width={textWidth} max={76} />
        </div>
        <div className="mt-2">
          <Title size={42}>
            {property.title}
          </Title>
        </div>
        <div data-flyer-text className="mt-6 grid grid-cols-3 gap-4">
          {specs.map(({ label, value }) => (
            <div key={label} className="min-w-0 rounded-2xl border-2 border-flyer-sand bg-flyer-surface px-5 py-4">
              <p className="text-xl font-semibold text-flyer-stone">{label}</p>
              <p
                className="mt-1 font-bold whitespace-nowrap text-flyer-ink tabular-nums"
                style={{ fontSize: fitFontSize(String(value), textWidth / 3 - 55, 36) }}
              >
                {value}
              </p>
            </div>
          ))}
        </div>
        {highlights.length > 0 && (
          <ul data-flyer-text className="mt-6 space-y-2 text-2xl leading-snug text-flyer-ink">
            {highlights.map((line) => (
              <li key={line} className="line-clamp-2">
                • {line}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* El color llega hasta el borde inferior; el contacto se queda por encima de la zona tapada. */}
      <div className="shrink-0 bg-flyer-emerald pt-8" style={{ ...sides, paddingBottom: safe.bottom }}>
        <p data-flyer-text className="mb-3 text-2xl font-semibold text-flyer-on-emerald">
          Agenda tu visita hoy
        </p>
        <Contact agent={agent} inverted />
        {watermark && <Watermark inverted />}
      </div>
    </div>
  );
}

export function FlyerCanvas(props: Props) {
  if (props.template === "mosaico") return <Mosaico {...props} />;
  if (props.template === "resumen") return <Resumen {...props} />;
  return <Impacto {...props} />;
}
