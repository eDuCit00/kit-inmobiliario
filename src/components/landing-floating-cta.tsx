"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandMark } from "./brand-logo";

const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;

export function LandingFloatingCta() {
  const [pastHero, setPastHero] = useState(false);
  const [atPricing, setAtPricing] = useState(false);

  useEffect(() => {
    const heroSentinel = document.getElementById("hero-sentinel");
    const pricingSection = document.getElementById("planes");
    if (!heroSentinel) return;

    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setPastHero(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 },
    );
    heroObserver.observe(heroSentinel);

    let pricingObserver: IntersectionObserver | null = null;
    if (pricingSection) {
      pricingObserver = new IntersectionObserver(
        ([entry]) => {
          if (!entry) return;
          setAtPricing(entry.isIntersecting);
        },
        { threshold: 0.12 },
      );
      pricingObserver.observe(pricingSection);
    }

    return () => {
      heroObserver.disconnect();
      pricingObserver?.disconnect();
    };
  }, []);

  const visible = pastHero && !atPricing;

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: LINEAR_EASE }}
            className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6"
          >
            <Link
              href="/login"
              className="group inline-flex min-h-12 items-center gap-2.5 rounded-full border border-emerald/25 bg-accent px-5 py-3 text-sm font-semibold text-on-accent shadow-xl shadow-emerald/25 transition-[background-color,transform] duration-150 hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98]"
            >
              <BrandMark className="h-4 w-4 text-on-accent" />
              <span>Crear cuenta gratis</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
