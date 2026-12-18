"use client";

import { Bath, BedDouble, Check, Copy, Maximize2, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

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
import { FREE_ACTIVE_LIMIT, type Property } from "@/lib/schemas";

export const OPERATION_LABELS: Record<Property["operation"], string> = {
  venta: "Venta",
  alquiler: "Alquiler",
};

export const PROPERTY_TYPE_LABELS: Record<Property["property_type"], string> = {
  departamento: "Departamento",
  casa: "Casa",
  oficina: "Oficina",
  local: "Local comercial",
  terreno: "Terreno",
  otro: "Propiedad",
};

export function formatArea(area: number): string {
  return `${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: Number.isInteger(area) ? 0 : 1,
    maximumFractionDigits: 2,
  }).format(area)} m²`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AG";
  const first = parts[0]?.[0] ?? "";
  const second = parts[1]?.[0] ?? parts[0]?.[1] ?? "";
  return `${first}${second}`.toUpperCase();
}

export function AgentAvatar({
  name,
  avatarUrl,
  size = "md",
}: {
  name: string;
  avatarUrl: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const dims =
    size === "lg"
      ? { box: "h-20 w-20 text-xl", px: 80 }
      : size === "sm"
        ? { box: "h-10 w-10 text-xs", px: 40 }
        : { box: "h-12 w-12 text-sm", px: 48 };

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
      className={`flex shrink-0 items-center justify-center rounded-full border border-emerald/15 bg-emerald font-serif font-semibold tracking-wide text-white ${dims.box}`}
    >
      {getInitials(name)}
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
      ? "bg-emerald text-white"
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
      ? "bg-emerald text-white hover:bg-emerald-dark border border-emerald"
      : variant === "ghost"
        ? "bg-transparent text-ink hover:bg-sand/40 border border-transparent"
        : "bg-white text-ink hover:bg-paper border border-sand";

  return (
    <button
      type="button"
      onClick={onCopy}
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/40 ${styles} ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export function PlanLimitModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-limit-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-sand bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar aviso"
          className="absolute top-3 right-3 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl text-stone hover:bg-paper hover:text-ink"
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
          Tu plan actual incluye hasta{" "}
          <strong className="font-semibold text-ink">{FREE_ACTIVE_LIMIT} propiedades activas</strong> al mismo tiempo.
          Puedes marcar una propiedad como vendida para liberar un espacio de inmediato, o pasar al{" "}
          <strong className="font-semibold text-ink">Plan Pro</strong> para publicar sin límite.
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/dashboard"
            onClick={onClose}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-emerald px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-dark"
          >
            Gestionar mis propiedades
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border border-sand bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-paper"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
