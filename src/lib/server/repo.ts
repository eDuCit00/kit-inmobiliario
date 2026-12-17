import "server-only";
import type {
  Agent,
  CreatePropertyInput,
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
}

/** Lo que ve cualquier visitante: solo propiedades activas. */
export interface PublicRepo {
  getProperty(slug: string): Promise<{ property: Property; agent: PublicAgent } | null>;
  getCatalog(slug: string): Promise<{ agent: PublicAgent; properties: Property[] } | null>;
}
