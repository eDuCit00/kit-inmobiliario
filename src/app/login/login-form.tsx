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

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setPending(true);
    setMessage("");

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
        setMessage(MESSAGES[error.code ?? ""] ?? "No pudimos completar la solicitud. Inténtalo de nuevo.");
      } else if (data.session) {
        router.replace(next);
        router.refresh();
        return;
      } else {
        setMessage("Te enviamos un correo para confirmar tu cuenta.");
      }
    } catch {
      setMessage("No hay conexión con el servicio. Inténtalo de nuevo.");
    }
    setPending(false);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {mode === "signup" && (
        <Field label="Nombre completo">
          <Input name="full_name" required minLength={2} maxLength={120} autoComplete="name" />
        </Field>
      )}
      <Field label="Correo">
        <Input name="email" type="email" required autoComplete="email" />
      </Field>
      <Field label="Contraseña">
        <Input
          name="password"
          type="password"
          required
          minLength={mode === "signup" ? 8 : undefined}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
        />
      </Field>
      <Button type="submit" disabled={pending}>
        {mode === "login" ? "Ingresar" : "Crear cuenta"}
      </Button>
      <p role="status">{message}</p>
      <button
        type="button"
        className="min-h-11 underline"
        onClick={() => {
          setMode(mode === "login" ? "signup" : "login");
          setMessage("");
        }}
      >
        {mode === "login" ? "No tengo cuenta" : "Ya tengo cuenta"}
      </button>
    </form>
  );
}
