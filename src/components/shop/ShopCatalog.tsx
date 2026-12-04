// Public catalogue: a category list on the left and every product as one continuous grid of cards, with no rules or
// headings between groups (owner, 2026-12-03). Picking a category filters the grid (ShopBrowser, client side; the
// cards themselves are rendered here on the server). Products run in the admin's category order, at most three cards
// in a row; navy ink on paper, never a navy surface. Card (owner, 2026-12-04: a middle ground between the JMG and
// Mikano cards, no card border, no frame): the cover photo (or the product's drawing, labelled) straight on the
// same paper as the page (owner: never mix warm white and bone white), brand,
// name, power rating for generators (kVA), a price only when one is set, then "Details" and "Data sheet" (when there
// is a PDF) links and an "Enquire" button that opens the product page with its quote form open (#enquire). Cards
// never say "Price on request" or show availability; the product page does. No wishlist or cart: no checkout yet.
import Image from "next/image";
import Link from "next/link";
import { ArtImage, artKeyFor, IllustrationTag } from "@/components/shop/art";
import { ShopBrowser, type ShopCategory, type ShopItem } from "@/components/shop/ShopBrowser";
import { ShopTagline } from "@/components/shop/ShopTagline";
import { IconArrow } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { mediaUrl } from "@/lib/media";
import { kvaLabel } from "@/lib/shop/kva";
import { formatNaira, type Product } from "@/lib/shop/schema";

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
      s.items.map((p) => ({
        id: p.id,
        top: g.value,
        sub: s.value || null,
        kva: p.kvaMin != null && p.kvaMax != null ? ([p.kvaMin, p.kvaMax] as const) : null,
        card: <ProductCard product={p} />,
      })),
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
  const price = !p.priceOnRequest && p.priceNgn != null ? formatNaira(p.priceNgn) : null;
  const rating = kvaLabel(p.kvaMin, p.kvaMax);
  const href = `/shop/${p.slug}`;
  return (
    <article className="group/card flex w-full flex-col">
      {/* The image repeats the name link, so it's skipped by keyboard and screen readers. */}
      <Link href={href} tabIndex={-1} aria-hidden className="relative block aspect-4/3 overflow-hidden rounded-[18px] bg-paper">
        {cover ? (
          <Image
            src={mediaUrl(cover.key)}
            alt=""
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-(--ease-current) group-hover/card:scale-[1.03] motion-reduce:transition-none"
          />
        ) : (
          <>
            <ArtImage artKey={artKeyFor(p.category, p)} className="absolute inset-0 size-full p-6 transition-transform duration-500 ease-(--ease-current) group-hover/card:scale-[1.03] motion-reduce:transition-none" />
            <IllustrationTag className="bottom-3 left-3" />
          </>
        )}
        {p.featured && (
          <span className="absolute right-3 top-3 rounded-full bg-paper px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-navy-900 shadow-[inset_0_0_0_1px_var(--color-navy-900)]">
            Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col pt-5">
        {p.brand && <p className="truncate font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-navy-600">{p.brand}</p>}
        <h3 className={`line-clamp-2 text-[20px] font-bold leading-snug text-navy-900 ${p.brand ? "mt-1.5" : ""}`}>
          <Link href={href} className="hover:text-signal-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal">
            {p.name}
          </Link>
        </h3>
        {rating && <p className="mt-1.5 text-[15px] tabular-nums text-navy-700">{rating}</p>}
        {price && <p className="mt-3 text-[22px] font-black leading-none tabular-nums text-ink">{price}</p>}

        <div className="mt-auto pt-5">
          <p className="flex flex-wrap gap-x-6 gap-y-2 text-[14px] font-semibold">
            <Link href={href} aria-label={`Details: ${p.name}`} className="group/l inline-flex items-center gap-1 text-navy-900 underline decoration-navy-300 underline-offset-4 hover:text-signal-ink hover:decoration-current">
              Details
              <IconArrow className="size-3.5 -rotate-45 transition-transform group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5 motion-reduce:transition-none" />
            </Link>
            {p.datasheet && (
              <a
                href={mediaUrl(p.datasheet.key)}
                target="_blank"
                rel="noopener"
                aria-label={`Data sheet for ${p.name} (PDF, opens in a new tab)`}
                className="group/l inline-flex items-center gap-1 text-navy-900 underline decoration-navy-300 underline-offset-4 hover:text-signal-ink hover:decoration-current"
              >
                Data sheet
                <IconArrow className="size-3.5 rotate-90 transition-transform group-hover/l:translate-y-0.5 motion-reduce:transition-none" />
              </a>
            )}
          </p>
          <Link
            href={`${href}#enquire`}
            aria-label={`Enquire about ${p.name}`}
            className="group/l mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-[12px] text-[15px] font-semibold text-navy-900 shadow-[inset_0_0_0_1.5px_var(--color-navy-900)] transition-colors hover:text-signal-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
          >
            Enquire
            <IconArrow className="size-4 transition-transform group-hover/l:translate-x-0.5 motion-reduce:transition-none" />
          </Link>
        </div>
      </div>
    </article>
  );
}
