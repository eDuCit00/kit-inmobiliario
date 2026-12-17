import type { ComponentProps, ReactNode } from "react";

// Controles mínimos de la Fase 1. Antigravity puede reemplazarlos.
const control = "min-h-11 w-full border border-stone bg-white px-3 py-2";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm">{label}</span>
      {children}
      {hint && <span className="text-xs text-stone">{hint}</span>}
    </label>
  );
}

export const Input = (props: ComponentProps<"input">) => <input className={control} {...props} />;
export const Select = (props: ComponentProps<"select">) => <select className={control} {...props} />;
export const Textarea = (props: ComponentProps<"textarea">) => <textarea className={control} rows={4} {...props} />;
export const Button = (props: ComponentProps<"button">) => (
  <button className="min-h-11 bg-ink px-4 py-2 text-paper disabled:opacity-50" {...props} />
);
