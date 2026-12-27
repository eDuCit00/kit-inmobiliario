"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { AlertCircle, ArrowRight, Download, Loader2, Maximize2, MessageCircle, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { AI_FLYER_STYLES, type AiFlyerStyle } from "@/lib/ai-flyers";
import { downloadAsPng, requestAiFlyers } from "@/lib/client/ai-flyers";
import { ApiRequestError, errorMessage } from "@/lib/client/api";
import { FLYER_FORMATS, type FlyerFormat } from "@/lib/flyers";
import { formatPrice } from "@/lib/format";
import { OPERATION_LABELS } from "@/lib/labels";
import { PRO_UPGRADE_WHATSAPP_URL } from "@/lib/plans";
import { AI_FLYER_MONTHLY_LIMIT, type Agent, type Property } from "@/lib/schemas";
import { ActionToast } from "./toast";

const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;
const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";
const CARD = "rounded-2xl border border-sand bg-surface p-5";
const PRIMARY = `inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-base font-semibold text-on-accent transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`;
const SECONDARY = `inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-sand bg-paper px-3.5 py-2 text-sm font-semibold text-ink transition-[border-color,transform] duration-150 hover:border-emerald/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`;

type Slot = { state: "loading" } | { state: "ready"; image: string } | { state: "error"; message: string };
type Batch = { id: number; format: FlyerFormat; slots: Record<AiFlyerStyle, Slot> };
type Preview = { style: AiFlyerStyle; format: FlyerFormat; image: string };

const LOADING: Slot = { state: "loading" };

/** Una opción que nunca llegó no puede quedarse cargando para siempre. */
const settle = (slot: Slot): Slot =>
  slot.state === "loading" ? { state: "error", message: "Se cortó la conexión antes de recibir esta opción." } : slot;

export function AiFlyerStudio({
  property,
  agent,
  initialRemaining,
  onBack,
}: {
  property: Property;
  agent: Agent;
  initialRemaining: number | null;
  onBack: () => void;
}) {
  if (agent.plan !== "pro") return <FreePreview property={property} />;
  if (!property.photos[0]) {
    return (
      <div className={`${CARD} text-center`}>
        <p className="text-sm text-ink">Agrega al menos una foto a la propiedad para crear flyers con IA.</p>
        <Link href={`/dashboard/propiedad/${property.id}/editar`} className={`${SECONDARY} mt-4`}>
          Agregar fotos
        </Link>
      </div>
    );
  }
  return <ProStudio property={property} initialRemaining={initialRemaining} onBack={onBack} />;
}

