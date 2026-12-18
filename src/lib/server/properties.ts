import "server-only";
import { z } from "zod";
import { FREE_ACTIVE_LIMIT, type CreatePropertyInput, type Property, type UpdatePropertyInput } from "../schemas";
import { getOwnAgent } from "./agents";
import type { Session } from "./auth";
import { ApiError } from "./errors";
import { deleteUnusedImages } from "./image-cleanup";
import { isOwnImageUrl } from "./r2";
import { SlugTakenError } from "./repo";
import { propertySlug } from "./slug";

const SLUG_ATTEMPTS = 5;

/** Da un error claro antes de escribir. El trigger de la base cubre las peticiones simultáneas. */
async function assertCanActivate(session: Session): Promise<void> {
  const agent = await getOwnAgent(session);
  if (agent.plan === "free" && (await session.repo.countActive()) >= FREE_ACTIVE_LIMIT) {
    throw new ApiError("PLAN_LIMIT_REACHED");
  }
}

function assertPhotos(session: Session, photos: string[], existing: string[]): void {
  if (session.demo) return;
  const details = photos.flatMap((url, index) =>
    existing.includes(url) || isOwnImageUrl(session.agentId, url)
      ? []
      : [{ path: `photos.${index}`, message: "Sube la foto desde la aplicación" }],
  );
  if (details.length > 0) throw new ApiError("VALIDATION_ERROR", details);
}

export async function getOwnProperty({ repo }: Session, id: string): Promise<Property> {
  const property = z.uuid().safeParse(id).success ? await repo.getProperty(id) : null;
  if (!property) throw new ApiError("NOT_FOUND");
  return property;
}

export async function createProperty(session: Session, input: CreatePropertyInput): Promise<Property> {
  assertPhotos(session, input.photos, []);
  if (input.status === "active") await assertCanActivate(session);

  for (let attempt = 1; ; attempt++) {
    try {
      return await session.repo.insertProperty({ ...input, slug: propertySlug(input) });
    } catch (error) {
      if (!(error instanceof SlugTakenError) || attempt >= SLUG_ATTEMPTS) throw error;
    }
  }
}

export async function updateProperty(
  session: Session,
  id: string,
  patch: UpdatePropertyInput,
): Promise<Property> {
  const current = await getOwnProperty(session, id);
  if (patch.photos) assertPhotos(session, patch.photos, current.photos);
  if (patch.status === "active" && current.status !== "active") await assertCanActivate(session);

  const updated = await session.repo.updateProperty(id, patch);
  if (!updated) throw new ApiError("NOT_FOUND");
  if (patch.photos) {
    const kept = new Set(updated.photos);
    await deleteUnusedImages(session, current.photos.filter((url) => !kept.has(url)));
  }
  return updated;
}

export async function deleteProperty(session: Session, id: string): Promise<void> {
  const { photos } = await getOwnProperty(session, id);
  if (!(await session.repo.deleteProperty(id))) throw new ApiError("NOT_FOUND");
  await deleteUnusedImages(session, photos);
}
