"use client";

import { toPng } from "html-to-image";
import { AnimatePresence, MotionConfig, motion, useAnimate } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Check,
  Download,
  Heart,
  Loader2,
  Lock,
  MessageCircle,
  Palette,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  canHideWatermark,
  canUsePalette,
  FLYER_FORMATS,
  FLYER_PALETTES,
  flyerColors,
  flyerColorVars,
  normalizeHex,
  type FlyerFormat,
  type FlyerPaletteId,
  type FlyerTemplate,
} from "@/lib/flyers";
import { PRO_UPGRADE_WHATSAPP_URL } from "@/lib/plans";
import type { Agent, Property } from "@/lib/schemas";
import { AiFlyerStudio } from "./ai-flyer-studio";
import { FlyerCanvas } from "./flyer-canvas";
import { AnimatedCheck } from "./motion";

const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;
const SMOOTH = { duration: 0.35, ease: LINEAR_EASE } as const;
const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";
const CARD = "rounded-2xl border border-sand bg-surface p-5";
const HEADING = "text-sm font-semibold text-ink";

const TEMPLATES: { key: FlyerTemplate; label: string; desc: string }[] = [
  { key: "impacto", label: "Portada Impacto", desc: "Foto a sangre + tarjeta editorial" },
  { key: "mosaico", label: "Mosaico 3 Fotos", desc: "Collage limpio + datos clave" },
  { key: "resumen", label: "Ficha Resumen", desc: "Lámina final de carrusel + CTA" },
];

type Upsell = "color" | "watermark";

const UPSELL_TEXT: Record<Upsell, string> = {
  color: "Usa 4 paletas premium o el color exacto de tu marca.",
  watermark: "Descarga tus flyers sin el pie “Creado con vitri”.",
};

function ProBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">
      <Sparkles className="h-3 w-3" aria-hidden="true" />
      Pro
    </span>
  );
}

/** Invitación a Pro dentro de la tarjeta: no tapa nada y se puede cerrar. */
function ProInvite({ reason, onClose }: { reason: Upsell; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, transition: { duration: 0.14 } }}
      transition={{ duration: 0.24, ease: LINEAR_EASE }}
      role="status"
      className="mt-4 flex items-start gap-2 rounded-xl border border-emerald/25 bg-emerald-soft py-1.5 pr-1.5 pl-3.5"
    >
      <div className="min-w-0 flex-1 py-2">
        <motion.span
          initial={{ scale: 0.6 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 460, damping: 20, delay: 0.06 }}
          className="inline-flex"
        >
          <ProBadge />
        </motion.span>
        <p className="mt-1 text-sm leading-snug text-ink">{UPSELL_TEXT[reason]}</p>
        <a
          href={PRO_UPGRADE_WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          className={`group inline-flex min-h-11 items-center gap-1.5 rounded-lg text-sm font-semibold text-emerald hover:underline ${FOCUS_RING}`}
        >
          Activar Pro por WhatsApp
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </a>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar aviso de Pro"
        className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-stone transition-colors hover:text-ink ${FOCUS_RING}`}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </motion.div>
  );
}

function SwitchTrack({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors duration-200 ${
        on ? "border-accent bg-accent" : "border-stone/60 bg-paper"
      }`}
    >
      <motion.span
        initial={false}
        animate={{ x: on ? 22 : 3 }}
        transition={{ type: "spring", stiffness: 520, damping: 34 }}
        className={`absolute top-[3px] left-0 h-5 w-5 rounded-full ${on ? "bg-on-accent" : "bg-stone"}`}
      />
    </span>
  );
}

