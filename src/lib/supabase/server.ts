import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Cliente con la sesión del usuario. Crear uno nuevo por petición. */
export async function createClient(url: string, anonKey: string) {
  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // Los Server Components no pueden escribir cookies; el proxy ya refresca la sesión.
        }
      },
    },
  });
}
