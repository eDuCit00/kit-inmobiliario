"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Field, Input, Select, Textarea } from "@/components/form";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { uploadPhotos } from "@/lib/client/upload-photos";
import { CURRENCIES, MAX_PHOTOS, OPERATIONS, PROPERTY_TYPES } from "@/lib/schemas";

export function NewPropertyForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const optionalNumber = (name: string) => (form.get(name) ? Number(form.get(name)) : null);
    const files = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length > MAX_PHOTOS) {
      setMessage(`Elige un máximo de ${MAX_PHOTOS} fotos.`);
      return;
    }

    setPending(true);
    setMessage("Guardando…");
    try {
      const photos = await uploadPhotos(files);
      await apiFetch("/api/properties", {
        method: "POST",
        body: {
          title: form.get("title"),
          operation: form.get("operation"),
          property_type: form.get("property_type"),
          price: Number(form.get("price")),
          currency: form.get("currency"),
          district: form.get("district"),
          area_m2: optionalNumber("area_m2"),
          bedrooms: optionalNumber("bedrooms"),
          bathrooms: optionalNumber("bathrooms"),
          description_raw: form.get("description_raw") || null,
          photos,
        },
      });
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setMessage(errorMessage(error));
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Título">
        <Input name="title" required minLength={3} maxLength={120} />
      </Field>
      <Field label="Operación">
        <Select name="operation">
          {OPERATIONS.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </Select>
      </Field>
      <Field label="Tipo">
        <Select name="property_type">
          {PROPERTY_TYPES.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </Select>
      </Field>
      <Field label="Moneda">
        <Select name="currency">
          {CURRENCIES.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </Select>
      </Field>
      <Field label="Precio">
        <Input name="price" type="number" inputMode="decimal" min="0.01" step="0.01" required />
      </Field>
      <Field label="Distrito">
        <Input name="district" required minLength={2} maxLength={80} />
      </Field>
      <Field label="Área en m² (opcional)">
        <Input name="area_m2" type="number" inputMode="decimal" min="0.01" step="0.01" />
      </Field>
      <Field label="Dormitorios (opcional)">
        <Input name="bedrooms" type="number" inputMode="numeric" min="0" max="50" />
      </Field>
      <Field label="Baños (opcional)">
        <Input name="bathrooms" type="number" inputMode="numeric" min="0" max="50" />
      </Field>
      <Field label="Descripción (opcional)" hint="Será visible en la ficha pública.">
        <Textarea name="description_raw" maxLength={4000} />
      </Field>
      <Field label={`Fotos (máximo ${MAX_PHOTOS})`}>
        <Input name="photos" type="file" accept="image/*" multiple />
      </Field>
      <Button type="submit" disabled={pending}>
        Publicar propiedad
      </Button>
      <p role="status">{message}</p>
    </form>
  );
}
