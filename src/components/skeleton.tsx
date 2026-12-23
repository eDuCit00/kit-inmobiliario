import { Sparkles } from "lucide-react";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`rounded-xl bg-sand/60 motion-safe:animate-pulse ${className}`} />;
}

export function AiCopySkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="mt-5 rounded-2xl border border-sand bg-paper p-5 sm:p-6"
    >
      <div className="flex items-center gap-2 text-xs font-semibold text-emerald">
        <Sparkles className="h-4 w-4 shrink-0 motion-safe:animate-pulse" aria-hidden="true" />
        <span>Redactando textos para WhatsApp, Portales y TikTok...</span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <Skeleton className="h-10 rounded-lg" />
        <Skeleton className="h-10 rounded-lg" />
        <Skeleton className="h-10 rounded-lg" />
      </div>

      <div className="mt-4 space-y-2.5 rounded-xl border border-sand/80 bg-surface p-4">
        <Skeleton className="h-3.5 w-3/4 rounded-md" />
        <Skeleton className="h-3.5 w-full rounded-md" />
        <Skeleton className="h-3.5 w-11/12 rounded-md" />
        <Skeleton className="h-3.5 w-2/3 rounded-md" />
        <Skeleton className="mt-3 h-3.5 w-5/6 rounded-md" />
        <Skeleton className="h-3.5 w-1/2 rounded-md" />
      </div>

      <p className="mt-3 text-xs text-stone">Esto suele tomar solo unos segundos.</p>
    </div>
  );
}
