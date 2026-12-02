// Admin shell. Outside the (site) group: no public header, footer or loader. Every request is checked in the DAL
// (signed in, staff role, MFA verified, active profile) before any admin UI renders.
import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireStaff } from "@/lib/auth/dal";

// Admin pages read the session on every request, so navigations into it are allowed to block on the server.
export const instant = false;

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin | Maplesgate" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-paper" />}>
      <Frame>{children}</Frame>
    </Suspense>
  );
}

async function Frame({ children }: { children: React.ReactNode }) {
  const { user } = await requireStaff();
  return <AdminShell user={user}>{children}</AdminShell>;
}
