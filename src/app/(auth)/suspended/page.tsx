import type { Metadata } from "next";
import { AuthCard } from "@/components/admin/auth-ui";
import { SignOutLink } from "@/components/admin/SignOutButton";

export const metadata: Metadata = { title: "Account suspended" };

export default function SuspendedPage() {
  return (
    <AuthCard title="Account suspended" lede="Your staff account is switched off, so the admin is closed to it. If you think this is a mistake, contact an administrator.">
      <SignOutLink />
    </AuthCard>
  );
}
