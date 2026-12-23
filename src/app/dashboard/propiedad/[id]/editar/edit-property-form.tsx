"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, RefreshCw, Sparkles, Upload, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button, Field, Input, Select, Textarea } from "@/components/form";
import { Reveal } from "@/components/motion";
import { AiCopySkeleton } from "@/components/skeleton";
import { ActionToast } from "@/components/toast";
import { CopyButton, OPERATION_LABELS, PROPERTY_TYPE_LABELS } from "@/components/ui";
import { ApiRequestError, apiFetch, errorMessage } from "@/lib/client/api";
import { uploadPhotos } from "@/lib/client/upload-photos";
import {
  CURRENCIES,
  MAX_PHOTOS,
  OPERATIONS,
  PROPERTY_TYPES,
  type AiCopy,
  type Property,
} from "@/lib/schemas";

type CopyTab = "whatsapp" | "portal" | "tiktok_script";

const LINEAR_EASE = [0.22, 1, 0.36, 1] as const;
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald";

export function EditPropertyForm({ property }: { property: Property }) {
  const router = useRouter();
  const [photos, setPhotos] = useState<string[]>(property.photos);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  const [aiCopy, setAiCopy] = useState<AiCopy | null>(property.ai_copy);
  const [activeTab, setActiveTab] = useState<CopyTab>("whatsapp");
  const [generating, setGenerating] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVisible, setToastVisible] = useState(false);

  function showToast(text: string) {
    setToastMessage(text);
    setToastVisible(true);
    window.setTimeout(() => setToastVisible(false), 2600);
  }

  async function onUploadMore(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).filter((f) => f.size > 0);
    event.target.value = "";
    if (files.length === 0) return;

    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) {
      setIsError(true);
      setMessage(`Máximo ${MAX_PHOTOS} fotos por propiedad.`);
      return;
    }

    setUploading(true);
    setMessage("");
    setIsError(false);
    try {
      const urls = await uploadPhotos(files.slice(0, remaining), property.id);
      const nextPhotos = [...photos, ...urls];
      setPhotos(nextPhotos);
      await apiFetch(`/api/properties/${property.id}`, {
        method: "PATCH",
        body: { photos: nextPhotos },
      });
      setMessage("Fotos actualizadas.");
      showToast("Fotos actualizadas");
      router.refresh();
    } catch (error) {
      setIsError(true);
      if (error instanceof ApiRequestError && error.code === "STORAGE_NOT_CONFIGURED") {
        setMessage("La subida de fotos requiere configurar Cloudflare R2 (no disponible en modo demo).");
      } else {
        setMessage(errorMessage(error));
      }
    } finally {
      setUploading(false);
    }
  }

  function movePhoto(index: number, dir: -1 | 1) {
    const next = index + dir;
    if (next < 0 || next >= photos.length) return;
    setPhotos((prev) => {
      const copy = [...prev];
      const a = copy[index];
      const b = copy[next];
      if (!a || !b) return prev;
      copy[index] = b;
      copy[next] = a;
      return copy;
    });
  }

  function removePhoto(index: number) {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const optionalNumber = (name: string) => {
      const raw = String(form.get(name) ?? "").trim();
      return raw ? Number(raw) : null;
    };

    setSaving(true);
    setMessage("");
    setIsError(false);
    try {
      await apiFetch(`/api/properties/${property.id}`, {
        method: "PATCH",
        body: {
          title: String(form.get("title") ?? "").trim(),
          operation: form.get("operation"),
          property_type: form.get("property_type"),
          price: Number(form.get("price")),
          currency: form.get("currency"),
          district: String(form.get("district") ?? "").trim(),
          area_m2: optionalNumber("area_m2"),
          bedrooms: optionalNumber("bedrooms"),
          bathrooms: optionalNumber("bathrooms"),
          description_raw: String(form.get("description_raw") ?? "").trim() || null,
          photos,
          ai_copy: aiCopy,
        },
      });
      setMessage("Cambios guardados.");
      showToast("Cambios guardados");
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function onGenerateCopy() {
    setGenerating(true);
    setMessage("");
    setIsError(false);
    try {
      const { copy } = await apiFetch<{ copy: AiCopy }>("/api/generate-copy", {
        method: "POST",
        body: {
          title: property.title,
          operation: property.operation,
          property_type: property.property_type,
          price: property.price,
          currency: property.currency,
          district: property.district,
          area_m2: property.area_m2,
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          description_raw: property.description_raw,
        },
      });
      setAiCopy(copy);
      await apiFetch(`/api/properties/${property.id}`, {
        method: "PATCH",
        body: { ai_copy: copy },
      });
      setMessage("Textos IA generados y guardados.");
      showToast("Textos IA actualizados");
      router.refresh();
    } catch (error) {
      setIsError(true);
      setMessage(errorMessage(error));
    } finally {
      setGenerating(false);
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-6">
        <ActionToast message={toastMessage} visible={toastVisible} />

        <Reveal y={10}>
          <form
            onSubmit={onSubmit}
            className="flex flex-col gap-5 rounded-3xl border border-sand bg-surface p-5 shadow-2xs sm:p-7"
          >
            <h1 className="font-serif text-2xl font-semibold text-ink">Editar datos y fotos</h1>

            {/* Photos */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">
                  Fotografías ({photos.length} / {MAX_PHOTOS})
                </span>
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-sand bg-paper px-3.5 py-2 text-xs font-semibold text-ink transition-[background-color,border-color,transform] duration-150 hover:border-emerald/40 active:scale-[0.98]">
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald" aria-hidden="true" />
                  ) : (
                    <Upload className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                  )}
                  <span>{uploading ? "Subiendo..." : "Agregar fotos"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={onUploadMore}
                    disabled={uploading || photos.length >= MAX_PHOTOS}
                    className="sr-only"
                  />
                </label>
              </div>

              {photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {photos.map((src, index) => (
                    <div
                      key={`${src}-${index}`}
                      className="relative aspect-square overflow-hidden rounded-xl border border-sand bg-paper"
                    >
                      <Image src={src} alt={`Foto ${index + 1}`} fill sizes="160px" className="object-cover" />
                      {index === 0 && (
                        <span className="absolute top-1.5 left-1.5 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-on-accent">
                          Portada
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        aria-label={`Quitar foto ${index + 1}`}
                        className={`absolute top-1.5 right-1.5 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-scrim/75 text-on-accent transition-[background-color,transform] duration-150 hover:bg-danger active:scale-[0.94] ${FOCUS_RING}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <div className="absolute inset-x-1 bottom-1 flex justify-between gap-1">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => movePhoto(index, -1)}
                          aria-label="Mover a la izquierda"
                          className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink transition-transform duration-150 active:scale-[0.94] disabled:opacity-30 ${FOCUS_RING}`}
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === photos.length - 1}
                          onClick={() => movePhoto(index, 1)}
                          aria-label="Mover a la derecha"
                          className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink transition-transform duration-150 active:scale-[0.94] disabled:opacity-30 ${FOCUS_RING}`}
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Operación">
                <Select name="operation" defaultValue={property.operation}>
                  {OPERATIONS.map((value) => (
                    <option key={value} value={value}>
                      {OPERATION_LABELS[value]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Tipo de inmueble">
                <Select name="property_type" defaultValue={property.property_type}>
                  {PROPERTY_TYPES.map((value) => (
                    <option key={value} value={value}>
                      {PROPERTY_TYPE_LABELS[value]}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="Moneda">
                <Select name="currency" defaultValue={property.currency}>
                  {CURRENCIES.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Precio">
                  <Input
                    name="price"
                    type="number"
                    inputMode="decimal"
                    min="0.01"
                    step="0.01"
                    required
                    defaultValue={property.price}
                  />
                </Field>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Distrito">
                <Input name="district" required minLength={2} maxLength={80} defaultValue={property.district} />
              </Field>
              <Field label="Título">
                <Input name="title" required minLength={3} maxLength={120} defaultValue={property.title} />
              </Field>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Field label="Área (m²)">
                <Input
                  name="area_m2"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  defaultValue={property.area_m2 ?? ""}
                />
              </Field>
              <Field label="Dorm.">
                <Input
                  name="bedrooms"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="50"
                  defaultValue={property.bedrooms ?? ""}
                />
              </Field>
              <Field label="Baños">
                <Input
                  name="bathrooms"
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="50"
                  defaultValue={property.bathrooms ?? ""}
                />
              </Field>
            </div>

            <Field
              label="Descripción adicional (visible al público)"
              hint="Se muestra en la ficha pública si aún no generas textos con IA."
            >
              <Textarea
                name="description_raw"
                maxLength={4000}
                defaultValue={property.description_raw ?? ""}
                placeholder="Ej. Piso 5 con ascensor, cochera incluida, cerca al parque. No incluyas notas privadas ni comisiones."
              />
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand pt-4">
              <p
                role={isError ? "alert" : "status"}
                className={`text-sm font-medium ${isError ? "text-clay" : "text-emerald"}`}
              >
                {message}
              </p>
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Guardando...</span>
                  </>
                ) : (
                  "Guardar cambios"
                )}
              </Button>
            </div>
          </form>
        </Reveal>

        {/* AI Copy management */}
        <Reveal delay={0.06}>
          <section className="rounded-3xl border border-sand bg-surface p-5 shadow-2xs sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-emerald" aria-hidden="true" />
                <h2 className="font-serif text-xl font-semibold text-ink">Textos de venta con IA</h2>
              </div>
              <Button type="button" variant="secondary" disabled={generating} onClick={onGenerateCopy}>
                <RefreshCw className={`h-4 w-4 ${generating ? "animate-spin" : ""}`} aria-hidden="true" />
                <span>{aiCopy ? "Regenerar textos" : "Generar textos IA"}</span>
              </Button>
            </div>

            {generating ? (
              <AiCopySkeleton />
            ) : aiCopy ? (
              <div className="mt-5">
                <div role="tablist" className="grid grid-cols-3 gap-2 rounded-xl border border-sand bg-paper p-1">
                  {(
                    [
                      { key: "whatsapp", label: "WhatsApp" },
                      { key: "portal", label: "Portales" },
                      { key: "tiktok_script", label: "Guion TikTok" },
                    ] as const
                  ).map(({ key, label }) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === key}
                      onClick={() => setActiveTab(key)}
                      className={`min-h-11 cursor-pointer rounded-lg px-2 text-xs font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.98] sm:text-sm ${FOCUS_RING} ${
                        activeTab === key ? "bg-accent text-on-accent shadow-xs" : "text-stone hover:text-ink"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: LINEAR_EASE }}
                  >
                    <Textarea
                      className="mt-4"
                      rows={6}
                      value={aiCopy[activeTab]}
                      onChange={(event) => setAiCopy({ ...aiCopy, [activeTab]: event.target.value })}
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="mt-3 flex flex-wrap gap-2">
                  <CopyButton
                    text={aiCopy[activeTab]}
                    label="Copiar en 1 clic"
                    copiedLabel="¡Texto copiado!"
                    variant="primary"
                  />
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-stone">
                Aún no has generado textos con IA para esta propiedad. Pulsa &ldquo;Generar textos IA&rdquo; para
                crearlos en segundos.
              </p>
            )}
          </section>
        </Reveal>
      </div>
    </MotionConfig>
  );
}
