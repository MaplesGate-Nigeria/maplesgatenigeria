// /sitemap.xml: the public pages, plus /shop and every published product while the shop is live (refreshed with the
// "products" and "shop-settings" cache tags the admin already updates). The blog joins when it has posts.
import type { MetadataRoute } from "next";
import { abs, liveProducts, PUBLIC_PAGES } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await liveProducts();
  const latest = products.reduce<string | undefined>((m, p) => (!m || p.updatedAt > m ? p.updatedAt : m), undefined);
  return [
    ...PUBLIC_PAGES.map((p) => ({ url: abs(p.path), changeFrequency: "monthly" as const, priority: p.path === "/" ? 1 : 0.7 })),
    ...(products.length
      ? [
          { url: abs("/shop"), lastModified: latest, changeFrequency: "weekly" as const, priority: 0.8 },
          ...products.map((p) => ({ url: abs(`/shop/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
        ]
      : []),
  ];
}
