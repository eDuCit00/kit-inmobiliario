"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  Bath,
  BedDouble,
  Check,
  Copy,
  ExternalLink,
  Image as ImageIcon,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  Sparkles,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BRAND_NAME } from "@/lib/brand";
import { PRO_UPGRADE_WHATSAPP_URL } from "@/lib/plans";
import { AnimatedCheck, Reveal } from "./motion";
import { ActionToast } from "./toast";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";
const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;

const DEMO_PHOTOS = [
  {
    src: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
    label: "Sala principal con luz natural",
  },
  {
    src: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
    label: "Dormitorio con vista abierta",
  },
  {
    src: "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80",
    label: "Cocina moderna equipada",
  },
] as const;

const SAMPLE_COPY = {
  whatsapp:
    "Hola, te comparto este departamento en *Miraflores*:\n\n• Venta: US$ 245,000\n• 92 m², 2 dormitorios y 2 baños\n• Piso 5 con ascensor, cochera y depósito\n• A pocas cuadras del malecón\n\n¿Coordinamos una visita esta semana?",
  portal:
    "Departamento en venta en Miraflores, a pocas cuadras del malecón.\n\nUbicado en un quinto piso con ascensor, cuenta con 92 m² distribuidos en sala comedor con excelente iluminación natural, cocina equipada, 2 dormitorios y 2 baños. Incluye cochera y depósito.\n\nPrecio: US$ 245,000.",
  tiktok:
    "¿Buscas depa en Miraflores y todos te parecen oscuros? Mira este: quinto piso, 92 metros, dos dormitorios y una sala llena de luz natural. Cocina equipada, cochera y depósito incluidos, a pasos del malecón. Escríbeme por WhatsApp para visitarlo hoy.",
} as const;

type StageTab = "ficha" | "copy" | "flyers";
type CopyChannel = keyof typeof SAMPLE_COPY;

