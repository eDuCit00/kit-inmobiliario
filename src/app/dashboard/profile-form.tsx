"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Field, Input } from "@/components/form";
import { apiFetch, errorMessage } from "@/lib/client/api";
import type { Agent } from "@/lib/schemas";

export function ProfileForm({ agent }: { agent: Agent }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      await apiFetch("/api/agent", {
        method: "PATCH",
        body: {
          full_name: form.get("full_name"),
          whatsapp_number: form.get("whatsapp_number"),
          agency_name: form.get("agency_name"),
        },
      });
      setMessage("Perfil guardado.");
      router.refresh();
    } catch (error) {
      setMessage(errorMessage(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Nombre completo">
        <Input name="full_name" required minLength={2} maxLength={120} defaultValue={agent.full_name} />
      </Field>
      <Field label="WhatsApp" hint="Con código de país. Ejemplo: +51 987 654 321">
        <Input name="whatsapp_number" type="tel" required defaultValue={agent.whatsapp_number ?? ""} />
      </Field>
      <Field label="Inmobiliaria (opcional)">
        <Input name="agency_name" maxLength={120} defaultValue={agent.agency_name ?? ""} />
      </Field>
      <Button type="submit" disabled={pending}>
        Guardar perfil
      </Button>
      <p role="status">{message}</p>
    </form>
  );
}
