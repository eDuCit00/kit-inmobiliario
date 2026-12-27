import "server-only";
import { randomUUID } from "node:crypto";
import { AI_DAILY_LIMITS, AI_FLYER_MONTHLY_LIMIT, type Agent, type Property, type PublicAgent } from "../../schemas";
import { ApiError } from "../errors";
import { SlugTakenError, type AgentRepo, type PublicRepo } from "../repo";
import { DEMO_AGENT, DEMO_PROPERTIES } from "./data";

type Usage = { id: string; at: number };
type State = { agent: Agent; properties: Property[]; aiCopyUsage: Usage[]; aiFlyerUsage: Usage[] };

const DAY_MS = 24 * 60 * 60 * 1000;

/** "2026-12" en hora de Lima, como en 003_ai_flyers.sql. */
const limaMonth = (at: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima", year: "numeric", month: "2-digit" }).format(at);

// En globalThis para que páginas y endpoints compartan datos y sobrevivan a la recarga en caliente.
const holder = globalThis as typeof globalThis & { __kitDemo?: State };

function state(): State {
  holder.__kitDemo ??= structuredClone({
    agent: DEMO_AGENT,
    properties: DEMO_PROPERTIES,
    aiCopyUsage: [],
    aiFlyerUsage: [],
  });
  // Un estado creado por una versión anterior durante la recarga en caliente no trae estos campos.
  holder.__kitDemo.aiCopyUsage ??= [];
  holder.__kitDemo.aiFlyerUsage ??= [];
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
  async reserveAiCopy() {
    const current = state();
    const since = Date.now() - DAY_MS;
    current.aiCopyUsage = current.aiCopyUsage.filter((usage) => usage.at > since);
    if (current.aiCopyUsage.length >= AI_DAILY_LIMITS[current.agent.plan]) {
      return { reserved: false, plan: current.agent.plan };
    }
    const id = randomUUID();
    current.aiCopyUsage.push({ id, at: Date.now() });
    return { reserved: true, id };
  },
  async releaseAiCopy(id) {
    const current = state();
    current.aiCopyUsage = current.aiCopyUsage.filter((usage) => usage.id !== id);
  },
  async countAiFlyers() {
    const month = limaMonth(Date.now());
    return state().aiFlyerUsage.filter((usage) => limaMonth(usage.at) === month).length;
  },
  async reserveAiFlyer() {
    const current = state();
    if (current.agent.plan !== "pro") throw new ApiError("PRO_REQUIRED");
    if ((await demoAgentRepo.countAiFlyers()) >= AI_FLYER_MONTHLY_LIMIT) throw new ApiError("AI_FLYER_LIMIT_REACHED");
    const id = randomUUID();
    current.aiFlyerUsage.push({ id, at: Date.now() });
    return id;
  },
  async releaseAiFlyer(id) {
    const current = state();
    current.aiFlyerUsage = current.aiFlyerUsage.filter((usage) => usage.id !== id);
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
