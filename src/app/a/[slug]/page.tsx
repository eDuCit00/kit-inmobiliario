import { MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { CatalogShareButton, CatalogView } from "@/components/catalog-view";
import { DemoPreviewBar } from "@/components/demo-preview-bar";
import { ThemeToggle } from "@/components/theme";
import { AgentAvatar } from "@/components/ui";
import { BRAND_OPEN_GRAPH } from "@/lib/brand";
import { whatsappLink } from "@/lib/format";
import { getPublicCatalog } from "@/lib/server/public";
import { getBackend } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

type MetadataProps = { params: Promise<{ slug: string }> };
type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ demo?: string | string[] }>;
};

export async function generateMetadata({ params }: MetadataProps): Promise<Metadata> {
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

export default async function CatalogPage({ params, searchParams }: PageProps) {
  const [{ slug }, { demo }] = await Promise.all([params, searchParams]);
  const catalog = await getPublicCatalog(slug);
  if (!catalog) notFound();
  const { agent, properties } = catalog;

  const isDemoPreview =
    (typeof demo === "string" && demo === "1") ||
    (Array.isArray(demo) && demo.includes("1")) ||
    getBackend().kind === "demo";

  const contact = whatsappLink(
    agent.whatsapp_number,
    `Hola ${agent.full_name}, vi tu catálogo inmobiliario y me gustaría hacer una consulta.`,
  );

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      {isDemoPreview && <DemoPreviewBar context="catalog" />}

      {/* Link-in-bio editorial header */}
      <header className="border-b border-sand bg-surface">
        <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <ThemeToggle className="absolute top-3 right-4 sm:right-6" />
          <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <AgentAvatar name={agent.full_name} avatarUrl={agent.avatar_url} size="lg" />
              <div>
                <p className="text-xs font-semibold tracking-wider text-emerald">Catálogo inmobiliario</p>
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
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Escribir por WhatsApp
                </a>
              )}
              <CatalogShareButton slug={agent.slug} />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <CatalogView properties={properties} isDemoPreview={isDemoPreview} />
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
