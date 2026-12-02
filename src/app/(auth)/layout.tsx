// Sign-in shell for staff (/login, /forgot-password, /update-password, /mfa/*, /suspended).
// Outside the (site) group: no public header, footer or loader. Backdrop: the solar-farm photo with the HoloMosaic
// texture over it (AuthBackdrop), behind a glass-clay card (auth-ui.tsx).
import type { Metadata } from "next";
import { AuthBackdrop } from "@/components/admin/AuthBackdrop";

export const metadata: Metadata = {
  robots: { index: false, follow: false }, // never indexed, even after launch
};

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main id="main" className="relative isolate flex min-h-dvh flex-1 items-center justify-center px-4 py-16">
      <AuthBackdrop />
      {children}
    </main>
  );
}
