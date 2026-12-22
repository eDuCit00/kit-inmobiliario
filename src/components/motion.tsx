"use client";

import { MotionConfig, motion } from "framer-motion";
import { Check } from "lucide-react";
import type { ReactNode } from "react";

const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  delay = 0,
  y = 12,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.35, delay, ease: LINEAR_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}

export function AnimatedCheck({ className = "h-4 w-4 shrink-0" }: { className?: string }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.span
        initial={{ scale: 0.55, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 460, damping: 24 }}
        className="inline-flex items-center justify-center"
      >
        <Check className={className} aria-hidden="true" />
      </motion.span>
    </MotionConfig>
  );
}
