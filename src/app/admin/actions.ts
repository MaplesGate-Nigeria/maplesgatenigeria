"use server";

// Catalogue mutations. Each action re-checks the staff session and role (DAL), validates input with zod, and writes
// through the user's own Supabase session, so Postgres RLS (role + AAL2 + active profile) checks it again.
// updateTag refreshes the cached /shop pages straight away.
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/dal";
import { CATALOG_ROLES, SETTINGS_ROLES } from "@/lib/auth/roles";
import { deleteObjects } from "@/lib/r2";
import { categoryInput, datasheetSchema, imageSchema, productInput, specSchema, type ProductInput } from "@/lib/shop/schema";

const FIELD_LABEL: Record<string, string> = {
  name: "Product name",
  slug: "Web address",
  status: "Status",
  categoryId: "Category",
  summary: "Short summary",
  description: "Description",
  brand: "Brand",
  priceNgn: "Price",
  stockStatus: "Availability",
  specs: "Specifications",
  images: "Photos",
  datasheet: "Datasheet",
  seoTitle: "Page title",
  seoDescription: "Search description",
};

export type ActionState = { error?: string; fieldErrors?: Record<string, string>; message?: string } | null;

function firstErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const k = String(issue.path[0] ?? "form");
    out[k] ??= issue.message;
  }
  return out;
}

function json(formData: FormData, name: string) {
  try {
    return JSON.parse(String(formData.get(name) ?? "null"));
  } catch {
    return null;
  }
}

function readProduct(formData: FormData) {
  const str = (k: string) => String(formData.get(k) ?? "");
  const price = str("priceNgn").replace(/[,\s₦]/g, "");
  return productInput.safeParse({
    name: str("name"),
    slug: str("slug"),
    status: str("status"),
    categoryId: str("categoryId"),
    brand: str("brand"),
    summary: str("summary"),
    description: str("description"),
    priceOnRequest: formData.get("priceOnRequest") === "on",
    priceNgn: price === "" ? null : Number(price),
    stockStatus: str("stockStatus"),
    featured: formData.get("featured") === "on",
    specs: z.array(specSchema).catch([]).parse(json(formData, "specs") ?? []),
    images: z.array(imageSchema).catch([]).parse(json(formData, "images") ?? []),
    datasheet: datasheetSchema.nullable().catch(null).parse(json(formData, "datasheet")),
    seoTitle: str("seoTitle"),
    seoDescription: str("seoDescription"),
  });
}

function toRow(p: ProductInput) {
  return {
    name: p.name,
    slug: p.slug,
    status: p.status,
    category_id: p.categoryId,
    brand: p.brand,
    summary: p.summary,
    description: p.description,
    price_on_request: p.priceOnRequest,
    price_ngn: p.priceOnRequest ? null : p.priceNgn,
    stock_status: p.stockStatus,
    featured: p.featured,
    specs: p.specs,
    images: p.images,
    datasheet: p.datasheet,
    seo_title: p.seoTitle,
    seo_description: p.seoDescription,
  };
}

const mediaKeys = (r: { images?: { key: string }[] | null; datasheet?: { key: string } | null } | null) =>
  r ? [...(r.images ?? []).map((i) => i.key), ...(r.datasheet ? [r.datasheet.key] : [])] : [];

export async function saveProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireStaff(CATALOG_ROLES);
  const parsed = readProduct(formData);
  if (!parsed.success) {
    const fieldErrors = firstErrors(parsed.error);
    return { error: `Not saved. Fix: ${Object.entries(fieldErrors).map(([k, m]) => `${FIELD_LABEL[k] ?? k} (${m.replace(/\.$/, "")})`).join("; ")}.`, fieldErrors };
  }

  const id = z.uuid().safeParse(formData.get("id")).data;
  const row = toRow(parsed.data);
  let savedId = id;
  let removed: string[] = [];

  if (id) {
    const { data: before } = await supabase.from("products").select("images, datasheet").eq("id", id).maybeSingle();
    const { data: updated, error } = await supabase.from("products").update(row).eq("id", id).select("id");
    if (error) return dbError(error);
    if (!updated?.length) return dbError({ code: "42501", message: "no rows updated" }); // RLS hides rows it blocks
    const keep = new Set(mediaKeys(row));
    removed = mediaKeys(before).filter((k) => !keep.has(k));
  } else {
    const { data, error } = await supabase.from("products").insert(row).select("id").single();
    if (error) return dbError(error);
    savedId = data.id;
  }

  if (removed.length) await deleteObjects(removed);
  updateTag("products");
  redirect(`/admin/products/${savedId}?saved=1`);
}

