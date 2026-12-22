"use client";

import { MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "./brand-logo";

const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;

export function DemoPreviewBar({ context }: { context: "property" | "catalog" }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: LINEAR_EASE }}
        role="region"
        aria-label="Barra de vista demo"
        className="sticky top-0 z-30 border-b border-emerald/20 bg-surface/95 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
          <Link
            href="/"
            aria-label="Volver al inicio de Vitri"
            className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-2 text-xs font-semibold text-ink transition-[background-color,color,transform] duration-150 hover:bg-emerald-soft/70 hover:text-emerald focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98] sm:gap-2 sm:px-2.5 sm:text-sm"
          >
            <ArrowLeft
              className="h-4 w-4 shrink-0 text-emerald transition-transform duration-200 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            <BrandLogo size="xs" />
            <span aria-hidden="true" className="text-sand">
              ·
            </span>
            <span className="text-stone transition-colors group-hover:text-emerald sm:hidden">Inicio</span>
            <span className="hidden text-stone transition-colors group-hover:text-emerald sm:inline">
              Salir de la demo
            </span>
          </Link>

          <span className="hidden items-center gap-1.5 rounded-full border border-emerald/20 bg-emerald-soft px-3 py-1 text-xs font-semibold text-emerald lg:inline-flex">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {context === "property"
                ? "Vista demo · Así ven tus clientes tu ficha"
                : "Vista demo · Así ven tus clientes tu catálogo"}
            </span>
          </span>

          <Link
            href="/login"
            className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98] sm:px-4 sm:text-sm"
          >
            <span>
              Crear cuenta<span className="hidden sm:inline">&nbsp;gratis</span>
            </span>
            <ArrowRight
              className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1 sm:h-4 sm:w-4"
              aria-hidden="true"
            />
          </Link>
        </div>
      </motion.div>
    </MotionConfig>
  );
}
