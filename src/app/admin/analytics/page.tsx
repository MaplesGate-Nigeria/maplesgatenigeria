// Analytics: the site's own cookieless visit counts (owner, 2026-12-03: built in, no GA4, no consent banner).
// Sitewide by default, with a "Shop only" switch that narrows every figure to /shop and the product pages.
// Visits per day, the pages and products people look at, how many product visits turn into quote requests, and
// where visitors come from. Only real recorded data; empty states say so. Staff's own visits aren't counted.
import type { Metadata } from "next";
import Link from "next/link";
import { TrafficChart } from "@/components/admin/TrafficChart";
import { IconExternal } from "@/components/admin/icons";
import { Flash, PageHeader, Panel } from "@/components/admin/ui";
import {
  ANALYTICS_RANGE_LABEL,
  ANALYTICS_RANGES,
  ANALYTICS_SCOPES,
  change,
  countryName,
  getAnalytics,
  quoteRate,
  type AnalyticsRange,
  type AnalyticsScope,
} from "@/lib/analytics/report";
import { requireStaff } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Analytics" };

// Reads the staff session on every request; navigations here may block on the server (see admin/layout.tsx).
export const instant = false;

const nf = new Intl.NumberFormat("en-GB");
const DEVICE_LABEL = { mobile: "Phones", tablet: "Tablets", desktop: "Computers" } as const;

