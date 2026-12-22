import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { Reveal } from "@/components/motion";
import { ThemeToggle } from "@/components/theme";
import { safeNext } from "@/lib/safe-next";
import { getBackend } from "@/lib/supabase/config";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar" };

type Props = { searchParams: Promise<{ next?: string | string[]; error?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next, error } = await searchParams;
  const backend = getBackend();

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-paper">
      <div aria-hidden="true" className="bg-editorial-grid pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="hero-radial-glow pointer-events-none absolute inset-0" />
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <Link
          href="/"
          className="group inline-flex min-h-11 items-center gap-2 rounded-xl px-1 text-sm font-medium text-stone transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald"
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          Volver al inicio
        </Link>
        <div className="flex items-center gap-3">
          {/* Sin enlace: "Volver al inicio" ya lleva a la portada. */}
          <BrandLogo size="sm" />
          <ThemeToggle />
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 pb-16 sm:px-6">
        <Reveal y={14}>
          <div className="rounded-3xl border border-sand bg-surface p-6 shadow-xl shadow-emerald/10 sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-semibold tracking-wider text-emerald">Cuenta de agente</p>
              <h1 className="mt-1.5 font-serif text-3xl font-semibold text-ink">Tu vitrina inmobiliaria, lista en segundos</h1>
              <p className="mt-2 text-sm text-stone">
                Empieza gratis con hasta 2 propiedades activas. Sin tarjeta de crédito.
              </p>
            </div>

            {error === "confirm" && (
              <p
                role="alert"
                className="mb-4 rounded-xl border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay"
              >
                No pudimos abrir tu sesión con ese enlace. Si ya confirmaste tu correo, ingresa aquí.
              </p>
            )}

            {backend.kind === "supabase" && <LoginForm next={safeNext(typeof next === "string" ? next : null)} />}

            {backend.kind === "missing" && (
              <p role="alert" className="rounded-xl border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
                El servicio no está configurado.
              </p>
            )}

            {backend.kind === "demo" && (
              <div className="flex flex-col gap-4 rounded-2xl border border-emerald/20 bg-emerald-soft/60 p-5">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-emerald" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-ink">Modo demo activo</p>
                    <p className="mt-1 text-sm text-stone">
                      No necesitas crear cuenta para probar el panel, las fichas públicas, los textos IA y los flyers.
                    </p>
                  </div>
                </div>
                <Link
                  href="/dashboard"
                  className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98]"
                >
                  Entrar al panel demo
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            )}
          </div>
        </Reveal>
      </main>
    </div>
  );
}
