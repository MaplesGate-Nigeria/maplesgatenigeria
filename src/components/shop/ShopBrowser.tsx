"use client";

// The shop's category list and card grid (owner, 2026-12-03: categories as a collapsible list on the left, products as
// one continuous grid with no rules or headings between groups). The cards are rendered on the server and passed in;
// this component only filters them. The chosen category is kept in the address hash (#lifting-equipment), so a
// filtered view can be shared and the back button works.
// Collapsing: each top-level category's subcategories fold under a chevron, one group open at a time (an accordion), so
// the sticky list stays short enough to fit without a scrollbar (owner: no overflow sliders on the list). The group
// being browsed opens by itself.
// On phones the whole list folds behind a "Categories" button above the grid and closes again after a pick.
// Pagination (owner, 2026-12-03): Previous / page numbers / Next under the grid, and a "Show" dropdown above it for
// how many cards a page holds (50 at most). Page and page size live in the query string (?page=2&show=36), the
// category in the hash, so every view can be shared and back/forward steps through them. Cards on other pages are
// hidden, not removed, so their lazy images never load until shown.
// kVA slider (owner, 2026-12-04): on Power Generating Sets, Diesel Generators and Gas Generators a power-rating range
// slider sits above the grid. A product shows when its kVA range overlaps the chosen one; unrated products show only
// while the slider spans everything. The range lives in the query (?kva=20-500) and is dropped on other categories.
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { KvaRange } from "@/components/shop/KvaRange";
import { IconArrow } from "@/components/ui/icons";
import { formatKva, KVA_CATEGORY_SLUGS, KVA_STEPS, kvaOverlaps } from "@/lib/shop/kva";

export type ShopCategory = { slug: string; label: string; count: number; children: { slug: string; label: string; count: number }[] };
/** kva: the product's power rating range in kVA, or null when it isn't rated. */
export type ShopItem = { id: string; top: string; sub: string | null; kva: readonly [number, number] | null; card: ReactNode };
type Range = [number, number];

const KVA_SLUGS: readonly string[] = KVA_CATEGORY_SLUGS;

const ALL = "";
const SIZES = [12, 24, 36, 50] as const;
const DEFAULT_SIZE = 24;

/** Page numbers to show: first, last, and the current page with one either side; null marks a gap. */
function pageList(page: number, pages: number): (number | null)[] {
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const out: (number | null)[] = [];
  let prev = 0;
  for (const n of [...keep].sort((a, b) => a - b)) {
    if (n - prev === 2) out.push(n - 1); // a gap of one page: show it rather than an ellipsis
    else if (n - prev > 2) out.push(null);
    out.push(n);
    prev = n;
  }
  return out;
}

function Chevron({ open, className = "" }: { open: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" className={`size-4 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""} ${className}`}>
      <path d="M4 6l4 4 4-4" />
    </svg>
  );
}

/** Slider stops: the standard sizes, plus a stop for any rated product outside them. */
function stopsFor(items: ShopItem[]) {
  const rated = items.flatMap((it) => (it.kva ? [it.kva[0], it.kva[1]] : []));
  const lowest = Math.min(...rated);
  const highest = Math.max(...rated);
  return [...(lowest < KVA_STEPS[0] ? [lowest] : []), ...KVA_STEPS, ...(highest > KVA_STEPS[KVA_STEPS.length - 1] ? [highest] : [])];
}

/** Index of the stop nearest to a kVA value. */
const nearest = (steps: number[], v: number) => steps.reduce((best, s, i) => (Math.abs(s - v) < Math.abs(steps[best] - v) ? i : best), 0);

