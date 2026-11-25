// Public-site template: remounts on every navigation, so the MAPLESGATE loader (PageLoader) plays on every page:
// full loads and in-site page changes alike (owner decision, 2026-11-25). The (site) route group holds every public
// page; /admin will live outside it, so the admin never shows the loader.
import type { ReactNode } from "react";
import { PageLoader } from "@/components/site/PageLoader";

export default function SiteTemplate({ children }: { children: ReactNode }) {
  return (
    <>
      <PageLoader />
      {children}
    </>
  );
}
