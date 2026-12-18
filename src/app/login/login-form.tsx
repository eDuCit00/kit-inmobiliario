"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Field, Input } from "@/components/form";
import { PasswordField } from "@/components/password-field";
import { createClient } from "@/lib/supabase/client";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Correo o contraseña incorrectos.",
  email_not_confirmed: "Confirma tu correo antes de ingresar. Revisa tu bandeja de entrada.",
  user_already_exists: "Ya existe una cuenta con ese correo. Ingresa con tu contraseña.",
  weak_password: "Elige una contraseña más segura, de al menos 8 caracteres.",
  over_email_send_rate_limit: "Enviamos demasiados correos. Inténtalo en unos minutos.",
};

const MISMATCH = "Las contraseñas no coinciden.";

type Mode = "login" | "signup";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const signup = mode === "signup";
  const passwordsMatch = confirm !== "" && confirm === password;
  // Avisa en cuanto la confirmación se desvía, sin marcar error mientras se escribe un inicio correcto.
  const showMismatch =
    signup &&
    confirm !== "" &&
    !passwordsMatch &&
    (confirmTouched || confirm.length >= password.length || !password.startsWith(confirm));

  function switchMode(nextMode: Mode) {
    setMode(nextMode);
    setConfirm("");
    setConfirmTouched(false);
    setMessage("");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (signup && !passwordsMatch) {
      setConfirmTouched(true);
      return;
    }
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    setPending(true);
    setMessage("");
    setIsError(false);

    try {
      const { auth } = createClient();
      const { data, error } = signup
        ? await auth.signUp({
            email,
            password,
            options: {
              data: { full_name: String(form.get("full_name")).trim() },
              emailRedirectTo: `${window.location.origin}/auth/callback`,
            },
          })
        : await auth.signInWithPassword({ email, password });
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
          onClick={() => switchMode("login")}
          aria-pressed={!signup}
          className={`min-h-11 cursor-pointer rounded-lg text-sm font-semibold transition-colors ${
            !signup ? "bg-surface text-ink shadow-xs" : "text-stone hover:text-ink"
          }`}
        >
          Ingresar
        </button>
        <button
          type="button"
          onClick={() => switchMode("signup")}
          aria-pressed={signup}
          className={`min-h-11 cursor-pointer rounded-lg text-sm font-semibold transition-colors ${
            signup ? "bg-surface text-ink shadow-xs" : "text-stone hover:text-ink"
          }`}
        >
          Crear cuenta
        </button>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        {signup && (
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
        <PasswordField
          label="Contraseña"
          name="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          minLength={signup ? 8 : undefined}
          autoComplete={signup ? "new-password" : "current-password"}
          hint={signup ? "Mínimo 8 caracteres." : undefined}
        />
        {signup && (
          <PasswordField
            label="Confirmar contraseña"
            toggleSubject="la confirmación de contraseña"
            name="password_confirm"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            onBlur={() => setConfirmTouched(true)}
            required
            autoComplete="new-password"
            hint="Repite la contraseña para evitar errores al ingresar."
            error={showMismatch ? MISMATCH : undefined}
            success={passwordsMatch ? "Las contraseñas coinciden." : undefined}
          />
        )}

        <Button type="submit" disabled={pending || (signup && !passwordsMatch)} className="mt-1 w-full">
          {pending ? "Procesando..." : signup ? "Crear cuenta gratis" : "Ingresar a mi panel"}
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
