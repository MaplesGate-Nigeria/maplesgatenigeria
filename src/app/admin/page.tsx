// Admin home, Shopify-style analytics (owner direction 2026-12-02: "shopify texture and dashboard ui + analytics
// grade"). Real catalogue data only: KPI strip with period change and a sparkline, weekly activity chart with a
// range picker, a to-do list, catalogue mix and availability, plus new enquiries and the last 7 days of site visits
// (built-in analytics). Orders and revenue are left out: the site takes quote requests, not payments.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ActivityChart } from "@/components/admin/ActivityChart";
import { IconAlert, IconCheck, IconChevron, IconExternal } from "@/components/admin/icons";
import { AddButton, Badge, dateFmt, dateTimeFmt, Flash, PageHeader, Panel, smallButton, StatusPill, textLink } from "@/components/admin/ui";
import { change, getAnalytics } from "@/lib/analytics/report";
import { ENQUIRY_COLUMNS, mapEnquiry } from "@/lib/enquiries/schema";
import { requireStaff } from "@/lib/auth/dal";
import { mediaUrl } from "@/lib/media";
import {
  availability,
  categoryMix,
  INSIGHT_COLUMNS,
  listingQuality,
  liveGrowth,
  RANGE_LABEL,
  RANGES,
  requestTime,
  tasks,
  weeklyActivity,
  type InsightRow,
  type RangeKey,
} from "@/lib/shop/insights";
import { categoryPath, categoryRef, mapCategory } from "@/lib/shop/schema";
import { ArtImage, artKeyFor } from "@/components/shop/art";

export const metadata: Metadata = { title: "Home" };

// Reads the staff session on every request; navigations here may block on the server (see admin/layout.tsx).
export const instant = false;

