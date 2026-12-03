// Categories: the one way products are grouped (owner, 2026-12-02), with one optional level of subcategories
// (e.g. Equipment & Machinery › Lifting Equipment). The shop lists them in Position order.
import type { Metadata } from "next";
import { deleteCategory } from "@/app/admin/actions";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { eyebrow, Flash, PageHeader, Panel } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth/dal";
import { CATALOG_ROLES } from "@/lib/auth/roles";
import { categoryTree, mapCategory, type Category } from "@/lib/shop/schema";

export const metadata: Metadata = { title: "Categories" };

// Reads the staff session on every request; navigations here may block on the server (see admin/layout.tsx).
export const instant = false;

export default async function CategoriesPage({ searchParams }: PageProps<"/admin/categories">) {
  const { supabase, user } = await requireStaff(CATALOG_ROLES);
  const canDelete = user.role === "admin"; // deleting is admin only (owner, 2026-12-03)
  const { deleted, error } = await searchParams;
  const [{ data }, { data: used }] = await Promise.all([
    supabase.from("product_categories").select("*").order("sort_order").order("name"),
    supabase.from("products").select("category_id").not("category_id", "is", null),
  ]);
  const categories = (data ?? []).map(mapCategory);
  const tree = categoryTree(categories);
  const parents: Category[] = categories.filter((c) => tree.some((t) => t.id === c.id));
  const counts = new Map<string, number>();
  for (const r of used ?? []) counts.set(r.category_id as string, (counts.get(r.category_id as string) ?? 0) + 1);
  const subCount = categories.length - tree.length;

  const row = (c: Category, opts: { total: number; own: number; children: number; sub?: boolean }) => (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
        <span className={`flex min-w-0 items-center gap-3 ${opts.sub ? "pl-6 md:pl-10" : ""}`}>
          {opts.sub && <span aria-hidden className="-ml-4 h-px w-3 shrink-0 bg-navy-300" />}
          <span className={`${eyebrow} w-10 shrink-0 tabular-nums`}>{c.sortOrder}</span>
          <span className="min-w-0">
            <span className={`block truncate text-[14px] text-navy-900 ${opts.sub ? "font-medium" : "font-semibold"}`}>{c.name}</span>
            <span className="block truncate font-mono text-[12px] text-navy-500">
              {c.slug} · {opts.total} product{opts.total === 1 ? "" : "s"}
              {opts.children > 0 && ` · ${opts.children} subcategor${opts.children === 1 ? "y" : "ies"}`}
            </span>
          </span>
        </span>
        <span className="text-[13px] font-semibold text-navy-800 underline decoration-navy-300 underline-offset-4 group-open:hidden">Edit</span>
        <span className="hidden text-[13px] font-semibold text-navy-600 group-open:inline">Close</span>
      </summary>
      <div className={`mt-4 rounded-lg bg-navy-50 p-4 ${opts.sub ? "md:ml-10" : ""}`}>
        <CategoryForm category={c} parents={parents} hasChildren={opts.children > 0} />
        <form action={deleteCategory} className="mt-4">
          <input type="hidden" name="id" value={c.id} />
          {!canDelete ? (
            <p className="text-[13px] text-navy-600">(Only an admin can delete a category.)</p>
          ) : opts.children > 0 ? (
            <p className="text-[13px] text-navy-600">(To delete it, move or delete its subcategories first.)</p>
          ) : (
            <ConfirmSubmit
              message={
                opts.own
                  ? `Delete “${c.name}”? Its ${opts.own} product${opts.own === 1 ? "" : "s"} will show under “Other products” until moved.`
                  : `Delete “${c.name}”?`
              }
              className="text-[13px] font-semibold text-signal-ink underline-offset-4 hover:underline"
            >
              Delete category
            </ConfirmSubmit>
          )}
        </form>
      </div>
    </details>
  );

  return (
    <>
      <PageHeader title="Categories" lede="How products are grouped on the shop, e.g. Solar › Solar-Powered Water Pumping. Every product belongs to one." />
      {deleted && <Flash>Category deleted. Its products need a new category before their next save.</Flash>}
      {error === "has-children" && <Flash tone="error">That category still has subcategories. Move or delete its subcategories first.</Flash>}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Panel
          flush
          title={`${tree.length} categor${tree.length === 1 ? "y" : "ies"}${subCount ? `, ${subCount} subcategor${subCount === 1 ? "y" : "ies"}` : ""}`}
          description="In the order the shop shows them. Product counts include subcategories. Open one to rename, move, reorder or delete it."
        >
          {categories.length === 0 ? (
            <p className="px-4 pb-4 text-[14px] text-navy-600 md:px-5">No categories yet. Add the first one to start adding products.</p>
          ) : (
            <ul className="divide-y divide-navy-100 border-t border-navy-100">
              {tree.map((t) => {
                const own = counts.get(t.id) ?? 0;
                const total = own + t.children.reduce((n, c) => n + (counts.get(c.id) ?? 0), 0);
                return (
                  <li key={t.id}>
                    <div className="px-4 py-3 md:px-5">{row(t, { total, own, children: t.children.length })}</div>
                    {t.children.length > 0 && (
                      <ul className="divide-y divide-navy-100 border-t border-navy-100 bg-paper/40">
                        {t.children.map((c) => {
                          const n = counts.get(c.id) ?? 0;
                          return (
                            <li key={c.id} className="px-4 py-2.5 md:px-5">
                              {row(c, { total: n, own: n, children: 0, sub: true })}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <Panel title="Add a category" description="(A group of products on the shop page, e.g. Diesel generators.)" className="xl:sticky xl:top-20">
          <CategoryForm parents={parents} />
        </Panel>
      </div>
    </>
  );
}
