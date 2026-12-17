import type { Metadata } from "next";
import Link from "next/link";
import { requirePageSession } from "@/lib/server/auth";
import { NewPropertyForm } from "./new-property-form";

export const metadata: Metadata = { title: "Nueva propiedad" };

export default async function NewPropertyPage() {
  await requirePageSession();
  return (
    <>
      <Link className="underline" href="/dashboard">
        Volver al panel
      </Link>
      <h1 className="text-2xl font-semibold">Nueva propiedad</h1>
      <NewPropertyForm />
    </>
  );
}
