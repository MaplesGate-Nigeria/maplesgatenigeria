"use client";

// PillNav, from React Bits (JS + CSS variant), adapted. Owner-approved (2026-11-23, DECISIONS) as the main nav.
// Changes from the original:
// · Brand surfaces only: solid white capsules with navy shadows (glass and gradient pills removed: banned), navy
//   labels, a navy fill that rises through the hovered pill, and a red dot for the current page. Styled in
//   globals.css (.pill-nav); the theme/surface/colour props are gone.
// · Trimmed to hoverEffect "fill" + indicator "dot" (glide/ink code removed).
// · Button items: an item without href renders a button that drives a panel elsewhere (the Services card menu,
//   NavCards), with aria-expanded / aria-controls and a chevron that flips when open.
// · Folded menu (narrow screens only): items with `children` list their sub-links beneath them, and `menuExtras`
//   (Shop, Get started) sit at the bottom.
// · activeIndex is passed in (the header derives it from the route).
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ElementType, type MouseEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";

export type PillChild = { label: string; href: string; note?: string };
export type PillItem = { label: string; href?: string; ariaLabel?: string; children?: readonly PillChild[]; overview?: { label: string; href: string }; controls?: string };

const SIZES: Record<"sm" | "md" | "lg", Record<string, string>> = {
  sm: { "--pn-h": "36px", "--pn-pad": "3px", "--pn-inner": "30px", "--pn-x": "12px", "--pn-font": "13px", "--pn-gap": "6px", "--pn-mark": "18px" },
  md: { "--pn-h": "44px", "--pn-pad": "4px", "--pn-inner": "36px", "--pn-x": "16px", "--pn-font": "14px", "--pn-gap": "8px", "--pn-mark": "22px" },
  lg: { "--pn-h": "52px", "--pn-pad": "5px", "--pn-inner": "42px", "--pn-x": "18px", "--pn-font": "15px", "--pn-gap": "10px", "--pn-mark": "30px" },
};
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const readVar = (el: Element, name: string) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0;

type Props = {
  /** the logo element (e.g. a next/image of the mark); spins on hover */
  logo?: ReactNode;
  logoAlt?: string;
  logoHref?: string;
  items: readonly PillItem[];
  activeIndex?: number;
  /** index of the button item whose panel is open (aria-expanded + chevron) */
  expandedIndex?: number;
  onItemClick?: (item: PillItem, index: number, event: MouseEvent) => void;
  linkComponent?: ElementType;
  size?: "sm" | "md" | "lg";
  bounce?: number;
  intro?: boolean;
  collapse?: "auto" | "always" | "never";
  onMenuToggle?: (open: boolean) => void;
  menuExtras?: ReactNode;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
};

function Chevron() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden className="pill-nav__chevron">
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

