// First-time TOTP set-up. Two-factor is required for every staff account (docs/PLAN.md → Auth).
import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/admin/auth-ui";
import { MfaSetup } from "@/components/admin/AuthForms";
import { SignOutLink } from "@/components/admin/SignOutButton";
import { requireSignedInStaff } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Set up two-factor" };

export default function MfaSetupPage() {
  return (
    <AuthCard title="Set up two-factor" lede="Every staff sign-in is confirmed with a code from an authenticator app on your phone." back={false}>
      <Suspense fallback={null}>
        <Gate />
      </Suspense>
      <SignOutLink />
    </AuthCard>
  );
}

async function Gate() {
  const { supabase } = await requireSignedInStaff();
  const { data } = await supabase.auth.mfa.listFactors();
  if ((data?.totp ?? []).some((f) => f.status === "verified")) redirect("/mfa/verify");
  return <MfaSetup />;
}
