import "server-only";
import type {
  Agent,
  CreatePropertyInput,
  Plan,
  Property,
  PropertyStatus,
  PublicAgent,
  UpdateAgentInput,
  UpdatePropertyInput,
} from "../schemas";

/** El slug generado ya existe; quien llama debe reintentar con otro. */
export class SlugTakenError extends Error {
  override name = "SlugTakenError";
}

/** Resultado de pedir un cupo de IA. Sin cupo, `plan` sirve para el mensaje (null si no se pudo saber). */
export type AiCopyReservation = { reserved: true; id: string } | { reserved: false; plan: Plan | null };

/** Datos del agente con sesión. Toda operación queda limitada a sus propias filas. */
export interface AgentRepo {
  getAgent(): Promise<Agent | null>;
  updateAgent(patch: UpdateAgentInput): Promise<Agent | null>;
  listProperties(status?: PropertyStatus): Promise<Property[]>;
  getProperty(id: string): Promise<Property | null>;
  countActive(): Promise<number>;
  insertProperty(input: CreatePropertyInput & { slug: string }): Promise<Property>;
  updateProperty(id: string, patch: UpdatePropertyInput): Promise<Property | null>;
  deleteProperty(id: string): Promise<boolean>;
  /** Reserva una generación de IA si queda cupo en las últimas 24 horas. */
  reserveAiCopy(): Promise<AiCopyReservation>;
  /** Devuelve el cupo de una generación que falló. */
  releaseAiCopy(id: string): Promise<void>;
  /** Generaciones de flyers con IA usadas en el mes actual. */
  countAiFlyers(): Promise<number>;
  /** Reserva una generación de flyers. Lanza PRO_REQUIRED o AI_FLYER_LIMIT_REACHED. Devuelve el id. */
  reserveAiFlyer(): Promise<string>;
  /** Devuelve el cupo de una generación de flyers que falló. */
  releaseAiFlyer(id: string): Promise<void>;
}

/** Lo que ve cualquier visitante: solo propiedades activas. */
export interface PublicRepo {
  getProperty(slug: string): Promise<{ property: Property; agent: PublicAgent } | null>;
  getCatalog(slug: string): Promise<{ agent: PublicAgent; properties: Property[] } | null>;
}
