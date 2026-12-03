// PKCE return leg for Google sign-in and password-reset emails: swaps the one-time code for a session cookie.
// Staff are invite-only (owner, 2026-12-02). Account creation outside email invites is already refused in the database
// (supabase/migrations/20261202200000_block_oauth_signups.sql), and sign-ups are off. As a last line, anyone who
// arrives here without a staff role is signed out straight away, and the stray account is deleted so it can't linger.
import { NextResponse, type NextRequest } from "next/server";
import { isStaffRole } from "@/lib/auth/roles";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { safeNext, siteUrl } from "@/lib/site-url";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  if (!(await rateLimit("auth-link", await clientIp(), 30, 600))) return NextResponse.redirect(siteUrl("/login?error=too-many"));
  if (!code) {
    // A refused Google sign-up (sign-ups off, or the invite-only hook) comes back with an error and no code.
    const refused = request.nextUrl.searchParams.has("error") && request.nextUrl.searchParams.has("error_description");
    return NextResponse.redirect(siteUrl(refused ? "/login?error=not-invited" : "/login?error=link"));
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(siteUrl("/login?error=link"));

  const user = data.user;
  if (!isStaffRole(user.app_metadata?.role)) {
    await supabase.auth.signOut();
    // A role-less account is never legitimate in the current setup (admin and editor only; invites set the role
    // when the account is created), so it can be removed. Check the profile too, in case only the profile carries it.
    try {
      const admin = createAdminClient();
      const { data: profile } = await admin.from("profiles").select("role").eq("id", user.id).maybeSingle();
      if (!isStaffRole(profile?.role)) await admin.auth.admin.deleteUser(user.id);
    } catch (e) {
      console.error("[auth/callback] couldn't remove a non-staff account", user.id, e instanceof Error ? e.message : e);
    }
    return NextResponse.redirect(siteUrl("/login?error=not-invited"));
  }
  return NextResponse.redirect(siteUrl(next));
}
