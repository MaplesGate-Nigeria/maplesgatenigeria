// Search and AI-crawler basics shared by the root metadata, /robots.txt, /sitemap.xml, /llms.txt and /llms-full.txt.
// Indexing is off until launch: set SITE_INDEXING=on in the production environment to let search engines in. Both the
// page robots tags and robots.txt follow that one switch, so they can never disagree.
import { getPublishedProducts, getShopMode } from "@/lib/shop/queries";
import type { Product } from "@/lib/shop/schema";
import { siteUrl } from "@/lib/site-url";

export const indexable = process.env.SITE_INDEXING === "on";

/** Absolute URL on the public site. */
export const abs = (path = "/") => siteUrl(path);

/** Public, indexable pages (the blog stays out until it has posts; the shop joins when it's live). */
export const PUBLIC_PAGES = [
  { path: "/", title: "Home", about: "Overview of Maplesgate Nigeria: solar energy, power generating sets, equipment and machinery, and agricultural equipment." },
  { path: "/about", title: "About", about: "The company, its mission, vision and goals." },
  { path: "/services", title: "Services", about: "Solar services (mini-grids, water pumping, lease-to-own, EPC, site assessments, education and healthcare) and the power and equipment divisions." },
  { path: "/services/power-generating-sets", title: "Power Generating Sets", about: "Sales and servicing of diesel and gas generating sets from 10 kVA to 2 MVA." },
  { path: "/services/equipment-machinery", title: "Equipment & Machinery", about: "Industrial machinery and heavy equipment, with sales, service and spares." },
  { path: "/services/agricultural-equipment", title: "Agricultural Equipment", about: "Tractors from about 45 to 130 HP and farm implements." },
  { path: "/contact", title: "Contact", about: "Head office address, phone numbers, WhatsApp and the contact form." },
  { path: "/privacy", title: "Privacy Policy", about: "How personal information is collected, used and protected." },
  { path: "/terms", title: "Terms of Use", about: "Terms for using the website and requesting quotes." },
] as const;

/** Published products, or none while the shop shows "Coming soon" (then it isn't indexable either). */
export async function liveProducts(): Promise<Product[]> {
  const [mode, products] = await Promise.all([getShopMode(), getPublishedProducts()]);
  return mode === "comingSoon" ? [] : products;
}

/** "Agricultural Equipment > Tractors" */
export function categoryTrail(p: Product) {
  const c = p.category;
  if (!c) return null;
  return c.parent ? `${c.parent.name} > ${c.name}` : c.name;
}
