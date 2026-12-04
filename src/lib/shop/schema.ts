// Shop catalogue model, shared by the admin form (client), Server Actions and public pages.
// Editors only choose from designed, token-limited options here: no colours, custom CSS or raw HTML.
import { z } from "zod";
import { MEDIA_KEY } from "@/lib/media";
import { MAX_KVA } from "./kva";

// Products are grouped by category only (owner, 2026-12-02). Categories may have one level of subcategories
// (e.g. Equipment & Machinery › Lifting Equipment), mapped from the 2026 company profile; editors pick one category
// per product and manage the tree under Admin → Categories.

export const STOCK = [
  { value: "in_stock", label: "In stock" },
  { value: "low_stock", label: "Low stock" },
  { value: "on_order", label: "Available to order" },
  { value: "out_of_stock", label: "Out of stock" },
] as const;
export type StockStatus = (typeof STOCK)[number]["value"];
export const STOCK_VALUES = STOCK.map((s) => s.value) as [StockStatus, ...StockStatus[]];
export const stockLabel = (s: string) => STOCK.find((x) => x.value === s)?.label ?? s;

export const STATUSES = [
  { value: "draft", label: "Draft", hint: "Only staff can see it." },
  { value: "published", label: "Published", hint: "Live on /shop." },
  { value: "archived", label: "Archived", hint: "Hidden, kept for records." },
] as const;
export type ProductStatus = (typeof STATUSES)[number]["value"];
export const STATUS_VALUES = STATUSES.map((s) => s.value) as [ProductStatus, ...ProductStatus[]];

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export function slugify(s: string) {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/, "");
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .transform((v) => (v === "" ? null : v))
    .nullable();

export const specSchema = z.object({
  key: z.string().trim().min(1, "Each spec needs a name.").max(60),
  value: z.string().trim().min(1, "Each spec needs a value.").max(120),
  unit: z.string().trim().max(20).default(""),
});
export type Spec = z.infer<typeof specSchema>;

export const imageSchema = z.object({
  key: z.string().regex(MEDIA_KEY, "Unknown image file."),
  alt: z.string().trim().min(1, "Describe every image for screen readers (alt text).").max(160),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  // Where the photo came from (e.g. "Manufacturer media kit"), set by the bulk importer. Shown in the admin only.
  credit: z.string().trim().max(80).optional(),
});
export type ProductImage = z.infer<typeof imageSchema>;

export const datasheetSchema = z.object({
  key: z.string().regex(MEDIA_KEY, "Unknown datasheet file."),
  name: z.string().trim().min(1).max(120),
  size: z.number().int().nonnegative(),
});
export type Datasheet = z.infer<typeof datasheetSchema>;

export const productInput = z
  .object({
    name: z.string().trim().min(1, "Give the product a name.").max(160),
    slug: z.string().trim().regex(SLUG, "Use lowercase letters, numbers and single hyphens.").max(100),
    status: z.enum(STATUS_VALUES),
    categoryId: z.uuid("Choose a category."),
    brand: optionalText(80),
    summary: optionalText(300),
    description: optionalText(10000),
    priceOnRequest: z.boolean(),
    priceNgn: z.number().int("Whole naira only.").min(0).max(1_000_000_000_000).nullable(),
    stockStatus: z.enum(STOCK_VALUES),
    featured: z.boolean(),
    specs: z.array(specSchema).max(60, "Up to 60 specs."),
    images: z.array(imageSchema).max(12, "Up to 12 images."),
    datasheet: datasheetSchema.nullable(),
    // Power rating range in kVA, for generators only (src/lib/shop/kva.ts). A single model has min = max.
    kvaMin: z.number("Use a number of kVA.").positive("Use a rating above 0 kVA.").max(MAX_KVA).nullable(),
    kvaMax: z.number("Use a number of kVA.").positive("Use a rating above 0 kVA.").max(MAX_KVA).nullable(),
    seoTitle: optionalText(70),
    seoDescription: optionalText(160),
  })
  .refine((v) => v.priceOnRequest || v.priceNgn !== null, {
    path: ["priceNgn"],
    message: "Enter a price, or tick “Price on request”.",
  })
  .refine((v) => (v.kvaMin === null) === (v.kvaMax === null), { path: ["kvaMin"], message: "Enter the smallest rating too." })
  .refine((v) => v.kvaMin === null || v.kvaMax === null || v.kvaMax >= v.kvaMin, {
    path: ["kvaMax"],
    message: "The largest rating can't be below the smallest.",
  });
// Photos are optional (owner, 2026-12-02): a product without them shows its category's illustration, labelled as one.
export type ProductInput = z.infer<typeof productInput>;

export const categoryInput = z.object({
  name: z.string().trim().min(1, "Give the category a name.").max(80),
  slug: z.string().trim().regex(SLUG, "Use lowercase letters, numbers and single hyphens.").max(80),
  description: optionalText(500),
  sortOrder: z.number("Use a whole number.").int("Use a whole number.").min(0).max(9999),
  parentId: z.uuid().nullable(),
});

