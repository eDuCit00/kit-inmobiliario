import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertySummary } from "@/components/property-summary";
import { requirePageSession } from "@/lib/server/auth";
import { ApiError } from "@/lib/server/errors";
import { getOwnProperty } from "@/lib/server/properties";

export const metadata: Metadata = { title: "Flyers" };

type Props = { params: Promise<{ id: string }> };

export default async function FlyersPage({ params }: Props) {
  const session = await requirePageSession();
  const { id } = await params;
  const property = await getOwnProperty(session, id).catch((error: unknown) => {
    if (error instanceof ApiError && error.code === "NOT_FOUND") notFound();
    throw error;
  });

  return (
    <>
      <Link className="underline" href="/dashboard">
        Volver al panel
      </Link>
      <h1 className="text-2xl font-semibold">Flyers</h1>
      <PropertySummary property={property} />
      {/* Fase 2: generador de flyers con html-to-image. */}
      <p>El generador de flyers estará disponible pronto.</p>
    </>
  );
}
