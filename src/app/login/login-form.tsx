"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Field, Input } from "@/components/form";
import { createClient } from "@/lib/supabase/client";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Correo o contraseña incorrectos.",
  email_not_confirmed: "Confirma tu correo antes de ingresar. Revisa tu bandeja de entrada.",
  user_already_exists: "Ya existe una cuenta con ese correo. Ingresa con tu contraseña.",
  weak_password: "Elige una contraseña más segura, de al menos 8 caracteres.",
  over_email_send_rate_limit: "Enviamos demasiados correos. Inténtalo en unos minutos.",
};

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setPending(true);
    setMessage("");
    setIsError(false);

    try {
      const { auth } = createClient();
      const { data, error } =
        mode === "login"
          ? await auth.signInWithPassword({ email, password })
          : await auth.signUp({
              email,
              password,
              options: {
                data: { full_name: String(form.get("full_name")).trim() },
                emailRedirectTo: `${window.location.origin}/auth/callback`,
              },
            });
      if (error) {
        setIsError(true);
        setMessage(MESSAGES[error.code ?? ""] ?? "No pudimos completar la solicitud. Inténtalo de nuevo.");
      } else if (data.session) {
        router.replace(next);
        router.refresh();
        return;
      } else {
        setMessage("Te enviamos un correo para confirmar tu cuenta.");
      }
    } catch {
      setIsError(true);
      setMessage("No hay conexión con el servicio. Inténtalo de nuevo.");
    }
    setPending(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 rounded-xl border border-sand bg-paper p-1">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setMessage("");
          }}
          className={`min-h-11 cursor-pointer rounded-lg text-sm font-semibold transition-colors ${
            mode === "login" ? "bg-white text-ink shadow-xs" : "text-stone hover:text-ink"
          }`}
        >
          Ingresar
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("signup");
            setMessage("");
          }}
          className={`min-h-11 cursor-pointer rounded-lg text-sm font-semibold transition-colors ${
            mode === "signup" ? "bg-white text-ink shadow-xs" : "text-stone hover:text-ink"
          }`}
        >
          Crear cuenta
        </button>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        {mode === "signup" && (
          <Field label="Nombre completo">
            <Input
              name="full_name"
              placeholder="Ej. Sofía Mendoza"
              required
              minLength={2}
              maxLength={120}
              autoComplete="name"
            />
          </Field>
        )}
        <Field label="Correo electrónico">
          <Input name="email" type="email" placeholder="tu@inmobiliaria.com" required autoComplete="email" />
        </Field>
        <Field label="Contraseña" hint={mode === "signup" ? "Mínimo 8 caracteres." : undefined}>
          <Input
            name="password"
            type="password"
            required
            minLength={mode === "signup" ? 8 : undefined}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
          />
        </Field>

        <Button type="submit" disabled={pending} className="mt-1 w-full">
          {pending ? "Procesando..." : mode === "login" ? "Ingresar a mi panel" : "Crear cuenta gratis"}
        </Button>

        {message && (
          <p
            role={isError ? "alert" : "status"}
            className={`rounded-xl px-3.5 py-2.5 text-sm ${
              isError
                ? "border border-clay/30 bg-clay/5 text-clay"
                : "border border-emerald/25 bg-emerald-soft text-emerald"
            }`}
          >
            {message}
          </p>
        )}
      </form>
    </div>
  );
}
