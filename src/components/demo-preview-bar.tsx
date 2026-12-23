"use client";

import { MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";

export function DemoPreviewBar({ context }: { context: "property" | "catalog" }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: LINEAR_EASE }}
        role="region"
        aria-label="Barra de vista demo"
        className="sticky top-0 z-30 border-b border-emerald/20 bg-emerald-soft/95 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-1.5 sm:gap-4 sm:px-6">
          <Link
            href="/"
            aria-label="Volver al inicio de Vitri"
            className={`group inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-2 text-xs font-semibold text-ink transition-[background-color,color,transform] duration-150 hover:bg-surface/70 hover:text-emerald active:scale-[0.98] sm:px-2.5 sm:text-sm ${FOCUS_RING}`}
          >
            <ArrowLeft
              className="h-4 w-4 shrink-0 text-emerald transition-transform duration-200 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            <span>Inicio</span>
          </Link>

          <p className="flex min-w-0 items-center gap-1.5 truncate text-xs font-medium text-ink/90 sm:text-sm">
            <Sparkles className="hidden h-3.5 w-3.5 shrink-0 text-emerald sm:inline" aria-hidden="true" />
            <span className="truncate sm:hidden">Estás viendo una demo</span>
            <span className="hidden truncate sm:inline">
              {context === "property"
                ? "Estás viendo una ficha de demostración"
                : "Estás viendo un catálogo de demostración"}
            </span>
          </p>

          <Link
            href="/login"
            className={`group inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-semibold whitespace-nowrap text-on-accent shadow-xs transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] sm:px-4 sm:text-sm ${FOCUS_RING}`}
          >
            <span>Crear cuenta gratis</span>
            <ArrowRight
              className="hidden h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 sm:inline"
              aria-hidden="true"
            />
          </Link>
        </div>
      </motion.div>
    </MotionConfig>
  );
}
