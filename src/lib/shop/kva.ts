// Power ratings for generators (owner, 2026-12-04): a kVA range per product, set in the admin and filtered by a range
// slider on /shop. Shared by the admin form, the shop (client) and the product page, so no server-only imports.

// Categories that carry a kVA rating: the generator group and its two subcategories, by slug (from the 2026 profile,
// scripts/catalog/profile-2026.mjs). Renaming one of these slugs in the admin turns its rating field and slider off.
export const KVA_CATEGORY_SLUGS = ["power-generating-sets", "diesel-generators", "gas-generators"] as const;

/** Whether a category (or its parent) is a generator category that takes a kVA rating. */
export function takesKva(category: { slug: string; parent?: { slug: string } | null } | null | undefined) {
  if (!category) return false;
  const slugs: readonly string[] = KVA_CATEGORY_SLUGS;
  return slugs.includes(category.slug) || (category.parent ? slugs.includes(category.parent.slug) : false);
}

// Slider stops. Common genset sizes, so each step is a size people actually buy, and the low end (where most models
// sit) isn't squeezed into a sliver of a linear 10 to 2,000 track. 10 kVA to 2 MVA is the range in the 2026 profile;
// the shop adds a stop for any rated product outside it.
export const KVA_STEPS = [10, 15, 20, 30, 40, 50, 60, 80, 100, 125, 150, 200, 250, 300, 400, 500, 650, 800, 1000, 1250, 1500, 2000];

export const MAX_KVA = 100000;

const fmt = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 1 });

/** 12.5 → "12.5 kVA", 2000 → "2,000 kVA". */
export const formatKva = (n: number) => `${fmt.format(n)} kVA`;

/** "200 kVA" for a single model, "10–2,000 kVA" for a range; null when the product isn't rated. */
export function kvaLabel(min: number | null, max: number | null) {
  if (min == null || max == null) return null;
  return min === max ? formatKva(min) : `${fmt.format(min)}–${formatKva(max)}`;
}

/** Whether a product's rating overlaps the chosen range (a 10–2,000 kVA product suits a 100–200 kVA search). */
export const kvaOverlaps = (rating: readonly [number, number], lo: number, hi: number) => rating[0] <= hi && rating[1] >= lo;
