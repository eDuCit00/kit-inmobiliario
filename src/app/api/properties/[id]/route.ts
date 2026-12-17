import { updatePropertySchema } from "@/lib/schemas";
import { requireSession } from "@/lib/server/auth";
import { apiRoute, readJson } from "@/lib/server/errors";
import { deleteProperty, getOwnProperty, updateProperty } from "@/lib/server/properties";

type Context = { params: Promise<{ id: string }> };

export const GET = apiRoute(async (_request, { params }: Context) => {
  const session = await requireSession();
  return Response.json({ property: await getOwnProperty(session, (await params).id) });
});

export const PATCH = apiRoute(async (request, { params }: Context) => {
  const session = await requireSession();
  const patch = await readJson(request, updatePropertySchema);
  return Response.json({ property: await updateProperty(session, (await params).id, patch) });
});

export const DELETE = apiRoute(async (_request, { params }: Context) => {
  const session = await requireSession();
  await deleteProperty(session, (await params).id);
  return new Response(null, { status: 204 });
});
