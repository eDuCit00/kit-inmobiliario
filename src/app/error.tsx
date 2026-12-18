"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import Link from "next/link";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-sand bg-surface text-clay">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="font-serif text-3xl font-semibold text-ink">Ocurrió un problema</h1>
      <p className="mt-3 text-sm leading-relaxed text-stone">
        No pudimos cargar esta pantalla en este momento. Intenta recargar o vuelve al inicio.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reintentar
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-xl border border-sand bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-paper"
        >
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
