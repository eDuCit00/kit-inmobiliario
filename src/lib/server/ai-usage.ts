import "server-only";
import { AI_DAILY_LIMITS, type Plan } from "../schemas";
import type { Session } from "./auth";
import { ApiError } from "./errors";

const LIMIT_MESSAGES: Record<Plan, string> = {
  free: `Alcanzaste tu límite diario de ${AI_DAILY_LIMITS.free} generaciones en el plan gratis. Vuelve mañana o mejora a Pro.`,
  pro: `Alcanzaste tu límite diario de ${AI_DAILY_LIMITS.pro} generaciones en el plan Pro. Vuelve mañana.`,
};

/**
 * Ejecuta `generate` solo si el agente tiene cupo en las últimas 24 horas.
 * El cupo se reserva antes (para que las peticiones simultáneas no lo superen) y se devuelve si
 * `generate` falla: solo cuentan las generaciones exitosas.
 */
export async function withAiCopyQuota<T>(session: Session, generate: () => Promise<T>): Promise<T> {
  const reservation = await session.repo.reserveAiCopy();
  if (!reservation.reserved) {
    throw new ApiError(
      "AI_RATE_LIMIT_REACHED",
      undefined,
      reservation.plan ? LIMIT_MESSAGES[reservation.plan] : undefined,
    );
  }

  try {
    return await generate();
  } catch (error) {
    // Si tampoco se puede liberar, el cupo vuelve solo a las 24 horas. El error original manda.
    await session.repo.releaseAiCopy(reservation.id).catch((releaseError: unknown) => {
      console.error("[generate-copy] no se pudo devolver el cupo de una generación fallida", releaseError);
    });
    throw error;
  }
}
