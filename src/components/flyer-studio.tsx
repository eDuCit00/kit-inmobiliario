"use client";

import { toPng } from "html-to-image";
import {
  Bath,
  BedDouble,
  Building2,
  Check,
  Download,
  Loader2,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { formatPrice } from "@/lib/format";
import type { Agent, Property } from "@/lib/schemas";
import { formatArea, OPERATION_LABELS, PROPERTY_TYPE_LABELS } from "./ui";

type FlyerFormat = "post" | "story";
type FlyerTemplate = "impacto" | "mosaico" | "resumen";

const FORMATS: Record<FlyerFormat, { label: string; sub: string; width: number; height: number }> = {
  post: { label: "Post 4:5", sub: "1080 × 1350", width: 1080, height: 1350 },
  story: { label: "Story / TikTok 9:16", sub: "1080 × 1920", width: 1080, height: 1920 },
};

const TEMPLATES: { key: FlyerTemplate; label: string; desc: string }[] = [
  { key: "impacto", label: "Portada Impacto", desc: "Foto a sangre + tarjeta editorial" },
  { key: "mosaico", label: "Mosaico 3 Fotos", desc: "Collage limpio + barra de íconos" },
  { key: "resumen", label: "Ficha Resumen", desc: "Lámina final de carrusel + CTA" },
];

function extractHighlights(property: Property): string[] {
  const source = property.ai_copy?.portal ?? property.description_raw ?? "";
  const sentences = source
    .split(/[\n.]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
  return sentences.slice(0, 3);
}

function FlyerPhoto({ src, alt }: { src: string | undefined; alt: string }) {
  if (!src) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-flyer-emerald to-flyer-emerald-dark text-white/70">
        <Building2 className="h-20 w-20" aria-hidden="true" />
        <span className="text-2xl font-medium">Sin fotografía</span>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      loading="eager"
      sizes="1080px"
      className="object-cover"
    />
  );
}

export function FlyerStudio({ property, agent }: { property: Property; agent: Agent }) {
  const [format, setFormat] = useState<FlyerFormat>("post");
  const [template, setTemplate] = useState<FlyerTemplate>("impacto");
  const [coverIndex, setCoverIndex] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);
  const [exportError, setExportError] = useState("");

  const previewContainerRef = useRef<HTMLDivElement>(null);
  const exportNodeRef = useRef<HTMLDivElement>(null);
  const [previewWidth, setPreviewWidth] = useState(340);

  const dims = FORMATS[format];

  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.max(240, Math.min(el.clientWidth, format === "story" ? 390 : 480));
      setPreviewWidth(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [format]);

  const scale = previewWidth / dims.width;
  const scaledHeight = Math.round(dims.height * scale);

  // Rotate photos so selected coverIndex is always first
  const orderedPhotos =
    property.photos.length > 0
      ? [...property.photos.slice(coverIndex), ...property.photos.slice(0, coverIndex)]
      : [];

  const priceDisplay = `${formatPrice(property)}${property.operation === "alquiler" ? " / mes" : ""}`;
  const operationLabel = OPERATION_LABELS[property.operation].toUpperCase();
  const typeLabel = PROPERTY_TYPE_LABELS[property.property_type];
  const phoneDisplay = agent.whatsapp_number ?? "Consulta por WhatsApp";
  const highlights = extractHighlights(property);
  const isStory = format === "story";

  async function onDownloadPng() {
    const node = exportNodeRef.current;
    if (!node) return;
    setExporting(true);
    setExported(false);
    setExportError("");

    try {
      if ("fonts" in document) {
        await document.fonts.ready;
      }
      const images = Array.from(node.querySelectorAll("img"));
      await Promise.all(
        images.map(async (img) => {
          if (!img.complete) {
            await new Promise<void>((resolve) => {
              img.addEventListener("load", () => resolve(), { once: true });
              img.addEventListener("error", () => resolve(), { once: true });
            });
          }
          await img.decode().catch(() => {});
        }),
      );

      const dataUrl = await toPng(node, {
        width: dims.width,
        height: dims.height,
        pixelRatio: 1,
        cacheBust: true,
      });

      const link = document.createElement("a");
      link.download = `flyer-${property.slug}-${template}-${format}.png`;
      link.href = dataUrl;
      link.click();

      setExported(true);
      window.setTimeout(() => setExported(false), 2500);
    } catch {
      setExportError("No pudimos generar el PNG en este intento. Intenta nuevamente.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Controls column */}
      <div className="flex flex-col gap-6 lg:col-span-5">
        {/* Format selector */}
        <section className="rounded-2xl border border-sand bg-surface p-5">
          <h2 className="text-xs font-semibold tracking-widest text-emerald uppercase">1. Formato</h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {(Object.entries(FORMATS) as [FlyerFormat, (typeof FORMATS)[FlyerFormat]][]).map(([key, item]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFormat(key)}
                className={`flex min-h-14 cursor-pointer flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  format === key
                    ? "border-accent bg-accent text-on-accent"
                    : "border-sand bg-paper text-ink hover:border-emerald/40"
                }`}
              >
                <span className="text-sm font-semibold">{item.label}</span>
                <span className={`text-xs tabular-nums ${format === key ? "text-on-accent/80" : "text-stone"}`}>
                  {item.sub}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Template selector */}
        <section className="rounded-2xl border border-sand bg-surface p-5">
          <h2 className="text-xs font-semibold tracking-widest text-emerald uppercase">2. Plantilla</h2>
          <div className="mt-3 flex flex-col gap-2.5">
            {TEMPLATES.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTemplate(item.key)}
                className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${
                  template === item.key
                    ? "border-emerald bg-emerald-soft/80 text-ink"
                    : "border-sand bg-paper text-ink hover:border-emerald/40"
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-ink">{item.label}</p>
                  <p className="text-xs text-stone">{item.desc}</p>
                </div>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    template === item.key ? "border-accent bg-accent text-on-accent" : "border-sand bg-surface"
                  }`}
                >
                  {template === item.key && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Cover photo selector */}
        {property.photos.length > 1 && (
          <section className="rounded-2xl border border-sand bg-surface p-5">
            <h2 className="text-xs font-semibold tracking-widest text-emerald uppercase">3. Foto principal</h2>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {property.photos.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  onClick={() => setCoverIndex(index)}
                  aria-label={`Elegir foto ${index + 1} como portada`}
                  className={`relative h-16 w-16 cursor-pointer overflow-hidden rounded-xl border-2 transition-all ${
                    coverIndex === index ? "border-emerald ring-2 ring-emerald/20" : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Download CTA */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            disabled={exporting}
            onClick={onDownloadPng}
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-base font-semibold text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {exporting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                Generando PNG ({dims.sub})...
              </>
            ) : exported ? (
              <>
                <Check className="h-5 w-5" aria-hidden="true" />
                ¡Flyer descargado!
              </>
            ) : (
              <>
                <Download className="h-5 w-5" aria-hidden="true" />
                Descargar PNG en alta resolución
              </>
            )}
          </button>
          <p className="text-center text-xs text-stone">
            Exportado 100% en tu navegador a {dims.sub} px · Listo para Instagram, WhatsApp y TikTok.
          </p>
          {exportError && (
            <p role="alert" className="rounded-xl border border-clay/30 bg-clay/5 px-3.5 py-2.5 text-center text-sm text-clay">
              {exportError}
            </p>
          )}
        </div>
      </div>

      {/* Live Preview column */}
      <div className="flex flex-col items-center lg:col-span-7" ref={previewContainerRef}>
        <div className="mb-3 flex w-full items-center justify-between" style={{ maxWidth: `${previewWidth}px` }}>
          <span className="text-xs font-semibold tracking-wider text-stone uppercase">Vista previa en vivo</span>
          <span className="text-xs font-medium text-emerald tabular-nums">{dims.sub} px</span>
        </div>

        {/* Scaled viewport wrapper */}
        <div
          className="overflow-hidden rounded-2xl border border-sand bg-flyer-paper shadow-sm"
          style={{ width: `${previewWidth}px`, height: `${scaledHeight}px` }}
        >
          <div
            style={{
              width: `${dims.width}px`,
              height: `${dims.height}px`,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          >
            {/* Actual unscaled 1080x1350 or 1080x1920 node captured by html-to-image */}
            <div
              ref={exportNodeRef}
              style={{ width: `${dims.width}px`, height: `${dims.height}px` }}
              className="relative overflow-hidden bg-flyer-paper font-sans text-flyer-ink scheme-light"
            >
              {/* TEMPLATE A: PORTADA IMPACTO */}
              {template === "impacto" && (
                <div className="relative h-full w-full">
                  <FlyerPhoto src={orderedPhotos[0]} alt={property.title} />
                  <div className="absolute inset-0 bg-gradient-to-t from-flyer-ink/90 via-flyer-ink/25 to-flyer-ink/20" />

                  {/* Top operation badge */}
                  <div className="absolute top-14 left-14 flex items-center gap-4">
                    <span className="rounded-full bg-flyer-emerald px-8 py-3.5 text-2xl font-bold tracking-[0.16em] text-white">
                      {operationLabel}
                    </span>
                    <span className="rounded-full bg-flyer-surface/90 px-7 py-3.5 text-2xl font-semibold text-flyer-ink">
                      {typeLabel}
                    </span>
                  </div>

                  {/* Bottom editorial card */}
                  <div
                    className={`absolute inset-x-12 rounded-[36px] bg-flyer-paper/97 p-12 ${
                      isStory ? "bottom-20" : "bottom-12"
                    }`}
                  >
                    <p className="inline-flex items-center gap-3 text-3xl font-semibold text-flyer-emerald">
                      <MapPin className="h-8 w-8 shrink-0" aria-hidden="true" />
                      <span>{property.district}</span>
                    </p>
                    <p className="mt-3 text-7xl font-extrabold tracking-tight text-flyer-ink tabular-nums">{priceDisplay}</p>
                    <h3 className="mt-4 line-clamp-2 font-serif text-4xl leading-snug font-semibold text-flyer-ink">
                      {property.title}
                    </h3>

                    {/* Specs bar */}
                    <div className="mt-7 flex flex-wrap items-center gap-8 border-y border-flyer-sand py-6 text-3xl font-semibold text-flyer-stone tabular-nums">
                      {property.area_m2 !== null && (
                        <span className="inline-flex items-center gap-3">
                          <Maximize2 className="h-7 w-7 text-flyer-emerald" aria-hidden="true" />
                          {formatArea(property.area_m2)}
                        </span>
                      )}
                      {property.bedrooms !== null && (
                        <span className="inline-flex items-center gap-3">
                          <BedDouble className="h-7 w-7 text-flyer-emerald" aria-hidden="true" />
                          {property.bedrooms} dorm.
                        </span>
                      )}
                      {property.bathrooms !== null && (
                        <span className="inline-flex items-center gap-3">
                          <Bath className="h-7 w-7 text-flyer-emerald" aria-hidden="true" />
                          {property.bathrooms} baños
                        </span>
                      )}
                    </div>

                    {/* Agent footer */}
                    <div className="mt-7 flex items-center justify-between gap-6">
                      <div>
                        <p className="text-3xl font-bold text-flyer-ink">{agent.full_name}</p>
                        {agent.agency_name && <p className="mt-1 text-2xl text-flyer-stone">{agent.agency_name}</p>}
                      </div>
                      <div className="inline-flex items-center gap-3 rounded-2xl bg-flyer-emerald px-7 py-4 text-2xl font-bold text-white tabular-nums">
                        <Phone className="h-7 w-7 shrink-0" aria-hidden="true" />
                        <span>{phoneDisplay}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TEMPLATE B: MOSAICO 3 FOTOS */}
              {template === "mosaico" && (
                <div className="flex h-full w-full flex-col bg-flyer-paper p-12">
                  {/* Top header strip */}
                  <div className="flex items-center justify-between pb-8">
                    <div className="flex items-center gap-4">
                      <span className="rounded-full bg-flyer-emerald px-7 py-2.5 text-2xl font-bold tracking-[0.14em] text-white">
                        {operationLabel}
                      </span>
                      <span className="inline-flex items-center gap-2 text-3xl font-semibold text-flyer-emerald">
                        <MapPin className="h-7 w-7" aria-hidden="true" />
                        {property.district}
                      </span>
                    </div>
                    <span className="text-2xl font-semibold text-flyer-stone">{typeLabel}</span>
                  </div>

                  {/* 3-photo mosaic */}
                  <div className="grid flex-1 grid-cols-12 gap-5">
                    <div className="relative col-span-12 overflow-hidden rounded-[28px] bg-flyer-emerald-soft">
                      <FlyerPhoto src={orderedPhotos[0]} alt={property.title} />
                    </div>
                    <div className="relative col-span-6 overflow-hidden rounded-[28px] bg-flyer-emerald-soft">
                      <FlyerPhoto src={orderedPhotos[1] ?? orderedPhotos[0]} alt={property.title} />
                    </div>
                    <div className="relative col-span-6 overflow-hidden rounded-[28px] bg-flyer-emerald-soft">
                      <FlyerPhoto src={orderedPhotos[2] ?? orderedPhotos[0]} alt={property.title} />
                    </div>
                  </div>

                  {/* Specs + Price + Contact */}
                  <div className="mt-8 rounded-[32px] border-2 border-flyer-sand bg-flyer-surface p-10">
                    <div className="flex items-baseline justify-between gap-6">
                      <p className="text-6xl font-extrabold tracking-tight text-flyer-ink tabular-nums">{priceDisplay}</p>
                      <div className="flex items-center gap-6 text-2xl font-bold text-flyer-emerald tabular-nums">
                        {property.area_m2 !== null && (
                          <span className="inline-flex items-center gap-2">
                            <Maximize2 className="h-6 w-6" aria-hidden="true" />
                            {formatArea(property.area_m2)}
                          </span>
                        )}
                        {property.bedrooms !== null && (
                          <span className="inline-flex items-center gap-2">
                            <BedDouble className="h-6 w-6" aria-hidden="true" />
                            {property.bedrooms}D
                          </span>
                        )}
                        {property.bathrooms !== null && (
                          <span className="inline-flex items-center gap-2">
                            <Bath className="h-6 w-6" aria-hidden="true" />
                            {property.bathrooms}B
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 line-clamp-1 font-serif text-3xl font-semibold text-flyer-ink">{property.title}</p>

                    <div className="mt-6 flex items-center justify-between border-t border-flyer-sand pt-6 text-2xl">
                      <p className="font-bold text-flyer-ink">
                        {agent.full_name}
                        {agent.agency_name && <span className="font-normal text-flyer-stone"> · {agent.agency_name}</span>}
                      </p>
                      <p className="inline-flex items-center gap-2.5 font-bold text-flyer-emerald tabular-nums">
                        <MessageCircle className="h-7 w-7" aria-hidden="true" />
                        {phoneDisplay}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TEMPLATE C: FICHA RESUMEN */}
              {template === "resumen" && (
                <div className="flex h-full w-full flex-col justify-between bg-flyer-paper p-14">
                  {/* Top editorial banner */}
                  <div>
                    <div className="flex items-center justify-between border-b-2 border-flyer-sand pb-7">
                      <span className="rounded-full bg-flyer-emerald px-8 py-3 text-2xl font-bold tracking-[0.16em] text-white">
                        {operationLabel} · {typeLabel.toUpperCase()}
                      </span>
                      <span className="inline-flex items-center gap-2 text-3xl font-bold text-flyer-emerald">
                        <MapPin className="h-8 w-8" aria-hidden="true" />
                        {property.district}
                      </span>
                    </div>

                    {/* Accent cover thumbnail */}
                    <div
                      className={`relative mt-8 w-full overflow-hidden rounded-[32px] bg-flyer-emerald-soft ${
                        isStory ? "h-[540px]" : "h-[360px]"
                      }`}
                    >
                      <FlyerPhoto src={orderedPhotos[0]} alt={property.title} />
                    </div>

                    <h3 className="mt-8 font-serif text-5xl leading-tight font-semibold text-flyer-ink">
                      {property.title}
                    </h3>

                    <p className="mt-4 text-7xl font-extrabold tracking-tight text-flyer-emerald tabular-nums">
                      {priceDisplay}
                    </p>

                    {/* Specs grid */}
                    <div className="mt-8 grid grid-cols-3 gap-5">
                      <div className="rounded-2xl border-2 border-flyer-sand bg-flyer-surface p-6">
                        <p className="text-xl font-semibold text-flyer-stone uppercase">Área</p>
                        <p className="mt-2 text-4xl font-bold text-flyer-ink tabular-nums">
                          {property.area_m2 !== null ? formatArea(property.area_m2) : "—"}
                        </p>
                      </div>
                      <div className="rounded-2xl border-2 border-flyer-sand bg-flyer-surface p-6">
                        <p className="text-xl font-semibold text-flyer-stone uppercase">Dormitorios</p>
                        <p className="mt-2 text-4xl font-bold text-flyer-ink tabular-nums">
                          {property.bedrooms !== null ? property.bedrooms : "—"}
                        </p>
                      </div>
                      <div className="rounded-2xl border-2 border-flyer-sand bg-flyer-surface p-6">
                        <p className="text-xl font-semibold text-flyer-stone uppercase">Baños</p>
                        <p className="mt-2 text-4xl font-bold text-flyer-ink tabular-nums">
                          {property.bathrooms !== null ? property.bathrooms : "—"}
                        </p>
                      </div>
                    </div>

                    {isStory && highlights.length > 0 && (
                      <ul className="mt-8 space-y-3 text-2xl leading-relaxed text-flyer-ink/90">
                        {highlights.map((line) => (
                          <li key={line} className="line-clamp-2">
                            • {line}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Bold WhatsApp CTA footer */}
                  <div className="mt-8 flex items-center justify-between rounded-[32px] bg-flyer-emerald px-10 py-8 text-white">
                    <div>
                      <p className="text-xl font-semibold tracking-widest text-white/75 uppercase">
                        Agenda tu visita hoy
                      </p>
                      <p className="mt-1 text-4xl font-bold">{agent.full_name}</p>
                      {agent.agency_name && <p className="mt-1 text-2xl text-white/80">{agent.agency_name}</p>}
                    </div>
                    <div className="flex items-center gap-3 rounded-2xl bg-flyer-surface px-7 py-4 text-3xl font-extrabold text-flyer-emerald tabular-nums">
                      <MessageCircle className="h-8 w-8 shrink-0" aria-hidden="true" />
                      <span>{phoneDisplay}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
