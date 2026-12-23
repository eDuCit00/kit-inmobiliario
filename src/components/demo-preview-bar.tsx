"use client";

import { MotionConfig, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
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
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-1 text-xs sm:gap-4 sm:px-6 sm:text-sm">
          <Link
            href="/"
            aria-label="Volver al inicio de Vitri"
            className={`group inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-2 font-semibold text-ink transition-colors hover:text-emerald ${FOCUS_RING}`}
          >
            <ArrowLeft
              className="h-4 w-4 shrink-0 text-emerald transition-transform duration-200 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            Inicio
          </Link>

          <p className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-x-1.5 leading-tight text-ink sm:justify-center">
            <span>
              {context === "property"
                ? "Estás viendo una ficha de demostración"
                : "Estás viendo un catálogo de demostración"}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <Link
              href="/login"
              className={`inline-flex min-h-11 items-center rounded-xl font-semibold whitespace-nowrap text-emerald underline underline-offset-4 hover:text-ink ${FOCUS_RING}`}
            >
              Crea tu cuenta gratis&nbsp;<span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </motion.div>
    </MotionConfig>
  );
}