/** Guías de pantalla. Van fuera del nodo que se exporta, así que nunca llegan al PNG. */
function SafeZoneOverlay({ format }: { format: FlyerFormat }) {
  const { safe, width, height } = FLYER_FORMATS[format];
  const isStory = format === "story";
  const x = (value: number) => `${(value / width) * 100}%`;
  const y = (value: number) => `${(value / height) * 100}%`;
  const band = "absolute flex items-center justify-center bg-scrim/60 text-center text-xs font-medium text-white";
  const middle = { top: y(safe.top), bottom: y(safe.bottom) };

  return (
    <motion.div
      key={format}
      data-safe-overlay
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: LINEAR_EASE }}
      className="pointer-events-none absolute inset-0"
    >
      <div className={`${band} inset-x-0 top-0`} style={{ height: y(safe.top) }}>
        {isStory ? "Perfil y pestañas" : "Margen de 80 px"}
      </div>
      <div className={`${band} left-0`} style={{ ...middle, width: x(safe.left) }} />
      <div className={`${band} right-0 flex-col justify-end gap-4 pb-3`} style={{ ...middle, width: x(safe.right) }}>
        {isStory && [Heart, MessageCircle, Bookmark, Send].map((Icon, i) => <Icon key={i} className="h-5 w-5" />)}
      </div>
      <div className={`${band} inset-x-0 bottom-0 px-4`} style={{ height: y(safe.bottom) }}>
        {isStory && "Usuario, descripción y música"}
      </div>
      <div
        className="absolute border-2 border-dashed border-white"
        style={{ ...middle, left: x(safe.left), right: x(safe.right) }}
      />
    </motion.div>
  );
}

type StudioTab = "canvas" | "ai";

const TABS: { key: StudioTab; label: string }[] = [
  { key: "canvas", label: "Estudio" },
  { key: "ai", label: "Flyers con IA ✨" },
];

/** Dos pestañas. Ambas siguen montadas para no perder lo configurado ni lo generado al cambiar. */
export function FlyerStudio({
  property,
  agent,
  aiRemaining,
}: {
  property: Property;
  agent: Agent;
  aiRemaining: number | null;
}) {
  const [tab, setTab] = useState<StudioTab>("canvas");

  return (
    <MotionConfig reducedMotion="user">
      <div
        role="tablist"
        aria-label="Tipo de flyer"
        className="mb-6 grid grid-cols-[2fr_3fr] gap-1 rounded-xl border border-sand bg-surface p-1 sm:max-w-md"
      >
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`flyer-tab-${key}`}
            aria-selected={tab === key}
            aria-controls={`flyer-panel-${key}`}
            tabIndex={tab === key ? 0 : -1}
            onClick={() => setTab(key)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              const next = key === "canvas" ? "ai" : "canvas";
              setTab(next);
              document.getElementById(`flyer-tab-${next}`)?.focus();
            }}
            className={`relative inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-semibold transition-colors ${FOCUS_RING} ${
              tab === key ? "text-on-accent" : "text-stone hover:text-ink"
            }`}
          >
            {tab === key && (
              <motion.span layoutId="flyer-tab" transition={SMOOTH} className="absolute inset-0 rounded-lg bg-accent" />
            )}
            <span className="relative">{label}</span>
            {key === "ai" && (
              <span className="relative rounded-full bg-emerald-soft px-2 py-0.5 text-xs font-semibold text-emerald">
                Pro
              </span>
            )}
          </button>
        ))}
      </div>

      {TABS.map(({ key }) => (
        <motion.div
          key={key}
          role="tabpanel"
          id={`flyer-panel-${key}`}
          aria-labelledby={`flyer-tab-${key}`}
          hidden={tab !== key}
          initial={false}
          animate={{ opacity: tab === key ? 1 : 0 }}
          transition={{ duration: 0.25, ease: LINEAR_EASE }}
        >
          {key === "canvas" ? (
            <CanvasStudio property={property} agent={agent} />
          ) : (
            <AiFlyerStudio
              property={property}
              agent={agent}
              initialRemaining={aiRemaining}
              onBack={() => setTab("canvas")}
            />
          )}
        </motion.div>
      ))}
    </MotionConfig>
  );
}