function ProStudio({
  property,
  initialRemaining,
  onBack,
}: {
  property: Property;
  initialRemaining: number | null;
  onBack: () => void;
}) {
  const [format, setFormat] = useState<FlyerFormat>("story");
  const [remaining, setRemaining] = useState(initialRemaining);
  // Las generaciones anteriores se quedan en pantalla: cada una gastó cupo.
  const [batches, setBatches] = useState<Batch[]>([]);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [toast, setToast] = useState(false);
  const nextId = useRef(1);

  async function onGenerate() {
    const id = nextId.current++;
    setGenerating(true);
    setError("");
    setBatches((prev) => [{ id, format, slots: { editorial: LOADING, proptech: LOADING, impacto: LOADING } }, ...prev]);
    const update = (change: (slots: Batch["slots"]) => Batch["slots"]) =>
      setBatches((prev) => prev.map((batch) => (batch.id === id ? { ...batch, slots: change(batch.slots) } : batch)));

    let received = 0;
    let failure = "";
    try {
      await requestAiFlyers({ property_id: property.id, format }, (event) => {
        if (event.type === "done") {
          setRemaining(event.remaining);
          return;
        }
        if (event.type === "flyer") received++;
        const slot: Slot =
          event.type === "flyer" ? { state: "ready", image: event.image } : { state: "error", message: event.message };
        update((slots) => ({ ...slots, [event.style]: slot }));
      });
      if (received === 0) failure = "No pudimos crear los flyers en este intento y no se descontó de tu cupo.";
    } catch (cause) {
      if (cause instanceof ApiRequestError) {
        if (cause.code === "AI_FLYER_LIMIT_REACHED") setRemaining(0);
        failure = errorMessage(cause);
      } else {
        failure = "Se cortó la conexión. Revisa tu internet e inténtalo de nuevo.";
      }
    }

    setError(failure);
    if (received === 0) setBatches((prev) => prev.filter((batch) => batch.id !== id));
    else {
      update((slots) => ({
        editorial: settle(slots.editorial),
        proptech: settle(slots.proptech),
        impacto: settle(slots.impacto),
      }));
    }
    setGenerating(false);
  }

  async function onDownload({ style, format: size, image }: Preview) {
    try {
      await downloadAsPng(image, `flyer-ia-${property.slug}-${style}-${size}.png`);
      setToast(true);
      window.setTimeout(() => setToast(false), 2600);
    } catch {
      setPreview(null);
      setError("No pudimos descargar el PNG. Inténtalo de nuevo.");
    }
  }

  const exhausted = remaining === 0;

  return (
    <MotionConfig reducedMotion="user">
      <ActionToast message="¡Flyer descargado!" visible={toast} />
      <div className="flex flex-col gap-6">
        <section className={CARD}>
          <h2 className="font-serif text-xl font-semibold text-ink">3 diseños con tu foto principal</h2>
          <p className="mt-1 text-sm text-stone">Elige el formato y crea tres estilos listos para publicar.</p>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:max-w-md">
            {(["story", "post"] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={format === key}
                disabled={generating}
                onClick={() => setFormat(key)}
                className={`flex min-h-14 cursor-pointer flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING} ${
                  format === key
                    ? "border-accent bg-accent text-on-accent"
                    : "border-sand bg-paper text-ink hover:border-emerald/40"
                }`}
              >
                <span className="text-sm font-semibold">{key === "story" ? "Vertical 9:16" : "Feed 4:5"}</span>
                <span className={`text-xs ${format === key ? "text-on-accent" : "text-stone"}`}>
                  {key === "story" ? "TikTok, Reels, Stories" : "Instagram y Facebook"}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button type="button" onClick={() => void onGenerate()} disabled={generating || exhausted} className={PRIMARY}>
              {generating ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              )}
              {generating ? "Creando tus 3 opciones..." : "Generar 3 opciones con IA"}
            </button>
            {remaining !== null && (
              <p role="status" className="text-sm text-stone tabular-nums">
                Te quedan {remaining}/{AI_FLYER_MONTHLY_LIMIT} generaciones este mes
              </p>
            )}
          </div>

          {(error || exhausted) && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: LINEAR_EASE }}
              role="alert"
              className="mt-4 rounded-xl border border-clay/30 bg-clay/5 p-4 text-sm text-clay"
            >
              <p>{error || "Usaste todas tus generaciones de este mes. Se renuevan el día 1."}</p>
              <button type="button" onClick={onBack} className={`${SECONDARY} mt-3`}>
                Usar el estudio estándar
              </button>
            </motion.div>
          )}
        </section>

        {batches.map((batch) => (
          <section key={batch.id} aria-label={`Opciones ${FLYER_FORMATS[batch.format].label}`}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              {AI_FLYER_STYLES.map(({ id, label, desc }) => (
                <FlyerOption
                  key={id}
                  label={label}
                  desc={desc}
                  format={batch.format}
                  slot={batch.slots[id]}
                  onOpen={(image) => setPreview({ style: id, format: batch.format, image })}
                  onDownload={(image) => void onDownload({ style: id, format: batch.format, image })}
                />
              ))}
            </div>
          </section>
        ))}
        {batches.length > 0 && (
          <p className="text-center text-xs text-stone">
            La IA puede equivocarse: revisa el precio, los datos y la foto antes de publicar. Descarga los que te
            gusten; no se guardan al salir.
          </p>
        )}
      </div>

      <AnimatePresence>
        {preview && (
          <PreviewDialog preview={preview} onClose={() => setPreview(null)} onDownload={() => void onDownload(preview)} />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

function FlyerOption({
  label,
  desc,
  format,
  slot,
  onOpen,
  onDownload,
}: {
  label: string;
  desc: string;
  format: FlyerFormat;
  slot: Slot;
  onOpen: (image: string) => void;
  onDownload: (image: string) => void;
}) {
  const { width, height } = FLYER_FORMATS[format];
  return (
    <article
      aria-busy={slot.state === "loading"}
      className="flex flex-col gap-3 rounded-2xl border border-sand bg-surface p-3"
    >
      <div className="relative overflow-hidden rounded-xl bg-paper" style={{ aspectRatio: `${width} / ${height}` }}>
        <AnimatePresence mode="wait">
          {slot.state === "ready" ? (
            <motion.button
              key="ready"
              type="button"
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: LINEAR_EASE }}
              onClick={() => onOpen(slot.image)}
              aria-label={`Ver ${label} en grande`}
              className={`absolute inset-0 cursor-zoom-in ${FOCUS_RING}`}
            >
              <Image src={slot.image} alt="" fill unoptimized className="object-cover" />
              <span className="absolute right-2 bottom-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-scrim/70 text-white">
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              </span>
            </motion.button>
          ) : slot.state === "error" ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-5 text-center text-sm text-stone"
            >
              <AlertCircle className="h-6 w-6 text-clay" aria-hidden="true" />
              {slot.message}
            </motion.div>
          ) : (
            <motion.div
              key="loading"
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 flex flex-col justify-end gap-3 p-6 pb-[22%]"
            >
              <div className="absolute inset-0 bg-linear-to-b from-emerald-soft to-sand/70 motion-safe:animate-pulse" />
              <Sparkles
                className="absolute top-1/3 left-1/2 h-8 w-8 -translate-x-1/2 text-emerald motion-safe:animate-pulse"
                aria-hidden="true"
              />
              <div className="relative h-3 w-1/3 rounded-full bg-surface/80" />
              <div className="relative h-7 w-3/4 rounded-lg bg-surface/80" />
              <div className="relative h-3 w-1/2 rounded-full bg-surface/80" />
              <span className="sr-only">Creando {label}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="px-1">
        <h3 className="text-sm font-semibold text-ink">{label}</h3>
        <p className="text-xs text-stone">{desc}</p>
      </div>
      <button
        type="button"
        disabled={slot.state !== "ready"}
        onClick={() => slot.state === "ready" && onDownload(slot.image)}
        className={SECONDARY}
      >
        <Download className="h-4 w-4 text-emerald" aria-hidden="true" />
        Descargar PNG
      </button>
    </article>
  );
}

function PreviewDialog({
  preview,
  onClose,
  onDownload,
}: {
  preview: Preview;
  onClose: () => void;
  onDownload: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(onClose);
  const { width, height } = FLYER_FORMATS[preview.format];
  const label = AI_FLYER_STYLES.find((style) => style.id === preview.style)?.label ?? "Flyer";

  // Foco dentro al abrir, sin salir con Tab, Escape para cerrar y foco de vuelta al terminar.
  useEffect(() => {
    const dialog = dialogRef.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      if (event.key !== "Tab" || !dialog) return;
      const buttons = [...dialog.querySelectorAll("button")];
      const [first, last] = [buttons[0], buttons.at(-1)];
      const edge = event.shiftKey ? first : last;
      if (document.activeElement === edge || document.activeElement === dialog) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previous?.focus();
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18, ease: LINEAR_EASE }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim/90 p-4"
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.22, ease: LINEAR_EASE }}
        className="flex flex-col items-center gap-3 focus:outline-none"
      >
        <div className="flex w-full items-center justify-between gap-3 text-white">
          <span className="text-sm font-semibold">{label}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-surface/15 transition-colors hover:bg-surface/25 focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <Image
          src={preview.image}
          alt={`Flyer ${label}`}
          width={width}
          height={height}
          unoptimized
          className="h-auto max-h-[calc(100dvh-10rem)] w-auto max-w-full rounded-xl"
        />
        <button type="button" onClick={onDownload} className={`${PRIMARY} w-full`}>
          <Download className="h-5 w-5" aria-hidden="true" />
          Descargar PNG
        </button>
      </motion.div>
    </motion.div>
  );
}

