"use client";

// Service selector (owner's "Services selector" pattern, replacing the generic three-card row): a vertical tab list
// on the left (red bar on the active tab) and one feature panel on the right with the service's title and
// description (no illustrations or icons: owner decision, 2026-11-21). Phones: the tabs become a horizontal scroller above the panel.
// · ARIA tabs: roving tabindex; ←/→/↑/↓ move between tabs (wrapping), Home/End jump; Enter/click selects.
// · No layout shift: all panels share one grid cell; inactive ones are `invisible` (out of the accessibility tree
//   and tab order), so switching never changes the height.
// · Panel fades and rises in on change; instant under reduced motion. No auto-advance.
// Copy is verbatim (src/content/site.ts → experts).
import { useId, useRef, useState, type KeyboardEvent } from "react";

export type ServiceItem = { title: string; body: string | null };

export function ServiceSelector({ items, label }: { items: ServiceItem[]; label: string }) {
  const [cur, setCur] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = items.length;
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % n
      : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : null;
    if (next === null) return;
    e.preventDefault();
    setCur(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="grid items-center gap-8 md:gap-12 lg:grid-cols-12">
      {/* tab list */}
      <div
        role="tablist"
        aria-label={label}
        aria-orientation="vertical"
        className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-1 lg:col-span-5 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {items.map((it, i) => {
          const on = i === cur;
          return (
            <button
              key={it.title}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${i}`}
              aria-controls={`${uid}-panel-${i}`}
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              onClick={() => setCur(i)}
              onKeyDown={(e) => onKey(e, i)}
              className={`flex w-[13.5rem] shrink-0 snap-start items-center gap-3 border-b-[3px] px-3 py-3 text-left text-[14px] leading-snug transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white motion-reduce:transition-none lg:w-full lg:border-b-0 lg:border-l-[3px] lg:px-5 lg:py-5 lg:text-[17px] ${
                on ? "border-signal bg-white/[0.07] font-semibold text-white" : "border-white/20 text-navy-200 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              {it.title}
            </button>
          );
        })}
      </div>

      {/* panels: all stacked in one cell so the height never changes */}
      <div className="grid lg:col-span-7">
        {items.map((it, i) => {
          const on = i === cur;
          return (
            <div
              key={it.title}
              role="tabpanel"
              id={`${uid}-panel-${i}`}
              aria-labelledby={`${uid}-tab-${i}`}
              tabIndex={on ? 0 : -1}
              className={`flex flex-col justify-center p-8 text-center transition-[opacity,translate] duration-300 ease-(--ease-current) [grid-area:1/1] focus-visible:outline-2 focus-visible:outline-white motion-reduce:transition-none md:p-10 ${
                on ? "visible translate-y-0 opacity-100" : "invisible translate-y-1.5 opacity-0"
              }`}
            >
              <h3 className="text-[clamp(22px,1.4vw+14px,28px)] font-black leading-tight text-white">{it.title}</h3>
              <span aria-hidden className="mx-auto mt-5 block h-[3px] w-16 bg-signal" />
              {it.body && <p className="mx-auto mt-6 max-w-[46ch] text-[17px] leading-relaxed text-navy-100">{it.body}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
