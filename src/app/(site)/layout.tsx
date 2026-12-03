// Public-site shell: skip link, header, main, footer. Lives in the (site) group so the admin and its sign-in pages
// (outside this group) get their own shell with no public nav, footer or loader.
import { Suspense } from "react";
import { Analytics } from "@/components/site/Analytics";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { MotionGovernor } from "@/components/site/MotionGovernor";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-20 focus-visible:top-4 focus-visible:z-[60] focus-visible:bg-signal-ink focus-visible:px-4 focus-visible:py-3 focus-visible:font-bold focus-visible:text-white"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      {/* pauses off-screen looping animations (big win on phones); Suspense because it reads the pathname */}
      <Suspense fallback={null}>
        <MotionGovernor />
      </Suspense>
      {/* cookieless page-view beacon for the admin's analytics (reads the pathname too) */}
      <Suspense fallback={null}>
        <Analytics />
      </Suspense>
    </>
  );
}