function CanvasStudio({ property, agent }: { property: Property; agent: Agent }) {
  const isPro = agent.plan === "pro";
  const watermarkUnlocked = canHideWatermark(agent.plan);

  const [format, setFormat] = useState<FlyerFormat>("post");
  const [template, setTemplate] = useState<FlyerTemplate>("impacto");
  const [paletteId, setPaletteId] = useState<FlyerPaletteId>("claro");
  const [customHex, setCustomHex] = useState("#1f4e8c");
  const [hexDraft, setHexDraft] = useState("#1f4e8c");
  const [hideWatermark, setHideWatermark] = useState(false);
  const [upsell, setUpsell] = useState<Upsell | null>(null);
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [coverIndex, setCoverIndex] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);
  const [exportError, setExportError] = useState("");

  const previewContainerRef = useRef<HTMLDivElement>(null);
  const exportNodeRef = useRef<HTMLDivElement>(null);
  const [fadeRef, animateFade] = useAnimate<HTMLDivElement>();
  const [available, setAvailable] = useState({ width: 340, height: 460 });

  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el) return;
    const update = () => {
      // Oculto tras la otra pestaña mide 0: se conserva el último tamaño.
      if (el.clientWidth === 0) return;
      // En móvil la vista previa es más baja para que los controles asomen debajo.
      setAvailable({ width: el.clientWidth, height: window.innerWidth < 1024 ? 460 : 640 });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const dims = FLYER_FORMATS[format];
  const previewWidth = Math.round(Math.min(available.width, 480, (available.height * dims.width) / dims.height));
  const scale = previewWidth / dims.width;
  const previewHeight = Math.round(dims.height * scale);

  const colorVars = flyerColorVars(flyerColors(paletteId, customHex));
  const hexIsValid = normalizeHex(hexDraft) !== null;

  // La foto elegida como portada va primero.
  const orderedPhotos = [...property.photos.slice(coverIndex), ...property.photos.slice(0, coverIndex)];

  // El fundido va en un envoltorio: el nodo de exportación no se desmonta ni cambia de opacidad.
  function fadeIn() {
    if (fadeRef.current) animateFade(fadeRef.current, { opacity: [0, 1] }, SMOOTH);
  }

  function onFormat(next: FlyerFormat) {
    if (next === format) return;
    setFormat(next);
    fadeIn();
  }

  function onTemplate(next: FlyerTemplate) {
    if (next === template) return;
    setTemplate(next);
    fadeIn();
  }

  function onPalette(next: FlyerPaletteId) {
    if (!canUsePalette(agent.plan, next)) {
      setUpsell("color");
      return;
    }
    setPaletteId(next);
    setUpsell(null);
  }

  function onHex(value: string) {
    setHexDraft(value);
    const hex = normalizeHex(value);
    if (hex) setCustomHex(hex);
  }

  function onWatermark() {
    if (!watermarkUnlocked) {
      setUpsell("watermark");
      return;
    }
    setHideWatermark((current) => !current);
  }

  async function onDownloadPng() {
    const node = exportNodeRef.current;
    if (!node) return;
    setExporting(true);
    setExported(false);
    setExportError("");

    // Colores finales en el propio nodo: si la transición de paleta sigue en curso, el PNG no la hereda.
    for (const [name, value] of Object.entries(colorVars)) node.style.setProperty(name, value);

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
        // Todas las fotos salen de `/_next/image?url=…`: sin esto la caché ignora la consulta y repite la primera.
        includeQueryParams: true,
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
      for (const name of Object.keys(colorVars)) node.style.removeProperty(name);
      setExporting(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
        {/* Vista previa: primero en móvil, a la derecha en escritorio */}
        <div
          ref={previewContainerRef}
          className="flex min-w-0 flex-col items-center lg:sticky lg:top-24 lg:order-last lg:col-span-7"
        >
          <motion.div
            initial={false}
            animate={{ width: previewWidth, height: previewHeight }}
            transition={SMOOTH}
            className="relative overflow-hidden rounded-2xl border border-sand bg-surface shadow-sm"
          >
            <div ref={fadeRef}>
              <motion.div
                initial={false}
                animate={{ scale }}
                transition={SMOOTH}
                style={{ width: dims.width, height: dims.height, originX: 0, originY: 0 }}
              >
                <motion.div initial={false} animate={colorVars} transition={SMOOTH}>
                  {/* Nodo a tamaño real (1080×1350 o 1080×1920) que captura html-to-image */}
                  <div
                    ref={exportNodeRef}
                    data-flyer-export
                    style={{ width: dims.width, height: dims.height }}
                    className="relative overflow-hidden bg-flyer-paper font-sans text-flyer-ink scheme-light"
                  >
                    <FlyerCanvas
                      property={property}
                      agent={agent}
                      photos={orderedPhotos}
                      format={format}
                      template={template}
                      watermark={!hideWatermark}
                    />
                  </div>
                </motion.div>
              </motion.div>
            </div>
            <AnimatePresence>{showSafeZone && <SafeZoneOverlay format={format} />}</AnimatePresence>
          </motion.div>

          <button
            type="button"
            role="switch"
            aria-checked={showSafeZone}
            onClick={() => setShowSafeZone((current) => !current)}
            className={`mt-3 inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm font-semibold text-ink ${FOCUS_RING}`}
          >
            <SwitchTrack on={showSafeZone} />
            Ver zona segura IG/TikTok
          </button>
          <p className="text-center text-xs text-stone">Las guías solo se ven aquí, no salen en tu PNG.</p>
        </div>

        {/* Controles. Se bloquean al exportar para que el PNG sea justo lo que se ve. */}
        <fieldset disabled={exporting} className="flex min-w-0 flex-col gap-5 lg:col-span-5">
          <legend className="sr-only">Opciones del flyer</legend>

          <section className={CARD}>
            <button
              type="button"
              role="switch"
              aria-checked={hideWatermark}
              aria-label="Quitar marca de agua"
              onClick={onWatermark}
              className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 rounded-lg text-left ${FOCUS_RING}`}
            >
              <span>
                <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                  Quitar marca de agua
                  {!isPro &&
                    (watermarkUnlocked ? (
                      <span className="rounded-full bg-emerald-soft px-2 py-0.5 text-xs font-semibold text-emerald">
                        Gratis
                      </span>
                    ) : (
                      <ProBadge />
                    ))}
                </span>
                <span className="mt-0.5 block text-xs text-stone">
                  {hideWatermark ? "Tu flyer sale sin el pie de vitri." : "Incluye el pie “Creado con vitri”."}
                </span>
              </span>
              <SwitchTrack on={hideWatermark} />
            </button>
            <AnimatePresence>
              {upsell === "watermark" && <ProInvite reason="watermark" onClose={() => setUpsell(null)} />}
            </AnimatePresence>
          </section>

          <section className={CARD}>
            <h2 className={HEADING}>Formato</h2>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {(["post", "story"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={format === key}
                  onClick={() => onFormat(key)}
                  className={`flex min-h-14 cursor-pointer flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-colors ${FOCUS_RING} ${
                    format === key
                      ? "border-accent bg-accent text-on-accent"
                      : "border-sand bg-paper text-ink hover:border-emerald/40"
                  }`}
                >
                  <span className="text-sm font-semibold">{FLYER_FORMATS[key].label}</span>
                  <span className={`text-xs tabular-nums ${format === key ? "text-on-accent" : "text-stone"}`}>
                    {FLYER_FORMATS[key].sub}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className={CARD}>
            <h2 className={HEADING}>Color</h2>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {FLYER_PALETTES.map(({ id, label, colors }) => {
                const locked = !canUsePalette(agent.plan, id);
                const selected = paletteId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    aria-label={locked ? `${label}, disponible en Pro` : label}
                    onClick={() => onPalette(id)}
                    className={`cursor-pointer rounded-xl border p-1.5 text-left transition-[border-color,transform] duration-150 active:scale-[0.97] ${FOCUS_RING} ${
                      selected ? "border-emerald ring-1 ring-emerald" : "border-sand hover:border-emerald/40"
                    }`}
                  >
                    <span
                      className="flex h-11 items-center justify-between rounded-lg border border-sand px-2.5"
                      style={{ backgroundColor: colors.paper, color: colors.ink }}
                    >
                      <span className="h-5 w-5 rounded-full" style={{ backgroundColor: colors.emerald }} />
                      {selected ? (
                        <AnimatedCheck />
                      ) : (
                        locked && <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>
                    <span className="block truncate px-1 pt-1.5 pb-0.5 text-xs font-medium text-ink">{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-pressed={paletteId === "custom"}
              onClick={() => onPalette("custom")}
              className={`mt-2.5 flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border px-3.5 text-left text-sm font-medium text-ink transition-colors ${FOCUS_RING} ${
                paletteId === "custom" ? "border-emerald ring-1 ring-emerald" : "border-sand hover:border-emerald/40"
              }`}
            >
              <Palette className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
              <span className="flex-1">Color de tu marca</span>
              {!isPro && <ProBadge />}
              {paletteId === "custom" && <AnimatedCheck />}
            </button>

            <AnimatePresence initial={false}>
              {paletteId === "custom" && (
                <motion.div
                  key="custom-color"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.22, ease: LINEAR_EASE }}
                  className="mt-3"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="color"
                      aria-label="Elegir color"
                      value={customHex}
                      onChange={(event) => onHex(event.target.value)}
                      className={`h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-sand bg-paper p-1 ${FOCUS_RING}`}
                    />
                    <input
                      type="text"
                      aria-label="Código hexadecimal"
                      aria-invalid={!hexIsValid}
                      aria-describedby="flyer-hex-help"
                      value={hexDraft}
                      onChange={(event) => onHex(event.target.value)}
                      maxLength={7}
                      spellCheck={false}
                      autoCapitalize="off"
                      autoComplete="off"
                      className={`h-12 min-w-0 flex-1 rounded-xl border bg-paper px-3.5 text-base text-ink tabular-nums ${FOCUS_RING} ${
                        hexIsValid ? "border-sand" : "border-clay"
                      }`}
                    />
                  </div>
                  <p id="flyer-hex-help" className={`mt-2 text-xs ${hexIsValid ? "text-stone" : "text-clay"}`}>
                    {hexIsValid
                      ? "Ajustamos el fondo, y el tono si hace falta, para que el texto se lea bien."
                      : "Escribe un color como #1F4E8C."}
                  </p>
                </motion.div>
              )}
              {upsell === "color" && <ProInvite key="invite" reason="color" onClose={() => setUpsell(null)} />}
            </AnimatePresence>
          </section>

          <section className={CARD}>
            <h2 className={HEADING}>Plantilla</h2>
            <div className="mt-3 flex flex-col gap-2.5">
              {TEMPLATES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={template === item.key}
                  onClick={() => onTemplate(item.key)}
                  className={`flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${FOCUS_RING} ${
                    template === item.key
                      ? "border-emerald bg-emerald-soft/80"
                      : "border-sand bg-paper hover:border-emerald/40"
                  }`}
                >
                  <span>
                    <span className="block text-sm font-semibold text-ink">{item.label}</span>
                    <span className="block text-xs text-stone">{item.desc}</span>
                  </span>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      template === item.key ? "border-accent bg-accent text-on-accent" : "border-sand bg-surface"
                    }`}
                  >
                    {template === item.key && <AnimatedCheck className="h-3.5 w-3.5" />}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {property.photos.length > 1 && (
            <section className={CARD}>
              <h2 className={HEADING}>Foto principal</h2>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {property.photos.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    aria-pressed={coverIndex === index}
                    onClick={() => setCoverIndex(index)}
                    aria-label={`Elegir foto ${index + 1} como portada`}
                    className={`relative h-16 w-16 cursor-pointer overflow-hidden rounded-xl border-2 transition-all ${FOCUS_RING} ${
                      coverIndex === index
                        ? "border-emerald ring-2 ring-emerald/20"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                  </button>
                ))}
              </div>
            </section>
          )}

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onDownloadPng}
              className={`inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-base font-semibold text-on-accent transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60 ${FOCUS_RING}`}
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
              <p
                role="alert"
                className="rounded-xl border border-clay/30 bg-clay/5 px-3.5 py-2.5 text-center text-sm text-clay"
              >
                {exportError}
              </p>
            )}
          </div>
        </fieldset>
      </div>
    </MotionConfig>
  );
}
