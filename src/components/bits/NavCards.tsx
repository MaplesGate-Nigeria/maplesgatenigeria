"use client";

// NavCards: the card menu from React Bits' CardNav (JS + CSS variant), adapted. Owner-approved (2026-11-23,
// DECISIONS): it opens under the PillNav when a section with sub-pages (Services) is clicked. Changes from CardNav:
// · Panel only: CardNav's own bar (Menu button, logo, CTA) is dropped; the PillNav is the bar, so there's no
//   hamburger on bigger screens. Opened and closed from outside (open / onClose).
// · Brand tiles: solid white cards, one navy card (tinted), navy ink, red-ink links; no glass, no gradients.
// · Our own arrow icon (no Hugeicons dependency).
// · Kept: the spring-driven open/close (height + cards rising in with a stagger), Escape and outside-click to close
//   (returning focus to the trigger), links closing the menu. Reduced motion: instant.
import { useEffect, useLayoutEffect, useRef, useState, type ElementType } from "react";

export type NavCard = { label: string; description?: string; tinted?: boolean; links: { label: string; href: string }[] };

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

function Arrow() {
  return (
    <span className="nav-cards__arrow" aria-hidden="true">
      {[0, 1].map((k) => (
        <svg key={k} viewBox="0 0 14 14" className={`nav-cards__arrow-icon ${k ? "nav-cards__arrow-icon--in" : "nav-cards__arrow-icon--out"}`}>
          <path d="M4 10 10 4M5 4h5v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" />
        </svg>
      ))}
    </span>
  );
}

export default function NavCards({
  id,
  open,
  onClose,
  cards,
  linkComponent: LinkComponent = "a",
  stagger = 0.12,
  bounce = 0.2,
  speed = 1,
}: {
  id: string;
  open: boolean;
  onClose: (returnFocus: boolean) => void;
  cards: NavCard[];
  linkComponent?: ElementType;
  stagger?: number;
  bounce?: number;
  speed?: number;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const engineRef = useRef<{ wake: () => void; refresh: () => void } | null>(null);
  const settingsRef = useRef({ open, stagger: clamp(stagger, 0, 0.3), bounce: clamp(bounce, 0, 1), speed: clamp(speed, 0.2, 3) });
  const [shown, setShown] = useState(open);

  useLayoutEffect(() => {
    settingsRef.current = { open, stagger: clamp(stagger, 0, 0.3), bounce: clamp(bounce, 0, 1), speed: clamp(speed, 0.2, 3) };
    engineRef.current?.refresh();
    engineRef.current?.wake();
  }, [open, stagger, bounce, speed]);

  useEffect(() => {
    const panel = panelRef.current, content = contentRef.current;
    if (!panel || !content) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { p: settingsRef.current.open ? 1 : 0, v: 0, height: content.offsetHeight };
    let raf = 0, last = 0;
    const render = () => {
      const s = settingsRef.current;
      panel.style.height = `${Math.max(0, state.p) * state.height}px`;
      const list = cardRefs.current.filter(Boolean) as HTMLDivElement[];
      const lag = list.length > 1 ? Math.min(s.stagger, 0.7 / (list.length - 1)) : 0;
      const span = 1 - lag * (list.length - 1);
      list.forEach((card, i) => {
        const local = clamp((state.p - i * lag) / Math.max(span, 0.05), 0, 1);
        const e = easeOut(local);
        card.style.transform = `translateY(${(1 - e) * 26}px) scale(${0.97 + 0.03 * e})`;
        card.style.opacity = `${e}`;
      });
    };
    const tick = (now: number) => {
      raf = 0;
      const s = settingsRef.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const target = s.open ? 1 : 0;
      if (target === 1) setShown(true); // rAF callback, not an effect
      if (reduce) {
        state.p = target;
        state.v = 0;
      } else {
        const k = 160 * s.speed * s.speed, zeta = s.open ? 1 - 0.68 * s.bounce : 1;
        const steps = Math.ceil(dt / (1 / 240)), h = dt / steps;
        for (let i = 0; i < steps; i++) {
          state.v += (-k * (state.p - target) - 2 * zeta * Math.sqrt(k) * state.v) * h;
          state.p += state.v * h;
        }
      }
      const done = Math.abs(state.p - target) < 0.0005 && Math.abs(state.v) < 0.002;
      if (done) {
        state.p = target;
        state.v = 0;
      }
      render();
      if (done && target === 0) setShown(false);
      if (!done) raf = requestAnimationFrame(tick);
    };
    engineRef.current = {
      wake: () => {
        if (!raf) {
          last = 0;
          raf = requestAnimationFrame(tick);
        }
      },
      refresh: () => {
        state.height = content.offsetHeight;
        render();
      },
    };
    render();
    const ro = new ResizeObserver(() => {
      state.height = content.offsetHeight;
      render();
    });
    ro.observe(content);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      engineRef.current = null;
    };
  }, [cards.length]);

  // Close on outside pointer or Escape (the trigger toggles itself, so it's ignored here)
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t || panelRef.current?.contains(t) || t.closest("[data-cards-trigger]")) return;
      onClose(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose(true);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div ref={panelRef} id={id} className="nav-cards" data-shown={shown || open ? "" : undefined} aria-hidden={!open}>
      <div ref={contentRef} className="nav-cards__content">
        <div className="nav-cards__cards">
          {cards.map((card, i) => (
            <div
              key={card.label}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="nav-cards__card"
              data-tinted={card.tinted ? "" : undefined}
            >
              <div className="nav-cards__head">
                <span className="nav-cards__label">{card.label}</span>
                {card.description && <p className="nav-cards__description">{card.description}</p>}
              </div>
              <ul className="nav-cards__links">
                {card.links.map((link) => (
                  <li key={link.href + link.label}>
                    <LinkComponent href={link.href} className="nav-cards__link" tabIndex={open ? undefined : -1} onClick={() => onClose(false)}>
                      <Arrow />
                      {link.label}
                    </LinkComponent>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
