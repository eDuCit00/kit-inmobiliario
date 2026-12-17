import "server-only";
import { randomUUID } from "node:crypto";
import type { Agent, Property, PublicAgent } from "../../schemas";
import { SlugTakenError, type AgentRepo, type PublicRepo } from "../repo";
import { DEMO_AGENT, DEMO_PROPERTIES } from "./data";

type State = { agent: Agent; properties: Property[] };

// En globalThis para que páginas y endpoints compartan datos y sobrevivan a la recarga en caliente.
const holder = globalThis as typeof globalThis & { __kitDemo?: State };

function state(): State {
  holder.__kitDemo ??= structuredClone({ agent: DEMO_AGENT, properties: DEMO_PROPERTIES });
  return holder.__kitDemo;
}

export function resetDemo(): void {
  delete holder.__kitDemo;
}

const newestFirst = (a: Property, b: Property) => Date.parse(b.created_at) - Date.parse(a.created_at);

export const demoAgentRepo: AgentRepo = {
  async getAgent() {
    return structuredClone(state().agent);
  },
  async updateAgent(patch) {
    return structuredClone(Object.assign(state().agent, patch));
  },
  async listProperties(status) {
    const rows = state().properties.filter((p) => !status || p.status === status);
    return structuredClone(rows.sort(newestFirst));
  },
  async getProperty(id) {
    return structuredClone(state().properties.find((p) => p.id === id) ?? null);
  },
  async countActive() {
    return state().properties.filter((p) => p.status === "active").length;
  },
  async insertProperty(input) {
    const { agent, properties } = state();
    if (properties.some((p) => p.slug === input.slug)) throw new SlugTakenError();
    const property: Property = {
      ...input,
      id: randomUUID(),
      agent_id: agent.id,
      created_at: new Date().toISOString(),
    };
    properties.push(property);
    return structuredClone(property);
  },
  async updateProperty(id, patch) {
    const property = state().properties.find((p) => p.id === id);
    return property ? structuredClone(Object.assign(property, patch)) : null;
  },
  async deleteProperty(id) {
    const { properties } = state();
    const index = properties.findIndex((p) => p.id === id);
    if (index < 0) return false;
    properties.splice(index, 1);
    return true;
  },
};

function publicAgent(): PublicAgent {
  const { id, full_name, slug, whatsapp_number, agency_name, avatar_url } = state().agent;
  return { id, full_name, slug, whatsapp_number, agency_name, avatar_url };
}

export const demoPublicRepo: PublicRepo = {
  async getProperty(slug) {
    const property = state().properties.find((p) => p.slug === slug && p.status === "active");
    return property ? { property: structuredClone(property), agent: publicAgent() } : null;
  },
  async getCatalog(slug) {
    if (slug !== state().agent.slug) return null;
    return { agent: publicAgent(), properties: await demoAgentRepo.listProperties("active") };
  },
};
