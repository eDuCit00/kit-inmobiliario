import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getBackend } from "./config";

/** Refresca la sesión y protege /dashboard/*. */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  const isPrivate = pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  const backend = getBackend();
  if (backend.kind === "demo") return NextResponse.next({ request });
  if (backend.kind === "missing") {
    return isPrivate
      ? new NextResponse("Falta configurar Supabase en el servidor.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        })
      : NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(backend.url, backend.anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });

  // No poner código entre createServerClient y getClaims: podría cerrar sesiones al azar.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims.sub);

  if (isPrivate && !signedIn) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    return redirectKeepingCookies(url, response);
  }
  if (pathname === "/login" && signedIn) {
    return redirectKeepingCookies(new URL("/dashboard", request.url), response);
  }
  return response;
}

function redirectKeepingCookies(url: URL, from: NextResponse): NextResponse {
  const redirect = NextResponse.redirect(url);
  for (const cookie of from.cookies.getAll()) redirect.cookies.set(cookie);
  redirect.headers.set("Cache-Control", "private, no-store");
  return redirect;
}
