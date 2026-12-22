"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { AnimatedCheck } from "./motion";

const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;

export function ActionToast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <MotionConfig reducedMotion="user">
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 top-20 z-50 flex justify-center"
      >
        <AnimatePresence>
          {visible && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: LINEAR_EASE }}
              className="inline-flex items-center gap-2 rounded-full border border-emerald/35 bg-surface/95 px-4 py-2.5 text-xs font-semibold text-ink shadow-lg backdrop-blur-md sm:text-sm"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-soft text-emerald">
                <AnimatedCheck className="h-3.5 w-3.5" />
              </span>
              <span>{message}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
