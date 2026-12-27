import { z } from "zod";

/** Esquemas y tipos compartidos por la API y el navegador. Contrato: SPEC.md, sección 5. */

export const OPERATIONS = ["venta", "alquiler"] as const;
export const PROPERTY_TYPES = ["departamento", "casa", "oficina", "local", "terreno", "otro"] as const;
export const CURRENCIES = ["USD", "PEN"] as const;
export const STATUSES = ["active", "sold"] as const;
export const IMAGE_TYPES = ["image/webp", "image/jpeg"] as const;

export const MAX_PHOTOS = 10;
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const FREE_ACTIVE_LIMIT = 2;

export const PLANS = ["free", "pro"] as const;
export type Plan = (typeof PLANS)[number];

/** Generaciones de IA permitidas cada 24 horas. Debe coincidir con supabase/migrations/002_ai_rate_limit.sql. */
export const AI_DAILY_LIMITS: Record<Plan, number> = { free: 5, pro: 50 };

/**
 * Flyers con IA: solo Pro, por mes calendario (hora de Lima). Cada generación produce 3 opciones.
 * Debe coincidir con supabase/migrations/003_ai_flyers.sql.
 */
export const AI_FLYER_MONTHLY_LIMIT = 15;

export const aiCopySchema = z.strictObject({
  whatsapp: z.string().trim().min(1).max(5000),
  portal: z.string().trim().min(1).max(5000),
  tiktok_script: z.string().trim().min(1).max(5000),
  // Opcional: los textos guardados antes de esta función no lo tienen.
  hashtags: z.array(z.string().regex(/^#[\p{L}\p{N}_]{2,60}$/u)).max(12).optional(),
});

// Sin valores por defecto: si los tuviera, un PATCH parcial borraría fotos y textos.
const propertyFields = z.strictObject({
  title: z.string().trim().min(3).max(120),
  operation: z.enum(OPERATIONS),
  property_type: z.enum(PROPERTY_TYPES),
  price: z.number().min(0.01).max(999_999_999_999),
  currency: z.enum(CURRENCIES),
  district: z.string().trim().min(2).max(80),
  area_m2: z.number().min(0.01).max(99_999_999).nullable(),
  bedrooms: z.number().int().min(0).max(50).nullable(),
  bathrooms: z.number().int().min(0).max(50).nullable(),
  description_raw: z.string().trim().max(4000).nullable(),
  photos: z.array(z.url({ protocol: /^https?$/ }).max(2048)).max(MAX_PHOTOS),
  ai_copy: aiCopySchema.nullable(),
  status: z.enum(STATUSES),
});

export const createPropertySchema = propertyFields.extend({
  area_m2: propertyFields.shape.area_m2.default(null),
  bedrooms: propertyFields.shape.bedrooms.default(null),
  bathrooms: propertyFields.shape.bathrooms.default(null),
  description_raw: propertyFields.shape.description_raw.default(null),
  photos: propertyFields.shape.photos.default([]),
  ai_copy: propertyFields.shape.ai_copy.default(null),
  status: propertyFields.shape.status.default("active"),
});

const notEmpty = (value: object) => Object.keys(value).length > 0;
const NOT_EMPTY_MESSAGE = "Envía al menos un campo";

export const updatePropertySchema = propertyFields.partial().refine(notEmpty, NOT_EMPTY_MESSAGE);

export const listPropertiesQuerySchema = z.object({ status: z.enum(STATUSES).optional() });

export const updateAgentSchema = z
  .strictObject({
    full_name: z.string().trim().min(2).max(120),
    whatsapp_number: z
      .string()
      .transform((value) => value.replace(/[\s()-]/g, ""))
      .pipe(z.string().regex(/^\+[1-9]\d{7,14}$/, "Incluye el código de país, por ejemplo +51 987 654 321")),
    agency_name: z
      .string()
      .trim()
      .max(120)
      .transform((value) => value || null)
      .nullable(),
    avatar_url: z.url({ protocol: /^https?$/ }).max(2048).nullable(),
  })
  .partial()
  .refine(notEmpty, NOT_EMPTY_MESSAGE);

export const uploadUrlSchema = z.strictObject({
  property_id: z.uuid().optional(),
  // El máximo de fotos se comprueba aparte para responder PHOTO_LIMIT_REACHED.
  files: z
    .array(
      z.strictObject({
        content_type: z.enum(IMAGE_TYPES),
        size: z.number().int().min(1).max(MAX_UPLOAD_BYTES),
      }),
    )
    .min(1),
});

export const generateCopySchema = propertyFields
  .pick({
    title: true,
    operation: true,
    property_type: true,
    price: true,
    currency: true,
    district: true,
    area_m2: true,
    bedrooms: true,
    bathrooms: true,
    description_raw: true,
    photos: true,
  })
  .partial({ title: true, area_m2: true, bedrooms: true, bathrooms: true, description_raw: true, photos: true });

export const generateFlyersSchema = z.strictObject({
  property_id: z.uuid(),
  format: z.enum(["story", "post"]),
});

export type AiCopy = z.infer<typeof aiCopySchema>;
export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;
export type UpdateAgentInput = z.infer<typeof updateAgentSchema>;
export type UploadUrlInput = z.infer<typeof uploadUrlSchema>;
export type GenerateCopyInput = z.infer<typeof generateCopySchema>;
export type GenerateFlyersInput = z.infer<typeof generateFlyersSchema>;
export type PropertyStatus = (typeof STATUSES)[number];

export type PublicAgent = {
  id: string;
  full_name: string;
  slug: string;
  whatsapp_number: string | null;
  agency_name: string | null;
  avatar_url: string | null;
};

export type Agent = PublicAgent & { plan: Plan; created_at: string };

export type Property = CreatePropertyInput & {
  id: string;
  agent_id: string;
  slug: string;
  created_at: string;
};

export type SignedUpload = {
  upload_url: string;
  public_url: string;
  headers: { "Content-Type": string };
  expires_in: number;
};

export const API_ERROR_CODES = [
  "VALIDATION_ERROR",
  "PHOTO_LIMIT_REACHED",
  "UNAUTHENTICATED",
  "PLAN_LIMIT_REACHED",
  "PRO_REQUIRED",
  "NOT_FOUND",
  "AI_RATE_LIMITED",
  "AI_RATE_LIMIT_REACHED",
  "AI_FLYER_LIMIT_REACHED",
  "INTERNAL_ERROR",
  "AI_FAILED",
  "AI_NOT_CONFIGURED",
  "STORAGE_NOT_CONFIGURED",
  "CONFIG_MISSING",
  "AI_TIMEOUT",
] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export type ApiErrorBody = {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: { path: string; message: string }[];
  };
};
