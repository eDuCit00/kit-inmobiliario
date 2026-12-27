import "server-only";
import { unstable_rethrow } from "next/navigation";
import { NextResponse } from "next/server";
import { z } from "zod";
import { AI_FLYER_MONTHLY_LIMIT, type ApiErrorBody, type ApiErrorCode } from "../schemas";

z.config(z.locales.es());

const DEFAULTS: Record<ApiErrorCode, { status: number; message: string }> = {
  VALIDATION_ERROR: { status: 400, message: "Revisa los datos enviados." },
  PHOTO_LIMIT_REACHED: { status: 400, message: "Cada propiedad admite un máximo de 10 fotos." },
  UNAUTHENTICATED: { status: 401, message: "Inicia sesión para continuar." },
  PLAN_LIMIT_REACHED: {
    status: 403,
    message: "Tu plan gratuito permite 2 propiedades activas. Marca una como vendida o pasa a Pro.",
  },
  PRO_REQUIRED: { status: 403, message: "Los flyers con IA son exclusivos del Plan Pro." },
  NOT_FOUND: { status: 404, message: "No encontramos lo que buscas." },
  AI_RATE_LIMITED: { status: 429, message: "Hay mucha demanda en este momento. Inténtalo en un minuto." },
  AI_RATE_LIMIT_REACHED: { status: 429, message: "Alcanzaste tu límite diario de generaciones." },
  AI_FLYER_LIMIT_REACHED: {
    status: 429,
    message: `Usaste tus ${AI_FLYER_MONTHLY_LIMIT} generaciones de flyers con IA de este mes. Se renuevan el día 1.`,
  },
  INTERNAL_ERROR: { status: 500, message: "Algo salió mal. Inténtalo de nuevo." },
  AI_FAILED: { status: 502, message: "No pudimos generar los textos. Inténtalo de nuevo." },
  AI_NOT_CONFIGURED: { status: 503, message: "El generador de textos no está configurado." },
  STORAGE_NOT_CONFIGURED: { status: 503, message: "La subida de fotos no está configurada." },
  CONFIG_MISSING: { status: 503, message: "El servicio no está configurado." },
  AI_TIMEOUT: { status: 504, message: "La generación tardó demasiado. Inténtalo de nuevo." },
};

type Details = NonNullable<ApiErrorBody["error"]["details"]>;

export class ApiError extends Error {
  override name = "ApiError";
  readonly status: number;

  constructor(
    readonly code: ApiErrorCode,
    readonly details?: Details,
    /** Sustituye al mensaje por defecto del código. */
    message?: string,
  ) {
    super(message ?? DEFAULTS[code].message);
    this.status = DEFAULTS[code].status;
  }
}

export function validationError(error: z.ZodError): ApiError {
  return new ApiError(
    "VALIDATION_ERROR",
    error.issues.map((issue) => ({ path: issue.path.map(String).join("."), message: issue.message })),
  );
}

export function parseInput<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) throw validationError(result.error);
  return result.data;
}

export async function readJson<T>(request: Request, schema: z.ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new ApiError("VALIDATION_ERROR", [{ path: "", message: "El cuerpo no es un JSON válido" }]);
  }
  return parseInput(schema, body);
}

/** Envuelve un endpoint: cualquier error sale con el formato de SPEC.md y sin detalles internos. */
export function apiRoute<Args extends unknown[]>(
  handler: (request: Request, ...args: Args) => Promise<Response>,
): (request: Request, ...args: Args) => Promise<Response> {
  return async (request, ...args) => {
    try {
      return await handler(request, ...args);
    } catch (error) {
      unstable_rethrow(error);
      const apiError = error instanceof ApiError ? error : new ApiError("INTERNAL_ERROR");
      if (apiError !== error) console.error("[api]", request.method, new URL(request.url).pathname, error);
      const body: ApiErrorBody = {
        error: {
          code: apiError.code,
          message: apiError.message,
          ...(apiError.details && { details: apiError.details }),
        },
      };
      return NextResponse.json(body, { status: apiError.status });
    }
  };
}
