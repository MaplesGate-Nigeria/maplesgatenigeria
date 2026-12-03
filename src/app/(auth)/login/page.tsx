// Staff sign-in for the admin (docs/PLAN.md → Auth): Supabase email + password or Google, invite-only staff,
// then TOTP two-factor before /admin.
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/admin/auth-ui";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAuth } from "@/lib/auth/dal";
import { isStaffRole } from "@/lib/auth/roles";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Staff sign-in for the Maplesgate Nigeria admin.",
};

const ERRORS: Record<string, string> = {
  "not-staff": "This account doesn't have admin access. Ask an administrator for an invite.",
  "not-invited": "That Google account isn't a staff account. Staff accounts are by invitation only: ask an administrator for an invite, then sign in with the invited email.",
  link: "That link has expired or was already used. Sign in, or ask for a new link.",
  "too-many": "Too many attempts from this connection. Wait a few minutes, then try again.",
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthCard title="Sign in" lede="Staff accounts only. Ask an administrator if you need an invite.">
      <Suspense fallback={<LoginForm />}>
        <LoginBody searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function LoginBody({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { claims } = await getAuth();
  // Already signed in as verified staff: skip the form.
  if (claims && claims.aal === "aal2" && isStaffRole(claims.app_metadata?.role)) redirect("/admin");

  const sp = await searchParams;
  const error = typeof sp.error === "string" ? ERRORS[sp.error] : undefined;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  return <LoginForm next={next} initialError={error} />;
}
