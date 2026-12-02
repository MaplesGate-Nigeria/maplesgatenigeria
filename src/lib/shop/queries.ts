// Public catalogue reads. Cached and tagged, so /shop pages are static and refresh on demand when an editor saves
// (the admin actions call updateTag("products") / updateTag("shop-settings")).
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { mapProduct, PRODUCT_COLUMNS, type Product } from "./schema";

export type ShopMode = "comingSoon" | "catalog";

export async function getShopMode(): Promise<ShopMode> {
  "use cache";
  cacheTag("shop-settings");
  cacheLife("days");
  const { data, error } = await createPublicClient().from("shop_settings").select("shop_mode").maybeSingle();
  if (error) throw new Error(`Couldn't load shop settings: ${error.message}`);
  return data?.shop_mode === "comingSoon" ? "comingSoon" : "catalog";
}

export async function getPublishedProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("days");
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("status", "published")
    .order("featured", { ascending: false })
    .order("sort_order")
    .order("name");
  if (error) throw new Error(`Couldn't load products: ${error.message}`);
  return (data ?? []).map(mapProduct);
}

export async function getPublishedProduct(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag("products");
  cacheLife("days");
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Couldn't load product: ${error.message}`);
  return data ? mapProduct(data) : null;
}
