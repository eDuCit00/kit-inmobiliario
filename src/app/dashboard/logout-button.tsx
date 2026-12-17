"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();

  async function onClick() {
    // "local": cierra solo este dispositivo.
    await createClient().auth.signOut({ scope: "local" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <button type="button" className="min-h-11 self-start underline" onClick={onClick}>
      Cerrar sesión
    </button>
  );
}
