import { ArrowLeft, Home } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-sand bg-surface text-emerald">
        <Home className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-xs font-semibold tracking-widest text-emerald uppercase">404 · No disponible</p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">Esta página no está disponible</h1>
      <p className="mt-3 text-sm leading-relaxed text-stone">
        La propiedad pudo haberse marcado como vendida o el enlace ya no existe.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Ir al inicio
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center rounded-xl border border-sand bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-paper"
        >
          Ir a mi panel
        </Link>
      </div>
    </div>
  );
}
