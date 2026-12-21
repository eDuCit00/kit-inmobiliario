"use client";

import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CopyButton,
  OperationBadge,
  PlanLimitModal,
  PROPERTY_TYPE_LABELS,
  PropertySpecs,
  useOrigin,
} from "@/components/ui";
import { ApiRequestError, apiFetch, errorMessage } from "@/lib/client/api";
import { formatPrice } from "@/lib/format";
import { PRO_UPGRADE_WHATSAPP_URL } from "@/lib/plans";
import { FREE_ACTIVE_LIMIT, type Agent, type Property } from "@/lib/schemas";

type StatusFilter = "all" | "active" | "sold";

export function DashboardClient({
  agent,
  properties,
}: {
  agent: Agent;
  properties: Property[];
}) {
  const router = useRouter();
  const origin = useOrigin();
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorText, setErrorText] = useState("");
  const [planLimitOpen, setPlanLimitOpen] = useState(false);

  const activeCount = properties.filter((p) => p.status === "active").length;
  const soldCount = properties.filter((p) => p.status === "sold").length;
  const filtered = filter === "all" ? properties : properties.filter((p) => p.status === filter);

  const usagePercent =
    agent.plan === "free" ? Math.min(100, Math.round((activeCount / FREE_ACTIVE_LIMIT) * 100)) : 100;

  async function toggleStatus(property: Property) {
    setBusyId(property.id);
    setErrorText("");
    try {
      await apiFetch(`/api/properties/${property.id}`, {
        method: "PATCH",
        body: { status: property.status === "active" ? "sold" : "active" },
      });
      router.refresh();
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === "PLAN_LIMIT_REACHED") {
        setPlanLimitOpen(true);
      } else {
        setErrorText(errorMessage(error));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function deleteProperty(id: string) {
    setBusyId(id);
    setErrorText("");
    try {
      await apiFetch(`/api/properties/${id}`, { method: "DELETE" });
      setConfirmDeleteId(null);
      router.refresh();
    } catch (error) {
      setErrorText(errorMessage(error));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      {/* Plan usage + Quick catalog link */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-sand bg-surface p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold tracking-widest text-emerald uppercase">
                {agent.plan === "free" ? "Plan Gratis · US$ 0" : "Plan Pro · US$ 9/mes"}
              </p>
              <p className="mt-1 text-lg font-semibold text-ink tabular-nums">
                {agent.plan === "free"
                  ? `${activeCount} de ${FREE_ACTIVE_LIMIT} propiedades activas en Plan Gratis`
                  : `${activeCount} propiedades activas ilimitadas`}
              </p>
            </div>
            {agent.plan === "free" && activeCount >= FREE_ACTIVE_LIMIT && (
              <a
                href={PRO_UPGRADE_WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-emerald-soft px-3 py-1 text-xs font-semibold text-emerald transition-colors hover:bg-accent hover:text-on-accent"
              >
                Límite alcanzado · Activar Pro
              </a>
            )}
          </div>

          {agent.plan === "free" ? (
            <div className="mt-3.5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-paper">
                <div
                  className="h-full rounded-full bg-emerald transition-all duration-300"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-stone">
                Incluye ficha web pública, 5 generaciones IA al día y flyers PNG. Las propiedades vendidas no consumen
                tu límite activo.
              </p>
              <div className="mt-4 flex flex-col gap-3 border-t border-sand/80 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs leading-relaxed text-stone">
                  <strong className="font-semibold text-ink">Plan Pro (US$ 9/mes · Perú S/ 33 vía Yape/Plin):</strong>{" "}
                  propiedades ilimitadas y hasta 50 generaciones IA al día.
                </p>
                <a
                  href={PRO_UPGRADE_WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Mejorar a Pro
                </a>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-xs text-stone">
              Incluye propiedades ilimitadas, ficha web pública, hasta 50 generaciones IA al día y descarga de flyers
              PNG.
            </p>
          )}
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-sand bg-surface p-5 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold tracking-widest text-stone uppercase">Tu catálogo personal</p>
            <p className="mt-1 truncate text-sm font-medium text-ink">
              {origin ? `${origin}/a/${agent.slug}` : `/a/${agent.slug}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyButton
              text={origin ? `${origin}/a/${agent.slug}` : `/a/${agent.slug}`}
              label="Copiar catálogo"
              copiedLabel="¡Copiado!"
              variant="secondary"
              className="flex-1"
            />
            <Link
              href={`/a/${agent.slug}`}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-sand bg-paper px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-emerald/40"
            >
              <span>Abrir</span>
              <ExternalLink className="h-4 w-4 text-emerald" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Properties list */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "all", label: "Todas", count: properties.length },
                { key: "active", label: "Activas", count: activeCount },
                { key: "sold", label: "Vendidas", count: soldCount },
              ] as const
            ).map(({ key, label, count }) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  filter === key
                    ? "bg-accent text-on-accent"
                    : "border border-sand bg-surface text-ink hover:border-emerald/40"
                }`}
              >
                <span>{label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                    filter === key ? "bg-on-accent/20 text-on-accent" : "bg-paper text-stone"
                  }`}
                >
                  {count}
                </span>
              </button>
            ))}
          </div>

          <Link
            href="/dashboard/nueva"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nueva propiedad
          </Link>
        </div>

        {errorText && (
          <p role="alert" className="mt-4 rounded-xl border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
            {errorText}
          </p>
        )}

        {filtered.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-sand bg-surface px-6 py-14 text-center">
            <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-soft text-emerald">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-xl font-semibold text-ink">
              {properties.length === 0 ? "Publica tu primera propiedad" : "No hay propiedades en este filtro"}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-stone">
              {properties.length === 0
                ? "Sube tus fotos y obtén tu ficha web, textos de IA y flyers descargables en 30 segundos."
                : "Cambia el filtro para ver el resto de tus propiedades."}
            </p>
            {properties.length === 0 && (
              <Link
                href="/dashboard/nueva"
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Crear mi primera ficha
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-5 flex flex-col gap-4">
            {filtered.map((property) => {
              const cover = property.photos[0];
              const publicUrl = origin ? `${origin}/p/${property.slug}` : `/p/${property.slug}`;
              const isBusy = busyId === property.id;
              const confirmingDelete = confirmDeleteId === property.id;

              return (
                <article
                  key={property.id}
                  className="overflow-hidden rounded-2xl border border-sand bg-surface p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row">
                    {/* Thumbnail */}
                    <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-emerald-soft sm:w-44">
                      {cover ? (
                        <Image
                          src={cover}
                          alt={property.title}
                          fill
                          sizes="(max-width: 640px) 100vw, 176px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-emerald/50">
                          <Building2 className="h-8 w-8" aria-hidden="true" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              property.status === "active"
                                ? "bg-emerald-soft text-emerald"
                                : "bg-sand/70 text-stone"
                            }`}
                          >
                            {property.status === "active" ? "Activa" : "Vendida"}
                          </span>
                          <OperationBadge operation={property.operation} />
                          <span className="text-xs font-medium text-stone">
                            {PROPERTY_TYPE_LABELS[property.property_type]}
                          </span>
                        </div>

                        <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <p className="text-2xl font-bold tracking-tight text-ink tabular-nums">
                            {formatPrice(property)}
                            {property.operation === "alquiler" && (
                              <span className="text-sm font-medium text-stone"> / mes</span>
                            )}
                          </p>
                          <p className="text-sm font-semibold text-emerald">{property.district}</p>
                        </div>

                        <p className="mt-1 truncate font-serif text-lg font-medium text-ink">{property.title}</p>
                        <PropertySpecs property={property} className="mt-1.5 text-xs sm:text-sm" />
                      </div>

                      {/* Quick actions */}
                      <div className="flex flex-wrap items-center gap-2 border-t border-sand/80 pt-3">
                        {property.status === "active" && (
                          <>
                            <CopyButton
                              text={publicUrl}
                              label="Copiar link"
                              copiedLabel="¡Copiado!"
                              variant="primary"
                            />
                            <Link
                              href={`/p/${property.slug}`}
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-sand bg-surface px-3.5 py-2 text-sm font-semibold text-ink hover:bg-paper"
                            >
                              <ExternalLink className="h-4 w-4 text-emerald" aria-hidden="true" />
                              Ver ficha
                            </Link>
                          </>
                        )}

                        <Link
                          href={`/dashboard/propiedad/${property.id}/flyers`}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-sand bg-surface px-3.5 py-2 text-sm font-semibold text-ink hover:bg-paper"
                        >
                          <ImageIcon className="h-4 w-4 text-emerald" aria-hidden="true" />
                          Flyers
                        </Link>

                        <Link
                          href={`/dashboard/propiedad/${property.id}/editar`}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-sand bg-surface px-3.5 py-2 text-sm font-semibold text-ink hover:bg-paper"
                        >
                          <Pencil className="h-4 w-4 text-stone" aria-hidden="true" />
                          Editar
                        </Link>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => toggleStatus(property)}
                          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-sand bg-paper px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:border-emerald/40 disabled:opacity-50"
                        >
                          {property.status === "active" ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 text-emerald" aria-hidden="true" />
                              Marcar vendida
                            </>
                          ) : (
                            <>
                              <RotateCcw className="h-4 w-4 text-emerald" aria-hidden="true" />
                              Reactivar
                            </>
                          )}
                        </button>

                        {confirmingDelete ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => deleteProperty(property.id)}
                              className="inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-danger px-3.5 py-2 text-sm font-semibold text-on-accent hover:bg-danger/90 disabled:opacity-50"
                            >
                              Confirmar borrado
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-sand bg-surface px-3 py-2 text-sm font-medium text-stone"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(property.id)}
                            aria-label={`Eliminar ${property.title}`}
                            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-xl border border-transparent text-stone hover:bg-clay/10 hover:text-clay"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <PlanLimitModal open={planLimitOpen} onClose={() => setPlanLimitOpen(false)} />
    </>
  );
}
