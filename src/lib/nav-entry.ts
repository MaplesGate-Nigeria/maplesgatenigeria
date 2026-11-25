// Nav entry: the hand-off between the PageLoader and the header (owner decision, 2026-11-23).
// The loader's logo circle floats up into the nav's logo spot, then signals; the header answers by cloning two pills
// out of that circle (the pill bar and the Shop / Get started capsule; on phones, the menu button), sending each to
// its place and unrolling it to full width.
// The loader plays on every page (template.tsx), so the signal repeats: each landing replays the entry. It's also
// sticky, so a header that subscribes after the first landing still plays once.

let entered = false;
const subscribers = new Set<() => void>();

export function signalNavEnter() {
  entered = true;
  subscribers.forEach((fn) => fn());
}

export function onNavEnter(fn: () => void) {
  subscribers.add(fn);
  if (entered) fn();
  return () => {
    subscribers.delete(fn);
  };
}

const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)"; // --ease-current
const EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";

/** Clone the pills out of the logo circle. `root` is the <header>. No-op under reduced motion or when folded. */
export function playNavEntry(root: HTMLElement | null) {
  if (!root || root.hasAttribute("inert")) return; // folded into the sun: nothing to grow
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const logo = root.querySelector<HTMLElement>(".pill-nav__logo");
  if (!logo) return;
  const L = logo.getBoundingClientRect();
  const lx = L.left + L.width / 2;
  const ly = L.top + L.height / 2;

  // [element, which end stays round while it travels, its contents]
  const pills: [HTMLElement, "start" | "end", Element[]][] = [];
  const bar = root.querySelector<HTMLElement>(".pill-nav__bar");
  if (bar) pills.push([bar, "start", [...bar.querySelectorAll(".pill-nav__slot, .pill-nav__dot")]]);
  const toggle = root.querySelector<HTMLElement>(".pill-nav__toggle");
  if (toggle) pills.push([toggle, "start", [...toggle.querySelectorAll(".pill-nav__burger")]]);
  const end = root.querySelector<HTMLElement>("[data-nav-end]");
  if (end && end.offsetWidth) pills.push([end, "end", [...end.children]]);

  logo.animate([{ transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 420, easing: EASE });

  pills.forEach(([el, anchor, contents], k) => {
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    const w = r.width, h = r.height, R = h / 2;
    const cx = anchor === "start" ? r.left + R : r.right - R;
    const dx = lx - cx;
    const dy = ly - (r.top + R);
    const circle = anchor === "start" ? `inset(0px ${w - h}px 0px 0px round ${R}px)` : `inset(0px 0px 0px ${w - h}px round ${R}px)`;
    const full = `inset(0px 0px 0px 0px round ${R}px)`;
    const origin = anchor === "start" ? `${R}px 50%` : `${w - R}px 50%`;
    const travel = 300 + Math.min(420, Math.hypot(dx, dy) * 0.4); // further pills take a little longer
    const grow = w > h + 1 ? 640 : 0;
    const total = travel + grow;
    const at = travel / total;
    const delay = 60 + k * 90;
    el.animate(
      [
        { offset: 0, opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(0.5)`, clipPath: circle, transformOrigin: origin, easing: EASE_IN_OUT },
        { offset: at * 0.3, opacity: 1 },
        { offset: at, opacity: 1, transform: "translate(0px, 0px) scale(1)", clipPath: circle, transformOrigin: origin, easing: EASE },
        { offset: 1, opacity: 1, transform: "translate(0px, 0px) scale(1)", clipPath: full, transformOrigin: origin },
      ],
      { duration: total, delay, fill: "backwards" },
    );
    const ordered = anchor === "end" ? [...contents].reverse() : contents; // contents follow the unroll direction
    ordered.forEach((c, i) =>
      // the red dot is placed with transforms by PillNav's spring, so it only fades
      c.animate(c.classList.contains("pill-nav__dot") ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateY(5px)" }, { opacity: 1, transform: "translateY(0)" }], {
        duration: 380,
        delay: delay + travel + grow * 0.3 + i * 55,
        easing: EASE,
        fill: "backwards",
      }),
    );
  });
}
