import type { Metadata } from "next";
import Link from "next/link";
import { safeNext } from "@/lib/safe-next";
import { getBackend } from "@/lib/supabase/config";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar" };

type Props = { searchParams: Promise<{ next?: string | string[]; error?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next, error } = await searchParams;
  const backend = getBackend();

  return (
    <>
      <h1 className="text-2xl font-semibold">Ingresar</h1>
      {error === "confirm" && (
        <p role="alert">No pudimos abrir tu sesión con ese enlace. Si ya confirmaste tu correo, ingresa aquí.</p>
      )}
      {backend.kind === "supabase" && <LoginForm next={safeNext(typeof next === "string" ? next : null)} />}
      {backend.kind === "missing" && <p role="alert">El servicio no está configurado.</p>}
      {backend.kind === "demo" && (
        <p>
          Modo demo: no necesitas cuenta.{" "}
          <Link className="underline" href="/dashboard">
            Ir al panel
          </Link>
        </p>
      )}
    </>
  );
}