const lagosHour = new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Lagos" });
const longDate = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Lagos" });

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  const { user, supabase } = await requireStaff();
  const sp = await searchParams;
  const range: RangeKey = typeof sp.range === "string" && sp.range in RANGES ? (sp.range as RangeKey) : "12w";
  const now = requestTime();

  const [{ data, error }, settings, { data: catRows }, { data: enquiryRows, count: newEnquiries }, { report: visits }] = await Promise.all([
    supabase.from("products").select(INSIGHT_COLUMNS).order("updated_at", { ascending: false }).limit(2000),
    supabase.from("shop_settings").select("shop_mode").maybeSingle(),
    supabase.from("product_categories").select("*").order("sort_order").order("name"),
    supabase.from("enquiries").select(ENQUIRY_COLUMNS, { count: "exact" }).eq("status", "new").order("created_at", { ascending: false }).limit(5),
    getAnalytics(supabase, 7),
  ]);
  const latestEnquiries = (enquiryRows ?? []).map(mapEnquiry);
  const categories = (catRows ?? []).map(mapCategory);
  const rows = (data ?? []) as InsightRow[];
  const live = settings.data?.shop_mode !== "comingSoon";

  const weeks = weeklyActivity(rows, RANGES[range], now);
  const growth = liveGrowth(rows, weeks);
  const periodStart = weeks[0].start;
  const published = rows.filter((r) => r.status === "published");
  const drafts = rows.filter((r) => r.status === "draft");
  const staleDrafts = drafts.filter((r) => now - Date.parse(r.updated_at) >= 30 * 86_400_000).length;
  const low = published.filter((r) => r.stock_status === "low_stock").length;
  const out = published.filter((r) => r.stock_status === "out_of_stock").length;
  const wentLive = published.filter((r) => r.published_at && Date.parse(r.published_at) >= periodStart).length;
  const addedInPeriod = rows.filter((r) => Date.parse(r.created_at) >= periodStart).length;
  const quality = listingQuality(rows);
  const todo = tasks(rows, now);
  const mix = categoryMix(rows, categories);
  const stock = availability(rows);
  const recent = rows.slice(0, 6);

  const hour = Number(lagosHour.format(now));
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const first = user.displayName.split(/[\s@.]/)[0];

  return (
    <>
      <PageHeader
        title={`${greeting}, ${first}`}
        lede={`${longDate.format(now)}. Here's how the shop catalogue is doing.`}
        action={
          <>
            <Link href="/shop" target="_blank" className={smallButton}>
              View shop <IconExternal className="size-3.5" />
            </Link>
            <AddButton href="/admin/products/new">Add product</AddButton>
          </>
        }
      />
      {sp.denied && <Flash tone="error">Your role can’t open that page.</Flash>}
      {error && <Flash tone="error">Couldn&apos;t load catalogue data. Refresh to try again.</Flash>}

      {/* Range picker */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <nav aria-label="Date range" className="inline-flex rounded-lg bg-white p-0.5 shadow-bevel">
          {(Object.keys(RANGES) as RangeKey[]).map((k) => (
            <Link
              key={k}
              href={k === "12w" ? "/admin" : `/admin?range=${k}`}
              scroll={false}
              aria-current={k === range ? "true" : undefined}
              className={`rounded-md px-3 py-1 text-[13px] ${k === range ? "bg-navy-900 font-semibold text-white" : "font-medium text-navy-700 hover:bg-navy-50 hover:text-navy-900"}`}
            >
              {RANGE_LABEL[k]}
            </Link>
          ))}
        </nav>
        <p className="text-[12px] text-navy-600">(Catalogue data. Weeks run Monday to Sunday, Lagos time.)</p>
      </div>

      {/* KPI strip: one card, four ruled cells */}
      <section aria-label="Key numbers" className="grid grid-cols-2 overflow-hidden rounded-xl bg-white shadow-card lg:grid-cols-4">
        <Metric
          label="Live on the shop"
          value={published.length}
          href="/admin/products?status=published"
          note={wentLive ? `+${wentLive} in the last ${RANGE_LABEL[range]}` : `None new in the last ${RANGE_LABEL[range]}`}
          sub={live ? undefined : "Hidden: the shop shows “Coming soon”"}
          spark={growth}
          className=""
        />
        <Metric
          label="Drafts"
          value={drafts.length}
          href="/admin/products?status=draft"
          note={staleDrafts ? `${staleDrafts} untouched for 30+ days` : `${addedInPeriod} product${addedInPeriod === 1 ? "" : "s"} added in the period`}
          className="border-l border-navy-100"
        />
        <Metric
          label="Stock alerts"
          value={low + out}
          href={out ? "/admin/products?status=published&stock=out_of_stock" : "/admin/products?status=published&stock=low_stock"}
          note={low + out ? `${low} low · ${out} out of stock` : "All live products available"}
          tone={out ? "critical" : undefined}
          className="border-t border-navy-100 lg:border-l lg:border-t-0"
        />
        <Metric
          label="Listing quality"
          value={quality.score == null ? "–" : `${quality.score}%`}
          note={quality.total ? `${quality.complete} of ${quality.total} live listings complete` : "Publish a product to see this"}
          className="border-l border-t border-navy-100 lg:border-t-0"
        />
      </section>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <Panel title="Catalogue activity" description={`Products added and products that went live, per week, over the last ${RANGE_LABEL[range]}.`}>
            <ActivityChart weeks={weeks} />
          </Panel>

          <Panel
            title="To do"
            description={todo.length ? "From the live catalogue and old drafts, most urgent first." : undefined}
            action={todo.length > 0 && <Badge tone={todo.some((t) => t.severity === "critical") ? "critical" : "attention"}>{todo.length} open</Badge>}
            flush
          >
            {todo.length === 0 ? (
              <p className="flex items-center gap-2 px-4 pb-4 text-[14px] text-navy-700 md:px-5">
                <IconCheck className="size-4 text-navy-900" />
                Nothing needs attention. Live listings are complete and in stock.
              </p>
            ) : (
              <ul className="divide-y divide-navy-100 border-t border-navy-100">
                {todo.slice(0, 7).map((t) => (
                  <li key={t.id}>
                    <Link href={`/admin/products/${t.id}`} className="group flex items-center gap-3 px-4 py-2.5 hover:bg-navy-50 md:px-5">
                      <IconAlert className={`size-4 shrink-0 ${t.severity === "critical" ? "text-signal-ink" : "text-navy-600"}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-semibold text-navy-900">{t.name}</span>
                        <span className={`block truncate text-[13px] ${t.severity === "critical" ? "text-signal-ink" : "text-navy-600"}`}>{t.issue}</span>
                      </span>
                      <IconChevron className="size-4 shrink-0 text-navy-400 group-hover:text-navy-900" />
                    </Link>
                  </li>
                ))}
                {todo.length > 7 && <li className="px-4 py-2.5 text-[13px] text-navy-600 md:px-5">and {todo.length - 7} more</li>}
              </ul>
            )}
          </Panel>

          <Panel title="Recently edited" action={<Link href="/admin/products" className={`${textLink} text-[13px]`}>All products</Link>} flush>
            {recent.length === 0 ? (
              <p className="px-4 pb-4 text-[14px] text-navy-700 md:px-5">
                No products yet. <Link href="/admin/products/new" className={textLink}>Add the first one</Link>.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[13px]">
                  <thead className="border-y border-navy-100 bg-navy-50/60 text-navy-600">
                    <tr>
                      <th scope="col" className="px-4 py-2 font-medium md:px-5">Product</th>
                      <th scope="col" className="px-3 py-2 font-medium">Status</th>
                      <th scope="col" className="hidden px-3 py-2 font-medium sm:table-cell">Category</th>
                      <th scope="col" className="px-4 py-2 text-right font-medium md:px-5">Edited</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-100">
                    {recent.map((p) => (
                      <tr key={p.id} className="group relative hover:bg-navy-50">
                        <td className="px-4 py-2.5 md:px-5">
                          <span className="flex items-center gap-3">
                            <span className="relative size-9 shrink-0 overflow-hidden rounded-md bg-navy-50 shadow-[inset_0_0_0_1px_var(--color-navy-100)]">
                              {p.images?.[0] ? (
                                <Image src={mediaUrl(p.images[0].key)} alt="" fill sizes="36px" className="object-cover" />
                              ) : (
                                <ArtImage artKey={artKeyFor(categoryRef(p.category_id, categories), p)} className="absolute inset-0 size-full p-0.5" />
                              )}
                            </span>
                            <Link href={`/admin/products/${p.id}`} className="truncate font-semibold text-navy-900 after:absolute after:inset-0">{p.name}</Link>
                          </span>
                        </td>
                        <td className="px-3 py-2.5"><StatusPill status={p.status} /></td>
                        <td className="hidden px-3 py-2.5 text-navy-700 sm:table-cell">{categoryPath(p.category_id, categories) ?? "(none)"}</td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-navy-600 md:px-5">{dateFmt.format(new Date(p.updated_at))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel
            title="New enquiries"
            description={newEnquiries ? `${newEnquiries} waiting for a reply.` : "Nothing waiting. Messages and quote requests from the website appear here."}
            action={<Link href="/admin/enquiries" className={`${textLink} text-[13px]`}>All enquiries</Link>}
            flush={latestEnquiries.length > 0}
          >
            {latestEnquiries.length > 0 && (
              <ul className="divide-y divide-navy-100 border-t border-navy-100">
                {latestEnquiries.map((e) => (
                  <li key={e.id} className="relative px-4 py-2.5 hover:bg-navy-50 md:px-5">
                    <Link href={`/admin/enquiries/${e.id}`} className="block truncate text-[14px] font-semibold text-navy-900 after:absolute after:inset-0">
                      {e.name}
                    </Link>
                    <span className="block truncate text-[12px] text-navy-600">
                      {e.kind === "quote" ? `Quote · ${e.productName ?? "product"}` : "Message"} · {dateTimeFmt.format(new Date(e.createdAt))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Shop page">
            <p className="flex items-center gap-2 text-[14px] font-semibold text-navy-900">
              <span aria-hidden className={`size-2.5 rounded-full ${live && published.length ? "bg-signal" : "bg-navy-300"}`} />
              {!live ? "Showing “Coming soon”" : published.length ? `Live: listing ${published.length} product${published.length === 1 ? "" : "s"}` : "“Coming soon” until a product is published"}
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-navy-600">
              {live ? "Published products appear on /shop as soon as they're saved." : "Published products stay hidden until the catalogue is switched on."}
            </p>
            {user.role === "admin" && (
              <Link href="/admin/shop" className={`${smallButton} mt-3`}>Shop settings</Link>
            )}
          </Panel>

          <Panel title="Catalogue mix" description="Products per main category, subcategories included.">
            <ul className="mb-4 flex gap-4 text-[12px] text-navy-700">
              <li className="flex items-center gap-1.5"><span aria-hidden className="size-2 rounded-[2px] bg-signal" />Live</li>
              <li className="flex items-center gap-1.5"><span aria-hidden className="size-2 rounded-[2px] bg-navy-600" />Draft</li>
            </ul>
            <MixBars mix={mix} />
          </Panel>

          <Panel title="Availability" description="Stock status of live products.">
            <ul className="space-y-3">
              {stock.map((s) => {
                const pct = published.length ? (s.count / published.length) * 100 : 0;
                return (
                  <li key={s.value}>
                    <div className="flex items-baseline justify-between text-[13px]">
                      <span className="text-navy-800">{s.label}</span>
                      <span className="font-semibold tabular-nums text-ink">{s.count}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-navy-50">
                      <div className="h-full rounded-full bg-navy-900" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title="Site visits" description="Last 7 days, counted by the site itself (no cookies)." action={<Link href="/admin/analytics" className={`${textLink} text-[13px]`}>Analytics</Link>}>
            {visits ? (
              <dl className="grid grid-cols-2 gap-4">
                {[
                  ["Visits", visits.visits, visits.prev.visits],
                  ["Product views", visits.productViews, visits.prev.productViews],
                ].map(([name, now, before]) => (
                  <div key={name as string}>
                    <dt className="text-[13px] text-navy-700">{name}</dt>
                    <dd className="mt-1 text-[24px] font-black leading-none tabular-nums text-ink">{now}</dd>
                    <dd className="mt-1 text-[12px] leading-snug text-navy-600">{change(now as number, before as number, "7 days")}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-[14px] text-navy-700">Couldn&apos;t load visits. Open Analytics to try again.</p>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}

function Metric({ label, value, note, sub, href, spark, tone, className }: {
  label: string;
  value: number | string;
  note: string;
  sub?: string;
  href?: string;
  spark?: number[];
  tone?: "critical";
  className: string;
}) {
  const body = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold text-navy-700 underline decoration-dotted decoration-navy-300 underline-offset-4">{label}</span>
        {href && <IconChevron className="size-3.5 text-navy-400 transition-colors group-hover:text-navy-900" />}
      </span>
      <span className="mt-2 flex items-end justify-between gap-3">
        <span className={`text-[28px] font-black leading-none tabular-nums ${tone === "critical" ? "text-signal-ink" : "text-ink"}`}>{value}</span>
        {spark && spark.some((v) => v > 0) && <Sparkline values={spark} />}
      </span>
      <span className="mt-2 block text-[12px] leading-snug text-navy-600">{note}</span>
      {sub && <span className="mt-1 block text-[12px] font-semibold leading-snug text-navy-800">{sub}</span>}
    </>
  );
  const cls = `group block p-4 md:p-5 ${className}`;
  return href ? <Link href={href} className={`${cls} hover:bg-navy-50`}>{body}</Link> : <div className={cls}>{body}</div>;
}

/** Cumulative live products over the selected weeks. Decorative summary of the chart; the number beside it is the value. */
function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);
  const pts = values.map((v, i) => `${(i / Math.max(values.length - 1, 1)) * 100},${28 - (v / max) * 24 - 2}`).join(" ");
  return (
    <svg viewBox="0 0 100 28" preserveAspectRatio="none" className="h-7 w-20 shrink-0" aria-hidden>
      <polyline points={pts} fill="none" stroke="var(--color-signal)" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function MixBars({ mix }: { mix: { value: string; label: string; live: number; draft: number }[] }) {
  const max = Math.max(1, ...mix.map((m) => m.live + m.draft));
  return (
    <ul className="space-y-3">
      {mix.map((m) => (
        <li key={m.value}>
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="truncate text-navy-800">{m.label}</span>
            <span className="shrink-0 tabular-nums text-navy-600">
              <span className="font-semibold text-ink">{m.live}</span> live · {m.draft} draft
            </span>
          </div>
          <div className="mt-1 flex h-2 gap-[2px] overflow-hidden rounded-full bg-navy-50" aria-hidden>
            {m.live > 0 && <span className="h-full rounded-l-full bg-signal" style={{ width: `${(m.live / max) * 100}%` }} />}
            {m.draft > 0 && <span className={`h-full bg-navy-600 ${m.live ? "" : "rounded-l-full"}`} style={{ width: `${(m.draft / max) * 100}%` }} />}
          </div>
        </li>
      ))}
    </ul>
  );
}
