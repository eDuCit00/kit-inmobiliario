import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FlyerStudio } from "@/components/flyer-studio";
import { Reveal } from "@/components/motion";
import { ThemeToggle } from "@/components/theme";
import { getRemainingAiFlyers } from "@/lib/server/ai-flyers";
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
  const aiRemaining = await getRemainingAiFlyers(session, agent);

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-sand/80 bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/dashboard"
            className="group inline-flex min-h-11 items-center gap-2 rounded-xl px-1 text-sm font-medium text-stone transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
          >
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            Volver al panel
          </Link>

          <div className="flex items-center gap-3">
            {property.status === "active" && (
              <Link
                href={`/p/${property.slug}`}
                className="group inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-emerald transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
              >
                <span>Ver ficha</span>
                <ExternalLink
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 pb-16 sm:px-6 sm:py-8">
        <Reveal y={10} className="mb-6">
          <p className="text-xs font-semibold tracking-wider text-emerald">Generador de flyers PNG</p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">{property.title}</h1>
        </Reveal>

        <FlyerStudio property={property} agent={agent} aiRemaining={aiRemaining} />
      </main>
    </div>
  );
}
