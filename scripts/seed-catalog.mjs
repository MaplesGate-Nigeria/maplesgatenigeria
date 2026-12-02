// Seed the shop catalogue structure from the 2026 company profile (scripts/catalog/profile-2026.mjs).
//
//   npm run catalog:seed -- --dry-run     (show what would change)
//   npm run catalog:seed                  (apply)
//
// Idempotent and non-destructive: categories are matched by slug (created if missing; parent, description and
// position filled only where empty), products are created as drafts only if their slug doesn't exist yet, so edits
// made in the admin are never overwritten. Products start as Draft, "Price on request", "Available to order", with
// no photos or specs; staff complete and publish them in the admin.
// Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY from .env.
import { createClient } from "@supabase/supabase-js";
import { CATALOG } from "./catalog/profile-2026.mjs";

const dry = process.argv.includes("--dry-run");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const slugify = (s) =>
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100);

const { data: existingCats, error: catErr } = await db.from("product_categories").select("id, slug, parent_id, description, sort_order");
if (catErr) throw catErr;
const bySlug = new Map(existingCats.map((c) => [c.slug, c]));
const { data: existingProducts, error: prodErr } = await db.from("products").select("slug");
if (prodErr) throw prodErr;
const productSlugs = new Set(existingProducts.map((p) => p.slug));

let createdCats = 0, updatedCats = 0, createdProducts = 0, skippedProducts = 0;

async function ensureCategory({ slug, name, description = null, sortOrder }, parentId = null) {
  const found = bySlug.get(slug);
  if (!found) {
    createdCats++;
    if (dry) return { id: `dry-${slug}` };
    const { data, error } = await db.from("product_categories").insert({ slug, name, description, sort_order: sortOrder, parent_id: parentId }).select("id").single();
    if (error) throw new Error(`Category ${slug}: ${error.message}`);
    return data;
  }
  const patch = {};
  if (parentId && !found.parent_id) patch.parent_id = parentId;
  if (description && !found.description) patch.description = description;
  if (!found.sort_order && sortOrder) patch.sort_order = sortOrder;
  if (Object.keys(patch).length) {
    updatedCats++;
    if (!dry) {
      const { error } = await db.from("product_categories").update(patch).eq("id", found.id);
      if (error) throw new Error(`Category ${slug}: ${error.message}`);
    }
  }
  return found;
}

for (const top of CATALOG) {
  const parent = await ensureCategory(top);
  for (const [i, sub] of top.subs.entries()) {
    const child = await ensureCategory({ ...sub, sortOrder: (i + 1) * 10 }, parent.id);
    const rows = [];
    for (const [j, name] of sub.products.entries()) {
      const slug = slugify(name);
      if (productSlugs.has(slug)) { skippedProducts++; continue; }
      productSlugs.add(slug);
      rows.push({ name, slug, category_id: child.id, status: "draft", price_on_request: true, stock_status: "on_order", sort_order: (j + 1) * 10 });
    }
    createdProducts += rows.length;
    if (!dry && rows.length) {
      const { error } = await db.from("products").insert(rows);
      if (error) throw new Error(`Products in ${sub.slug}: ${error.message}`);
    }
  }
}

console.log(`${dry ? "[dry run] would create" : "Created"}: ${createdCats} categories, ${createdProducts} draft products.`);
console.log(`${dry ? "[dry run] would update" : "Updated"}: ${updatedCats} categories. Skipped (already exist): ${skippedProducts} products.`);
