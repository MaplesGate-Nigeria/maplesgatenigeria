"use client";

// FAQ accordion (layout after the owner's "FAQ section, improved" concept): ruled list, question left, a +/− toggle
// right, the first answer open by default. Each answer opens and closes smoothly: the panel's grid row animates
// 0fr ↔ 1fr (its natural height, in every browser) while the text fades and slides with the flow. Collapsed answers
// are inert (out of the tab order and the accessibility tree). Reduced motion: instant.
// No layout shift: one answer is open at a time, and the list reserves a min-height of "all questions + the longest
// answer" (re-measured on resize), so opening or closing never moves the CTAs or the sections below.
// Copy is verbatim from the live site (src/content/site.ts).
import { useEffect, useId, useRef, useState } from "react";
import { faqs } from "@/content/site";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const [reserve, setReserve] = useState<number>();
  const list = useRef<HTMLDivElement>(null);
  const uid = useId();
  const toggle = (i: number) => setOpen((cur) => (cur === i ? null : i));

  // Reserve: list border + every question row + the tallest answer. Answer text keeps its natural height inside
  // the collapsed panel (overflow hidden), so it can be measured whether open or not.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      const rows = [...el.querySelectorAll<HTMLElement>("[data-faq-row]")];
      // fractional heights (offsetHeight rounds, which left a 1px jump), rounded up once at the end
      const hgt = (e: Element | null) => e?.getBoundingClientRect().height ?? 0;
      const questions = rows.reduce((h, r) => h + hgt(r.querySelector("button")) + 1, 1); // +1px rules
      const tallest = Math.max(0, ...rows.map((r) => hgt(r.querySelector("p"))));
      setReserve(Math.ceil(questions + tallest) + 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={list} style={{ minHeight: reserve }}>
    <div className="border-t border-navy-900">
      {faqs.map((f, i) => {
        const on = open === i;
        const btn = `${uid}-q${i}`, panel = `${uid}-a${i}`;
        return (
          <div key={f.q} data-faq-row className="border-b border-navy-200">
            <h3>
              <button
                type="button"
                id={btn}
                aria-expanded={on}
                aria-controls={panel}
                onClick={() => toggle(i)}
                className="group flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy-900"
              >
                <span className="text-[18px] font-semibold leading-snug text-navy-900 transition-colors group-hover:text-signal-ink md:text-[19px]">
                  {f.q}
                </span>
                {/* plus → minus: the vertical stroke folds away when open */}
                <svg viewBox="0 0 20 20" aria-hidden className="size-5 shrink-0 text-signal-ink">
                  <path d="M2 10h16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" />
                  <path
                    d="M10 2v16"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="square"
                    className={`origin-center transition-transform duration-300 ease-(--ease-current) motion-reduce:transition-none ${on ? "scale-y-0" : "scale-y-100"}`}
                  />
                </svg>
              </button>
            </h3>
            <div
              id={panel}
              role="region"
              aria-labelledby={btn}
              inert={!on}
              className={`grid transition-[grid-template-rows] duration-[400ms] ease-(--ease-current) motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                <p
                  className={`max-w-2xl pb-7 pr-10 text-[16px] leading-relaxed text-navy-700 transition-[opacity,translate] duration-[400ms] ease-(--ease-current) motion-reduce:transition-none ${
                    on ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
                  }`}
                >
                  {f.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
    </div>
  );
}
