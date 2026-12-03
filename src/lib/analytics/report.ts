// Types and helpers for the built-in analytics report (public.analytics_report; see the 20261203120000 migration).
import "server-only";
import type { createClient } from "@/lib/supabase/server";

export const ANALYTICS_RANGES = { "7d": 7, "30d": 30, "90d": 90 } as const;
export type AnalyticsRange = keyof typeof ANALYTICS_RANGES;
export const ANALYTICS_RANGE_LABEL: Record<AnalyticsRange, string> = { "7d": "7 days", "30d": "30 days", "90d": "90 days" };
/** Whole site, or zoomed in on /shop and the product pages. */
export const ANALYTICS_SCOPES = { site: "Whole site", shop: "Shop only" } as const;
export type AnalyticsScope = keyof typeof ANALYTICS_SCOPES;

type Totals = { views: number; visits: number; productViews: number; quotes: number };
export type AnalyticsReport = Totals & {
  days: number;
  scope: AnalyticsScope;
  since: string;
  productVisits: number;
  prev: Totals;
  daily: { day: string; views: number; visits: number }[];
  pages: { path: string; views: number; visits: number }[];
  products: { slug: string; name: string; id: string | null; views: number; visits: number; quotes: number }[];
  referrers: { source: string; visits: number }[];
  campaigns: { source: string; medium: string | null; campaign: string | null; visits: number }[];
  countries: { country: string; visits: number }[];
  devices: { device: "mobile" | "tablet" | "desktop"; visits: number }[];
};

type Supabase = Awaited<ReturnType<typeof createClient>>;

export async function getAnalytics(supabase: Supabase, days: number, scope: AnalyticsScope = "site") {
  const { data, error } = await supabase.rpc("analytics_report", { p_days: days, p_scope: scope });
  if (error) return { report: null, error: error.message };
  return { report: data as AnalyticsReport, error: null };
}

/** "+12% vs previous 30 days", or a plain note when there's nothing to compare against. */
export function change(now: number, before: number, label: string) {
  if (!before) return now ? `New this period (none in the previous ${label})` : `None in the previous ${label} either`;
  const pct = Math.round(((now - before) / before) * 100);
  return `${pct > 0 ? "+" : ""}${pct}% vs previous ${label}`;
}

/** Quote requests per 100 product visits, one decimal. */
export function quoteRate(quotes: number, visits: number) {
  if (!visits) return null;
  return Math.round((quotes / visits) * 1000) / 10;
}

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
export function countryName(code: string) {
  if (code === "??") return "Unknown";
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}
