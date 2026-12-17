import { createPropertySchema, listPropertiesQuerySchema } from "@/lib/schemas";
import { requireSession } from "@/lib/server/auth";
import { apiRoute, parseInput, readJson } from "@/lib/server/errors";
import { createProperty } from "@/lib/server/properties";

export const GET = apiRoute(async (request) => {
  const { repo } = await requireSession();
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const { status } = parseInput(listPropertiesQuerySchema, params);
  return Response.json({ properties: await repo.listProperties(status) });
});

export const POST = apiRoute(async (request) => {
  const session = await requireSession();
  const input = await readJson(request, createPropertySchema);
  return Response.json({ property: await createProperty(session, input) }, { status: 201 });
});
