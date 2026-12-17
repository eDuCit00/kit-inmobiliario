import type { Metadata } from "next";
import Link from "next/link";
import { PropertySummary } from "@/components/property-summary";
import { getOwnAgent } from "@/lib/server/agents";
import { requirePageSession } from "@/lib/server/auth";
import { LogoutButton } from "./logout-button";
import { ProfileForm } from "./profile-form";
import { StatusButton } from "./status-button";

export const metadata: Metadata = { title: "Panel" };

export default async function DashboardPage() {
  const session = await requirePageSession();
  const [agent, properties] = await Promise.all([getOwnAgent(session), session.repo.listProperties()]);

  return (
    <>
      <h1 className="text-2xl font-semibold">Hola, {agent.full_name || "agente"}</h1>
      {session.demo && <p>Modo demo: los cambios se pierden al reiniciar el servidor.</p>}
      <nav className="flex flex-wrap gap-4 underline">
        <Link href="/dashboard/nueva">Nueva propiedad</Link>
        <Link href={`/a/${agent.slug}`}>Ver mi catálogo</Link>
      </nav>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Mis propiedades</h2>
        {properties.length === 0 && <p>Aún no tienes propiedades.</p>}
        {properties.map((property) => (
          <article key={property.id} className="flex flex-col gap-1 border-t border-sand pt-4">
            <PropertySummary property={property} />
            <p>{property.title}</p>
            <div className="flex flex-wrap items-center gap-4">
              {property.status === "active" && (
                <Link className="underline" href={`/p/${property.slug}`}>
                  Ver ficha
                </Link>
              )}
              <Link className="underline" href={`/dashboard/propiedad/${property.id}/flyers`}>
                Flyers
              </Link>
              <StatusButton id={property.id} status={property.status} />
            </div>
          </article>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Mi perfil</h2>
        <ProfileForm agent={agent} />
      </section>
      {!session.demo && <LogoutButton />}
    </>
  );
}