export default async function AnalyticsPage({ searchParams }: PageProps<"/admin/analytics">) {
  const { supabase } = await requireStaff();
  const sp = await searchParams;
  const range: AnalyticsRange = typeof sp.range === "string" && sp.range in ANALYTICS_RANGES ? (sp.range as AnalyticsRange) : "30d";
  const scope: AnalyticsScope = sp.scope === "shop" ? "shop" : "site";
  const label = ANALYTICS_RANGE_LABEL[range];
  const shop = scope === "shop";
  const { report: r, error } = await getAnalytics(supabase, ANALYTICS_RANGES[range], scope);
  const href = (next: { range?: AnalyticsRange; scope?: AnalyticsScope }) => {
    const q = new URLSearchParams();
    const rg = next.range ?? range;
    const sc = next.scope ?? scope;
    if (rg !== "30d") q.set("range", rg);
    if (sc !== "site") q.set("scope", sc);
    const qs = q.toString();
    return `/admin/analytics${qs ? `?${qs}` : ""}`;
  };
  const rate = r ? quoteRate(r.quotes, r.productVisits) : null;

  return (
    <>
      <PageHeader
        title="Analytics"
        lede="Visits to the public website, counted by the site itself: no cookies, no consent banner, no third party. Your own visits while signed in aren't counted."
      />
      {error && <Flash tone="error">Couldn&apos;t load analytics. Refresh to try again.</Flash>}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <nav aria-label="What to report on" className="inline-flex rounded-lg bg-white p-0.5 shadow-bevel">
          {(Object.keys(ANALYTICS_SCOPES) as AnalyticsScope[]).map((k) => (
            <Link
              key={k}
              href={href({ scope: k })}
              scroll={false}
              aria-current={k === scope ? "true" : undefined}
              className={`rounded-md px-3 py-1 text-[13px] ${k === scope ? "bg-navy-900 font-semibold text-white" : "font-medium text-navy-700 hover:bg-navy-50 hover:text-navy-900"}`}
            >
              {ANALYTICS_SCOPES[k]}
            </Link>
          ))}
        </nav>
        <nav aria-label="Date range" className="inline-flex rounded-lg bg-white p-0.5 shadow-bevel">
          {(Object.keys(ANALYTICS_RANGES) as AnalyticsRange[]).map((k) => (
            <Link
              key={k}
              href={href({ range: k })}
              scroll={false}
              aria-current={k === range ? "true" : undefined}
              className={`rounded-md px-3 py-1 text-[13px] ${k === range ? "bg-navy-900 font-semibold text-white" : "font-medium text-navy-700 hover:bg-navy-50 hover:text-navy-900"}`}
            >
              {ANALYTICS_RANGE_LABEL[k]}
            </Link>
          ))}
        </nav>
        <p className="text-[12px] text-navy-600">(Days run midnight to midnight, Lagos time. A visit is one person on one day.)</p>
      </div>

      {r && (
        <>
          <section aria-label="Key numbers" className="grid grid-cols-2 overflow-hidden rounded-xl bg-white shadow-card lg:grid-cols-4">
            <Kpi label={shop ? "Shop visits" : "Visits"} value={nf.format(r.visits)} note={change(r.visits, r.prev.visits, label)} className="" />
            <Kpi label={shop ? "Shop page views" : "Page views"} value={nf.format(r.views)} note={change(r.views, r.prev.views, label)} className="border-l border-navy-100" />
            <Kpi label="Product page views" value={nf.format(r.productViews)} note={change(r.productViews, r.prev.productViews, label)} className="border-t border-navy-100 lg:border-l lg:border-t-0" />
            <Kpi
              label="Quote requests"
              value={nf.format(r.quotes)}
              note={rate == null ? change(r.quotes, r.prev.quotes, label) : `${rate}% of product visits · ${change(r.quotes, r.prev.quotes, label)}`}
              href="/admin/enquiries?kind=quote"
              className="border-l border-t border-navy-100 lg:border-t-0"
            />
          </section>

          <div className="mt-5 space-y-5">
            <Panel title={shop ? "Shop visits per day" : "Visits per day"} description={`${shop ? "Visits that included the shop or a product page, over" : "Over"} the last ${label}. Hover a day for page views.`}>
              <TrafficChart days={r.daily} />
            </Panel>

            <Panel
              title="Products"
              description="Product pages people opened, and the quote requests each one brought in. The rate is quote requests per 100 product visits."
              flush
            >
              {r.products.length === 0 ? (
                <Empty>No product page views or quote requests in this period yet.</Empty>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-[13px]">
                    <thead className="border-y border-navy-100 bg-navy-50/60 text-navy-600">
                      <tr>
                        <th scope="col" className="px-4 py-2 font-medium md:px-5">Product</th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">Views</th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">Visits</th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">Quote requests</th>
                        <th scope="col" className="px-4 py-2 text-right font-medium md:px-5">Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-navy-100">
                      {r.products.map((p) => {
                        const pr = quoteRate(p.quotes, p.visits);
                        return (
                          <tr key={p.slug} className="hover:bg-navy-50">
                            <td className="px-4 py-2.5 md:px-5">
                              {p.id ? (
                                <Link href={`/admin/products/${p.id}`} className="font-semibold text-navy-900 hover:underline">{p.name}</Link>
                              ) : (
                                <span className="font-semibold text-navy-700">{p.name} <span className="font-normal">(removed)</span></span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-right tabular-nums text-ink">{nf.format(p.views)}</td>
                            <td className="px-3 py-2.5 text-right tabular-nums text-ink">{nf.format(p.visits)}</td>
                            <td className={`px-3 py-2.5 text-right tabular-nums ${p.quotes ? "font-semibold text-ink" : "text-navy-500"}`}>{p.quotes}</td>
                            <td className="px-4 py-2.5 text-right tabular-nums text-navy-700 md:px-5">{pr == null ? "–" : `${pr}%`}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <div className="grid items-start gap-5 lg:grid-cols-2">
              <Panel title="Top pages" description={shop ? "Most viewed shop pages." : "Most viewed pages."} flush>
                {r.pages.length === 0 ? (
                  <Empty>No page views in this period yet.</Empty>
                ) : (
                  <table className="w-full text-left text-[13px]">
                    <thead className="border-y border-navy-100 bg-navy-50/60 text-navy-600">
                      <tr>
                        <th scope="col" className="px-4 py-2 font-medium md:px-5">Page</th>
                        <th scope="col" className="px-3 py-2 text-right font-medium">Views</th>
                        <th scope="col" className="px-4 py-2 text-right font-medium md:px-5">Visits</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-navy-100">
                      {r.pages.map((p) => (
                        <tr key={p.path}>
                          <td className="max-w-0 px-4 py-2.5 md:px-5">
                            <a href={p.path} target="_blank" className="group inline-flex max-w-full items-center gap-1 font-mono text-[12px] text-navy-900">
                              <span className="truncate group-hover:underline">{p.path}</span>
                              <IconExternal className="size-3 shrink-0 text-navy-400" />
                            </a>
                          </td>
                          <td className="px-3 py-2.5 text-right tabular-nums text-ink">{nf.format(p.views)}</td>
                          <td className="px-4 py-2.5 text-right tabular-nums text-ink md:px-5">{nf.format(p.visits)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </Panel>

              <Panel
                title="Where visitors come from"
                description={`The site that linked to the first page of a visit. Direct means typed in, bookmarked, or the referring app didn't say.${shop ? " (Shop only: visits that started on another page of this site show as direct.)" : ""}`}
              >
                <Bars rows={r.referrers.map((x) => ({ key: x.source, label: x.source, value: x.visits }))} total={r.visits} empty="No visits in this period yet." />
                {r.campaigns.length > 0 && (
                  <div className="mt-5 border-t border-navy-100 pt-4">
                    <p className="text-[13px] font-semibold text-navy-900">Campaign links</p>
                    <p className="mt-0.5 text-[12px] text-navy-600">(Visits from links tagged with utm_source, utm_medium and utm_campaign.)</p>
                    <ul className="mt-3 divide-y divide-navy-100 text-[13px]">
                      {r.campaigns.map((c) => (
                        <li key={`${c.source}|${c.medium}|${c.campaign}`} className="flex items-baseline justify-between gap-3 py-2">
                          <span className="min-w-0 truncate text-navy-800">
                            {c.source}
                            {c.medium ? ` · ${c.medium}` : ""}
                            {c.campaign ? ` · ${c.campaign}` : ""}
                          </span>
                          <span className="shrink-0 font-semibold tabular-nums text-ink">{nf.format(c.visits)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Panel>

              <Panel title="Countries" description="From the visitor's connection, as reported by the hosting network.">
                <Bars rows={r.countries.map((x) => ({ key: x.country, label: countryName(x.country), value: x.visits }))} total={r.visits} empty="No visits in this period yet." />
              </Panel>

              <Panel title="Devices" description="Worked out from the browser's description of itself.">
                <Bars rows={r.devices.map((x) => ({ key: x.device, label: DEVICE_LABEL[x.device], value: x.visits }))} total={r.visits} empty="No visits in this period yet." />
              </Panel>
            </div>
          </div>
        </>
      )}
    </>
  );
}

function Kpi({ label, value, note, href, className }: { label: string; value: string; note: string; href?: string; className: string }) {
  const body = (
    <>
      <span className="text-[13px] font-semibold text-navy-700">{label}</span>
      <span className="mt-2 block text-[28px] font-black leading-none tabular-nums text-ink">{value}</span>
      <span className="mt-2 block text-[12px] leading-snug text-navy-600">{note}</span>
    </>
  );
  const cls = `block p-4 md:p-5 ${className}`;
  return href ? <Link href={href} className={`${cls} hover:bg-navy-50`}>{body}</Link> : <div className={cls}>{body}</div>;
}

function Bars({ rows, total, empty }: { rows: { key: string; label: string; value: number }[]; total: number; empty: string }) {
  if (!rows.length) return <p className="text-[14px] text-navy-700">{empty}</p>;
  return (
    <ul className="space-y-3">
      {rows.map((x) => {
        const pct = total ? Math.round((x.value / total) * 100) : 0;
        return (
          <li key={x.key}>
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <span className="min-w-0 truncate text-navy-800">{x.label}</span>
              <span className="shrink-0 tabular-nums text-navy-600">
                <span className="font-semibold text-ink">{nf.format(x.value)}</span> · {pct}%
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-navy-50" aria-hidden>
              <div className="h-full rounded-full bg-navy-900" style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border-t border-navy-100 px-4 py-4 text-[14px] text-navy-700 md:px-5">{children}</p>;
}
