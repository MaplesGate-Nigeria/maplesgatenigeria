// /robots.txt. Before launch (SITE_INDEXING not "on") every crawler is asked to stay out; after launch the public
// site is open and the admin, sign-in, API and auth routes stay closed. See src/lib/seo.ts.
import type { MetadataRoute } from "next";
import { abs, indexable } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  if (!indexable) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/auth/", "/login", "/forgot-password", "/update-password", "/mfa/", "/suspended", "/media/"],
      },
    ],
    sitemap: abs("/sitemap.xml"),
  };
}
