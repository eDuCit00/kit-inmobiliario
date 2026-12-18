import "server-only";
import type { Session } from "./auth";
import { deleteImages, ownImageKey } from "./r2";

/**
 * Borra de R2 las fotos que el agente dejó de usar. Llamar después de guardar el cambio.
 * Solo toca imágenes subidas por el propio agente, y no las que sigan en otra propiedad o en su avatar
 * (una misma URL puede estar en varios sitios). Nunca lanza: si algo falla, la foto queda huérfana.
 */
export async function deleteUnusedImages(session: Session, urls: string[]): Promise<void> {
  const candidates = new Map<string, string>();
  for (const url of urls) {
    const key = ownImageKey(session.agentId, url);
    if (key) candidates.set(url, key);
  }
  if (candidates.size === 0) return;

  try {
    const [agent, properties] = await Promise.all([session.repo.getAgent(), session.repo.listProperties()]);
    for (const url of [agent?.avatar_url, ...properties.flatMap((property) => property.photos)]) {
      if (url) candidates.delete(url);
    }
  } catch (error) {
    console.error("[r2] no se pudo comprobar qué fotos siguen en uso; no se borra ninguna", error);
    return;
  }

  await deleteImages([...candidates.values()]);
}
