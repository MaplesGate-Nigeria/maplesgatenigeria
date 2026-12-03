// Public catalogue: a jump list of top-level categories, then one ruled directory per category (in the admin's order),
// with a subheading per subcategory. Each row shows the cover photo (or the category's illustration, labelled), name,
// brand, summary, up to three key specs, the price (or "Price on request") and availability.
import Image from "next/image";
import Link from "next/link";
import { ArtSprite, ArtUse, artKeyFor, IllustrationTag } from "@/components/shop/art";
import { IconArrow } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { mediaUrl } from "@/lib/media";
import { priceLabel, stockLabel, type Product } from "@/lib/shop/schema";

type Sub = { value: string; label: string | null; order: number; items: Product[] };
type Group = { value: string; label: string; order: number; count: number; subs: Map<string, Sub> };

const LAST = Number.MAX_SAFE_INTEGER;
const byOrder = <T extends { order: number; label: string | null }>(a: T, b: T) => a.order - b.order || (a.label ?? "").localeCompare(b.label ?? "");

export function ShopCatalog({ products }: { products: Product[] }) {
  // Group by top-level category; inside it, products filed directly under the top level come first (no subheading),
  // then each subcategory in order. Products whose category was deleted go last, under "Other products".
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
  const artKeys = products.filter((p) => !p.images.length).map((p) => artKeyFor(p.category));

  return (
    <section className="bg-white">
      <ArtSprite keys={artKeys} />
      <Container className="py-16 md:py-24">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-4 border-b-[1.5px] border-navy-900 pb-5">
          <p className="font-mono text-[13px] font-medium uppercase tracking-[0.14em] text-navy-600">
            {products.length} product{products.length === 1 ? "" : "s"}
          </p>
          {ordered.length > 1 && (
            <nav aria-label="Shop categories">
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold">
                {ordered.map((g) => (
                  <li key={g.value}>
                    <a href={`#${g.value}`} className="text-navy-800 underline-offset-4 hover:text-signal-ink hover:underline">
                      {g.label} <span className="font-mono text-[13px] font-normal text-navy-500">{g.count}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        <div className="space-y-20 pt-12">
          {ordered.map((g) => (
            <section key={g.value} id={g.value} aria-labelledby={`${g.value}-h`} className="scroll-mt-28">
              <h2 id={`${g.value}-h`} className="text-h2 font-black text-ink">
                {g.label}
                <span className="text-signal">.</span>
              </h2>
              <div className="mt-6 space-y-10">
                {[...g.subs.values()].sort(byOrder).map((s) => (
                  <div key={s.value || "general"} id={s.value || undefined} className="scroll-mt-28">
                    {s.label && (
                      <h3 className="flex items-baseline justify-between gap-4 border-b border-navy-900 pb-2 text-[19px] font-bold text-navy-900">
                        {s.label}
                        <span className="font-mono text-[13px] font-normal text-navy-500">{s.items.length}</span>
                      </h3>
                    )}
                    <ul className={s.label ? "" : "border-t border-navy-900"}>
                      {s.items.map((p) => (
                        <li key={p.id}>
                          <ProductRow product={p} heading={s.label ? "h4" : "h3"} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </Container>
    </section>
  );
}

function ProductRow({ product: p, heading: H }: { product: Product; heading: "h3" | "h4" }) {
  const cover = p.images[0];
  const specs = p.specs.slice(0, 3);
  return (
    <Link
      href={`/shop/${p.slug}`}
      className="group relative grid gap-5 border-b border-navy-300 py-6 sm:grid-cols-[200px_1fr] md:grid-cols-[240px_1fr_auto] md:items-center md:gap-8"
    >
      <div className="relative aspect-4/3 overflow-hidden bg-paper">
        {cover ? (
          <Image
            src={mediaUrl(cover.key)}
            alt={cover.alt}
            fill
            sizes="(min-width: 768px) 240px, (min-width: 640px) 200px, 100vw"
            className="object-cover transition-transform duration-500 ease-(--ease-current) group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        ) : (
          <>
            <ArtUse artKey={artKeyFor(p.category)} className="absolute inset-0 size-full p-3" />
            <IllustrationTag />
          </>
        )}
      </div>
      <div className="min-w-0">
        <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-navy-600">
          {[p.featured ? "Featured" : null, p.brand].filter(Boolean).join(" · ")}
        </p>
        <H className="mt-1 text-[21px] font-bold leading-snug text-navy-900 group-hover:text-signal-ink">{p.name}</H>
        {p.summary && <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-navy-700">{p.summary}</p>}
        {specs.length > 0 && (
          <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[14px]">
            {specs.map((s) => (
              <div key={s.key} className="flex gap-1.5">
                <dt className="text-navy-600">{s.key}</dt>
                <dd className="font-semibold tabular-nums text-navy-900">
                  {s.value}
                  {s.unit && ` ${s.unit}`}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div className="flex items-center justify-between gap-6 md:flex-col md:items-end md:text-right">
        <div>
          <p className="text-[19px] font-bold tabular-nums text-navy-900">{priceLabel(p)}</p>
          <p className="mt-0.5 text-[14px] text-navy-600">{stockLabel(p.stockStatus)}</p>
        </div>
        <IconArrow className="size-5 text-signal-ink transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
      </div>
      <span aria-hidden className="absolute inset-x-0 -bottom-px h-[2px] origin-left scale-x-0 bg-signal transition-[scale] duration-300 ease-(--ease-current) group-hover:scale-x-100 motion-reduce:transition-none" />
    </Link>
  );
}
