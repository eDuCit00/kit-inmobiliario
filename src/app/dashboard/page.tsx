import { Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BrandTile } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme";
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
      <header className="border-b border-sand bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label={`${BRAND_NAME}: ir al inicio`}
              className="-m-1 flex h-11 w-11 items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
            >
              <BrandTile className="h-9 w-9" />
            </Link>
            <div>
              <p className="text-xs font-semibold tracking-wider text-emerald uppercase">Panel de agente</p>
              <h1 className="font-serif text-xl font-semibold text-ink sm:text-2xl">
                Hola, {agent.full_name || "agente"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {!session.demo && <LogoutButton />}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {session.demo && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald/25 bg-emerald-soft/70 px-4 py-3.5 text-sm text-ink">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
            <p>
              <strong className="font-semibold">Modo demo activo:</strong> estás viendo la cuenta de ejemplo de{" "}
              <span className="font-medium">{agent.full_name}</span>. Los cambios se guardan en memoria y se reinician
              al reiniciar el servidor.
            </p>
          </div>
        )}

        <DashboardClient agent={agent} properties={properties} />

        {/* Profile section */}
        <section className="mt-10 rounded-3xl border border-sand bg-surface p-5 sm:p-7">
          <div className="mb-5">
            <p className="text-xs font-semibold tracking-widest text-emerald uppercase">Tu perfil público</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-ink">Datos de contacto y foto</h2>
            <p className="mt-1 text-sm text-stone">
              Estos datos aparecen en tus fichas web, tu catálogo personal y tus flyers descargables.
            </p>
          </div>
          <ProfileForm agent={agent} />
        </section>
      </main>
    </div>
  );
}
