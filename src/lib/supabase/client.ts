import { createBrowserClient } from "@supabase/ssr";
import { getBackend } from "./config";

/** Cliente para componentes con "use client". Lanza un error si no hay claves (modo demo). */
export function createClient() {
  const backend = getBackend();
  if (backend.kind !== "supabase") throw new Error("Supabase no está configurado");
  return createBrowserClient(backend.url, backend.anonKey);
}
