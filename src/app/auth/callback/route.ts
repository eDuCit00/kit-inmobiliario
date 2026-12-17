import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/safe-next";
import { getBackend } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

/** Destino del enlace de confirmación de correo. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const backend = getBackend();

  if (code && backend.kind === "supabase") {
    const supabase = await createClient(backend.url, backend.anonKey);
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext(searchParams.get("next")), request.url));
  }
  return NextResponse.redirect(new URL("/login?error=confirm", request.url));
}
