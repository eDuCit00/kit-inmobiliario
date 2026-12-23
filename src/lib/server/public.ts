import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import { findDemoCatalog, findDemoProperty } from "../demo-data";
import { getBackend } from "../supabase/config";
import { demoPublicRepo } from "./demo/store";
import { ApiError } from "./errors";
import type { PublicRepo } from "./repo";
import { supabasePublicRepo } from "./repo-supabase";

function publicRepo(): PublicRepo {
  const backend = getBackend();
  if (backend.kind === "missing") throw new ApiError("CONFIG_MISSING");
  if (backend.kind === "demo") return demoPublicRepo;
  // Sin cookies a propósito: estas páginas muestran lo mismo a todos, con los permisos de un anónimo.
  return supabasePublicRepo(
    createClient(backend.url, backend.anonKey, { auth: { persistSession: false, autoRefreshToken: false } }),
  );
}

/** Ficha de /p/[slug]. null si no existe o no está activa. Las de la demo pública no consultan la base de datos. */
export const getPublicProperty = cache((slug: string) => findDemoProperty(slug) ?? publicRepo().getProperty(slug));

/** Catálogo de /a/[slug]. null si el agente no existe. `demo` es el de la demo pública. */
export const getPublicCatalog = cache((slug: string) => findDemoCatalog(slug) ?? publicRepo().getCatalog(slug));
