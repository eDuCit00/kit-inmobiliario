"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Loader2, RefreshCw, Sparkles, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Button, Field, Input, Select, Textarea } from "@/components/form";
import { HashtagsBlock } from "@/components/hashtags-block";
import { Reveal } from "@/components/motion";
import { PhotoGrid, PhotoUploadNotice } from "@/components/photo-picker";
import { AiCopySkeleton } from "@/components/skeleton";
import { ActionToast } from "@/components/toast";
import { CopyButton, OPERATION_LABELS, PROPERTY_TYPE_LABELS } from "@/components/ui";
import { apiFetch, errorMessage } from "@/lib/client/api";
import { usePhotoUploader } from "@/lib/client/photo-uploader";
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
  const { uploader, photos, uploading, failed, storageMissing, urls, label: uploadLabel } = usePhotoUploader(
    property.photos,
  );
  const hasNewPhotos = urls.some((url) => !property.photos.includes(url));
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

  function onAddPhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).filter((f) => f.size > 0);
    event.target.value = "";
    if (files.length === 0) return;

    const added = uploader.add(files);
    const overflow = added < files.length;
    setIsError(overflow);
    setMessage(overflow ? `Solo se agregaron ${added} fotos (máximo ${MAX_PHOTOS} por propiedad).` : "");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading > 0) return;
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
          photos: urls,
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
          photos: property.photos,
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
                  <Upload className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                  <span>Agregar fotos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={onAddPhotos}
                    disabled={saving || photos.length >= MAX_PHOTOS}
                    className="sr-only"
                  />
                </label>
              </div>

              <PhotoGrid photos={photos} uploader={uploader} />
              <PhotoUploadNotice failed={failed} storageMissing={storageMissing} />
              {hasNewPhotos && uploading === 0 && (
                <p className="text-xs text-stone">Fotos listas. Guarda los cambios para verlas en tu ficha.</p>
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
              <Button type="submit" disabled={saving || uploading > 0}>
                {uploading > 0 ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span className="tabular-nums">{uploadLabel}</span>
                  </>
                ) : saving ? (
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
                      rows={10}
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
                <HashtagsBlock hashtags={aiCopy.hashtags} />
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
