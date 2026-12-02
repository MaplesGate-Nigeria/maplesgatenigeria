// Data Access Layer for staff auth. Every admin page, Server Action and Route Handler calls one of these, close to the
// data, so access never depends on the proxy alone. RLS enforces the same rules again in Postgres.
import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isStaffRole, STAFF_ROLES, type StaffRole } from "./roles";

export type StaffUser = { id: string; email: string; role: StaffRole; displayName: string };

/** Verified JWT claims for this request (deduplicated per render). */
export const getAuth = cache(async () => {
  // Auth is always request-time. Supabase checks token expiry with Date.now(), which Cache Components refuses to
  // run during prerendering, so stop the prerender here first.
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { supabase, claims: data?.claims ?? null };
});

type StaffCheck =
  | { ok: true; user: StaffUser; supabase: Awaited<ReturnType<typeof createClient>> }
  | { ok: false; reason: "signed-out" | "not-staff" | "mfa" | "suspended" | "forbidden" };

const checkStaff = cache(async (roles: readonly StaffRole[]): Promise<StaffCheck> => {
  const { supabase, claims } = await getAuth();
  if (!claims) return { ok: false, reason: "signed-out" };
  // The role comes from the profile, not the JWT: an admin's role change or removal applies on the next request
  // instead of when the access token next refreshes. RLS (private.is_staff) reads the same column.
  const { data: profile } = await supabase.from("profiles").select("display_name, is_active, role").eq("id", claims.sub).maybeSingle();
  const role = profile?.role;
  if (!profile || !isStaffRole(role)) return { ok: false, reason: "not-staff" };
  if (claims.aal !== "aal2") return { ok: false, reason: "mfa" };
  if (!profile.is_active) return { ok: false, reason: "suspended" };
  if (!roles.includes(role)) return { ok: false, reason: "forbidden" };

  const email = claims.email ?? "";
  return { ok: true, supabase, user: { id: claims.sub, email, role, displayName: profile.display_name || email } };
});

/** For pages and Server Actions: redirects to the right auth step when the check fails. */
export async function requireStaff(roles: readonly StaffRole[] = STAFF_ROLES) {
  const r = await checkStaff(roles);
  if (r.ok) return { user: r.user, supabase: r.supabase };
  switch (r.reason) {
    case "signed-out":
      redirect("/login");
    case "not-staff":
      redirect("/login?error=not-staff");
    case "mfa":
      redirect("/mfa/verify");
    case "suspended":
      redirect("/suspended");
    case "forbidden":
      redirect("/admin?denied=1");
  }
}

/** For Route Handlers: returns null instead of redirecting, so the handler can answer 401/403 JSON. */
export async function getStaff(roles: readonly StaffRole[] = STAFF_ROLES) {
  const r = await checkStaff(roles);
  return r.ok ? { user: r.user, supabase: r.supabase } : null;
}

/** For the sign-in steps (MFA, new password): any signed-in staff account, before AAL2. */
export async function requireSignedInStaff() {
  const { supabase, claims } = await getAuth();
  if (!claims) redirect("/login");
  if (!isStaffRole(claims.app_metadata?.role)) redirect("/login?error=not-staff");
  return { supabase, claims };
}
