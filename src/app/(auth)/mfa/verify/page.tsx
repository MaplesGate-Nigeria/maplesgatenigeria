import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/admin/auth-ui";
import { MfaVerifyForm } from "@/components/admin/AuthForms";
import { SignOutLink } from "@/components/admin/SignOutButton";
import { requireSignedInStaff } from "@/lib/auth/dal";
import { safeNext } from "@/lib/site-url";

export const metadata: Metadata = { title: "Two-factor code" };

export default function MfaVerifyPage({ searchParams }: PageProps<"/mfa/verify">) {
  return (
    <AuthCard title="Enter your code" lede="Open your authenticator app and type the 6-digit code for Maplesgate Admin." back={false}>
      <Suspense fallback={null}>
        <Gate searchParams={searchParams} />
      </Suspense>
      <SignOutLink />
    </AuthCard>
  );
}

async function Gate({ searchParams }: Pick<PageProps<"/mfa/verify">, "searchParams">) {
  const { supabase, claims } = await requireSignedInStaff();
  const next = safeNext((await searchParams).next);
  if (claims.aal === "aal2") redirect(next);
  const { data } = await supabase.auth.mfa.listFactors();
  const factor = (data?.totp ?? []).find((f) => f.status === "verified");
  if (!factor) redirect("/mfa/setup");
  return <MfaVerifyForm factorId={factor.id} next={next} />;
}
