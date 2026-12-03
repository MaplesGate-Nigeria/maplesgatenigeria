// Public catalogue: a category list on the left and every product as one continuous grid of cards, with no rules or
// headings between groups (owner, 2026-12-03). Picking a category filters the grid (ShopBrowser, client side; the
// cards themselves are rendered here on the server). Products run in the admin's category order, at most three cards
// in a row; bone cards with navy ink, never a navy surface. Each card shows the cover photo (or the product's drawing,
// labelled), name, brand, price (or "Price on request") and availability. The whole page sits on paper: no pure
// white surfaces mixed in. No wishlist or cart button: there is no checkout yet, so the card's action is the product
// page, where the quote request lives.
import Image from "next/image";
import Link from "next/link";
import { ArtImage, artKeyFor, IllustrationTag } from "@/components/shop/art";
import { ShopBrowser, type ShopCategory, type ShopItem } from "@/components/shop/ShopBrowser";
import { ShopTagline } from "@/components/shop/ShopTagline";
import { IconArrow } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { mediaUrl } from "@/lib/media";
import { priceLabel, stockLabel, type Product } from "@/lib/shop/schema";

type Sub = { value: string; label: string | null; order: number; items: Product[] };
type Group = { value: string; label: string; order: number; count: number; subs: Map<string, Sub> };

const LAST = Number.MAX_SAFE_INTEGER;
const byOrder = <T extends { order: number; label: string | null }>(a: T, b: T) => a.order - b.order || (a.label ?? "").localeCompare(b.label ?? "");

export function ShopCatalog({ products }: { products: Product[] }) {
  // Group by top-level category; inside it, products filed directly under the top level come first, then each
  // subcategory in order. Products whose category was deleted go last, under "Other products".
  const groups = new Map<string, Group>();
  for (const p of products) {
    const top = p.category?.parent ?? p.category;
    const value = top?.slug ?? "other";
    const g = groups.get(value) ?? { value, label: top?.name ?? "Other products", order: top?.sortOrder ?? LAST, count: 0, subs: new Map() };
    const sub = p.category?.parent ? p.category : null;
    const sv = sub?.slug ?? "";
    const s = g.subs.get(sv) ?? { value: sv, label: sub?.name ?? null, order: sub ? sub.sortOrder : -1, items: [] };
    s.items.push(p);
    g.subs.set(sv, s);
    g.count++;
    groups.set(value, g);
  }
  const ordered = [...groups.values()].sort(byOrder);

  const categories: ShopCategory[] = ordered.map((g) => ({
    slug: g.value,
    label: g.label,
    count: g.count,
    children: [...g.subs.values()]
      .sort(byOrder)
      .filter((s) => s.label)
      .map((s) => ({ slug: s.value, label: s.label as string, count: s.items.length })),
  }));
  const items: ShopItem[] = ordered.flatMap((g) =>
    [...g.subs.values()].sort(byOrder).flatMap((s) =>
      s.items.map((p) => ({ id: p.id, top: g.value, sub: s.value || null, card: <ProductCard product={p} /> })),
    ),
  );

  return (
    <section className="bg-paper">
      <Container className="py-16 md:py-24">
        <div className="mb-14 md:mb-20">
          <ShopTagline />
        </div>
        <ShopBrowser categories={categories} items={items} />
      </Container>
    </section>
  );
}

function ProductCard({ product: p }: { product: Product }) {
  const cover = p.images[0];
  const onRequest = p.priceOnRequest || p.priceNgn == null;
  return (
    <Link
      href={`/shop/${p.slug}`}
      className="group flex w-full flex-col rounded-[22px] bg-paper p-2.5 shadow-[inset_0_0_0_1.5px_var(--color-navy-900)] transition-[translate,box-shadow] duration-300 ease-(--ease-current) hover:-translate-y-1 hover:shadow-[inset_0_0_0_1.5px_var(--color-navy-900),0_14px_28px_-16px_rgb(9_35_87/0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative aspect-4/3 overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_var(--color-navy-200)]">
        {cover ? (
          <Image
            src={mediaUrl(cover.key)}
            alt={cover.alt}
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-(--ease-current) group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        ) : (
          <>
            <ArtImage artKey={artKeyFor(p.category, p)} className="absolute inset-0 size-full p-5 transition-transform duration-500 ease-(--ease-current) group-hover:scale-[1.03] motion-reduce:transition-none" />
            <IllustrationTag className="bottom-2.5 left-2.5" />
          </>
        )}
        {p.featured && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-paper px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-navy-900 shadow-[inset_0_0_0_1px_var(--color-navy-900)]">
            Featured
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-2.5 pb-1.5 pt-4">
        <h3 className="line-clamp-2 text-[19px] font-bold leading-snug text-navy-900 group-hover:text-signal-ink">{p.name}</h3>
        {p.brand && <p className="mt-1 truncate text-[14px] text-navy-600">{p.brand}</p>}

        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          <div className="min-w-0">
            <p className={`font-bold tabular-nums leading-tight text-ink ${onRequest ? "text-[18px]" : "text-[26px] font-black"}`}>{priceLabel(p)}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-navy-700">
              <span aria-hidden className={`size-2 rounded-full ${p.stockStatus === "out_of_stock" ? "bg-navy-300" : "bg-signal"}`} />
              {stockLabel(p.stockStatus)}
            </p>
          </div>
          {/* Decorative: the whole card is the link. */}
          <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-signal text-white transition-colors group-hover:bg-signal-hover">
            <IconArrow className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </span>
        </div>
      </div>
    </Link>
  );
}
