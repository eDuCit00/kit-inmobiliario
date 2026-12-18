import { generateCopySchema } from "@/lib/schemas";
import { withAiCopyQuota } from "@/lib/server/ai-usage";
import { requireSession } from "@/lib/server/auth";
import { apiRoute, readJson } from "@/lib/server/errors";
import { generateCopy } from "@/lib/server/gemini";

// Margen sobre el límite de 25 s de Gemini en hostings serverless.
export const maxDuration = 30;

export const POST = apiRoute(async (request) => {
  const session = await requireSession();
  const input = await readJson(request, generateCopySchema);
  // Sin cupo responde 429 AI_RATE_LIMIT_REACHED sin llamar a Gemini; un fallo no gasta cupo.
  const copy = await withAiCopyQuota(session, () => generateCopy(input));
  return Response.json({ copy });
});
