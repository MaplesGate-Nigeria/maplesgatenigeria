"use client";

// Weekly catalogue activity: grouped columns, "Added" (navy-600) and "Went live" (signal red: red marks live states).
// Palette validated with the dataviz validator (light surface: lightness, chroma, CVD ΔE 18.7, contrast ≥ 3:1).
// Columns are HTML, not SVG, so text stays crisp at any width. One y-axis; 4px rounded tops sit on the baseline;
// a 2px gap separates the pair. Hover or keyboard focus on a week shows a tooltip; a table view sits underneath.
import { useState } from "react";
import type { Week } from "@/lib/shop/insights";

const SERIES = [
  { key: "added", label: "Added", swatch: "bg-navy-600" },
  { key: "live", label: "Went live", swatch: "bg-signal" },
] as const;

function niceMax(v: number) {
  if (v <= 4) return 4;
  const step = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * step >= v) return m * step;
  return 10 * step;
}

export function ActivityChart({ weeks }: { weeks: Week[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(0, ...weeks.flatMap((w) => [w.added, w.live])));
  const ticks = [max, max / 2, 0];
  const every = weeks.length > 13 ? 4 : weeks.length > 6 ? 2 : 1;
  const totals = { added: weeks.reduce((s, w) => s + w.added, 0), live: weeks.reduce((s, w) => s + w.live, 0) };
  const empty = totals.added === 0 && totals.live === 0;

  return (
    <div>
      {/* Legend with period totals (identity is never colour alone) */}
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-baseline gap-2">
            <span aria-hidden className={`size-2.5 translate-y-[1px] rounded-[3px] ${s.swatch}`} />
            <span className="text-[13px] text-navy-700">{s.label}</span>
            <span className="text-[20px] font-black tabular-nums leading-none text-ink">{totals[s.key]}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex gap-2" onMouseLeave={() => setActive(null)}>
        {/* y-axis */}
        <div aria-hidden className="relative h-[200px] w-6 shrink-0 text-right text-[11px] tabular-nums text-navy-600">
          {ticks.map((t, i) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${(i / (ticks.length - 1)) * 100}%` }}>
              {Number.isInteger(t) ? t : t.toFixed(1)}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          {/* recessive grid */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[200px]">
            {ticks.map((t, i) => (
              <span key={t} className={`absolute inset-x-0 border-t ${i === ticks.length - 1 ? "border-navy-300" : "border-dashed border-navy-100"}`} style={{ top: `${(i / (ticks.length - 1)) * 100}%` }} />
            ))}
          </div>

          <ol className="relative flex h-[200px] items-end" aria-label="Products added and gone live per week">
            {weeks.map((w, i) => (
              <li key={w.start} className="relative flex h-full min-w-0 flex-1 justify-center">
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  aria-label={`Week of ${w.range}: ${w.added} added, ${w.live} went live`}
                  className={`flex h-full w-full items-end justify-center gap-[2px] rounded-t-md px-[18%] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-navy-900 ${active === i ? "bg-navy-50" : ""}`}
                >
                  {SERIES.map((s) => {
                    const v = w[s.key];
                    return (
                      <span
                        key={s.key}
                        className={`block max-w-4 flex-1 rounded-t-[4px] ${s.swatch}`}
                        style={{ height: v ? `max(2px, ${(v / max) * 100}%)` : 0 }}
                      />
                    );
                  })}
                </button>

                {active === i && (
                  <div
                    role="tooltip"
                    className={`pointer-events-none absolute bottom-[calc(100%+6px)] z-10 w-max min-w-[150px] rounded-lg bg-white px-3 py-2 shadow-card ${
                      i < 2 ? "left-0" : i > weeks.length - 3 ? "right-0" : "left-1/2 -translate-x-1/2"
                    }`}
                  >
                    <p className="text-[12px] font-semibold text-navy-900">{w.range}</p>
                    {SERIES.map((s) => (
                      <p key={s.key} className="mt-1 flex items-center justify-between gap-4 text-[12px] text-navy-700">
                        <span className="flex items-center gap-1.5">
                          <span aria-hidden className={`size-2 rounded-[2px] ${s.swatch}`} />
                          {s.label}
                        </span>
                        <span className="font-semibold tabular-nums text-ink">{w[s.key]}</span>
                      </p>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>

          {empty && (
            <p className="pointer-events-none absolute inset-x-0 top-[70px] text-center text-[13px] text-navy-600">No products added or published in this period.</p>
          )}

          {/* x-axis */}
          <div aria-hidden className="mt-2 flex text-[11px] text-navy-600">
            {/* Labels may overhang their column (no truncation); phones show every other one. */}
            {weeks.map((w, i) => {
              const k = weeks.length - 1 - i;
              return (
                <span key={w.start} className={`min-w-0 flex-1 whitespace-nowrap text-center ${k % (every * 2) !== 0 ? "max-sm:invisible" : ""}`}>
                  {k % every === 0 ? w.label : ""}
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
                <th scope="col" className="py-1.5 font-medium">Week</th>
                <th scope="col" className="py-1.5 text-right font-medium">Added</th>
                <th scope="col" className="py-1.5 text-right font-medium">Went live</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {[...weeks].reverse().map((w) => (
                <tr key={w.start}>
                  <td className="py-1.5 text-navy-800">{w.range}</td>
                  <td className="py-1.5 text-right tabular-nums text-ink">{w.added}</td>
                  <td className="py-1.5 text-right tabular-nums text-ink">{w.live}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
