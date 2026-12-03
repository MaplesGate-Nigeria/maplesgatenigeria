// Product illustrations: the default picture for any product without photos (owner, 2026-12-02, option 1). Each product
// gets the drawing of its own machine type, matched on its name (rules.ts, owner 2026-12-03); a product no rule
// recognises falls back to its subcategory's drawing, then its top-level category's, then a generic crate. They live
// in code, so editors can't upload or change them, and a real photo always wins.
// Pages show them as static files (/art/<key>.svg, built by svg.tsx) through ArtImage, so the browser fetches each
// drawing once and caches it; nothing is inlined into the page.
import { categoryRef, type Category } from "@/lib/shop/schema";
import { productArtKey } from "./rules";
import { ART, TOP_LEVEL_ART } from "./scenes";

export { ArtImage, IllustrationTag } from "./image";

type CategoryLike = { slug: string; parent?: { slug: string } | null } | null | undefined;
type ProductLike = { name?: string | null; slug?: string | null } | null | undefined;

/** The drawing a category (or its parent) falls back to. */
export function categoryArtKey(category: CategoryLike): string {
  if (!category) return "generic";
  const pick = (slug: string) => (ART[slug] ? slug : TOP_LEVEL_ART[slug] ?? null);
  return pick(category.slug) ?? (category.parent ? pick(category.parent.slug) : null) ?? "generic";
}

/** Each category id's fallback drawing, for the product form (a client component that can't load the drawings). */
export function categoryArtKeys(categories: Category[]): Record<string, string> {
  return Object.fromEntries(categories.map((c) => [c.id, categoryArtKey(categoryRef(c.id, categories))]));
}

/** Which illustration a product shows: its own machine type first, else its category's (and that category's parent). */
export function artKeyFor(category: CategoryLike, product?: ProductLike): string {
  const own = productArtKey(product);
  return own && ART[own] ? own : categoryArtKey(category);
}

/** The drawing's accessible description, for places where it stands in for a photo. */
export function artLabel(key: string): string {
  return (ART[key] ?? ART.generic).label;
}
