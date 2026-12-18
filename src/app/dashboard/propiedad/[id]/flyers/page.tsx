import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlyerStudio } from "@/components/flyer-studio";
import { ThemeToggle } from "@/components/theme";
import { getOwnAgent } from "@/lib/server/agents";
import { requirePageSession } from "@/lib/server/auth";
import { ApiError } from "@/lib/server/errors";
import { getOwnProperty } from "@/lib/server/properties";

export const metadata: Metadata = { title: "Generador de Flyers" };

type Props = { params: Promise<{ id: string }> };

export default async function FlyersPage({ params }: Props) {
  const session = await requirePageSession();
  const { id } = await params;

  const [agent, property] = await Promise.all([
    getOwnAgent(session),
    getOwnProperty(session, id).catch((error: unknown) => {
      if (error instanceof ApiError && error.code === "NOT_FOUND") notFound();
      throw error;
    }),
  ]);

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="border-b border-sand bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-stone hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver al panel
          </Link>

          <div className="flex items-center gap-3">
            {property.status === "active" && (
              <Link
                href={`/p/${property.slug}`}
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-emerald hover:underline"
              >
                <span>Ver ficha</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 pb-16 sm:px-6 sm:py-8">
        <div className="mb-6">
          <p className="text-xs font-semibold tracking-widest text-emerald uppercase">Generador de flyers PNG</p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">{property.title}</h1>
        </div>

        <FlyerStudio property={property} agent={agent} />
      </main>
    </div>
  );
}