export type Category = { id: string; slug: string; name: string; description: string | null; sortOrder: number; parentId: string | null };
export type CategoryNode = Category & { children: Category[] };

const byOrder = (a: Category, b: Category) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name);

/** Top-level categories (in order), each with its subcategories (in order). */
export function categoryTree(categories: Category[]): CategoryNode[] {
  const top = categories.filter((c) => !c.parentId || !categories.some((p) => p.id === c.parentId)).sort(byOrder);
  return top.map((t) => ({ ...t, children: categories.filter((c) => c.parentId === t.id).sort(byOrder) }));
}

/** "Parent › Child" label for a category id. */
export function categoryPath(id: string | null, categories: Category[]) {
  const c = categories.find((x) => x.id === id);
  if (!c) return null;
  const parent = c.parentId ? categories.find((x) => x.id === c.parentId) : null;
  return parent ? `${parent.name} › ${c.name}` : c.name;
}

/** Slug and parent slug for a category id (what the illustration picker needs). */
export function categoryRef(id: string | null, categories: Category[]) {
  const c = categories.find((x) => x.id === id);
  if (!c) return null;
  const parent = c.parentId ? categories.find((x) => x.id === c.parentId) : null;
  return { slug: c.slug, parent: parent ? { slug: parent.slug } : null };
}

/** A category id plus its subcategories' ids (for "everything in this category" filters). */
export function categoryWithChildren(id: string, categories: Category[]) {
  return [id, ...categories.filter((c) => c.parentId === id).map((c) => c.id)];
}

export type Product = {
  id: string;
  slug: string;
  name: string;
  summary: string | null;
  description: string | null;
  categoryId: string | null;
  category: (CategoryRef & { parent: CategoryRef | null }) | null;
  brand: string | null;
  priceNgn: number | null;
  priceOnRequest: boolean;
  stockStatus: StockStatus;
  specs: Spec[];
  images: ProductImage[];
  datasheet: Datasheet | null;
  kvaMin: number | null;
  kvaMax: number | null;
  featured: boolean;
  status: ProductStatus;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: string | null;
  updatedAt: string;
};

export const PRODUCT_COLUMNS =
  "id, slug, name, summary, description, category_id, brand, price_ngn, price_on_request, stock_status, specs, images, datasheet, kva_min, kva_max, featured, status, seo_title, seo_description, published_at, updated_at, category:product_categories(name, slug, sort_order, parent:parent_id(name, slug, sort_order))";

type Row = Record<string, unknown> & { category?: unknown };
type CategoryRef = { name: string; slug: string; sortOrder: number };
const ref = (r: Row): CategoryRef => ({ name: r.name as string, slug: r.slug as string, sortOrder: Number(r.sort_order ?? 0) });

// Supabase embeds may arrive as an object, a one-item array, an empty array or null. The parent is embedded through
// its FK column (parent:parent_id), because the "!parent_id" hint resolves to the children instead.
const one = (v: unknown): Row | null => {
  const x = Array.isArray(v) ? v[0] : v;
  return x && typeof x === "object" ? (x as Row) : null;
};

export function mapProduct(r: Row): Product {
  const cat = one(r.category);
  const parent = cat ? one(cat.parent) : null;
  return {
    id: r.id as string,
    slug: r.slug as string,
    name: r.name as string,
    summary: (r.summary as string) ?? null,
    description: (r.description as string) ?? null,
    categoryId: (r.category_id as string) ?? null,
    category: cat ? { ...ref(cat), parent: parent ? ref(parent) : null } : null,
    brand: (r.brand as string) ?? null,
    priceNgn: r.price_ngn == null ? null : Number(r.price_ngn),
    priceOnRequest: Boolean(r.price_on_request),
    stockStatus: r.stock_status as StockStatus,
    specs: (r.specs as Spec[]) ?? [],
    images: (r.images as ProductImage[]) ?? [],
    datasheet: (r.datasheet as Datasheet) ?? null,
    kvaMin: r.kva_min == null ? null : Number(r.kva_min),
    kvaMax: r.kva_max == null ? null : Number(r.kva_max),
    featured: Boolean(r.featured),
    status: r.status as ProductStatus,
    seoTitle: (r.seo_title as string) ?? null,
    seoDescription: (r.seo_description as string) ?? null,
    publishedAt: (r.published_at as string) ?? null,
    updatedAt: r.updated_at as string,
  };
}

export function mapCategory(r: Record<string, unknown>): Category {
  return {
    id: r.id as string,
    slug: r.slug as string,
    name: r.name as string,
    description: (r.description as string) ?? null,
    sortOrder: Number(r.sort_order ?? 0),
    parentId: (r.parent_id as string) ?? null,
  };
}

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
export const formatNaira = (n: number) => naira.format(n);
export const priceLabel = (p: Pick<Product, "priceOnRequest" | "priceNgn">) =>
  p.priceOnRequest || p.priceNgn == null ? "Price on request" : formatNaira(p.priceNgn);

/** Plain-text description → paragraphs (blank lines split them). No HTML is ever rendered from the CMS. */
export const paragraphs = (s: string | null) => (s ? s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) : []);
