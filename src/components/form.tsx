import type { ComponentProps, ReactNode } from "react";

const control =
  "min-h-11 w-full rounded-xl border border-sand bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-stone/70 transition-colors focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/15 aria-invalid:border-clay aria-invalid:focus:border-clay aria-invalid:focus:ring-clay/15 disabled:cursor-not-allowed disabled:opacity-60";

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
      {error ? (
        <span className="text-xs font-medium text-clay" role="alert">
          {error}
        </span>
      ) : (
        hint && <span className="text-xs text-stone">{hint}</span>
      )}
    </label>
  );
}

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={`${control} ${className}`} {...props} />;
}

export function Select({ className = "", ...props }: ComponentProps<"select">) {
  return <select className={`${control} ${className}`} {...props} />;
}

export function Textarea({ className = "", rows = 4, ...props }: ComponentProps<"textarea">) {
  return <textarea className={`${control} resize-y ${className}`} rows={rows} {...props} />;
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover border border-accent",
  secondary: "bg-surface text-ink hover:bg-paper border border-sand",
  ghost: "bg-transparent text-ink hover:bg-sand/40 border border-transparent",
  danger: "bg-danger text-on-accent hover:bg-danger/90 border border-danger",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return (
    <button
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald/40 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
