"use client";

import { Camera, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button, Field, Input } from "@/components/form";
import { ActionToast } from "@/components/toast";
import { AgentAvatar } from "@/components/ui";
import { ApiRequestError, apiFetch, errorMessage } from "@/lib/client/api";
import { uploadPhotos } from "@/lib/client/upload-photos";
import type { Agent } from "@/lib/schemas";

export function ProfileForm({ agent }: { agent: Agent }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [avatarPending, setAvatarPending] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(agent.avatar_url);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);

  function showToast(text: string) {
    setToastMessage(text);
    setToastVisible(true);
    window.setTimeout(() => setToastVisible(false), 2600);
  }

  async function onAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setAvatarPending(true);
    setMessage("");
    setIsError(false);
    try {
      const [uploadedUrl] = await uploadPhotos([file]);
      if (!uploadedUrl) throw new Error("No pudimos subir la foto.");
      await apiFetch("/api/agent", {
        method: "PATCH",
        body: { avatar_url: uploadedUrl },
      });
      setAvatarUrl(uploadedUrl);
      setMessage("Foto de perfil actualizada.");
      showToast("Foto de perfil actualizada");
      router.refresh();
    } catch (error) {
      setIsError(true);
      if (error instanceof ApiRequestError && error.code === "STORAGE_NOT_CONFIGURED") {
        setMessage("La subida de fotos requiere configurar Cloudflare R2 (no disponible en modo demo).");
      } else {
        setMessage(errorMessage(error));
      }
    } finally {
      setAvatarPending(false);
    }
  }

  async function onRemoveAvatar() {
    setAvatarPending(true);
    setMessage("");
    setIsError(false);
    try {
      await apiFetch("/api/agent", {
        method: "PATCH",
        body: { avatar_url: null },
      });
      setAvatarUrl(null);
      setMessage("Foto de perfil eliminada.");
      showToast("Foto de perfil eliminada");
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(errorMessage(error));
    } finally {
      setAvatarPending(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    setIsError(false);
    try {
      await apiFetch("/api/agent", {
        method: "PATCH",
        body: {
          full_name: form.get("full_name"),
          whatsapp_number: form.get("whatsapp_number"),
          agency_name: form.get("agency_name"),
        },
      });
      setMessage("Perfil guardado correctamente.");
      showToast("Perfil guardado");
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <ActionToast message={toastMessage} visible={toastVisible} />

      <div className="flex flex-wrap items-center gap-4 border-b border-sand pb-5">
        <div aria-busy={avatarPending} className={avatarPending ? "opacity-60 transition-opacity" : ""}>
          <AgentAvatar name={agent.full_name} avatarUrl={avatarUrl} size="lg" />
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-ink">Foto de perfil</p>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-sand bg-surface px-3.5 py-2 text-sm font-semibold text-ink transition-[background-color,border-color,transform] duration-150 hover:border-emerald/40 hover:bg-paper active:scale-[0.98]">
              {avatarPending ? (
                <Loader2 className="h-4 w-4 animate-spin text-emerald" aria-hidden="true" />
              ) : (
                <Camera className="h-4 w-4 text-emerald" aria-hidden="true" />
              )}
              <span>{avatarPending ? "Subiendo..." : avatarUrl ? "Cambiar foto" : "Subir foto"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={onAvatarChange}
                disabled={avatarPending}
                className="sr-only"
              />
            </label>
            {avatarUrl && (
              <button
                type="button"
                onClick={onRemoveAvatar}
                disabled={avatarPending}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-sand bg-surface px-3 py-2 text-sm font-medium text-stone transition-[border-color,color,transform] duration-150 hover:border-clay/40 hover:text-clay focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Quitar
              </button>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nombre completo">
          <Input name="full_name" required minLength={2} maxLength={120} defaultValue={agent.full_name} />
        </Field>
        <Field label="WhatsApp" hint="Con código de país. Ejemplo: +51 987 654 321">
          <Input name="whatsapp_number" type="tel" required defaultValue={agent.whatsapp_number ?? ""} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Inmobiliaria o marca personal (opcional)">
            <Input name="agency_name" maxLength={120} defaultValue={agent.agency_name ?? ""} />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button type="submit" disabled={pending}>
            {pending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Guardando...</span>
              </>
            ) : (
              "Guardar perfil"
            )}
          </Button>
          {message && (
            <p
              role={isError ? "alert" : "status"}
              className={`text-sm font-medium ${isError ? "text-clay" : "text-emerald"}`}
            >
              {message}
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