function dbError(error: { code?: string; message: string }): ActionState {
  if (error.code === "23505") return { error: "Some fields need attention.", fieldErrors: { slug: "Another product already uses this web address." } };
  if (error.code === "42501") return { error: "Your role can't change products, or your session needs a fresh two-factor code. Sign in again." };
  console.error("[products]", error.code, error.message);
  return { error: "Couldn't save. Try again in a moment." };
}

export async function deleteProduct(formData: FormData) {
  const { supabase } = await requireStaff(CATALOG_ROLES);
  const id = z.uuid().parse(formData.get("id"));
  const { data: before } = await supabase.from("products").select("images, datasheet").eq("id", id).maybeSingle();
  const { data: gone, error } = await supabase.from("products").delete().eq("id", id).select("id");
  if (error || !gone?.length) throw new Error("Couldn't delete the product.");
  await deleteObjects(mediaKeys(before));
  updateTag("products");
  redirect("/admin/products?deleted=1");
}

// ---------------------------------------------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------------------------------------------
export async function saveCategory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireStaff(CATALOG_ROLES);
  const parsed = categoryInput.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: String(formData.get("description") ?? ""),
    sortOrder: Number(String(formData.get("sortOrder") ?? "").trim() || 0),
    parentId: String(formData.get("parentId") ?? "") || null,
  });
  if (!parsed.success) return { error: "Some fields need attention.", fieldErrors: firstErrors(parsed.error) };

  const id = z.uuid().safeParse(formData.get("id")).data;
  const { sortOrder, parentId, ...rest } = parsed.data;
  const id0 = z.uuid().safeParse(formData.get("id")).data;
  if (parentId && parentId === id0) return { error: "A category can't sit under itself.", fieldErrors: { parentId: "Choose a different parent." } };
  const row = { ...rest, sort_order: sortOrder, parent_id: parentId };
  const { data: written, error } = id
    ? await supabase.from("product_categories").update(row).eq("id", id).select("id")
    : await supabase.from("product_categories").insert(row).select("id");
  if (!error && !written?.length) return { error: "Your session needs a fresh two-factor code. Sign in again." };
  if (error) {
    if (error.code === "23505") return { error: "Some fields need attention.", fieldErrors: { slug: "Another category already uses this web address." } };
    if (error.code === "23514") return { error: error.message, fieldErrors: { parentId: error.message } }; // depth rule (DB trigger)
    console.error("[categories]", error.code, error.message);
    return { error: "Couldn't save the category. Try again." };
  }
  updateTag("products");
  refresh(); // re-render the category list with the change
  return { message: id ? "Category saved." : `Added “${row.name}”.` };
}

export async function deleteCategory(formData: FormData) {
  const { supabase } = await requireStaff(CATALOG_ROLES);
  const id = z.uuid().parse(formData.get("id"));
  const { data: gone, error } = await supabase.from("product_categories").delete().eq("id", id).select("id");
  if (error?.code === "23503") redirect("/admin/categories?error=has-children"); // subcategories still point at it
  if (error || !gone?.length) throw new Error("Couldn't delete the category.");
  updateTag("products");
  redirect("/admin/categories?deleted=1");
}

// ---------------------------------------------------------------------------------------------------------------
// Shop settings
// ---------------------------------------------------------------------------------------------------------------
export async function setShopMode(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireStaff(SETTINGS_ROLES);
  const mode = z.enum(["comingSoon", "catalog"]).safeParse(formData.get("shopMode"));
  if (!mode.success) return { error: "Choose how the shop should appear." };
  const { data, error } = await supabase.from("shop_settings").update({ shop_mode: mode.data, updated_by: user.id }).eq("id", true).select("id");
  if (error || !data?.length) return { error: "Couldn't save the setting. Sign in again and retry." };
  updateTag("shop-settings");
  refresh();
  return { message: mode.data === "catalog" ? "The shop now lists published products." : "The shop now shows “Coming soon”." };
}
