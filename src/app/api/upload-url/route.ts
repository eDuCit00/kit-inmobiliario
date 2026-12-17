import { MAX_PHOTOS, uploadUrlSchema } from "@/lib/schemas";
import { requireSession } from "@/lib/server/auth";
import { ApiError, apiRoute, readJson } from "@/lib/server/errors";
import { getOwnProperty } from "@/lib/server/properties";
import { createSignedUploads } from "@/lib/server/r2";

export const POST = apiRoute(async (request) => {
  const session = await requireSession();
  const { property_id, files } = await readJson(request, uploadUrlSchema);

  const saved = property_id ? (await getOwnProperty(session, property_id)).photos.length : 0;
  if (saved + files.length > MAX_PHOTOS) throw new ApiError("PHOTO_LIMIT_REACHED");

  return Response.json({ uploads: await createSignedUploads(session.agentId, files) });
});
