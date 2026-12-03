// Bulk photo import (owner, 2026-12-02, option 2): match a media kit's files to products by name, review, upload.
import type { Metadata } from "next";
import { PhotoImporter, type ImportProduct } from "@/components/admin/PhotoImporter";
import { Flash, PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth/dal";
import { CATALOG_ROLES } from "@/lib/auth/roles";
import { categoryPath, mapCategory } from "@/lib/shop/schema";

export const metadata: Metadata = { title: "Import photos" };

// Reads the staff session on every request; navigations here may block on the server (see admin/layout.tsx).
export const instant = false;

export default async function ImportPhotosPage() {
  const { supabase } = await requireStaff(CATALOG_ROLES);
  const [{ data, error }, { data: catRows }] = await Promise.all([
    supabase.from("products").select("id, name, slug, images, datasheet, category_id").neq("status", "archived").order("name").limit(2000),
    supabase.from("product_categories").select("*"),
  ]);
  const categories = (catRows ?? []).map(mapCategory);
  const products: ImportProduct[] = (data ?? []).map((r) => ({
    id: r.id as string,
    name: r.name as string,
    slug: r.slug as string,
    photos: ((r.images as unknown[]) ?? []).length,
    hasDatasheet: Boolean(r.datasheet),
    category: categoryPath((r.category_id as string) ?? null, categories),
  }));

  return (
    <>
      <PageHeader
        title="Import photos"
        lede="Add photos and datasheets to many products at once. Files are matched to products by name; you check the matches before anything uploads."
        crumbs={[{ label: "Products", href: "/admin/products" }]}
      />
      {error && <Flash tone="error">Couldn&apos;t load products. Refresh to try again.</Flash>}
      {!error && products.length === 0 ? (
        <Flash>No products yet. Add products first, then import their photos here.</Flash>
      ) : (
        <PhotoImporter products={products} />
      )}
    </>
  );
}
