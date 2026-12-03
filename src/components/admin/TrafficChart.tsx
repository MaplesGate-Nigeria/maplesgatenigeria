"use client";

// Daily visits, one series (signal red: the site's "live" colour), columns on one y-axis, 4px rounded tops on the
// baseline, recessive grid. Hover or keyboard focus on a day shows visits and page views; a table view sits underneath.
// Built like ActivityChart so the admin's charts read as one system.
import { useState } from "react";

export type TrafficDay = { day: string; views: number; visits: number };

const dayFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const longFmt = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function niceMax(v: number) {
  if (v <= 4) return 4;
  const step = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * step >= v) return m * step;
  return 10 * step;
}

export function TrafficChart({ days }: { days: TrafficDay[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(0, ...days.map((d) => d.visits)));
  const ticks = [max, max / 2, 0];
  const every = days.length > 60 ? 14 : days.length > 14 ? 7 : 1;
  const empty = days.every((d) => d.visits === 0);
  const date = (d: string) => new Date(`${d.slice(0, 10)}T00:00:00Z`);

  return (
    <div>
      <div className="flex gap-2" onMouseLeave={() => setActive(null)}>
        <div aria-hidden className="relative h-[200px] w-8 shrink-0 text-right text-[11px] tabular-nums text-navy-600">
          {ticks.map((t, i) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${(i / (ticks.length - 1)) * 100}%` }}>
              {Number.isInteger(t) ? t : t.toFixed(1)}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[200px]">
            {ticks.map((t, i) => (
              <span key={t} className={`absolute inset-x-0 border-t ${i === ticks.length - 1 ? "border-navy-300" : "border-dashed border-navy-100"}`} style={{ top: `${(i / (ticks.length - 1)) * 100}%` }} />
            ))}
          </div>

          <ol className="relative flex h-[200px] items-end" aria-label="Visits per day">
            {days.map((d, i) => (
              <li key={d.day} className="relative flex h-full min-w-0 flex-1 justify-center">
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  aria-label={`${longFmt.format(date(d.day))}: ${d.visits} visits, ${d.views} page views`}
                  className={`flex h-full w-full items-end justify-center rounded-t-md outline-none transition-colors focus-visible:ring-2 focus-visible:ring-navy-900 ${days.length > 45 ? "px-[1px]" : "px-[15%]"} ${active === i ? "bg-navy-50" : ""}`}
                >
                  <span className="block w-full max-w-5 rounded-t-[4px] bg-signal" style={{ height: d.visits ? `max(2px, ${(d.visits / max) * 100}%)` : 0 }} />
                </button>
                {active === i && (
                  <div
                    role="tooltip"
                    className={`pointer-events-none absolute bottom-[calc(100%+6px)] z-10 w-max min-w-[150px] rounded-lg bg-white px-3 py-2 shadow-card ${
                      i < days.length * 0.15 ? "left-0" : i > days.length * 0.85 ? "right-0" : "left-1/2 -translate-x-1/2"
                    }`}
                  >
                    <p className="text-[12px] font-semibold text-navy-900">{longFmt.format(date(d.day))}</p>
                    <p className="mt-1 flex items-center justify-between gap-4 text-[12px] text-navy-700">
                      <span className="flex items-center gap-1.5"><span aria-hidden className="size-2 rounded-[2px] bg-signal" />Visits</span>
                      <span className="font-semibold tabular-nums text-ink">{d.visits}</span>
                    </p>
                    <p className="mt-1 flex items-center justify-between gap-4 text-[12px] text-navy-700">
                      <span>Page views</span>
                      <span className="font-semibold tabular-nums text-ink">{d.views}</span>
                    </p>
                  </div>
                )}
              </li>
            ))}
          </ol>

          {empty && <p className="pointer-events-none absolute inset-x-0 top-[70px] text-center text-[13px] text-navy-600">No visits recorded in this period yet.</p>}

          <div aria-hidden className="mt-2 flex text-[11px] text-navy-600">
            {days.map((d, i) => {
              const k = days.length - 1 - i;
              return (
                <span key={d.day} className={`min-w-0 flex-1 whitespace-nowrap text-center ${k % (every * 2) !== 0 && every > 1 ? "max-sm:invisible" : ""}`}>
                  {k % every === 0 ? dayFmt.format(date(d.day)) : ""}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <details className="group mt-4 border-t border-navy-100 pt-3">
        <summary className="cursor-pointer list-none text-[13px] font-semibold text-navy-800 hover:text-navy-900">
          <span className="group-open:hidden">View as table</span>
          <span className="hidden group-open:inline">Hide table</span>
        </summary>
        <div className="mt-3 max-h-64 overflow-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="sticky top-0 bg-white text-navy-600">
              <tr>
                <th scope="col" className="py-1.5 font-medium">Day</th>
                <th scope="col" className="py-1.5 text-right font-medium">Visits</th>
                <th scope="col" className="py-1.5 text-right font-medium">Page views</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {[...days].reverse().map((d) => (
                <tr key={d.day}>
                  <td className="py-1.5 text-navy-800">{longFmt.format(date(d.day))}</td>
                  <td className="py-1.5 text-right tabular-nums text-ink">{d.visits}</td>
                  <td className="py-1.5 text-right tabular-nums text-ink">{d.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
