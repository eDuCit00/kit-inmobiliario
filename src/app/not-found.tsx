import { ArrowLeft, Home } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion";

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-x-clip bg-paper px-6 py-16 text-center text-ink">
      <div aria-hidden="true" className="bg-editorial-grid pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="hero-radial-glow pointer-events-none absolute inset-0" />

      <Reveal y={12} className="relative mx-auto max-w-lg">
        <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-sand bg-surface text-emerald shadow-xs">
          <Home className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold tracking-wider text-emerald">404 · No disponible</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-balance text-ink">
          Esta página no está disponible
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone">
          La propiedad pudo haberse marcado como vendida o el enlace ya no existe.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="group inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98]"
          >
            <ArrowLeft
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            Ir al inicio
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center rounded-xl border border-sand bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-[background-color,border-color,transform] duration-150 hover:border-emerald/40 hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98]"
          >
            Ir a mi panel
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
