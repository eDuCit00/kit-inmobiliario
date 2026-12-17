import type { ApiErrorBody, ApiErrorCode } from "../schemas";

/** Error de la API. `message` está en español y se puede mostrar al usuario. */
export class ApiRequestError extends Error {
  override name = "ApiRequestError";

  constructor(
    readonly code: ApiErrorCode,
    message: string,
    readonly details: { path: string; message: string }[] = [],
  ) {
    super(message);
  }
}

/** fetch a nuestra API: envía y recibe JSON y lanza ApiRequestError si la respuesta no es 2xx. */
export async function apiFetch<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const response = await fetch(path, {
    method: options.method ?? "GET",
    ...(options.body !== undefined && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(options.body),
    }),
  });
  if (response.status === 204) return undefined as T;

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = (body as ApiErrorBody | null)?.error;
    throw new ApiRequestError(
      error?.code ?? "INTERNAL_ERROR",
      error?.message ?? "Algo salió mal. Inténtalo de nuevo.",
      error?.details,
    );
  }
  return body as T;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiRequestError) {
    const first = error.details[0];
    return first ? `${error.message} (${first.path ? `${first.path}: ` : ""}${first.message})` : error.message;
  }
  return error instanceof Error ? error.message : "Algo salió mal. Inténtalo de nuevo.";
}