export function ShopBrowser({ categories, items }: { categories: ShopCategory[]; items: ShopItem[] }) {
  const steps = stopsFor(items);
  const full: Range = [0, steps.length - 1];
  const [active, setActive] = useState(ALL);
  const [range, setRange] = useState<Range>(full);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [listOpen, setListOpen] = useState(false); // phones only
  const [page, setPage] = useState(1);
  const [size, setSize] = useState<number>(DEFAULT_SIZE);
  const gridRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const parentOf = (slug: string) => categories.find((c) => c.slug === slug || c.children.some((s) => s.slug === slug))?.slug ?? null;
  const labelOf = (slug: string) =>
    slug === ALL ? "All products" : categories.flatMap((c) => [c, ...c.children]).find((c) => c.slug === slug)?.label ?? "All products";

  // Read the address on load and on back/forward: category from the hash, page and page size from the query.
  useEffect(() => {
    const read = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      const top = h ? parentOf(h) : null;
      setActive(top ? h : ALL);
      if (top) setOpen(new Set([top]));
      const q = new URLSearchParams(window.location.search);
      const show = Number(q.get("show"));
      setSize((SIZES as readonly number[]).includes(show) ? show : DEFAULT_SIZE);
      const n = Number(q.get("page"));
      setPage(Number.isInteger(n) && n > 1 ? n : 1);
      const kva = /^(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)$/.exec(q.get("kva") ?? "");
      const lo = kva ? nearest(steps, Number(kva[1])) : 0;
      const hi = kva ? nearest(steps, Number(kva[2])) : steps.length - 1;
      setRange(top && KVA_SLUGS.includes(h) && lo <= hi ? [lo, hi] : [0, steps.length - 1]);
    };
    read();
    window.addEventListener("popstate", read);
    window.addEventListener("hashchange", read);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener("hashchange", read);
    };
    // categories and items come from the server and don't change after render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Write the view into the address: one history entry per change, or none while dragging the slider (replace). */
  function remember(next: { active: string; page: number; size: number; range?: Range }, replace = false) {
    const q = new URLSearchParams(window.location.search);
    if (next.page > 1) q.set("page", String(next.page));
    else q.delete("page");
    if (next.size !== DEFAULT_SIZE) q.set("show", String(next.size));
    else q.delete("show");
    const r = next.range ?? full;
    if (KVA_SLUGS.includes(next.active) && (r[0] > 0 || r[1] < steps.length - 1)) q.set("kva", `${steps[r[0]]}-${steps[r[1]]}`);
    else q.delete("kva");
    const search = q.toString();
    const url = `${window.location.pathname}${search ? `?${search}` : ""}${next.active ? `#${next.active}` : ""}`;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }

  /** Bring the grid's top back into view when it has scrolled above the screen. */
  function toGridTop() {
    if ((gridRef.current?.getBoundingClientRect().top ?? 0) < 0) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gridRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }

  function choose(slug: string) {
    // Moving between the generator categories keeps the kVA range; anywhere else drops it.
    const keep = KVA_SLUGS.includes(slug) ? range : full;
    setActive(slug);
    setPage(1);
    setRange(keep);
    const top = slug ? parentOf(slug) : null;
    if (top) setOpen(new Set([top]));
    setListOpen(false);
    remember({ active: slug, page: 1, size, range: keep });
    toGridTop();
  }

  function goTo(n: number) {
    setPage(n);
    remember({ active, page: n, size, range });
    toGridTop();
  }

  function setKva(next: Range) {
    setRange(next);
    setPage(1);
    remember({ active, page: 1, size, range: next }, true);
  }

  function resize(n: number) {
    // Keep the first card on screen in view: land on the page that now holds it.
    const first = (current - 1) * size;
    const p = Math.floor(first / n) + 1;
    setSize(n);
    setPage(p);
    remember({ active, page: p, size: n, range });
  }

  const toggle = (slug: string) => setOpen((o) => (o.has(slug) ? new Set() : new Set([slug])));

  const inCategory = (it: ShopItem) => active === ALL || it.top === active || it.sub === active;
  const sliding = KVA_SLUGS.includes(active);
  const narrowed = sliding && (range[0] > 0 || range[1] < steps.length - 1);
  const inRange = (it: ShopItem) => !narrowed || (it.kva !== null && kvaOverlaps(it.kva, steps[range[0]], steps[range[1]]));
  const here = items.filter(inCategory);
  const matching = here.filter(inRange);
  const visible = matching.length;
  const pages = Math.max(1, Math.ceil(visible / size));
  const current = Math.min(page, pages); // a stale ?page= past the end shows the last page
  const from = (current - 1) * size;
  const onPage = new Set(matching.slice(from, from + size).map((it) => it.id));
  const shownTo = Math.min(from + size, visible);

  const entry = (slug: string, label: string, count: number, sub: boolean) => {
    const on = active === slug;
    return (
      <button
        type="button"
        onClick={() => choose(slug)}
        aria-current={on ? "true" : undefined}
        className={`relative flex min-w-0 flex-1 items-baseline justify-between gap-3 py-1.5 text-left transition-colors ${
          sub ? "text-[14px]" : "text-[15px] font-semibold"
        } ${on ? "text-signal-ink" : "text-navy-800 hover:text-signal-ink"}`}
      >
        <span aria-hidden className={`absolute top-1/2 h-4 w-[3px] -translate-y-1/2 bg-signal transition-opacity ${sub ? "-left-8" : "-left-4"} ${on ? "opacity-100" : "opacity-0"}`} />
        <span>{label}</span>
        <span className="font-mono text-[12px] font-normal text-navy-500">{count}</span>
      </button>
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-12">
      <nav aria-label="Shop categories" className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        {/* Phones: the list folds behind this button */}
        <button
          type="button"
          onClick={() => setListOpen((v) => !v)}
          aria-expanded={listOpen}
          aria-controls={listId}
          className="flex w-full items-center justify-between gap-4 rounded-[14px] px-4 py-3 text-left shadow-[inset_0_0_0_1.5px_var(--color-navy-900)] lg:hidden"
        >
          <span className="min-w-0">
            <span className="block font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-navy-600">Categories</span>
            <span className="block truncate text-[16px] font-semibold text-navy-900">
              {labelOf(active)} <span className="font-mono text-[12px] font-normal text-navy-500">{visible}</span>
            </span>
          </span>
          <Chevron open={listOpen} className="shrink-0 text-navy-900" />
        </button>

        <p className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-navy-600 max-lg:hidden">Categories</p>
        <ul id={listId} className={`space-y-2 pl-4 max-lg:mt-3 max-lg:rounded-[14px] max-lg:py-3 max-lg:pr-3 max-lg:shadow-[inset_0_0_0_1px_var(--color-navy-200)] lg:mt-4 ${listOpen ? "" : "max-lg:hidden"}`}>
          <li className="flex">{entry(ALL, "All products", items.length, false)}</li>
          {categories.map((c) => {
            const expanded = open.has(c.slug);
            const subId = `${listId}-${c.slug}`;
            return (
              <li key={c.slug}>
                <div className="flex items-center gap-1">
                  {entry(c.slug, c.label, c.count, false)}
                  {c.children.length > 0 && (
                    <button
                      type="button"
                      onClick={() => toggle(c.slug)}
                      aria-expanded={expanded}
                      aria-controls={subId}
                      aria-label={`${expanded ? "Hide" : "Show"} ${c.label} groups`}
                      className="-mr-1 flex size-8 shrink-0 items-center justify-center rounded-full text-navy-700 transition-colors hover:bg-navy-50 hover:text-navy-900"
                    >
                      <Chevron open={expanded} />
                    </button>
                  )}
                </div>
                {c.children.length > 0 && (
                  <ul id={subId} hidden={!expanded} className="mb-2 ml-4 mr-8 mt-0.5 space-y-0.5">
                    {c.children.map((s) => (
                      <li key={s.slug} className="flex">{entry(s.slug, s.label, s.count, true)}</li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div ref={gridRef} className="min-w-0 scroll-mt-28">
        <h2 className="sr-only">Products</h2>
        <p aria-live="polite" className="sr-only">
          {labelOf(active)}
          {narrowed ? `, ${formatKva(steps[range[0]])} to ${formatKva(steps[range[1]])}` : ""}: {visible} product{visible === 1 ? "" : "s"}
          {pages > 1 ? `, page ${current} of ${pages}` : ""}
        </p>

        {sliding && (
          <KvaRange
            steps={steps}
            value={range}
            onChange={setKva}
            onReset={() => setKva(full)}
            matches={visible}
            unrated={here.filter((it) => it.kva === null).length}
          />
        )}

        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-navy-600">
            {visible === 0 ? "No products" : `Showing ${from + 1}–${shownTo} of ${visible}`}
          </p>
          <label className="flex items-center gap-2.5 text-[14px] text-navy-700">
            Show
            <span className="relative">
              <select
                value={size}
                onChange={(e) => resize(Number(e.target.value))}
                className="h-9 cursor-pointer appearance-none rounded-[10px] bg-paper py-0 pl-3 pr-8 text-[14px] font-semibold tabular-nums text-navy-900 shadow-[inset_0_0_0_1.5px_var(--color-navy-900)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                {SIZES.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              <Chevron open={false} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-navy-900" />
            </span>
            per page
          </label>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-6">
          {items.map((it) => (
            <li key={it.id} className={onPage.has(it.id) ? "flex min-w-0" : "hidden"}>
              {it.card}
            </li>
          ))}
        </ul>

        {visible === 0 && narrowed && (
          <p className="border-y border-navy-200 py-6 text-[16px] text-navy-800">
            No products listed in this range yet. Widen the range, or{" "}
            <Link href="/contact" className="font-semibold text-signal-ink underline-offset-4 hover:underline">ask us for the size you need</Link>.
          </p>
        )}

        {pages > 1 && (
          <nav aria-label="Pages" className="mt-10 flex flex-wrap items-center justify-center gap-x-2 gap-y-5 sm:justify-between">
            <PageStep dir="prev" disabled={current === 1} onClick={() => goTo(current - 1)} />
            <ol className="flex flex-wrap items-center gap-1 max-sm:order-first max-sm:w-full max-sm:justify-center">
              {pageList(current, pages).map((n, i) =>
                n === null ? (
                  <li key={`gap-${i}`} aria-hidden className="w-6 text-center font-mono text-[13px] text-navy-500">…</li>
                ) : (
                  <li key={n}>
                    <button
                      type="button"
                      onClick={() => goTo(n)}
                      aria-current={n === current ? "page" : undefined}
                      aria-label={`Page ${n}`}
                      className={`relative flex h-9 min-w-9 items-center justify-center rounded-[10px] px-2 font-mono text-[14px] tabular-nums transition-colors ${
                        n === current
                          ? "font-semibold text-navy-900 shadow-[inset_0_0_0_1.5px_var(--color-navy-900)]"
                          : "text-navy-700 hover:bg-navy-50 hover:text-signal-ink"
                      }`}
                    >
                      {n}
                      <span aria-hidden className={`absolute -bottom-1.5 left-1/2 h-[3px] w-4 -translate-x-1/2 bg-signal ${n === current ? "" : "hidden"}`} />
                    </button>
                  </li>
                ),
              )}
            </ol>
            <PageStep dir="next" disabled={current === pages} onClick={() => goTo(current + 1)} />
          </nav>
        )}
      </div>
    </div>
  );
}

function PageStep({ dir, disabled, onClick }: { dir: "prev" | "next"; disabled: boolean; onClick: () => void }) {
  const next = dir === "next";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group inline-flex h-10 items-center gap-2 rounded-[12px] px-4 text-[15px] font-semibold text-navy-900 shadow-[inset_0_0_0_1.5px_var(--color-navy-900)] transition-colors hover:text-signal-ink disabled:cursor-not-allowed disabled:text-navy-400 disabled:shadow-[inset_0_0_0_1.5px_var(--color-navy-200)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
    >
      {!next && <IconArrow className="size-4 rotate-180 transition-transform duration-200 group-enabled:group-hover:-translate-x-0.5 motion-reduce:transition-none" />}
      {next ? "Next" : "Previous"}
      {next && <IconArrow className="size-4 transition-transform duration-200 group-enabled:group-hover:translate-x-0.5 motion-reduce:transition-none" />}
    </button>
  );
}
