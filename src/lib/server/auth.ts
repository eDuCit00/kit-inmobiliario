import "server-only";
import { redirect } from "next/navigation";
import { getBackend } from "../supabase/config";
import { createClient } from "../supabase/server";
import { DEMO_AGENT } from "./demo/data";
import { demoAgentRepo } from "./demo/store";
import { ApiError } from "./errors";
import type { AgentRepo } from "./repo";
import { supabaseAgentRepo } from "./repo-supabase";

export type Session = { agentId: string; repo: AgentRepo; demo: boolean };

async function getSession(): Promise<Session | null> {
  const backend = getBackend();
  if (backend.kind === "missing") throw new ApiError("CONFIG_MISSING");
  if (backend.kind === "demo") return { agentId: DEMO_AGENT.id, repo: demoAgentRepo, demo: true };

  const supabase = await createClient(backend.url, backend.anonKey);
  // getClaims verifica la firma del token; getSession no lo hace.
  const { data } = await supabase.auth.getClaims();
  const agentId = data?.claims.sub;
  return agentId ? { agentId, repo: supabaseAgentRepo(supabase, agentId), demo: false } : null;
}

/** Para endpoints: sin sesión lanza 401. */
export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) throw new ApiError("UNAUTHENTICATED");
  return session;
}

/** Para páginas privadas: sin sesión redirige a /login. */
export async function requirePageSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}
