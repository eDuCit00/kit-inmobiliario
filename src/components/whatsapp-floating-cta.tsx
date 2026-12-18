"use client";

import { ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { formatPrice, whatsappLink } from "@/lib/format";
import type { Property, PublicAgent } from "@/lib/schemas";
import { AgentAvatar, useCurrentUrl } from "./ui";

function buildMessage(property: Property, agent: PublicAgent, pageUrl: string): string {
  const priceText = `${formatPrice(property)}${property.operation === "alquiler" ? " al mes" : ""}`;
  const base = `Hola ${agent.full_name}, me interesa "${property.title}" en ${property.district} (${priceText}).`;
  return pageUrl ? `${base} ${pageUrl}` : base;
}

export function WhatsappFloatingCta({
  property,
  agent,
  mode,
}: {
  property: Property;
  agent: PublicAgent;
  mode: "mobile-bar" | "desktop-card";
}) {
  const pageUrl = useCurrentUrl();

  const href = whatsappLink(agent.whatsapp_number, buildMessage(property, agent, pageUrl));

  if (mode === "mobile-bar") {
    return (
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-sand bg-surface/95 px-4 py-3 backdrop-blur lg:hidden">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-sm transition-colors hover:bg-accent-hover"
          >
            <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            Consultar por WhatsApp
          </a>
        ) : (
          <Link
            href={`/a/${agent.slug}`}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
          >
            Ver catálogo de {agent.full_name}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    );
  }

  return (
    <aside className="sticky top-6 hidden rounded-3xl border border-sand bg-surface p-6 lg:block">
      <p className="text-xs font-semibold tracking-widest text-emerald uppercase">Contacto directo</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-ink tabular-nums">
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
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
          >
            <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            Consultar por WhatsApp
          </a>
        ) : (
          <p className="rounded-xl border border-sand bg-paper px-3.5 py-2.5 text-xs text-stone">
            El agente aún no configuró su número de WhatsApp.
          </p>
        )}

        <Link
          href={`/a/${agent.slug}`}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-sand bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-paper"
        >
          Ver catálogo completo
          <ArrowUpRight className="h-4 w-4 text-emerald" aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}
