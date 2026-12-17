/** Solo configuración pública: lo importan el servidor, el proxy y el navegador. */

export type Backend =
  | { kind: "supabase"; url: string; anonKey: string }
  | { kind: "demo" }
  | { kind: "missing" };

export function getBackend(): Backend {
  // Next sustituye estas expresiones literales en el bundle; no usar process.env[nombre].
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (url && anonKey) return { kind: "supabase", url, anonKey };
  if (!url && !anonKey && process.env.NODE_ENV !== "production") return { kind: "demo" };
  return { kind: "missing" };
}
