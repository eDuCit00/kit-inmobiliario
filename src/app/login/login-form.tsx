"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Field, Input } from "@/components/form";
import { PasswordField } from "@/components/password-field";
import { ActionToast } from "@/components/toast";
import { createClient } from "@/lib/supabase/client";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Correo o contraseña incorrectos.",
  email_not_confirmed: "Confirma tu correo antes de ingresar. Revisa tu bandeja de entrada.",
  user_already_exists: "Ya existe una cuenta con ese correo. Ingresa con tu contraseña.",
  weak_password: "Elige una contraseña más segura, de al menos 8 caracteres.",
  over_email_send_rate_limit: "Enviamos demasiados correos. Inténtalo en unos minutos.",
};

const MISMATCH = "Las contraseñas no coinciden.";
const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;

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
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);

  const signup = mode === "signup";
  const passwordsMatch = confirm !== "" && confirm === password;
  // Avisa en cuanto la confirmación se desvía, sin marcar error mientras se escribe un inicio correcto.
  const showMismatch =
    signup &&
    confirm !== "" &&
    !passwordsMatch &&
    (confirmTouched || confirm.length >= password.length || !password.startsWith(confirm));

  function showToast(text: string) {
    setToastMessage(text);
    setToastVisible(true);
    window.setTimeout(() => setToastVisible(false), 3200);
  }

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
        showToast("Correo de confirmación enviado");
      }
    } catch {
      setIsError(true);
      setMessage("No hay conexión con el servicio. Inténtalo de nuevo.");
    }
    setPending(false);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-5">
        <ActionToast message={toastMessage} visible={toastVisible} />

        <div role="tablist" aria-label="Modo de acceso" className="grid grid-cols-2 rounded-xl border border-sand bg-paper p-1">
          <button
            type="button"
            role="tab"
            aria-selected={!signup}
            onClick={() => switchMode("login")}
            className={`min-h-11 cursor-pointer rounded-lg text-sm font-semibold transition-[background-color,color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98] ${
              !signup ? "bg-surface text-ink shadow-xs" : "text-stone hover:text-ink"
            }`}
          >
            Ingresar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={signup}
            onClick={() => switchMode("signup")}
            className={`min-h-11 cursor-pointer rounded-lg text-sm font-semibold transition-[background-color,color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98] ${
              signup ? "bg-surface text-ink shadow-xs" : "text-stone hover:text-ink"
            }`}
          >
            Crear cuenta
          </button>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {signup && (
              <motion.div
                key="signup-name"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: LINEAR_EASE }}
              >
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
              </motion.div>
            )}
          </AnimatePresence>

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

          <AnimatePresence initial={false}>
            {signup && (
              <motion.div
                key="signup-confirm"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: LINEAR_EASE }}
              >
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
              </motion.div>
            )}
          </AnimatePresence>

          <Button type="submit" disabled={pending || (signup && !passwordsMatch)} className="group mt-1 w-full">
            {pending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Procesando...</span>
              </>
            ) : (
              <>
                <span>{signup ? "Crear cuenta gratis" : "Ingresar a mi panel"}</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </>
            )}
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
    </MotionConfig>
  );
}
