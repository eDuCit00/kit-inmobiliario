import "server-only";
import type { Agent, UpdateAgentInput } from "../schemas";
import type { Session } from "./auth";
import { ApiError } from "./errors";
import { isOwnImageUrl } from "./r2";

export async function getOwnAgent({ repo }: Session): Promise<Agent> {
  const agent = await repo.getAgent();
  if (!agent) throw new ApiError("NOT_FOUND");
  return agent;
}

export async function updateOwnAgent(session: Session, patch: UpdateAgentInput): Promise<Agent> {
  if (patch.avatar_url && !session.demo && !isOwnImageUrl(session.agentId, patch.avatar_url)) {
    const current = await getOwnAgent(session);
    if (patch.avatar_url !== current.avatar_url) {
      throw new ApiError("VALIDATION_ERROR", [
        { path: "avatar_url", message: "Sube la imagen desde la aplicación" },
      ]);
    }
  }
  const agent = await session.repo.updateAgent(patch);
  if (!agent) throw new ApiError("NOT_FOUND");
  return agent;
}
