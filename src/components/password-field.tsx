"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type ComponentProps } from "react";
import { Input } from "./form";
import { AnimatedCheck } from "./motion";

type PasswordFieldProps = Omit<ComponentProps<"input">, "type" | "id"> & {
  label: string;
  /** Qué muestra u oculta el botón del ojo, para su nombre accesible. */
  toggleSubject?: string;
  hint?: string;
  error?: string;
  success?: string;
};

/**
 * Campo de contraseña con botón para mostrarla u ocultarla. No usa <Field>: un <label> no puede
 * contener el botón además del campo, así que la etiqueta se asocia con htmlFor.
 */
export function PasswordField({
  label,
  toggleSubject = "contraseña",
  hint,
  error,
  success,
  ...props
}: PasswordFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const [visible, setVisible] = useState(false);
  const message = error ?? success ?? hint;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <Input
          {...props}
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className="pr-12"
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={`${visible ? "Ocultar" : "Mostrar"} ${toggleSubject}`}
          aria-controls={id}
          className="absolute inset-y-0 right-0 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-r-xl text-stone transition-[color,transform] duration-150 hover:text-ink active:scale-[0.95] focus-visible:ring-2 focus-visible:ring-emerald/40 focus-visible:outline-none"
        >
          {visible ? (
            <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
          ) : (
            <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
          )}
        </button>
      </div>
      {error ? (
        <span id={messageId} role="alert" className="text-xs font-medium text-clay">
          {error}
        </span>
      ) : success ? (
        <span id={messageId} className="inline-flex items-center gap-1 text-xs font-medium text-emerald">
          <AnimatedCheck className="h-3.5 w-3.5 shrink-0" />
          {success}
        </span>
      ) : (
        hint && (
          <span id={messageId} className="text-xs text-stone">
            {hint}
          </span>
        )
      )}
    </div>
  );
}
