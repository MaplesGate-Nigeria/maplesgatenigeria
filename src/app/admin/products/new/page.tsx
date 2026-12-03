import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/ProductForm";
import { categoryArtKeys } from "@/components/shop/art";
import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth/dal";
import { CATALOG_ROLES } from "@/lib/auth/roles";
import { mapCategory } from "@/lib/shop/schema";

export const metadata: Metadata = { title: "Add a product" };

// Reads the staff session on every request; navigations here may block on the server (see admin/layout.tsx).
export const instant = false;

export default async function NewProductPage() {
  const { supabase } = await requireStaff(CATALOG_ROLES);
  const { data } = await supabase.from("product_categories").select("*").order("sort_order").order("name");
  const categories = (data ?? []).map(mapCategory);
  return (
    <>
      <PageHeader title="Add a product" crumbs={[{ href: "/admin/products", label: "Products" }]} lede="Save it as a draft while you gather photos and specs. Publish when it's ready to go on the website." />
      <ProductForm categories={categories} categoryArt={categoryArtKeys(categories)} />
    </>
  );
}
