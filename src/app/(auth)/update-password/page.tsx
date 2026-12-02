// Reached from an invite or reset link (which signs the user in), or by signed-in staff changing their password.
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/admin/auth-ui";
import { UpdatePasswordForm } from "@/components/admin/AuthForms";
import { requireSignedInStaff } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Set up your account" };

export default function UpdatePasswordPage() {
  return (
    <AuthCard title="Set up your account" lede="Tell us what to call you and choose a password. Two-step sign-in comes next." back={false}>
      <Suspense fallback={null}>
        <Gate />
      </Suspense>
    </AuthCard>
  );
}

async function Gate() {
  const { supabase, claims } = await requireSignedInStaff();
  const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", claims.sub).maybeSingle();
  return <UpdatePasswordForm email={claims.email ?? ""} name={profile?.display_name ?? ""} />;
}
