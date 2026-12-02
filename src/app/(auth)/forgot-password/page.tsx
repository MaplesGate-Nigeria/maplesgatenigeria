import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/admin/auth-ui";
import { ForgotPasswordForm } from "@/components/admin/AuthForms";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Reset your password" lede="Enter the email on your staff account and we'll send you a link to choose a new password.">
      <ForgotPasswordForm />
      <p className="mt-6 text-[14px] text-navy-700">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-navy-900 underline decoration-navy-900/40 underline-offset-4 hover:decoration-signal">Sign in</Link>
      </p>
    </AuthCard>
  );
}
