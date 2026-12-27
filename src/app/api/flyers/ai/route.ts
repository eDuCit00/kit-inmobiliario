import { generateFlyersSchema } from "@/lib/schemas";
import { streamAiFlyers } from "@/lib/server/ai-flyers";
import { requireSession } from "@/lib/server/auth";
import { apiRoute, readJson } from "@/lib/server/errors";

// Margen sobre el límite de 90 s de Gemini; las 3 imágenes se generan en paralelo.
export const maxDuration = 120;

export const POST = apiRoute(async (request) => {
  const session = await requireSession();
  const input = await readJson(request, generateFlyersSchema);
  return new Response(await streamAiFlyers(session, input), {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
});
