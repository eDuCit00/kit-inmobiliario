"use client";

import { Moon, Sun } from "lucide-react";
import { useLayoutEffect, useSyncExternalStore } from "react";
import {
  applyTheme,
  currentTheme,
  readStoredTheme,
  resolveTheme,
  saveTheme,
  subscribeSystemTheme,
  subscribeTheme,
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
} from "@/lib/theme";

/**
 * Script de tema para <head>. En el servidor sale como JavaScript y corre antes de pintar; en el
 * cliente se marca text/plain para que React no avise por renderizar un <script>
 * (guía de Next 16 "Preventing flash before hydration").
 */
export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
    />
  );
}

/** Mantiene el tema al día: cambios del sistema, otras pestañas y el remontaje de Strict Mode. */
export function ThemeSync() {
  useLayoutEffect(() => {
    // En desarrollo, Strict Mode remonta <html> y borra data-theme. En producción no cambia nada.
    applyTheme(resolveTheme());

    const unsubscribeSystem = subscribeSystemTheme(() => {
      if (readStoredTheme() === null) applyTheme(resolveTheme());
    });
    function onStorage(event: StorageEvent) {
      if (event.key === THEME_STORAGE_KEY || event.key === null) applyTheme(resolveTheme());
    }
    window.addEventListener("storage", onStorage);

    return () => {
      unsubscribeSystem();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return null;
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  // null en el servidor y durante la hidratación: los íconos dependen solo del CSS, así no parpadean.
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, () => null);
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => saveTheme(currentTheme() === "dark" ? "light" : "dark")}
      aria-label="Modo oscuro"
      aria-pressed={theme === null ? undefined : isDark}
      title={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      className={`inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-sand bg-surface text-stone transition-[background-color,border-color,color,transform] duration-150 hover:border-emerald/40 hover:text-ink active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-emerald/40 focus-visible:outline-none ${className}`}
    >
      <Moon className="h-[18px] w-[18px] dark:hidden" aria-hidden="true" />
      <Sun className="hidden h-[18px] w-[18px] dark:block" aria-hidden="true" />
    </button>
  );
}
