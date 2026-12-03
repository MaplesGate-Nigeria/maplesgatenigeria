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
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { IconArrow } from "@/components/ui/icons";

export type ShopCategory = { slug: string; label: string; count: number; children: { slug: string; label: string; count: number }[] };
export type ShopItem = { id: string; top: string; sub: string | null; card: ReactNode };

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

export function ShopBrowser({ categories, items }: { categories: ShopCategory[]; items: ShopItem[] }) {
  const [active, setActive] = useState(ALL);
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
    };
    read();
    window.addEventListener("popstate", read);
    window.addEventListener("hashchange", read);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener("hashchange", read);
    };
    // categories come from the server and don't change after render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Write the view into the address (one history entry per change). */
  function remember(next: { active: string; page: number; size: number }) {
    const q = new URLSearchParams(window.location.search);
    if (next.page > 1) q.set("page", String(next.page));
    else q.delete("page");
    if (next.size !== DEFAULT_SIZE) q.set("show", String(next.size));
    else q.delete("show");
    const search = q.toString();
    window.history.pushState(null, "", `${window.location.pathname}${search ? `?${search}` : ""}${next.active ? `#${next.active}` : ""}`);
  }

  /** Bring the grid's top back into view when it has scrolled above the screen. */
  function toGridTop() {
    if ((gridRef.current?.getBoundingClientRect().top ?? 0) < 0) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gridRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }

  function choose(slug: string) {
    setActive(slug);
    setPage(1);
    const top = slug ? parentOf(slug) : null;
    if (top) setOpen(new Set([top]));
    setListOpen(false);
    remember({ active: slug, page: 1, size });
    toGridTop();
  }

  function goTo(n: number) {
    setPage(n);
    remember({ active, page: n, size });
    toGridTop();
  }

  function resize(n: number) {
    // Keep the first card on screen in view: land on the page that now holds it.
    const first = (current - 1) * size;
    const p = Math.floor(first / n) + 1;
    setSize(n);
    setPage(p);
    remember({ active, page: p, size: n });
  }

  const toggle = (slug: string) => setOpen((o) => (o.has(slug) ? new Set() : new Set([slug])));

  const shows = (it: ShopItem) => active === ALL || it.top === active || it.sub === active;
  const matching = items.filter(shows);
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
          {labelOf(active)}: {visible} product{visible === 1 ? "" : "s"}
          {pages > 1 ? `, page ${current} of ${pages}` : ""}
        </p>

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