/** Maquetas ilustrativas sobre la foto real del agente. No llaman a la IA. */
const MOCKS: Record<AiFlyerStyle, { veil: string; box: string; tag: string; price: string }> = {
  editorial: {
    veil: "bg-linear-to-t from-scrim/85 via-scrim/10 to-transparent",
    box: "inset-x-3 bottom-[22%] text-white",
    tag: "text-[10px] tracking-widest uppercase",
    price: "font-serif text-lg font-medium",
  },
  proptech: {
    veil: "",
    box: "inset-x-2.5 bottom-[22%] rounded-lg bg-flyer-surface p-2.5 text-flyer-ink",
    tag: "text-[10px] text-flyer-emerald",
    price: "text-lg font-bold",
  },
  impacto: {
    veil: "bg-linear-to-t from-scrim/70 to-transparent",
    box: "bottom-[22%] left-0 bg-[#ffd400] py-2 pr-4 pl-3 text-scrim",
    tag: "text-[10px] font-bold uppercase",
    price: "text-lg font-extrabold tracking-tight",
  },
};

function FreePreview({ property }: { property: Property }) {
  const cover = property.photos[0];
  return (
    <section className={`${CARD} sm:p-7`}>
      <div className="max-w-xl">
        <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-on-accent">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          Pro
        </span>
        <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">Tu foto, convertida en 3 flyers de diseño</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone">
          Con el Plan Pro, la IA compone tres diseños distintos con tu foto principal, el precio y tus datos. Hasta{" "}
          {AI_FLYER_MONTHLY_LIMIT} generaciones al mes, en 9:16 y 4:5.
        </p>
      </div>

      <div className="no-scrollbar -mx-5 mt-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
        {AI_FLYER_STYLES.map(({ id, label, desc }) => (
          <figure key={id} className="w-44 shrink-0 snap-start sm:w-auto">
            <div className="relative aspect-9/16 overflow-hidden rounded-xl border border-sand bg-emerald-soft">
              {cover && <Image src={cover} alt="" fill sizes="(min-width: 640px) 30vw, 320px" className="object-cover" />}
              <div className={`absolute inset-0 ${MOCKS[id].veil}`} />
              <div className={`absolute ${MOCKS[id].box}`}>
                <p className={MOCKS[id].tag}>
                  {OPERATION_LABELS[property.operation]} · {property.district}
                </p>
                <p className={`tabular-nums ${MOCKS[id].price}`}>{formatPrice(property)}</p>
              </div>
            </div>
            <figcaption className="mt-2">
              <span className="block text-sm font-semibold text-ink">{label}</span>
              <span className="block text-xs text-stone">{desc}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-3 text-xs text-stone">Vista previa ilustrativa. Los diseños finales los crea la IA.</p>

      <a
        href={PRO_UPGRADE_WHATSAPP_URL}
        target="_blank"
        rel="noreferrer"
        className={`group mt-5 w-full sm:w-auto ${PRIMARY}`}
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        Activar Pro por WhatsApp
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </a>
    </section>
  );
}
