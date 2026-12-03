import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProduct } from "@/app/admin/actions";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { ProductForm } from "@/components/admin/ProductForm";
import { categoryArtKeys } from "@/components/shop/art";
import { IconExternal } from "@/components/admin/icons";
import { dangerButton, dateFmt, Flash, PageHeader, Panel, smallButton, StatusPill } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth/dal";
import { CATALOG_ROLES } from "@/lib/auth/roles";
import { mapCategory, mapProduct, PRODUCT_COLUMNS } from "@/lib/shop/schema";

export const metadata: Metadata = { title: "Edit product" };

// Reads the staff session on every request; navigations here may block on the server (see admin/layout.tsx).
export const instant = false;

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const { supabase, user } = await requireStaff(CATALOG_ROLES);
  const { id } = await params;
  const { saved } = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  const [{ data: row }, { data: cats }] = await Promise.all([
    supabase.from("products").select(PRODUCT_COLUMNS).eq("id", id).maybeSingle(),
    supabase.from("product_categories").select("*").order("sort_order").order("name"),
  ]);
  if (!row) notFound();
  const product = mapProduct(row);
  const categories = (cats ?? []).map(mapCategory);

  return (
    <>
      <PageHeader
        title={product.name}
        crumbs={[{ href: "/admin/products", label: "Products" }]}
        lede={
          <span className="inline-flex flex-wrap items-center gap-x-4 gap-y-1">
            <StatusPill status={product.status} />
            <span>Last edited {dateFmt.format(new Date(product.updatedAt))}</span>
          </span>
        }
        action={
          product.status === "published" ? (
            <Link href={`/shop/${product.slug}`} target="_blank" className={smallButton}>
              View on the website <IconExternal className="size-3.5" />
            </Link>
          ) : undefined
        }
      />
      {saved && <Flash>Saved.{product.status === "published" ? " The shop page is updated." : ""}</Flash>}

      <ProductForm key={product.updatedAt} product={product} categories={categories} categoryArt={categoryArtKeys(categories)} />

      {/* Deleting is admin only (owner, 2026-12-03); editors archive instead. */}
      {user.role === "admin" ? (
        <Panel
          className="mt-8"
          title="Delete this product"
          description="This removes it from the website and deletes its photos and datasheet. It can't be undone. To hide it but keep the record, set it to Archived instead."
        >
          <form action={deleteProduct}>
            <input type="hidden" name="id" value={product.id} />
            <ConfirmSubmit message={`Delete “${product.name}” for good?`} className={dangerButton}>Delete product</ConfirmSubmit>
          </form>
        </Panel>
      ) : (
        <p className="mt-8 text-[13px] text-navy-600">(Only an admin can delete a product. To take it off the website, set its status to Archived.)</p>
      )}
    </>
  );
}
