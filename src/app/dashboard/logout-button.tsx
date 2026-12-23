"use client";

import { LogOut } from "lucide-react";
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
    <button
      type="button"
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-sand bg-surface px-3.5 py-2 text-sm font-medium text-stone transition-[background-color,border-color,color,transform] duration-150 hover:border-clay/40 hover:text-clay focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald active:scale-[0.98]"
      onClick={onClick}
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      <span>Cerrar sesión</span>
    </button>
  );
}