export default function PillNav({
  logo,
  logoAlt = "Logo",
  logoHref = "/",
  items,
  activeIndex = -1,
  expandedIndex = -1,
  onItemClick,
  linkComponent: LinkComponent = "a",
  size = "lg",
  bounce = 0.3,
  intro = true,
  collapse = "auto",
  onMenuToggle,
  menuExtras,
  ariaLabel = "Main",
  className = "",
  style,
}: Props) {
  const panelId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const logoRef = useRef<HTMLSpanElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const measureListRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLLIElement | null)[]>([]);
  const engineRef = useRef<{ enter: (i: number, e?: RPointerEvent) => void; leave: () => void; focus: (i: number, e: React.FocusEvent) => void; blur: () => void; refresh: () => void } | null>(null);
  const introRef = useRef(intro);
  const pendingRef = useRef<boolean | null>(null);
  const closeRef = useRef<() => void>(() => {});
  const settingsRef = useRef({ activeIndex, bounce: clamp(bounce, 0, 1) });
  const [collapsed, setCollapsed] = useState(collapse === "always");
  const [menuState, setOpen] = useState(false);
  const [panelShown, setPanelShown] = useState(false);
  const open = menuState && collapsed; // the folded menu only exists while folded

  useEffect(() => {
    settingsRef.current = { activeIndex, bounce: clamp(bounce, 0, 1) };
    engineRef.current?.refresh();
  });

  // Hover fill + sliding dot (spring-driven, rAF only while settling)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { dotX: 0, dotV: 0, dotA: 0, hover: -1, focus: false };
    const rects: { left: number; width: number }[] = [];
    let raf = 0, last = 0;

    const measure = () => {
      slotRefs.current.forEach((slot, i) => {
        if (!slot) return;
        rects[i] = { left: slot.offsetLeft, width: slot.offsetWidth };
        const reach = Math.ceil(2 * Math.sqrt((slot.offsetWidth / 2) ** 2 + slot.offsetHeight ** 2)) + 2;
        slot.style.setProperty("--pn-fill", `${reach}px`);
      });
    };
    const sync = () => {
      const s = settingsRef.current;
      slotRefs.current.forEach((slot, i) => {
        if (!slot) return;
        slot.toggleAttribute("data-lit", state.hover === i);
        slot.toggleAttribute("data-hover", state.hover === i);
      });
      root.toggleAttribute("data-dot-lit", state.hover >= 0 && state.hover === s.activeIndex);
    };
    const render = () => {
      const dot = dotRef.current;
      if (!dot) return;
      const pull = clamp(Math.abs(state.dotV) / 700, 0, 2.2);
      dot.style.transform = `translate3d(${state.dotX}px, 0, 0) scaleX(${1 + pull})`;
      dot.style.opacity = `${state.dotA}`;
    };
    const tick = (now: number) => {
      raf = 0;
      const s = settingsRef.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      let busy = false;
      const target = rects[s.activeIndex];
      if (target) {
        const center = target.left + target.width / 2;
        if (state.dotA < 0.02) {
          state.dotX = center;
          state.dotV = 0;
        }
        if (reduce) {
          state.dotX = center;
          state.dotV = 0;
        } else {
          const k = 360, steps = Math.ceil(dt / (1 / 240)), h = dt / steps;
          for (let i = 0; i < steps; i++) {
            state.dotV += (-k * (state.dotX - center) - 2 * (1 - 0.5 * s.bounce) * Math.sqrt(k) * state.dotV) * h;
            state.dotX += state.dotV * h;
          }
        }
        state.dotA += (1 - state.dotA) * (reduce ? 1 : 1 - Math.exp(-dt / 0.1));
        busy = Math.abs(state.dotX - center) > 0.05 || Math.abs(state.dotV) > 0.5 || state.dotA < 0.999;
      } else {
        state.dotA += (0 - state.dotA) * (reduce ? 1 : 1 - Math.exp(-dt / 0.1));
        if (state.dotA > 0.002) busy = true;
        else state.dotA = 0;
      }
      render();
      if (busy) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    engineRef.current = {
      enter: (i, e) => {
        if (e?.pointerType === "touch") return;
        state.hover = i;
        state.focus = false;
        sync();
      },
      leave: () => {
        if (state.focus) return;
        state.hover = -1;
        sync();
      },
      focus: (i, e) => {
        const visible = e.target instanceof Element && e.target.matches(":focus-visible");
        state.focus = visible;
        state.hover = visible ? i : state.hover;
        sync();
      },
      blur: () => {
        if (!state.focus) return;
        state.focus = false;
        state.hover = -1;
        sync();
      },
      refresh: () => {
        measure();
        sync();
        wake();
      },
    };
    measure();
    sync();
    render();
    wake();
    const ro = new ResizeObserver(() => {
      measure();
      render();
      wake();
    });
    if (trackRef.current) ro.observe(trackRef.current);
    document.fonts?.ready?.then(() => engineRef.current?.refresh()).catch(() => {});
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      engineRef.current = null;
    };
  }, [collapsed, items.length]);

  // Fold into the menu button only when the links no longer fit
  useLayoutEffect(() => {
    const root = rootRef.current, measureEl = measureRef.current;
    if (!root || !measureEl) return;
    const evaluate = () => {
      if (collapse !== "auto") {
        setCollapsed(collapse === "always");
        return;
      }
      const parent = root.parentElement;
      if (!parent) return;
      const st = getComputedStyle(parent);
      const available = parent.clientWidth - (parseFloat(st.paddingLeft) || 0) - (parseFloat(st.paddingRight) || 0);
      const listWidth = measureListRef.current?.offsetWidth ?? 0;
      const need = (logo ? readVar(root, "--pn-h") + readVar(root, "--pn-gap") : 0) + listWidth + readVar(root, "--pn-pad") * 2;
      const next = need > available + 0.5;
      if (introRef.current && next !== collapsed) pendingRef.current = next;
      setCollapsed(next);
    };
    evaluate();
    const ro = new ResizeObserver(evaluate);
    if (root.parentElement) ro.observe(root.parentElement);
    ro.observe(measureEl);
    return () => ro.disconnect();
  }, [collapse, collapsed, logo, size]);

  // Intro: pop the logo, unroll the bar, slide the items in (once)
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !introRef.current) return;
    if (pendingRef.current !== null && pendingRef.current !== collapsed) return;
    pendingRef.current = null;
    introRef.current = false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pop = (el: Element | null, delay: number) =>
      el?.animate([{ opacity: 0, transform: "scale(0.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 700, delay, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "backwards" });
    pop(logoRef.current, 0);
    if (collapsed) {
      pop(toggleRef.current, 120);
      return;
    }
    const bar = barRef.current;
    if (bar) {
      const w = bar.offsetWidth, h = bar.offsetHeight;
      bar.animate([{ clipPath: `inset(0px ${Math.max(0, w - h)}px 0px 0px round ${h / 2}px)` }, { clipPath: `inset(0px 0px 0px 0px round ${h / 2}px)` }], { duration: 760, delay: 90, easing: EASE_OUT, fill: "backwards" });
    }
    slotRefs.current.forEach((slot, i) => {
      slot?.animate([{ opacity: 0, transform: "translateX(-10px)" }, { opacity: 1, transform: "translateX(0)" }], { duration: 560, delay: 200 + i * 50, easing: EASE_OUT, fill: "backwards" });
    });
  }, [collapsed]);


  // Folded menu: morph open/closed
  useLayoutEffect(() => {
    const panel = panelRef.current, root = rootRef.current;
    if (!panel || !root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = panel.offsetWidth, h = panel.offsetHeight;
    const header = toggleRef.current?.offsetHeight ?? 52;
    const start = `inset(0px 0px ${Math.max(0, h - header)}px ${Math.max(0, w - header)}px round ${header / 2}px)`;
    const end = "inset(0px 0px 0px 0px round 20px)";
    const rows = panel.querySelectorAll(":scope > ul > li, .pill-nav__extras");
    const running: Animation[] = [];
    if (open) {
      if (reduce) return;
      running.push(panel.animate([{ clipPath: start }, { clipPath: end }], { duration: 560, easing: EASE_OUT }));
      rows.forEach((row, i) => running.push(row.animate([{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 420, delay: 90 + i * 40, easing: EASE_OUT, fill: "backwards" })));
    } else {
      if (reduce) return; // closed instantly in closeMenu()
      const morph = panel.animate([{ clipPath: end }, { clipPath: start }], { duration: 380, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" });
      morph.onfinish = () => setPanelShown(false);
      running.push(morph);
      rows.forEach((row) => running.push(row.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" })));
    }
    return () =>
      running.forEach((a) => {
        a.onfinish = null;
        a.cancel();
      });
  }, [open, panelShown]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (e.target instanceof Node && rootRef.current?.contains(e.target)) return;
      closeRef.current();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      closeRef.current();
      toggleRef.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const spin = (e: RPointerEvent) => {
    const mark = markRef.current;
    if (!mark || e.pointerType === "touch" || mark.getAnimations().length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    mark.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: 900, easing: "cubic-bezier(0.65, 0, 0.25, 1)" });
  };
  const closeMenu = () => {
    setOpen(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPanelShown(false);
    onMenuToggle?.(false);
  };
  const toggle = () => {
    if (open) return closeMenu();
    setPanelShown(true);
    setOpen(true);
    onMenuToggle?.(true);
  };
  useEffect(() => {
    closeRef.current = closeMenu;
  });
  const face = (item: PillItem) => (
    <>
      {item.label}
      {!item.href && item.children && <Chevron />}
    </>
  );

  return (
    <nav
      ref={rootRef}
      className={["pill-nav", className].filter(Boolean).join(" ")}
      data-collapsed={collapsed ? "" : undefined}
      data-open={open ? "" : undefined}
      data-panel={panelShown ? "" : undefined}
      style={{ ...SIZES[size], ...style } as CSSProperties}
      aria-label={ariaLabel}
    >
      {logo && (
        <span ref={logoRef} className="pill-nav__logo pill-nav__surface">
          <LinkComponent href={logoHref} className="pill-nav__logo-link" aria-label={logoAlt} onPointerEnter={spin}>
            <span ref={markRef} className="pill-nav__mark">
              {logo}
            </span>
          </LinkComponent>
          <span className="pill-nav__rim" />
        </span>
      )}

      {!collapsed && (
        <div ref={barRef} className="pill-nav__bar pill-nav__surface">
          <div ref={trackRef} className="pill-nav__track" onPointerLeave={() => engineRef.current?.leave()}>
            <ul className="pill-nav__list">
              {items.map((item, i) => {
                const inner = (
                  <>
                    <span className="pill-nav__fill" aria-hidden="true" />
                    <span className="pill-nav__face">{face(item)}</span>
                    <span className="pill-nav__face-alt" aria-hidden="true">
                      {face(item)}
                    </span>
                  </>
                );
                return (
                  <li
                    key={`${item.label}-${i}`}
                    ref={(el) => {
                      slotRefs.current[i] = el;
                    }}
                    className="pill-nav__slot"
                    onPointerEnter={(e) => engineRef.current?.enter(i, e)}
                    onFocus={(e) => engineRef.current?.focus(i, e)}
                    onBlur={() => engineRef.current?.blur()}
                  >
                    {item.href ? (
                      <LinkComponent href={item.href} className="pill-nav__item" aria-current={i === activeIndex ? "page" : undefined} aria-label={item.ariaLabel} onClick={(e: MouseEvent) => onItemClick?.(item, i, e)}>
                        {inner}
                      </LinkComponent>
                    ) : (
                      <button
                        type="button"
                        className="pill-nav__item"
                        data-cards-trigger=""
                        aria-expanded={expandedIndex === i}
                        aria-controls={item.controls}
                        aria-current={i === activeIndex ? "page" : undefined}
                        onClick={(e) => onItemClick?.(item, i, e)}
                      >
                        {inner}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <span ref={dotRef} className="pill-nav__dot" aria-hidden="true" />
          </div>
          <span className="pill-nav__rim" />
        </div>
      )}

      {collapsed && (
        <button
          ref={toggleRef}
          type="button"
          className="pill-nav__toggle pill-nav__surface"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={toggle}
        >
          <span className="pill-nav__burger" aria-hidden="true">
            <span className="pill-nav__line pill-nav__line--top" />
            <span className="pill-nav__line pill-nav__line--bottom" />
          </span>
          <span className="pill-nav__rim" />
        </button>
      )}

      {collapsed && panelShown && (
        <div ref={panelRef} id={panelId} className="pill-nav__panel pill-nav__surface">
          <ul className="pill-nav__menu">
            {items.map((item, i) => (
              <li key={`${item.label}-${i}`}>
                {item.href ? (
                  <LinkComponent href={item.href} className="pill-nav__row" aria-current={i === activeIndex ? "page" : undefined} tabIndex={open ? undefined : -1} onClick={closeMenu}>
                    {item.label}
                  </LinkComponent>
                ) : (
                  <>
                    {item.overview ? (
                      <LinkComponent href={item.overview.href} className="pill-nav__row" aria-current={i === activeIndex ? "page" : undefined} tabIndex={open ? undefined : -1} onClick={closeMenu}>
                        {item.label}
                      </LinkComponent>
                    ) : (
                      <span className="pill-nav__row pill-nav__row--label">{item.label}</span>
                    )}
                    {item.children && (
                      <ul className="pill-nav__sub">
                        {item.children.map((c) => (
                          <li key={c.href}>
                            <LinkComponent href={c.href} className="pill-nav__row pill-nav__row--sub" tabIndex={open ? undefined : -1} onClick={closeMenu}>
                              {c.label}
                            </LinkComponent>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
          {menuExtras && (
            <div className="pill-nav__extras" onClick={closeMenu}>
              {menuExtras}
            </div>
          )}
          <span className="pill-nav__rim" />
        </div>
      )}

      <div ref={measureRef} className="pill-nav__measure" aria-hidden="true">
        <div ref={measureListRef} className="pill-nav__list">
          {items.map((item, i) => (
            <span key={`${item.label}-${i}`} className="pill-nav__item pill-nav__item--measure">
              {face(item)}
            </span>
          ))}
        </div>
      </div>
    </nav>
  );
}
