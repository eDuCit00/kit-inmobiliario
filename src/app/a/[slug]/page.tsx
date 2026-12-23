import { MessageCircle, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { CatalogShareButton, CatalogView } from "@/components/catalog-view";
import { DemoPreviewBar } from "@/components/demo-preview-bar";
import { Reveal } from "@/components/motion";
import { ThemeToggle } from "@/components/theme";
import { AgentAvatar } from "@/components/ui";
import { BRAND_OPEN_GRAPH } from "@/lib/brand";
import { isDemoAgent } from "@/lib/demo-data";
import { whatsappLink } from "@/lib/format";
import { getPublicCatalog } from "@/lib/server/public";
import { getBackend } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const catalog = await getPublicCatalog((await params).slug);
  if (!catalog) return { title: "Catálogo no disponible" };
  const { agent, properties } = catalog;
  const title = `Propiedades de ${agent.full_name}`;
  const cover = properties[0]?.photos[0];
  return {
    title,
    description: agent.agency_name
      ? `Catálogo inmobiliario de ${agent.full_name} · ${agent.agency_name}`
      : `Catálogo inmobiliario de ${agent.full_name}`,
    openGraph: { ...BRAND_OPEN_GRAPH, title, ...(cover && { images: [cover] }) },
  };
}

export default async function CatalogPage({ params }: PageProps) {
  const catalog = await getPublicCatalog((await params).slug);
  if (!catalog) notFound();
  const { agent, properties } = catalog;

  const isDemoPreview = isDemoAgent(agent) || getBackend().kind === "demo";

  const contact = whatsappLink(
    agent.whatsapp_number,
    `Hola ${agent.full_name}, vi tu catálogo inmobiliario y me gustaría hacer una consulta.`,
  );

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      {isDemoPreview && <DemoPreviewBar context="catalog" />}

      {/* Link-in-bio editorial header */}
      <header className="relative overflow-x-clip border-b border-sand bg-surface">
        <div aria-hidden="true" className="bg-editorial-grid pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="hero-radial-glow pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <ThemeToggle className="absolute top-3 right-4 z-10 sm:right-6" />
          <Reveal y={10}>
            <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <AgentAvatar name={agent.full_name} avatarUrl={agent.avatar_url} size="lg" />
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-emerald">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Catálogo inmobiliario</span>
                  </p>
                  <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">{agent.full_name}</h1>
                  <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-sm text-stone sm:justify-start">
                    {agent.agency_name && <span>{agent.agency_name}</span>}
                    {agent.agency_name && <span aria-hidden="true">·</span>}
                    <span className="font-medium text-ink tabular-nums">
                      {properties.length} {properties.length === 1 ? "propiedad activa" : "propiedades activas"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex w-full flex-col gap-2.5 sm:mt-0 sm:w-auto sm:flex-row">
                {contact && (
                  <a
                    href={contact}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98] sm:w-auto"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Escribir por WhatsApp
                  </a>
                )}
                <CatalogShareButton slug={agent.slug} />
              </div>
            </div>
          </Reveal>
        </div>
      </header>

      <main className="flex-1">
        <CatalogView properties={properties} />
      </main>

      <footer className="border-t border-sand/80 bg-paper py-6 text-center">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-stone hover:text-emerald"
        >
          <span>Catálogo creado con</span>
          <BrandLogo size="xs" />
        </Link>
      </footer>
    </div>
  );
}
