import { updateAgentSchema } from "@/lib/schemas";
import { getOwnAgent, updateOwnAgent } from "@/lib/server/agents";
import { requireSession } from "@/lib/server/auth";
import { apiRoute, readJson } from "@/lib/server/errors";

export const GET = apiRoute(async () => {
  const session = await requireSession();
  return Response.json({ agent: await getOwnAgent(session) });
});

export const PATCH = apiRoute(async (request) => {
  const session = await requireSession();
  const patch = await readJson(request, updateAgentSchema);
  return Response.json({ agent: await updateOwnAgent(session, patch) });
});
