import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { aiCopySchema, CURRENCIES, OPERATIONS, PLANS, PROPERTY_TYPES, STATUSES } from "../schemas";
import type { Agent, Property, PublicAgent } from "../schemas";
import { ApiError } from "./errors";
import { SlugTakenError, type AgentRepo, type PublicRepo } from "./repo";

const publicAgentRow = z.object({
  id: z.string(),
  full_name: z.string(),
  slug: z.string(),
  whatsapp_number: z.string().nullable(),
  agency_name: z.string().nullable(),
  avatar_url: z.string().nullable(),
}) satisfies z.ZodType<PublicAgent>;

const agentRow = publicAgentRow.extend({
  plan: z.enum(PLANS),
  created_at: z.string(),
}) satisfies z.ZodType<Agent>;

const propertyRow = z.object({
  id: z.string(),
  agent_id: z.string(),
  slug: z.string(),
  title: z.string(),
  operation: z.enum(OPERATIONS),
  property_type: z.enum(PROPERTY_TYPES),
  price: z.coerce.number(),
  currency: z.enum(CURRENCIES),
  district: z.string(),
  area_m2: z.coerce.number().nullable(),
  bedrooms: z.number().nullable(),
  bathrooms: z.number().nullable(),
  description_raw: z.string().nullable(),
  photos: z.array(z.string()),
  // Una escritura directa en la base podría dejar otra forma; no debe tumbar la página.
  ai_copy: aiCopySchema.nullable().catch(null),
  status: z.enum(STATUSES),
  created_at: z.string(),
});

const toProperty = (row: unknown): Property => propertyRow.parse(row);

// `plan` no es legible para anónimos: hay que pedir columnas explícitas.
const PUBLIC_AGENT_COLUMNS = Object.keys(publicAgentRow.shape).join(", ");

type DbError = { code?: string; message: string };

function fail(error: DbError): never {
  for (const code of ["PLAN_LIMIT_REACHED", "PRO_REQUIRED", "AI_FLYER_LIMIT_REACHED"] as const) {
    if (error.message === code) throw new ApiError(code);
  }
  throw new Error(`Supabase ${error.code ?? ""}: ${error.message}`);
}

export function supabaseAgentRepo(db: SupabaseClient, agentId: string): AgentRepo {
  return {
    async getAgent() {
      const { data, error } = await db.from("agents").select("*").eq("id", agentId).maybeSingle();
      if (error) fail(error);
      return data && agentRow.parse(data);
    },
    async updateAgent(patch) {
      const { data, error } = await db.from("agents").update(patch).eq("id", agentId).select("*").maybeSingle();
      if (error) fail(error);
      return data && agentRow.parse(data);
    },
    async listProperties(status) {
      let query = db.from("properties").select("*").eq("agent_id", agentId);
      if (status) query = query.eq("status", status);
      const { data, error } = await query.order("created_at", { ascending: false });
      if (error) fail(error);
      return data.map(toProperty);
    },
    async getProperty(id) {
      const { data, error } = await db
        .from("properties")
        .select("*")
        .eq("id", id)
        .eq("agent_id", agentId)
        .maybeSingle();
      if (error) fail(error);
      return data && toProperty(data);
    },
    async countActive() {
      const { count, error } = await db
        .from("properties")
        .select("id", { count: "exact", head: true })
        .eq("agent_id", agentId)
        .eq("status", "active");
      if (error) fail(error);
      return count ?? 0;
    },
    async insertProperty(input) {
      const { data, error } = await db
        .from("properties")
        .insert({ ...input, agent_id: agentId })
        .select("*")
        .single();
      if (error?.code === "23505") throw new SlugTakenError();
      if (error) fail(error);
      return toProperty(data);
    },
    async updateProperty(id, patch) {
      const { data, error } = await db
        .from("properties")
        .update(patch)
        .eq("id", id)
        .eq("agent_id", agentId)
        .select("*")
        .maybeSingle();
      if (error) fail(error);
      return data && toProperty(data);
    },
    async deleteProperty(id) {
      const { data, error } = await db
        .from("properties")
        .delete()
        .eq("id", id)
        .eq("agent_id", agentId)
        .select("id");
      if (error) fail(error);
      return data.length > 0;
    },
    async reserveAiCopy() {
      const { data, error } = await db.rpc("reserve_ai_copy_usage");
      if (error?.message === "AI_RATE_LIMIT_REACHED") {
        // La función manda el plan en DETAIL; PostgREST lo expone como `details`.
        return { reserved: false, plan: z.enum(PLANS).nullable().catch(null).parse(error.details) };
      }
      if (error) fail(error);
      return { reserved: true, id: z.string().parse(data) };
    },
    async releaseAiCopy(id) {
      const { error } = await db.rpc("release_ai_copy_usage", { p_id: id });
      if (error) fail(error);
    },
    async countAiFlyers() {
      const { data, error } = await db.rpc("get_ai_flyer_usage");
      if (error) fail(error);
      return z.number().parse(data);
    },
    async reserveAiFlyer() {
      const { data, error } = await db.rpc("reserve_ai_flyer_usage");
      if (error) fail(error);
      return z.string().parse(data);
    },
    async releaseAiFlyer(id) {
      const { error } = await db.rpc("release_ai_flyer_usage", { p_id: id });
      if (error) fail(error);
    },
  };
}

export function supabasePublicRepo(db: SupabaseClient): PublicRepo {
  async function findAgent(column: "id" | "slug", value: string): Promise<PublicAgent | null> {
    const { data, error } = await db.from("agents").select(PUBLIC_AGENT_COLUMNS).eq(column, value).maybeSingle();
    if (error) fail(error);
    return data && publicAgentRow.parse(data);
  }

  return {
    async getProperty(slug) {
      const { data, error } = await db
        .from("properties")
        .select("*")
        .eq("slug", slug)
        .eq("status", "active")
        .maybeSingle();
      if (error) fail(error);
      if (!data) return null;
      const property = toProperty(data);
      const agent = await findAgent("id", property.agent_id);
      return agent && { property, agent };
    },
    async getCatalog(slug) {
      const agent = await findAgent("slug", slug);
      if (!agent) return null;
      const { data, error } = await db
        .from("properties")
        .select("*")
        .eq("agent_id", agent.id)
        .eq("status", "active")
        .order("created_at", { ascending: false });
      if (error) fail(error);
      return { agent, properties: data.map(toProperty) };
    },
  };
}
