import { generateCopySchema } from "@/lib/schemas";
import { requireSession } from "@/lib/server/auth";
import { apiRoute, readJson } from "@/lib/server/errors";
import { generateCopy } from "@/lib/server/gemini";

// Margen sobre el límite de 25 s de Gemini en hostings serverless.
export const maxDuration = 30;

export const POST = apiRoute(async (request) => {
  await requireSession();
  const input = await readJson(request, generateCopySchema);
  return Response.json({ copy: await generateCopy(input) });
});
