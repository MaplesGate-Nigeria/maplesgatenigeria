// Product list: search, status, category (a main category includes its subcategories), availability and photo
// filters, as a ruled table (no card grid). Products without photos show their category illustration.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AddButton, Badge, dateFmt, Flash, input, PageHeader, select, smallButton, StatusPill } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth/dal";
import { CATALOG_ROLES } from "@/lib/auth/roles";
import { mediaUrl } from "@/lib/media";
import { ArtSprite, ArtUse, artKeyFor } from "@/components/shop/art";
import { categoryTree, categoryWithChildren, mapCategory, mapProduct, PRODUCT_COLUMNS, priceLabel, STATUSES, STATUS_VALUES, STOCK, stockLabel } from "@/lib/shop/schema";

export const metadata: Metadata = { title: "Products" };

// Reads the staff session on every request; navigations here may block on the server (see admin/layout.tsx).
export const instant = false;

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const { supabase } = await requireStaff(CATALOG_ROLES);
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 80);
  const status = (STATUS_VALUES as string[]).includes(one(sp.status)) ? one(sp.status) : "";
  // The category filter is a uuid; validate its shape here and let the query return nothing for an unknown id.
  const category = /^[0-9a-f-]{36}$/.test(one(sp.category)) ? one(sp.category) : "";
  const stock = STOCK.some((s) => s.value === one(sp.stock)) ? one(sp.stock) : "";
  const photos = one(sp.photos) === "none" ? "none" : "";

  // Categories come first: a main category's filter covers its subcategories too.
  const { data: catRows } = await supabase.from("product_categories").select("*").order("sort_order").order("name");
  const categories = (catRows ?? []).map(mapCategory);
  const tree = categoryTree(categories);

  let query = supabase.from("products").select(PRODUCT_COLUMNS).order("updated_at", { ascending: false }).limit(200);
  if (status) query = query.eq("status", status);
  if (category) query = query.in("category_id", categoryWithChildren(category, categories));
  if (stock) query = query.eq("stock_status", stock);
  if (photos) query = query.eq("images", "[]");
  if (q) query = query.or(`name.ilike.%${q.replace(/[%_,()\\]/g, " ")}%,brand.ilike.%${q.replace(/[%_,()\\]/g, " ")}%`);
  const { data, error } = await query;
  const products = (data ?? []).map(mapProduct);
  const filtered = Boolean(q || status || category || stock || photos);

  return (
    <>
      <PageHeader title="Products" lede="Everything in the shop catalogue. Only published products appear on the website." action={
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/products/import-photos" className={smallButton}>Import photos</Link>
            <AddButton href="/admin/products/new">Add a product</AddButton>
          </div>
        }
      />
      {sp.deleted && <Flash>Product deleted.</Flash>}
      {error && <Flash tone="error">Couldn&apos;t load products. Refresh to try again.</Flash>}

      <form className="mb-4 grid gap-2 rounded-xl bg-white p-3 shadow-card sm:grid-cols-2 lg:grid-cols-[1fr_150px_220px_170px_150px_auto] lg:items-center" role="search">
        <label className="block">
          <span className="sr-only">Search products</span>
          <input name="q" type="search" defaultValue={q} placeholder="(search by product name or brand)" className={`${input} mt-0`} />
        </label>
        <label className="block">
          <span className="sr-only">Status</span>
          <select name="status" defaultValue={status} className={`${select} mt-0`}>
            <option value="">(any status)</option>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="sr-only">Category</span>
          <select name="category" defaultValue={category} className={`${select} mt-0`}>
            <option value="">(any category)</option>
            {tree.map((t) =>
              t.children.length ? (
                <optgroup key={t.id} label={t.name}>
                  <option value={t.id}>All of {t.name}</option>
                  {t.children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </optgroup>
              ) : (
                <option key={t.id} value={t.id}>{t.name}</option>
              ),
            )}
          </select>
        </label>
        <label className="block">
          <span className="sr-only">Availability</span>
          <select name="stock" defaultValue={stock} className={`${select} mt-0`}>
            <option value="">(any availability)</option>
            {STOCK.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="sr-only">Photos</span>
          <select name="photos" defaultValue={photos} className={`${select} mt-0`}>
            <option value="">(any photos)</option>
            <option value="none">Needs photos</option>
          </select>
        </label>
        <div className="flex items-center gap-3">
          <button type="submit" className={smallButton}>Apply filters</button>
          {filtered && <Link href="/admin/products" className="self-center text-[14px] font-medium text-navy-700 underline-offset-4 hover:underline">Clear</Link>}
        </div>
      </form>

      {products.length === 0 ? (
        <div className="rounded-xl bg-white px-6 py-14 text-center shadow-card">
          <p className="text-[17px] font-bold text-navy-900">{filtered ? "No products match those filters." : "No products yet."}</p>
          {!filtered && <p className="mt-2 text-[15px] text-navy-700">Add your first product. Save it as a draft, then publish it when the details are ready. Photos can follow later.</p>}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-card">
          <ArtSprite keys={products.filter((p) => !p.images.length).map((p) => artKeyFor(p.category))} />
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead className="border-b border-navy-100 bg-navy-50/60 text-navy-600">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">Product</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Category</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Price</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Stock</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Status</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Edited</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {products.map((p) => (
                <tr key={p.id} className="group relative hover:bg-navy-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="relative size-10 shrink-0 overflow-hidden rounded-md bg-navy-50 shadow-[inset_0_0_0_1px_var(--color-navy-100)]">
                        {p.images[0] ? (
                          <Image src={mediaUrl(p.images[0].key)} alt="" fill sizes="44px" className="object-cover" />
                        ) : (
                          <ArtUse artKey={artKeyFor(p.category)} className="absolute inset-0 size-full p-0.5" />
                        )}
                      </span>
                      <span className="min-w-0">
                        <Link href={`/admin/products/${p.id}`} className="block truncate font-semibold text-navy-900 after:absolute after:inset-0 ">
                          {p.name}
                        </Link>
                        <span className="block truncate font-mono text-[12px] text-navy-500">/shop/{p.slug}</span>
                      </span>
                      {p.featured && <Badge tone="attention">Featured</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-navy-700">
                    {p.category ? (
                      <>
                        {p.category.parent && <span className="block text-[12px] text-navy-500">{p.category.parent.name} ›</span>}
                        {p.category.name}
                      </>
                    ) : (
                      <span className="text-navy-500">(none)</span>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-navy-900">{priceLabel(p)}</td>
                  <td className="px-4 py-3 text-navy-700">{stockLabel(p.stockStatus)}</td>
                  <td className="px-4 py-3"><StatusPill status={p.status} /></td>
                  <td className="px-4 py-3 whitespace-nowrap text-navy-600">{dateFmt.format(new Date(p.updatedAt))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
