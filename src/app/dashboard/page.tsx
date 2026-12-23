import { Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BrandTile } from "@/components/brand-logo";
import { Reveal } from "@/components/motion";
import { ThemeToggle } from "@/components/theme";
import { AgentAvatar } from "@/components/ui";
import { BRAND_NAME } from "@/lib/brand";
import { getOwnAgent } from "@/lib/server/agents";
import { requirePageSession } from "@/lib/server/auth";
import { DashboardClient } from "./dashboard-client";
import { LogoutButton } from "./logout-button";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Panel" };

export default async function DashboardPage() {
  const session = await requirePageSession();
  const [agent, properties] = await Promise.all([getOwnAgent(session), session.repo.listProperties()]);

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-sand/80 bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              aria-label={`${BRAND_NAME}: ir al inicio`}
              className="-m-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.96]"
            >
              <BrandTile className="h-9 w-9" />
            </Link>
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-emerald">Panel de agente</p>
              <h1 className="truncate font-serif text-xl font-semibold text-ink sm:text-2xl">
                Hola, {agent.full_name || "agente"}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="#perfil"
              aria-label="Ir a tu perfil público"
              title="Tu perfil público"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full transition-transform duration-150 hover:ring-2 hover:ring-emerald/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.96]"
            >
              <AgentAvatar name={agent.full_name} avatarUrl={agent.avatar_url} size="sm" />
            </a>
            <ThemeToggle />
            {!session.demo && <LogoutButton />}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 pb-16 sm:px-6 sm:py-8">
        {session.demo && (
          <Reveal y={8} className="mb-6">
            <div className="flex items-start gap-3 rounded-2xl border border-emerald/25 bg-emerald-soft/70 px-4 py-3.5 text-sm text-ink">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
              <p>
                <strong className="font-semibold">Modo demo activo:</strong> estás viendo la cuenta de ejemplo de{" "}
                <span className="font-medium">{agent.full_name}</span>. Los cambios se guardan en memoria y se reinician
                al reiniciar el servidor.
              </p>
            </div>
          </Reveal>
        )}

        <DashboardClient agent={agent} properties={properties} />

        {/* Profile section */}
        <Reveal delay={0.08}>
          <section
            id="perfil"
            className="mt-10 scroll-mt-24 rounded-3xl border border-sand bg-surface p-5 shadow-2xs sm:p-7"
          >
            <div className="mb-5">
              <p className="text-xs font-semibold tracking-wider text-emerald">Tu perfil público</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">Datos de contacto y foto</h2>
              <p className="mt-1 text-sm text-stone">
                Estos datos aparecen en tus fichas web, tu catálogo personal y tus flyers descargables.
              </p>
            </div>
            <ProfileForm agent={agent} />
          </section>
        </Reveal>
      </main>
    </div>
  );
}
