// PKCE return leg for Google sign-in and password-reset emails: swaps the one-time code for a session cookie.
import { NextResponse, type NextRequest } from "next/server";
import { safeNext, siteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(siteUrl(next));
  }
  return NextResponse.redirect(siteUrl("/login?error=link"));
}
