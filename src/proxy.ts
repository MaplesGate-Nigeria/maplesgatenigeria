// Proxy (Next 16's renamed middleware): refreshes the Supabase session cookies and does an optimistic gate on /admin.
// It's a fast first check only. The real checks run in src/lib/auth/dal.ts on every admin page, action and handler,
// and in Postgres RLS.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // Validates the JWT (and refreshes it when close to expiry) before anything else runs.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const { pathname, search } = request.nextUrl;

  // Steps that need a signed-in user (MFA, choosing a password): signed-out visitors go straight to /login.
  if (!claims && (pathname.startsWith("/mfa/") || pathname === "/update-password")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return withCookies(response, NextResponse.redirect(url));
  }

  if (pathname.startsWith("/admin")) {
    const isApi = pathname.startsWith("/admin/api/");
    const step = !claims ? "/login" : claims.aal !== "aal2" ? "/mfa/verify" : null;
    if (step) {
      if (isApi) return withCookies(response, NextResponse.json({ error: "Your session has ended. Sign in again." }, { status: 401 }));
      const url = request.nextUrl.clone();
      url.pathname = step;
      url.search = "";
      if (step === "/login") url.searchParams.set("next", pathname + search);
      return withCookies(response, NextResponse.redirect(url));
    }
  }

  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

/** Carry refreshed session cookies over to a redirect or JSON response. */
function withCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((c) => to.cookies.set(c));
  to.headers.set("Cache-Control", "private, no-store");
  return to;
}

export const config = {
  matcher: ["/admin/:path*", "/login", "/forgot-password", "/update-password", "/mfa/:path*", "/suspended", "/auth/:path*"],
};
