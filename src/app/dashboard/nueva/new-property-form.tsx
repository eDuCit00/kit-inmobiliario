"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  MessageCircle,
  RefreshCw,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button, Field, Input, Select, Textarea } from "@/components/form";
import { CopyButton, OPERATION_LABELS, PlanLimitModal, PROPERTY_TYPE_LABELS, useOrigin } from "@/components/ui";
import { ApiRequestError, apiFetch, errorMessage } from "@/lib/client/api";
import { uploadPhotos } from "@/lib/client/upload-photos";
import { PRO_UPGRADE_WHATSAPP_URL } from "@/lib/plans";
import {
  CURRENCIES,
  MAX_PHOTOS,
  OPERATIONS,
  PROPERTY_TYPES,
  type AiCopy,
  type Property,
} from "@/lib/schemas";

type LocalPhoto = {
  id: string;
  file: File;
  previewUrl: string;
};

type CopyTab = "whatsapp" | "portal" | "tiktok_script";

const COPY_TABS: { key: CopyTab; label: string }[] = [
  { key: "whatsapp", label: "WhatsApp" },
  { key: "portal", label: "Portales" },
  { key: "tiktok_script", label: "Guion TikTok" },
];

export function NewPropertyForm() {
  const [step, setStep] = useState<1 | 2>(1);

  // Step 1 state
  const [operation, setOperation] = useState<Property["operation"]>("venta");
  const [currency, setCurrency] = useState<Property["currency"]>("USD");
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);
  const [pending, setPending] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorText, setErrorText] = useState("");
  const [storageWarning, setStorageWarning] = useState(false);
  const [planLimitOpen, setPlanLimitOpen] = useState(false);

  // Step 2 state
  const [createdProperty, setCreatedProperty] = useState<Property | null>(null);
  const [aiCopy, setAiCopy] = useState<AiCopy | null>(null);
  const [activeTab, setActiveTab] = useState<CopyTab>("whatsapp");
  const [generatingCopy, setGeneratingCopy] = useState(false);
  const [copyError, setCopyError] = useState("");
  const [copyRateLimited, setCopyRateLimited] = useState(false);
  const origin = useOrigin();

  const photosRef = useRef<LocalPhoto[]>([]);
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      for (const item of photosRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  function onSelectFiles(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []).filter((f) => f.size > 0);
    event.target.value = "";
    if (selected.length === 0) return;

    setStorageWarning(false);
    setErrorText("");

    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) {
      setErrorText(`Ya alcanzaste el máximo de ${MAX_PHOTOS} fotos.`);
      return;
    }

    const accepted = selected.slice(0, remaining);
    if (selected.length > remaining) {
      setErrorText(`Solo se agregaron ${remaining} fotos (máximo ${MAX_PHOTOS}).`);
    }

    const added: LocalPhoto[] = accepted.map((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setPhotos((prev) => [...prev, ...added]);
  }

  function removePhoto(id: string) {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  }

  function movePhoto(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= photos.length) return;
    setPhotos((prev) => {
      const copy = [...prev];
      const current = copy[index];
      const target = copy[nextIndex];
      if (!current || !target) return prev;
      copy[index] = target;
      copy[nextIndex] = current;
      return copy;
    });
  }

  const generateAndSaveCopy = useCallback(async (property: Property) => {
    setGeneratingCopy(true);
    setCopyError("");
    setCopyRateLimited(false);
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
    } catch (error) {
      setCopyRateLimited(error instanceof ApiRequestError && error.code === "AI_RATE_LIMITED");
      setCopyError(errorMessage(error));
    } finally {
      setGeneratingCopy(false);
    }
  }, []);

  async function submitProperty(form: FormData, skipPhotos = false) {
    const optionalNumber = (name: string) => {
      const raw = String(form.get(name) ?? "").trim();
      return raw ? Number(raw) : null;
    };

    setPending(true);
    setErrorText("");
    setStorageWarning(false);

    try {
      let uploadedUrls: string[] = [];
      if (!skipPhotos && photos.length > 0) {
        setStatusMessage(`Comprimiendo y subiendo ${photos.length} foto(s)...`);
        try {
          uploadedUrls = await uploadPhotos(photos.map((p) => p.file));
        } catch (uploadError) {
          if (uploadError instanceof ApiRequestError && uploadError.code === "STORAGE_NOT_CONFIGURED") {
            setStorageWarning(true);
            setPending(false);
            setStatusMessage("");
            return;
          }
          throw uploadError;
        }
      }

      setStatusMessage("Publicando tu ficha web...");
      const { property } = await apiFetch<{ property: Property }>("/api/properties", {
        method: "POST",
        body: {
          title: String(form.get("title") ?? "").trim(),
          operation,
          property_type: form.get("property_type"),
          price: Number(form.get("price")),
          currency,
          district: String(form.get("district") ?? "").trim(),
          area_m2: optionalNumber("area_m2"),
          bedrooms: optionalNumber("bedrooms"),
          bathrooms: optionalNumber("bathrooms"),
          description_raw: String(form.get("description_raw") ?? "").trim() || null,
          photos: uploadedUrls,
        },
      });

      setCreatedProperty(property);
      setStep(2);
      setPending(false);
      setStatusMessage("");
      void generateAndSaveCopy(property);
    } catch (error) {
      setPending(false);
      setStatusMessage("");
      if (error instanceof ApiRequestError && error.code === "PLAN_LIMIT_REACHED") {
        setPlanLimitOpen(true);
      } else {
        setErrorText(errorMessage(error));
      }
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await submitProperty(form, false);
  }

  const publicUrl = createdProperty
    ? origin
      ? `${origin}/p/${createdProperty.slug}`
      : `/p/${createdProperty.slug}`
    : "";

  return (
    <>
      {/* 2-step progress header */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        <div
          className={`flex items-center gap-3 rounded-2xl border p-3.5 ${
            step === 1 ? "border-emerald bg-surface" : "border-sand bg-emerald-soft/60"
          }`}
        >
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              step === 1 ? "bg-accent text-on-accent" : "bg-accent text-on-accent"
            }`}
          >
            {step === 2 ? <Check className="h-4 w-4" /> : "1"}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-emerald uppercase">Paso 1</p>
            <p className="truncate text-sm font-semibold text-ink">Fotos y datos</p>
          </div>
        </div>

        <div
          className={`flex items-center gap-3 rounded-2xl border p-3.5 ${
            step === 2 ? "border-emerald bg-surface" : "border-sand bg-surface/60"
          }`}
        >
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              step === 2 ? "bg-accent text-on-accent" : "bg-sand text-stone"
            }`}
          >
            2
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-stone uppercase">Paso 2</p>
            <p className="truncate text-sm font-semibold text-ink">Textos IA y compartir</p>
          </div>
        </div>
      </div>

      {step === 1 ? (
        <form id="new-property-form" onSubmit={onSubmit} className="flex flex-col gap-6 rounded-3xl border border-sand bg-surface p-5 sm:p-7">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Sube tus fotos y datos clave
            </h1>
            <p className="mt-1 text-sm text-stone">
              En menos de 30 segundos tendrás tu ficha web lista y textos generados con IA.
            </p>
          </div>

          {/* Photos uploader */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">
                Fotografías ({photos.length} / {MAX_PHOTOS})
              </span>
              <span className="text-xs text-stone">La primera será la portada</span>
            </div>

            <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sand bg-paper px-4 py-5 text-center transition-colors hover:border-emerald/50 hover:bg-emerald-soft/40">
              <Upload className="h-6 w-6 text-emerald" aria-hidden="true" />
              <span className="text-sm font-semibold text-ink">Toca para seleccionar fotos de tu galería</span>
              <span className="text-xs text-stone">Se comprimen automáticamente a WebP en tu celular</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={onSelectFiles}
                disabled={pending || photos.length >= MAX_PHOTOS}
                className="sr-only"
              />
            </label>

            {photos.length > 0 && (
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {photos.map((item, index) => (
                  <div
                    key={item.id}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-sand bg-paper"
                  >
                    <Image
                      src={item.previewUrl}
                      alt={`Foto ${index + 1}`}
                      fill
                      unoptimized
                      sizes="160px"
                      className="object-cover"
                    />
                    {index === 0 && (
                      <span className="absolute top-1.5 left-1.5 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-on-accent">
                        Portada
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removePhoto(item.id)}
                      aria-label={`Quitar foto ${index + 1}`}
                      className="absolute top-1.5 right-1.5 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-scrim/75 text-on-accent hover:bg-danger"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <div className="absolute inset-x-1 bottom-1 flex justify-between gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => movePhoto(index, -1)}
                        aria-label="Mover a la izquierda"
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink disabled:opacity-30"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === photos.length - 1}
                        onClick={() => movePhoto(index, 1)}
                        aria-label="Mover a la derecha"
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-surface/90 text-ink disabled:opacity-30"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {storageWarning && (
              <div className="rounded-2xl border border-emerald/30 bg-emerald-soft/70 p-4 text-sm text-ink">
                <p className="font-semibold">Almacenamiento de fotos no configurado en este entorno demo.</p>
                <p className="mt-1 text-stone">
                  Puedes publicar la propiedad sin fotos ahora mismo para probar el Paso 2 (textos IA y ficha web).
                </p>
                <Button
                  type="button"
                  variant="primary"
                  className="mt-3"
                  onClick={() => {
                    const formEl = document.getElementById("new-property-form") as HTMLFormElement | null;
                    if (formEl) void submitProperty(new FormData(formEl), true);
                  }}
                >
                  Continuar sin fotos
                </Button>
              </div>
            )}
          </div>

          {/* Operation & Property Type */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-ink">Operación</span>
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-sand bg-paper p-1">
                {OPERATIONS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setOperation(value)}
                    className={`min-h-11 cursor-pointer rounded-lg text-sm font-semibold transition-colors ${
                      operation === value ? "bg-accent text-on-accent" : "text-stone hover:text-ink"
                    }`}
                  >
                    {OPERATION_LABELS[value]}
                  </button>
                ))}
              </div>
            </div>

            <Field label="Tipo de inmueble">
              <Select name="property_type" defaultValue="departamento">
                {PROPERTY_TYPES.map((value) => (
                  <option key={value} value={value}>
                    {PROPERTY_TYPE_LABELS[value]}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          {/* Price & Currency */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="flex flex-col gap-1.5 sm:col-span-4">
              <span className="text-sm font-medium text-ink">Moneda</span>
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-sand bg-paper p-1">
                {CURRENCIES.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setCurrency(value)}
                    className={`min-h-11 cursor-pointer rounded-lg text-sm font-semibold transition-colors ${
                      currency === value ? "bg-accent text-on-accent" : "text-stone hover:text-ink"
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-8">
              <Field label={operation === "alquiler" ? "Precio mensual" : "Precio de venta"}>
                <Input
                  name="price"
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  placeholder={currency === "USD" ? "Ej. 245000" : "Ej. 628000"}
                  required
                />
              </Field>
            </div>
          </div>

          {/* Title & District */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Distrito">
              <Input name="district" placeholder="Ej. Miraflores" required minLength={2} maxLength={80} />
            </Field>
            <Field label="Título breve">
              <Input
                name="title"
                placeholder="Ej. Departamento luminoso cerca del malecón"
                required
                minLength={3}
                maxLength={120}
              />
            </Field>
          </div>

          {/* Compact 3-col specs */}
          <div className="grid grid-cols-3 gap-3">
            <Field label="Área (m²)">
              <Input name="area_m2" type="number" inputMode="decimal" min="0.01" step="0.01" placeholder="92" />
            </Field>
            <Field label="Dorm.">
              <Input name="bedrooms" type="number" inputMode="numeric" min="0" max="50" placeholder="2" />
            </Field>
            <Field label="Baños">
              <Input name="bathrooms" type="number" inputMode="numeric" min="0" max="50" placeholder="2" />
            </Field>
          </div>

          {/* Public description */}
          <Field
            label="Descripción adicional (visible al público)"
            hint="Se mostrará en la ficha pública si aún no generas textos con IA y ayuda a la IA a redactar mejor."
          >
            <Textarea
              name="description_raw"
              maxLength={4000}
              placeholder="Ej. Piso 5 con ascensor, cochera incluida, cerca al parque. No incluyas notas privadas ni comisiones."
            />
          </Field>

          {errorText && (
            <p role="alert" className="rounded-xl border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-clay">
              {errorText}
            </p>
          )}

          <div className="flex flex-col gap-3 border-t border-sand pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p role="status" className="text-sm font-medium text-emerald">
              {statusMessage}
            </p>
            <Button type="submit" disabled={pending} className="w-full sm:w-auto">
              {pending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Publicando...
                </>
              ) : (
                <>
                  Publicar y generar textos IA
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </form>
      ) : (
        /* Paso 2: Textos IA + Link listo + CTA Flyers */
        createdProperty && (
          <div className="flex flex-col gap-6">
            {/* Success & Share Link Card */}
            <div className="rounded-3xl border border-emerald/25 bg-surface p-5 sm:p-7">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent">
                  <Check className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold tracking-widest text-emerald uppercase">¡Ficha publicada!</p>
                  <h1 className="mt-0.5 font-serif text-2xl font-semibold text-ink">{createdProperty.title}</h1>
                  <p className="mt-1 truncate text-sm text-stone">{publicUrl}</p>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <CopyButton
                  text={publicUrl}
                  label="Copiar link de la ficha"
                  copiedLabel="¡Link copiado!"
                  variant="primary"
                  className="flex-1"
                />
                <Link
                  href={`/p/${createdProperty.slug}`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-sand bg-paper px-4 py-2.5 text-sm font-semibold text-ink hover:border-emerald/40"
                >
                  Ver ficha pública
                  <ExternalLink className="h-4 w-4 text-emerald" aria-hidden="true" />
                </Link>
                <Link
                  href={`/dashboard/propiedad/${createdProperty.id}/flyers`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-accent bg-emerald-soft px-4 py-2.5 text-sm font-semibold text-emerald hover:bg-accent hover:text-on-accent"
                >
                  <ImageIcon className="h-4 w-4" aria-hidden="true" />
                  Generar flyers
                </Link>
              </div>
            </div>

            {/* AI Copy Tabs */}
            <div className="rounded-3xl border border-sand bg-surface p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-emerald" aria-hidden="true" />
                  <h2 className="font-serif text-xl font-semibold text-ink">Tus 3 textos listos para publicar</h2>
                </div>
                <button
                  type="button"
                  disabled={generatingCopy}
                  onClick={() => void generateAndSaveCopy(createdProperty)}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-sand bg-paper px-3.5 py-2 text-xs font-semibold text-ink hover:border-emerald/40 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${generatingCopy ? "animate-spin" : ""}`} aria-hidden="true" />
                  Regenerar
                </button>
              </div>

              {generatingCopy ? (
                <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-2xl border border-sand bg-paper px-6 py-12 text-center">
                  <Loader2 className="h-7 w-7 animate-spin text-emerald" aria-hidden="true" />
                  <p className="text-sm font-semibold text-ink">Redactando textos para WhatsApp, Portales y TikTok...</p>
                  <p className="text-xs text-stone">Esto suele tomar solo unos segundos.</p>
                </div>
              ) : copyError ? (
                <div className="mt-5 rounded-2xl border border-clay/30 bg-clay/5 p-4 text-sm text-clay">
                  <p>{copyError}</p>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {copyRateLimited && (
                      <a
                        href={PRO_UPGRADE_WHATSAPP_URL}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
                      >
                        <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Mejorar a Pro (50 IA/día)
                      </a>
                    )}
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => void generateAndSaveCopy(createdProperty)}
                    >
                      Reintentar generación
                    </Button>
                  </div>
                </div>
              ) : aiCopy ? (
                <div className="mt-5">
                  <div role="tablist" className="grid grid-cols-3 gap-2 rounded-xl border border-sand bg-paper p-1">
                    {COPY_TABS.map(({ key, label }) => (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === key}
                        onClick={() => setActiveTab(key)}
                        className={`min-h-11 cursor-pointer rounded-lg px-2 text-xs font-semibold transition-colors sm:text-sm ${
                          activeTab === key ? "bg-accent text-on-accent" : "text-stone hover:text-ink"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 rounded-2xl border border-sand bg-paper p-4 sm:p-5">
                    <p className="text-sm leading-relaxed whitespace-pre-line text-ink">{aiCopy[activeTab]}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <CopyButton
                      text={aiCopy[activeTab]}
                      label="Copiar en 1 clic"
                      copiedLabel="¡Copiado!"
                      variant="primary"
                      className="w-full sm:w-auto"
                    />
                    <Link
                      href="/dashboard"
                      className="inline-flex min-h-11 items-center text-sm font-semibold text-stone hover:text-ink"
                    >
                      Ir a mi panel
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )
      )}

      <PlanLimitModal open={planLimitOpen} onClose={() => setPlanLimitOpen(false)} />
    </>
  );
}