export function HeroProductStage({ demoPropertyHref }: { demoPropertyHref: string }) {
  const [stageTab, setStageTab] = useState<StageTab>("ficha");
  const [photoIdx, setPhotoIdx] = useState(0);
  const [copyChannel, setCopyChannel] = useState<CopyChannel>("whatsapp");
  const [copied, setCopied] = useState(false);
  const [flyerTemplate, setFlyerTemplate] = useState<"impacto" | "mosaico">("impacto");

  const activePhoto = DEMO_PHOTOS[photoIdx] ?? DEMO_PHOTOS[0];
  const isAnchorDemo = demoPropertyHref.startsWith("#");

  async function onCopySample() {
    const text = SAMPLE_COPY[copyChannel];
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div id="demo-interactiva" className="mx-auto mt-10 max-w-5xl scroll-mt-24 sm:mt-12">
        <ActionToast message="Texto de ejemplo copiado al portapapeles" visible={copied} />

        {/* Interactive stage selector tabs */}
        <div className="flex justify-center">
          <div
            role="tablist"
            aria-label="Vistas del producto"
            className="inline-flex max-w-full flex-wrap justify-center gap-1 rounded-2xl border border-sand bg-surface/95 p-1.5 shadow-sm backdrop-blur-sm"
          >
            {(
              [
                { id: "ficha", label: "Ficha web", icon: ExternalLink },
                { id: "copy", label: "3 Textos IA", icon: Sparkles },
                { id: "flyers", label: "Flyers PNG", icon: ImageIcon },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = stageTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStageTab(id)}
                  className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.98] sm:px-5 sm:text-sm ${FOCUS_RING} ${
                    active
                      ? "bg-accent text-on-accent shadow-xs"
                      : "text-stone hover:bg-paper hover:text-ink"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage window frame */}
        <div className="mt-5 overflow-hidden rounded-3xl border border-sand bg-surface shadow-xl shadow-emerald/10">
          {/* Window top bar */}
          <div className="flex items-center justify-between gap-3 border-b border-sand bg-paper/75 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-sand" />
              <span className="h-2.5 w-2.5 rounded-full bg-sand" />
              <span className="h-2.5 w-2.5 rounded-full bg-sand" />
            </div>
            <div className="min-w-0 flex-1 text-center">
              <span className="inline-block max-w-full truncate rounded-full border border-sand bg-surface px-3.5 py-1 text-xs font-medium text-stone">
                {stageTab === "ficha"
                  ? "vitri.app/p/demo-miraflores"
                  : stageTab === "copy"
                    ? "Paso 2 · Textos de venta generados con IA"
                    : "Estudio de Flyers · Exportación PNG 1080px"}
              </span>
            </div>
            {!isAnchorDemo && (
              <Link
                href={demoPropertyHref}
                className={`group hidden shrink-0 items-center gap-1 text-xs font-semibold text-emerald hover:underline sm:inline-flex ${FOCUS_RING}`}
              >
                Abrir demo
                <ExternalLink
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            )}
          </div>

          {/* Animated stage body */}
          <div className="p-4 sm:p-7">
            <AnimatePresence mode="wait">
              {stageTab === "ficha" && (
                <motion.div
                  key="ficha"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: LINEAR_EASE }}
                  className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8"
                >
                  {/* Interactive photo gallery preview with smooth hover zoom */}
                  <div className="lg:col-span-7">
                    <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-sand bg-emerald-soft">
                      <Image
                        src={activePhoto.src}
                        alt={activePhoto.label}
                        fill
                        sizes="(max-width: 1024px) 92vw, 560px"
                        preload
                        className="object-cover motion-safe:transition-transform motion-safe:duration-500 ease-out group-hover:scale-[1.04]"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-on-accent">
                        Venta
                      </span>
                      <span className="absolute right-3 bottom-3 rounded-full bg-scrim/75 px-3 py-1 text-xs font-semibold text-white tabular-nums backdrop-blur-xs">
                        {photoIdx + 1} / {DEMO_PHOTOS.length}
                      </span>
                    </div>

                    {/* Clickable photo thumbnails */}
                    <div className="mt-3 grid grid-cols-3 gap-2.5">
                      {DEMO_PHOTOS.map((photo, index) => (
                        <button
                          key={photo.src}
                          type="button"
                          onClick={() => setPhotoIdx(index)}
                          aria-label={`Ver ${photo.label}`}
                          aria-pressed={photoIdx === index}
                          className={`relative aspect-[16/9] cursor-pointer overflow-hidden rounded-xl border-2 transition-[opacity,border-color,transform] duration-200 active:scale-[0.98] ${FOCUS_RING} ${
                            photoIdx === index
                              ? "border-emerald opacity-100"
                              : "border-transparent opacity-65 hover:opacity-100"
                          }`}
                        >
                          <Image src={photo.src} alt="" fill sizes="160px" className="object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Property editorial card */}
                  <div className="flex flex-col gap-4 lg:col-span-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-soft px-3 py-1 text-xs font-semibold text-emerald">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald" aria-hidden="true" />
                        Disponible hoy
                      </span>
                      <span className="text-xs font-medium text-stone">Departamento</span>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                        <p className="text-3xl font-bold tracking-tight text-ink tabular-nums sm:text-4xl">
                          US$ 245,000
                        </p>
                        <span className="rounded-full border border-sand bg-paper px-2.5 py-0.5 text-xs font-semibold text-stone tabular-nums">
                          US$ 2,663 / m²
                        </span>
                      </div>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald">
                        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Miraflores, Lima
                      </p>
                    </div>

                    <p className="font-serif text-xl leading-snug font-semibold text-ink">
                      Departamento luminoso cerca del malecón
                    </p>

                    <dl className="grid grid-cols-3 divide-x divide-sand rounded-2xl border border-sand bg-paper py-3 text-center tabular-nums">
                      <div className="px-2">
                        <dd className="text-sm font-bold text-ink">92 m²</dd>
                        <dt className="text-xs text-stone">Área</dt>
                      </div>
                      <div className="px-2">
                        <dd className="text-sm font-bold text-ink">2</dd>
                        <dt className="text-xs text-stone">Dorm.</dt>
                      </div>
                      <div className="px-2">
                        <dd className="text-sm font-bold text-ink">2</dd>
                        <dt className="text-xs text-stone">Baños</dt>
                      </div>
                    </dl>

                    {!isAnchorDemo ? (
                      <Link
                        href={demoPropertyHref}
                        className={`group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] ${FOCUS_RING}`}
                      >
                        <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Explorar ficha real en vivo</span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    ) : (
                      <Link
                        href="/login"
                        className={`group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] ${FOCUS_RING}`}
                      >
                        <span>Publicar mi primera ficha</span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    )}
                  </div>
                </motion.div>
              )}

              {stageTab === "copy" && (
                <motion.div
                  key="copy"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: LINEAR_EASE }}
                  className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                >
                  <div className="flex flex-col gap-3 lg:col-span-4">
                    <p className="text-xs font-semibold text-emerald">Generado automáticamente</p>
                    <h3 className="font-serif text-2xl font-semibold text-ink">
                      3 canales listos para copiar en 1 clic
                    </h3>
                    <p className="text-sm leading-relaxed text-stone">
                      Sin prompts complicados. Elige el canal, copia y publica al instante en WhatsApp, portales o
                      Reels.
                    </p>

                    <div className="mt-2 flex flex-col gap-2" role="tablist" aria-label="Canales de texto IA">
                      {(
                        [
                          { key: "whatsapp", label: "WhatsApp", desc: "Directo y con viñetas" },
                          { key: "portal", label: "Portales", desc: "Formal para Urbania / Properati" },
                          { key: "tiktok", label: "Guion TikTok", desc: "Gancho de 15 segundos" },
                        ] as const
                      ).map(({ key, label, desc }) => {
                        const active = copyChannel === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => {
                              setCopyChannel(key);
                              setCopied(false);
                            }}
                            className={`flex min-h-12 cursor-pointer flex-col items-start rounded-xl border px-4 py-2.5 text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.99] ${FOCUS_RING} ${
                              active
                                ? "border-emerald bg-emerald-soft text-ink"
                                : "border-sand bg-paper text-stone hover:border-emerald/40 hover:text-ink"
                            }`}
                          >
                            <span className="text-sm font-semibold text-ink">{label}</span>
                            <span className="text-xs text-stone">{desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-2xl border border-sand bg-paper p-5 sm:p-6 lg:col-span-8">
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-sand pb-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald">
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          Texto sugerido ·{" "}
                          {copyChannel === "whatsapp"
                            ? "WhatsApp"
                            : copyChannel === "portal"
                              ? "Portales inmobiliarios"
                              : "Guion TikTok / Reels"}
                        </span>
                        <span className="text-xs text-stone">Listo para enviar</span>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-ink sm:text-base">
                        {SAMPLE_COPY[copyChannel]}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sand pt-4">
                      <button
                        type="button"
                        onClick={onCopySample}
                        className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] ${FOCUS_RING}`}
                      >
                        {copied ? (
                          <>
                            <AnimatedCheck className="h-4 w-4 shrink-0" />
                            <span>¡Texto copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>Probar copiar en 1 clic</span>
                          </>
                        )}
                      </button>
                      <Link
                        href="/login"
                        className={`group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-emerald hover:underline ${FOCUS_RING}`}
                      >
                        <span>Generar para mis propiedades</span>
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}

              {stageTab === "flyers" && (
                <motion.div
                  key="flyers"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: LINEAR_EASE }}
                  className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12"
                >
                  <div className="flex flex-col gap-4 lg:col-span-5">
                    <p className="text-xs font-semibold text-emerald">100% en tu navegador · Costo S/ 0</p>
                    <h3 className="font-serif text-2xl font-semibold text-ink">
                      Flyers PNG listos para Instagram y estados de WhatsApp
                    </h3>
                    <p className="text-sm leading-relaxed text-stone">
                      Elige entre formato Post 4:5 (1080×1350) o Story 9:16 (1080×1920) y descarga el PNG en alta
                      resolución con tu nombre y teléfono incluidos.
                    </p>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setFlyerTemplate("impacto")}
                        aria-pressed={flyerTemplate === "impacto"}
                        className={`min-h-11 cursor-pointer rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-[border-color,background-color,transform] duration-150 active:scale-[0.98] sm:text-sm ${FOCUS_RING} ${
                          flyerTemplate === "impacto"
                            ? "border-emerald bg-emerald-soft text-ink"
                            : "border-sand bg-paper text-stone hover:text-ink"
                        }`}
                      >
                        Portada Impacto
                      </button>
                      <button
                        type="button"
                        onClick={() => setFlyerTemplate("mosaico")}
                        aria-pressed={flyerTemplate === "mosaico"}
                        className={`min-h-11 cursor-pointer rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-[border-color,background-color,transform] duration-150 active:scale-[0.98] sm:text-sm ${FOCUS_RING} ${
                          flyerTemplate === "mosaico"
                            ? "border-emerald bg-emerald-soft text-ink"
                            : "border-sand bg-paper text-stone hover:text-ink"
                        }`}
                      >
                        Mosaico 3 Fotos
                      </button>
                    </div>

                    <Link
                      href="/login"
                      className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] ${FOCUS_RING}`}
                    >
                      <span>Crear mis flyers gratis</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>

                  {/* Realistic editorial flyer preview using fixed flyer tokens */}
                  <div className="flex justify-center lg:col-span-7">
                    <div className="group w-full max-w-[320px] overflow-hidden rounded-2xl border border-sand bg-flyer-paper text-flyer-ink shadow-md">
                      {flyerTemplate === "impacto" ? (
                        <div className="relative aspect-[4/5] w-full overflow-hidden">
                          <Image
                            src={DEMO_PHOTOS[0].src}
                            alt="Vista previa de flyer Portada Impacto"
                            fill
                            sizes="320px"
                            className="object-cover motion-safe:transition-transform motion-safe:duration-500 ease-out group-hover:scale-[1.03]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-scrim/85 via-scrim/20 to-scrim/15" />
                          <span className="absolute top-3.5 left-3.5 rounded-full bg-flyer-emerald px-3 py-1 text-xs font-bold tracking-wider text-white">
                            VENTA
                          </span>
                          <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-flyer-paper/95 p-4 text-flyer-ink">
                            <p className="text-xs font-semibold text-flyer-emerald">Miraflores</p>
                            <p className="mt-0.5 text-2xl font-extrabold tracking-tight tabular-nums">US$ 245,000</p>
                            <p className="mt-1 text-xs text-flyer-stone tabular-nums">92 m² · 2 dorm. · 2 baños</p>
                            <div className="mt-2.5 flex items-center justify-between border-t border-flyer-sand pt-2 text-xs">
                              <span className="font-semibold">Carlos Mendoza</span>
                              <span className="inline-flex items-center gap-1 rounded-lg bg-flyer-emerald px-2 py-0.5 font-semibold text-white tabular-nums">
                                <Phone className="h-3 w-3" aria-hidden="true" />
                                +51 900 000 000
                              </span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex aspect-[4/5] w-full flex-col gap-2.5 bg-flyer-paper p-3.5 text-flyer-ink">
                          <div className="flex items-center justify-between text-xs">
                            <span className="rounded-full bg-flyer-emerald px-2.5 py-0.5 font-bold text-white">
                              VENTA
                            </span>
                            <span className="font-semibold text-flyer-emerald">Miraflores</span>
                          </div>
                          <div className="grid flex-1 grid-cols-2 gap-2">
                            <div className="relative col-span-2 overflow-hidden rounded-xl">
                              <Image src={DEMO_PHOTOS[0].src} alt="" fill sizes="290px" className="object-cover" />
                            </div>
                            <div className="relative overflow-hidden rounded-xl">
                              <Image src={DEMO_PHOTOS[1].src} alt="" fill sizes="140px" className="object-cover" />
                            </div>
                            <div className="relative overflow-hidden rounded-xl">
                              <Image src={DEMO_PHOTOS[2].src} alt="" fill sizes="140px" className="object-cover" />
                            </div>
                          </div>
                          <div className="rounded-xl border border-flyer-sand bg-flyer-surface p-3">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-lg font-extrabold tabular-nums">US$ 245,000</span>
                              <span className="text-xs font-semibold text-flyer-emerald tabular-nums">
                                92 m² · 2D · 2B
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-flyer-stone">Carlos Mendoza · Mendoza Propiedades</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

export function BeforeAfterInteractive({ demoPropertyHref }: { demoPropertyHref: string }) {
  const [mobileView, setMobileView] = useState<"after" | "before">("after");
  const isAnchorDemo = demoPropertyHref.startsWith("#");

  return (
    <section className="border-y border-sand bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-emerald">Antes vs. Después</p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-balance text-ink sm:text-4xl">
            La diferencia entre perder un lead y agendar la visita
          </h2>
          <p className="mt-3 text-sm text-pretty text-stone sm:text-base">
            Cambia 6 mensajes sueltos por una experiencia editorial diseñada para abrir desde WhatsApp.
          </p>

          {/* Mobile segmented toggle so 390x844 users flip instantly */}
          <div className="mt-6 inline-grid grid-cols-2 rounded-xl border border-sand bg-paper p-1 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileView("before")}
              aria-pressed={mobileView === "before"}
              className={`min-h-11 cursor-pointer rounded-lg px-4 text-xs font-semibold transition-colors active:scale-[0.98] ${FOCUS_RING} ${
                mobileView === "before" ? "bg-surface text-ink shadow-xs" : "text-stone"
              }`}
            >
              Antes · Suelto
            </button>
            <button
              type="button"
              onClick={() => setMobileView("after")}
              aria-pressed={mobileView === "after"}
              className={`min-h-11 cursor-pointer rounded-lg px-4 text-xs font-semibold transition-colors active:scale-[0.98] ${FOCUS_RING} ${
                mobileView === "after" ? "bg-accent text-on-accent shadow-xs" : "text-stone"
              }`}
            >
              Después · {BRAND_NAME}
            </button>
          </div>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-2 lg:gap-8">
          {/* Antes */}
          <Reveal
            delay={0.05}
            className={`flex flex-col rounded-3xl border border-sand bg-paper p-5 sm:p-7 ${
              mobileView === "before" ? "flex" : "hidden lg:flex"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full border border-sand bg-surface px-3 py-1 text-xs font-semibold text-stone">
                Antes · Envío tradicional
              </span>
              <span className="text-xs text-stone">6 mensajes sueltos</span>
            </div>

            <div className="mt-5 flex flex-1 flex-col justify-between gap-4 rounded-2xl border border-sand bg-chat p-4 sm:p-5">
              <div className="space-y-3">
                <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-chat-bubble p-3.5 text-xs leading-relaxed text-ink shadow-2xs sm:text-sm">
                  <p className="font-semibold">SE VENDE DEPA MIRAFLORES URGENTE!!!</p>
                  <p className="mt-1.5">
                    92m2 2 dorm 2 baños piso 5 con ascensor cochera deposito 245mil dolares negociable info al inbox...
                    te mando las fotos aparte
                  </p>
                  <p className="mt-2 text-right text-xs text-ink/75">16:42 ✓✓</p>
                </div>

                <div className="ml-auto grid max-w-[85%] grid-cols-3 gap-1.5 rounded-2xl rounded-tr-sm bg-chat-bubble p-2 shadow-2xs">
                  <div className="flex aspect-square items-center justify-center rounded-lg bg-ink/10 text-xs font-medium text-ink">
                    IMG_4821
                  </div>
                  <div className="flex aspect-square items-center justify-center rounded-lg bg-ink/10 text-xs font-medium text-ink">
                    IMG_4822
                  </div>
                  <div className="flex aspect-square items-center justify-center rounded-lg bg-ink/10 text-xs font-medium text-ink">
                    +4 fotos
                  </div>
                </div>
              </div>
            </div>

            <ul className="mt-5 space-y-2.5 text-sm text-stone">
              {[
                "Fotos sueltas que saturan la galería del comprador",
                "Sin enlace profesional para portales ni Instagram",
                "Textos improvisados y sin flyers listos para historias",
              ].map((pain) => (
                <li key={pain} className="flex items-start gap-2.5">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-clay" aria-hidden="true" />
                  <span>{pain}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Después */}
          <Reveal
            delay={0.12}
            className={`card-interactive flex flex-col rounded-3xl border-2 border-emerald bg-surface p-5 ring-1 ring-emerald/15 sm:p-7 ${
              mobileView === "after" ? "flex" : "hidden lg:flex"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-on-accent">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Después · Con {BRAND_NAME}
              </span>
              {!isAnchorDemo && (
                <Link
                  href={demoPropertyHref}
                  className={`text-xs font-semibold text-emerald underline underline-offset-4 hover:text-ink ${FOCUS_RING}`}
                >
                  Abrir en vivo
                </Link>
              )}
            </div>

            <div className="group mt-5 flex flex-1 flex-col overflow-hidden rounded-2xl border border-sand bg-paper">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-emerald-soft">
                <Image
                  src={DEMO_PHOTOS[0].src}
                  alt="Vista editorial del departamento en Miraflores"
                  fill
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover motion-safe:transition-transform motion-safe:duration-500 ease-out group-hover:scale-[1.03]"
                />
                <span className="absolute top-3 left-3 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-on-accent">
                  Venta
                </span>
                <span className="absolute right-3 bottom-3 rounded-full bg-scrim/75 px-2.5 py-1 text-xs font-medium text-white tabular-nums backdrop-blur-xs">
                  1 / 3
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-2xl font-bold tracking-tight text-ink tabular-nums">US$ 245,000</p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    Miraflores · US$ 2,663 / m²
                  </span>
                </div>

                <div className="grid grid-cols-3 divide-x divide-sand rounded-xl border border-sand bg-surface py-2.5 text-center text-xs font-semibold text-ink tabular-nums sm:text-sm">
                  <span className="inline-flex items-center justify-center gap-1">
                    <Maximize2 className="h-3.5 w-3.5 text-emerald" aria-hidden="true" /> 92 m²
                  </span>
                  <span className="inline-flex items-center justify-center gap-1">
                    <BedDouble className="h-3.5 w-3.5 text-emerald" aria-hidden="true" /> 2 dorm.
                  </span>
                  <span className="inline-flex items-center justify-center gap-1">
                    <Bath className="h-3.5 w-3.5 text-emerald" aria-hidden="true" /> 2 baños
                  </span>
                </div>
              </div>
            </div>

            <ul className="mt-5 space-y-2.5 text-sm text-ink">
              {[
                "Un solo enlace con galería táctil y botón fijo a tu WhatsApp",
                "Textos IA listos para WhatsApp, portales y guion TikTok",
                "Flyers PNG en 4:5 y 9:16 descargables sin usar Canva",
              ].map((win) => (
                <li key={win} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-soft text-emerald">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>{win}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function PricingSection() {
  const [region, setRegion] = useState<"usd" | "pen">("usd");

  return (
    <section id="planes" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold tracking-wider text-emerald">Planes transparentes</p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-balance text-ink sm:text-4xl">
          Empieza gratis y escala cuando crezca tu cartera
        </h2>
        <p className="mt-3 text-sm text-pretty text-stone sm:text-base">
          Sin contratos forzosos ni tarjeta de crédito para comenzar.
        </p>

        {/* Currency perspective toggle */}
        <div
          role="group"
          aria-label="Moneda de referencia"
          className="mt-6 inline-flex rounded-full border border-sand bg-surface p-1 shadow-2xs"
        >
          <button
            type="button"
            aria-pressed={region === "usd"}
            onClick={() => setRegion("usd")}
            className={`min-h-10 cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors active:scale-[0.98] sm:text-sm ${FOCUS_RING} ${
              region === "usd" ? "bg-accent text-on-accent" : "text-stone hover:text-ink"
            }`}
          >
            LATAM (USD)
          </button>
          <button
            type="button"
            aria-pressed={region === "pen"}
            onClick={() => setRegion("pen")}
            className={`min-h-10 cursor-pointer rounded-full px-4 text-xs font-semibold transition-colors active:scale-[0.98] sm:text-sm ${FOCUS_RING} ${
              region === "pen" ? "bg-accent text-on-accent" : "text-stone hover:text-ink"
            }`}
          >
            Perú (Yape / Plin)
          </button>
        </div>
      </Reveal>

      <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
        {/* Plan Gratis */}
        <Reveal delay={0.05} className="flex">
          <article className="card-interactive flex w-full flex-col rounded-3xl border border-sand bg-surface p-7 shadow-xs sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-2xl font-semibold text-ink">Plan Gratis</h3>
              <span className="rounded-full border border-sand bg-paper px-3 py-1 text-xs font-semibold text-stone">
                Para empezar
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-stone">
              Ideal para publicar tus primeras propiedades y compartir fichas editoriales desde WhatsApp.
            </p>

            <div className="mt-6 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="shrink-0 text-4xl font-bold tracking-tight whitespace-nowrap text-ink tabular-nums sm:text-5xl">
                {region === "usd" ? "US$ 0" : "S/ 0"}
              </span>
              <span className="text-sm text-stone">siempre gratis · sin tarjeta</span>
            </div>
            <p className="mt-1.5 text-xs text-stone">
              {region === "usd" ? "Sin costo en toda LATAM" : "Plan Gratis (US$ 0) sin tarjeta"}
            </p>

            <Link
              href="/login"
              className={`group mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-sand bg-paper px-5 py-3 text-sm font-semibold text-ink transition-[background-color,border-color,transform] duration-150 hover:border-emerald/40 hover:bg-emerald-soft/60 active:scale-[0.98] ${FOCUS_RING}`}
            >
              <span>Crear cuenta gratis</span>
              <ArrowRight
                className="h-4 w-4 text-emerald transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>

            <ul className="mt-7 flex flex-col gap-3.5 border-t border-sand pt-6 text-sm text-ink">
              {[
                "Hasta 2 propiedades activas",
                "Ficha web pública y catálogo personal",
                "5 generaciones IA al día",
                "Flyers PNG (4:5 y 9:16) en 2 paletas",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-soft text-emerald">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        </Reveal>

        {/* Plan Pro */}
        <Reveal delay={0.12} className="flex">
          <article className="card-interactive relative flex w-full flex-col rounded-3xl border-2 border-emerald bg-surface p-7 shadow-xl shadow-emerald/15 ring-1 ring-emerald/15 sm:p-8">
            <span className="absolute -top-3.5 left-7 inline-flex items-center gap-1 rounded-full bg-accent px-3.5 py-1 text-xs font-semibold text-on-accent shadow-xs">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Recomendado
            </span>

            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-2xl font-semibold text-ink">Plan Pro</h3>
              <span className="rounded-full bg-emerald-soft px-3 py-1 text-xs font-semibold text-emerald">
                Cartera activa
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-stone">
              Para agentes independientes que captan propiedades cada semana y quieren velocidad sin límites.
            </p>

            <div className="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="shrink-0 text-4xl font-bold tracking-tight whitespace-nowrap text-ink tabular-nums sm:text-5xl">
                {region === "usd" ? "US$ 9" : "S/ 33"}
              </span>
              <span className="text-sm text-stone">/ mes</span>
            </div>
            <p className="mt-1.5 text-xs font-semibold text-emerald">
              {region === "usd"
                ? "En Perú: S/ 33/mes vía Yape o Plin"
                : "US$ 9/mes · Pago rápido en Perú vía Yape o Plin"}
            </p>

            <a
              href={PRO_UPGRADE_WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className={`group mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-base font-semibold text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] ${FOCUS_RING}`}
            >
              <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Mejorar a Pro</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>

            <ul className="mt-7 flex flex-col gap-3.5 border-t border-sand pt-6 text-sm text-ink">
              {[
                "Propiedades activas ilimitadas",
                "Hasta 50 generaciones IA al día",
                "Ficha web pública y catálogo personal",
                "Flyers con 6 paletas y el color de tu marca",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </article>
        </Reveal>
      </div>

      <p className="mt-6 text-center text-xs text-stone">
        Activación inmediata por WhatsApp · Cancela cuando quieras sin permanencia.
      </p>
    </section>
  );
}
