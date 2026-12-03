// Dashboard analytics from real catalogue data only (no invented traffic or sales; CLAUDE.md → no fabricated
// content). Pure functions over product rows, so the dashboard page stays a thin server component.
import { STOCK, type StockStatus } from "./schema";

export const INSIGHT_COLUMNS =
  "id, name, slug, status, stock_status, featured, price_ngn, price_on_request, images, specs, summary, description, category_id, created_at, published_at, updated_at";

export type InsightRow = {
  id: string;
  name: string;
  slug: string;
  status: "draft" | "published" | "archived";
  stock_status: StockStatus;
  featured: boolean;
  price_ngn: number | null;
  price_on_request: boolean;
  images: { key: string }[] | null;
  specs: unknown[] | null;
  summary: string | null;
  description: string | null;
  category_id: string | null;
  created_at: string;
  published_at: string | null;
  updated_at: string;
};

export const RANGES = { "4w": 4, "12w": 12, "26w": 26 } as const;
export type RangeKey = keyof typeof RANGES;
export const RANGE_LABEL: Record<RangeKey, string> = { "4w": "4 weeks", "12w": "12 weeks", "26w": "6 months" };

const DAY = 86_400_000;
const LAGOS_OFFSET = 60 * 60 * 1000; // Africa/Lagos is UTC+1 all year (no daylight saving)

/** Monday 00:00 Lagos time of the week containing `t`, as a UTC timestamp. */
function weekStart(t: number) {
  const local = t + LAGOS_OFFSET;
  const midnight = Math.floor(local / DAY) * DAY;
  const dow = (new Date(midnight).getUTCDay() + 6) % 7; // Monday = 0
  return midnight - dow * DAY - LAGOS_OFFSET;
}

export type Week = { start: number; label: string; range: string; added: number; live: number };

const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });

export function weeklyActivity(rows: InsightRow[], weeks: number, now: number): Week[] {
  const first = weekStart(now) - (weeks - 1) * 7 * DAY;
  const out: Week[] = Array.from({ length: weeks }, (_, i) => {
    const start = first + i * 7 * DAY;
    return { start, label: dayMonth.format(start), range: `${dayMonth.format(start)} – ${dayMonth.format(start + 6 * DAY)}`, added: 0, live: 0 };
  });
  const bucket = (iso: string | null) => {
    if (!iso) return -1;
    const i = Math.floor((Date.parse(iso) - first) / (7 * DAY));
    return i >= 0 && i < weeks ? i : -1;
  };
  for (const r of rows) {
    const a = bucket(r.created_at);
    if (a >= 0) out[a].added++;
    const l = bucket(r.published_at);
    if (l >= 0) out[l].live++;
  }
  return out;
}

/** Cumulative count of today's live products by the end of each week (for the sparkline). */
export function liveGrowth(rows: InsightRow[], weeks: Week[]) {
  const live = rows.filter((r) => r.status === "published" && r.published_at).map((r) => Date.parse(r.published_at!));
  return weeks.map((w) => live.filter((t) => t < w.start + 7 * DAY).length);
}

// Listing checklist for published products. Photos are optional (the category illustration stands in), so a live
// product without them shows up here and in the to-do list.
export const CHECKS = [
  { key: "photos", label: "Photos", test: (r: InsightRow) => (r.images?.length ?? 0) > 0 },
  { key: "summary", label: "Short summary", test: (r: InsightRow) => Boolean(r.summary?.trim()) },
  { key: "description", label: "Description", test: (r: InsightRow) => Boolean(r.description?.trim()) },
  { key: "category", label: "Category", test: (r: InsightRow) => Boolean(r.category_id) },
  { key: "specs", label: "Specifications", test: (r: InsightRow) => (r.specs?.length ?? 0) > 0 },
] as const;

export function listingQuality(rows: InsightRow[]) {
  const live = rows.filter((r) => r.status === "published");
  if (!live.length) return { score: null as number | null, complete: 0, total: 0 };
  let passed = 0;
  let complete = 0;
  for (const r of live) {
    const ok = CHECKS.filter((c) => c.test(r)).length;
    passed += ok;
    if (ok === CHECKS.length) complete++;
  }
  return { score: Math.round((passed / (live.length * CHECKS.length)) * 100), complete, total: live.length };
}

export type Task = { id: string; name: string; issue: string; severity: "critical" | "attention" };

/** Things worth doing next: one row per product (its issues joined), most urgent first. */
export function tasks(rows: InsightRow[], now: number): Task[] {
  const out: Task[] = [];
  for (const r of rows) {
    const issues: string[] = [];
    let severity: Task["severity"] = "attention";
    if (r.status === "published") {
      if (r.stock_status === "out_of_stock") {
        issues.push("Out of stock but still listed on the shop");
        severity = "critical";
      } else if (r.stock_status === "low_stock") issues.push("Low stock");
      const missing = CHECKS.filter((c) => !c.test(r)).map((c) => c.label.toLowerCase());
      if (missing.length) issues.push(`live without ${missing.join(", ")}`);
    } else if (r.status === "draft") {
      const days = Math.floor((now - Date.parse(r.updated_at)) / DAY);
      if (days >= 30) issues.push(`Draft untouched for ${days} days`);
    }
    if (issues.length) {
      const issue = issues.join(" · ");
      out.push({ id: r.id, name: r.name, issue: issue[0].toUpperCase() + issue.slice(1), severity });
    }
  }
  return out.sort((a, b) => (a.severity === b.severity ? 0 : a.severity === "critical" ? -1 : 1));
}

/**
 * Live and draft counts per top-level category (in the admin's order), each rolling up its subcategories, plus
 * "No category" when any product lacks one.
 */
export function categoryMix(rows: InsightRow[], categories: { id: string; name: string; parentId?: string | null }[]) {
  const count = (own: InsightRow[]) => ({ live: own.filter((r) => r.status === "published").length, draft: own.filter((r) => r.status === "draft").length });
  const known = new Set(categories.map((c) => c.id));
  const top = categories.filter((c) => !c.parentId || !known.has(c.parentId));
  const mix = top.map((t) => {
    const ids = new Set([t.id, ...categories.filter((c) => c.parentId === t.id).map((c) => c.id)]);
    return { value: t.id, label: t.name, ...count(rows.filter((r) => r.category_id && ids.has(r.category_id))) };
  });
  const none = rows.filter((r) => !r.category_id || !known.has(r.category_id));
  if (none.length) mix.push({ value: "none", label: "No category", ...count(none) });
  return mix;
}

export function availability(rows: InsightRow[]) {
  const live = rows.filter((r) => r.status === "published");
  return STOCK.map((s) => ({ value: s.value, label: s.label, count: live.filter((r) => r.stock_status === s.value).length }));
}

/** Request time for the dashboard. Admin pages are always rendered per request (the DAL calls connection()). */
export function requestTime() {
  return Date.now();
}
