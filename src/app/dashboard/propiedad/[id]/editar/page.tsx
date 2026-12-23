import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeToggle } from "@/components/theme";
import { requirePageSession } from "@/lib/server/auth";
import { ApiError } from "@/lib/server/errors";
import { getOwnProperty } from "@/lib/server/properties";
import { EditPropertyForm } from "./edit-property-form";

export const metadata: Metadata = { title: "Editar propiedad" };

type Props = { params: Promise<{ id: string }> };

export default async function EditPropertyPage({ params }: Props) {
  const session = await requirePageSession();
  const { id } = await params;
  const property = await getOwnProperty(session, id).catch((error: unknown) => {
    if (error instanceof ApiError && error.code === "NOT_FOUND") notFound();
    throw error;
  });

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-sand/80 bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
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
            <span className="font-serif text-base font-semibold text-emerald">Editar propiedad</span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 pb-16 sm:px-6 sm:py-8">
        <EditPropertyForm property={property} />
      </main>
    </div>
  );
}
