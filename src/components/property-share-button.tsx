"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";
import { AnimatedCheck } from "./motion";
import { ActionToast } from "./toast";

export function PropertyShareButton({ title, district }: { title: string; district: string }) {
  const [shared, setShared] = useState(false);

  async function onShare() {
    let url = window.location.href;
    try {
      const parsed = new URL(url);
      parsed.searchParams.delete("demo");
      url = parsed.toString();
    } catch {
      // Fall back to current location
    }
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title,
          text: `${title} · ${district}`,
          url,
        });
        return;
      } catch {
        // User cancelled or share failed; fall through to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = url;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setShared(true);
    window.setTimeout(() => setShared(false), 2000);
  }

  return (
    <>
      <button
        type="button"
        onClick={onShare}
        aria-label={shared ? "Enlace copiado" : "Compartir ficha"}
        className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-sand bg-surface px-3 py-2 text-xs font-semibold text-ink transition-[background-color,border-color,color,transform] duration-150 hover:border-emerald/40 hover:text-emerald active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald sm:px-3.5 sm:text-sm"
      >
        {shared ? (
          <>
            <AnimatedCheck className="h-4 w-4 shrink-0 text-emerald" />
            <span>Copiado</span>
          </>
        ) : (
          <>
            <Share2 className="h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
            <span className="hidden sm:inline">Compartir</span>
          </>
        )}
      </button>
      <ActionToast message="Enlace de la ficha copiado" visible={shared} />
    </>
  );
}
