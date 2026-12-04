"use client";

// kVA range slider for the generator categories on /shop (owner, 2026-12-04). Two native range inputs share one track
// (keyboard, touch and screen readers work as usual); each moves along fixed stops, the common genset sizes in
// src/lib/shop/kva.ts, so the low end isn't crushed. Navy track on paper, signal red for the chosen span (a live
// state), paper thumbs with a navy ring. No animation beyond the browser's own.
import { useId } from "react";
import { formatKva } from "@/lib/shop/kva";

// The inputs are see-through and ignore the pointer; only their thumbs take it, so both thumbs stay grabbable.
const thumb =
  "pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent focus:outline-none " +
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-paper [&::-webkit-slider-thumb]:shadow-[inset_0_0_0_2px_var(--color-navy-900)] active:[&::-webkit-slider-thumb]:cursor-grabbing " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-paper [&::-moz-range-thumb]:shadow-[inset_0_0_0_2px_var(--color-navy-900)] " +
  "focus-visible:[&::-webkit-slider-thumb]:outline-2 focus-visible:[&::-webkit-slider-thumb]:outline-offset-2 focus-visible:[&::-webkit-slider-thumb]:outline-signal " +
  "focus-visible:[&::-moz-range-thumb]:outline-2 focus-visible:[&::-moz-range-thumb]:outline-offset-2 focus-visible:[&::-moz-range-thumb]:outline-signal";

type Props = {
  steps: number[];
  /** Indexes into steps. */
  value: [number, number];
  onChange: (v: [number, number]) => void;
  onReset: () => void;
  /** Rated products in this view that the chosen range would show, and unrated ones it hides. */
  matches: number;
  unrated: number;
};

export function KvaRange({ steps, value: [lo, hi], onChange, onReset, matches, unrated }: Props) {
  const id = useId();
  const last = steps.length - 1;
  const narrowed = lo > 0 || hi < last;
  const pct = (i: number) => (last ? (i / last) * 100 : 0);

  return (
    <div role="group" aria-labelledby={`${id}-title`} className="mb-8 rounded-[18px] p-5 shadow-[inset_0_0_0_1.5px_var(--color-navy-900)] md:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p id={`${id}-title`} className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-navy-600">
          Power rating
        </p>
        <p className="flex items-baseline gap-4">
          <output htmlFor={`${id}-lo ${id}-hi`} className="text-[17px] font-bold tabular-nums text-navy-900">
            {lo === hi ? formatKva(steps[lo]) : `${formatKva(steps[lo])} – ${formatKva(steps[hi])}`}
          </output>
          {narrowed && (
            <button type="button" onClick={onReset} className="text-[14px] font-semibold text-signal-ink underline-offset-4 hover:underline">
              Reset
            </button>
          )}
        </p>
      </div>

      <div className="relative mx-3 mt-5 h-6">
        <div aria-hidden className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-navy-200" />
        <div aria-hidden className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-signal" style={{ left: `${pct(lo)}%`, right: `${100 - pct(hi)}%` }} />
        {/* -mx-3 lets the thumbs' centres reach the track's ends. When both thumbs meet at the right end, the lower one
            goes on top so it can still be dragged left. */}
        <div className="absolute inset-y-0 -inset-x-3">
          <input
            id={`${id}-lo`}
            type="range"
            min={0}
            max={last}
            step={1}
            value={lo}
            aria-label="Smallest rating"
            aria-valuetext={formatKva(steps[lo])}
            onChange={(e) => onChange([Math.min(Number(e.target.value), hi), hi])}
            className={`${thumb} ${lo === hi && lo === last ? "z-20" : "z-10"}`}
          />
          <input
            id={`${id}-hi`}
            type="range"
            min={0}
            max={last}
            step={1}
            value={hi}
            aria-label="Largest rating"
            aria-valuetext={formatKva(steps[hi])}
            onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo)])}
            className={`${thumb} z-10`}
          />
        </div>
      </div>

      <div aria-hidden className="mt-2 flex justify-between font-mono text-[12px] text-navy-500">
        <span>{formatKva(steps[0])}</span>
        <span>{formatKva(steps[last])}</span>
      </div>

      {narrowed && (
        <p className="mt-3 text-[13px] text-navy-700">
          {matches} rated product{matches === 1 ? "" : "s"} in this range.
          {unrated > 0 && ` ${unrated} without a kVA rating ${unrated === 1 ? "is" : "are"} hidden while the range is set.`}
        </p>
      )}
    </div>
  );
}
