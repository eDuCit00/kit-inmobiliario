"use client";

import { MotionConfig, motion } from "framer-motion";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { formatPrice, whatsappLink } from "@/lib/format";
import type { Property, PublicAgent } from "@/lib/schemas";
import { AgentAvatar, useCurrentUrl } from "./ui";

const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;

function cleanDemoParam(rawUrl: string): string {
  if (!rawUrl) return "";
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.delete("demo");
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

function buildMessage(property: Property, agent: PublicAgent, pageUrl: string): string {
  const priceText = `${formatPrice(property)}${property.operation === "alquiler" ? " al mes" : ""}`;
  const base = `Hola ${agent.full_name}, me interesa "${property.title}" en ${property.district} (${priceText}).`;
  const cleanUrl = cleanDemoParam(pageUrl);
  return cleanUrl ? `${base} ${cleanUrl}` : base;
}

export function WhatsappFloatingCta({
  property,
  agent,
  mode,
  isDemoPreview = false,
}: {
  property: Property;
  agent: PublicAgent;
  mode: "mobile-bar" | "desktop-card";
  isDemoPreview?: boolean;
}) {
  const pageUrl = useCurrentUrl();

  const href = whatsappLink(agent.whatsapp_number, buildMessage(property, agent, pageUrl));
  const catalogHref = isDemoPreview ? `/a/${agent.slug}?demo=1` : `/a/${agent.slug}`;

  if (mode === "mobile-bar") {
    return (
      <MotionConfig reducedMotion="user">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.15, ease: LINEAR_EASE }}
          className="fixed inset-x-4 bottom-4 z-40 lg:hidden"
        >
          <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-sand bg-surface/95 px-3.5 py-2.5 shadow-xl shadow-emerald/15 backdrop-blur-md">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-ink tabular-nums sm:text-base">
                {formatPrice(property)}
                {property.operation === "alquiler" && (
                  <span className="text-xs font-medium text-stone"> /mes</span>
                )}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-emerald">
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                  <span className="availability-halo absolute inset-0 rounded-full bg-emerald" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald" />
                </span>
                <span>Disponible</span>
              </p>
            </div>

            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-accent px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98] sm:px-4 sm:text-sm"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Consultar por WhatsApp</span>
              </a>
            ) : (
              <Link
                href={catalogHref}
                className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-accent px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap text-on-accent transition-[background-color,transform] duration-150 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98] sm:text-sm"
              >
                <span>Ver catálogo</span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            )}
          </div>
        </motion.div>
      </MotionConfig>
    );
  }

  return (
    <aside className="card-interactive sticky top-20 hidden rounded-3xl border border-sand bg-surface p-6 shadow-xs lg:block">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wider text-emerald">Contacto directo</p>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-soft px-2.5 py-1 text-xs font-semibold text-emerald">
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            <span className="availability-halo absolute inset-0 rounded-full bg-emerald" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald" />
          </span>
          Disponible
        </span>
      </div>

      <p className="mt-3 text-3xl font-bold tracking-tight text-ink tabular-nums">
        {formatPrice(property)}
        {property.operation === "alquiler" && <span className="text-sm font-medium text-stone"> / mes</span>}
      </p>
      <p className="mt-1 text-sm text-stone">{property.district}</p>

      <div className="my-5 flex items-center gap-3 border-y border-sand py-4">
        <AgentAvatar name={agent.full_name} avatarUrl={agent.avatar_url} size="md" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{agent.full_name}</p>
          {agent.agency_name && <p className="truncate text-xs text-stone">{agent.agency_name}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98]"
          >
            <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Consultar por WhatsApp</span>
          </a>
        ) : (
          <p className="rounded-xl border border-sand bg-paper px-3.5 py-2.5 text-xs text-stone">
            El agente aún no configuró su número de WhatsApp.
          </p>
        )}

        <Link
          href={catalogHref}
          className="group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-sand bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-[background-color,border-color,transform] duration-150 hover:border-emerald/40 hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98]"
        >
          <span>Ver catálogo completo</span>
          <ArrowUpRight
            className="h-4 w-4 text-emerald transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>
    </aside>
  );
}
