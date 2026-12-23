"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight, Bath, BedDouble, Copy, Maximize2, MessageCircle, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { DefaultAvatar } from "./default-avatar";
import { AnimatedCheck } from "./motion";
import { ActionToast } from "./toast";

const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;

const emptySubscribe = () => () => {};

export function useOrigin(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => "",
  );
}

export function useCurrentUrl(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => window.location.href,
    () => "",
  );
}
import { formatArea, OPERATION_LABELS } from "@/lib/labels";
import { PRO_UPGRADE_WHATSAPP_URL } from "@/lib/plans";
import { FREE_ACTIVE_LIMIT, type Property } from "@/lib/schemas";

// Para los componentes de cliente. Los Server Components deben importarlas de @/lib/labels.
export { formatArea, OPERATION_LABELS, PROPERTY_TYPE_LABELS } from "@/lib/labels";

export function AgentAvatar({
  name,
  avatarUrl,
  size = "md",
}: {
  name: string;
  avatarUrl: string | null;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  const dims =
    size === "lg"
      ? { box: "h-20 w-20", px: 80 }
      : size === "sm"
        ? { box: "h-10 w-10", px: 40 }
        : size === "xs"
          ? { box: "h-7 w-7", px: 28 }
          : { box: "h-12 w-12", px: 48 };

  if (avatarUrl) {
    return (
      <div className={`relative shrink-0 overflow-hidden rounded-full border border-sand bg-emerald-soft ${dims.box}`}>
        <Image src={avatarUrl} alt={name} width={dims.px} height={dims.px} className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`relative shrink-0 overflow-hidden rounded-full border border-emerald/20 bg-emerald-soft ${dims.box}`}
    >
      <DefaultAvatar />
    </div>
  );
}

export function OperationBadge({
  operation,
  className = "",
}: {
  operation: Property["operation"];
  className?: string;
}) {
  const styles =
    operation === "venta"
      ? "bg-accent text-on-accent"
      : "bg-paper text-ink border border-sand";
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase ${styles} ${className}`}
    >
      {OPERATION_LABELS[operation]}
    </span>
  );
}

export function PropertySpecs({
  property,
  className = "",
}: {
  property: Pick<Property, "area_m2" | "bedrooms" | "bathrooms">;
  className?: string;
}) {
  const items = [
    property.area_m2 !== null
      ? { key: "area", icon: Maximize2, label: formatArea(property.area_m2) }
      : null,
    property.bedrooms !== null
      ? {
          key: "bed",
          icon: BedDouble,
          label: `${property.bedrooms} ${property.bedrooms === 1 ? "dorm." : "dorm."}`,
        }
      : null,
    property.bathrooms !== null
      ? {
          key: "bath",
          icon: Bath,
          label: `${property.bathrooms} ${property.bathrooms === 1 ? "baño" : "baños"}`,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  if (items.length === 0) return null;

  return (
    <ul className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-stone tabular-nums ${className}`}>
      {items.map(({ key, icon: Icon, label }) => (
        <li key={key} className="inline-flex items-center gap-1.5">
          <Icon className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
          <span>{label}</span>
        </li>
      ))}
    </ul>
  );
}

export function CopyButton({
  text,
  label = "Copiar",
  copiedLabel = "Copiado",
  variant = "secondary",
  className = "",
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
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
    window.setTimeout(() => setCopied(false), 2000);
  }

  const styles =
    variant === "primary"
      ? "bg-accent text-on-accent hover:bg-accent-hover border border-accent"
      : variant === "ghost"
        ? "bg-transparent text-ink hover:bg-sand/40 border border-transparent"
        : "bg-surface text-ink hover:bg-paper border border-sand";

  return (
    <>
      <button
        type="button"
        onClick={onCopy}
        className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/40 ${styles} ${className}`}
      >
        {copied ? (
          <>
            <AnimatedCheck className="h-4 w-4 shrink-0" />
            <span>{copiedLabel}</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </>
        )}
      </button>
      <ActionToast message={copiedLabel} visible={copied} />
    </>
  );
}

export function PlanLimitModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{open && <PlanLimitDialog onClose={onClose} />}</AnimatePresence>
    </MotionConfig>
  );
}

function PlanLimitDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(onClose);

  // Foco dentro al abrir, Escape para cerrar y foco de vuelta al botón que lo abrió.
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim/55 p-4 backdrop-blur-xs"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-limit-title"
        initial={{ opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.97 }}
        transition={{ duration: 0.22, ease: LINEAR_EASE }}
        className="relative w-full max-w-md rounded-2xl border border-sand bg-surface p-6 shadow-xl focus:outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar aviso"
          className="absolute top-3 right-3 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl text-stone transition-[background-color,color,transform] duration-150 hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.95]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-soft text-emerald">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </div>

        <h2 id="plan-limit-title" className="font-serif text-2xl font-semibold text-ink">
          Alcanzaste el límite del Plan Gratis
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-stone">
          Tu <strong className="font-semibold text-ink">Plan Gratis (US$ 0)</strong> incluye hasta{" "}
          <strong className="font-semibold text-ink">{FREE_ACTIVE_LIMIT} propiedades activas</strong>, ficha web
          pública, 5 generaciones IA al día y flyers PNG. Marca una propiedad como vendida para liberar espacio o activa
          el <strong className="font-semibold text-ink">Plan Pro (US$ 9/mes · en Perú S/ 33 vía Yape/Plin)</strong>{" "}
          con propiedades ilimitadas y hasta 50 generaciones IA al día.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <a
            href={PRO_UPGRADE_WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent transition-[background-color,transform] duration-150 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Mejorar a Pro por WhatsApp</span>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </a>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Link
              href="/dashboard"
              onClick={onClose}
              className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-sand bg-paper px-4 py-2.5 text-sm font-semibold text-ink transition-[background-color,border-color,transform] duration-150 hover:border-emerald/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98]"
            >
              Gestionar propiedades
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-sand bg-surface px-4 py-2.5 text-sm font-semibold text-stone transition-[background-color,color,transform] duration-150 hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98]"
            >
              Entendido
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
