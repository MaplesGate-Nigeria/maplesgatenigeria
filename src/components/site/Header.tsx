"use client";

// Header: PillNav as the bar + NavCards (CardNav's card menu) for Services, inside a shell that collapses into a tiny
// sun at the top-left once the page scrolls (owner decisions).
// · Bigger screens: the pills (Home · Blog · About · Contact · Services, the live site's order) are always visible;
//   no hamburger. Clicking Services opens the card menu under the bar (Escape / outside click / any link closes it).
//   Shop and Get started sit in their own capsule on the right (md+).
// · Narrow screens: the pills fold into PillNav's menu button; Services lists its pages beneath it, with Shop and
//   Get started at the bottom.
// · Collapse: contents fade out, then the shell's clip-path shrinks into a 52px circle at the top-left and the sun
//   scales + rotates in on that spot; tapping the sun grows it back while scrolled; scrolling on (80px) or Escape
//   folds it again. Hidden nav is `inert`. The shell is transparent: only the capsules take pointer events.
// · Entry: hidden while the PageLoader's cover holds; when its logo circle lands on the nav logo, the pills clone
//   out of it (src/lib/nav-entry.ts).
// · Reduced motion: instant swaps, no transitions.
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import NavCards, { type NavCard } from "@/components/bits/NavCards";
import PillNav, { type PillItem } from "@/components/bits/PillNav";
import { Container } from "@/components/ui/primitives";
import { heroSlides, nav, servicesPage, shopLink, solarIntro } from "@/content/site";
import { onNavEnter, playNavEntry } from "@/lib/nav-entry";

const COLLAPSE_AT = 24; // px scrolled before the bar folds into the sun
const REFOLD_AFTER = 80; // px scrolled after a manual open before it folds again
const getStarted = heroSlides[0].cta; // "Get started" → the contact form

function Sun() {
  const rays = Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4);
  return (
    <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
      <g className="anim-spin" style={{ transformOrigin: "16px 16px" }} stroke="var(--color-signal)" strokeWidth="2.2" strokeLinecap="round">
        {rays.map((a, k) => (
          <line key={k} x1={16 + Math.cos(a) * 10} y1={16 + Math.sin(a) * 10} x2={16 + Math.cos(a) * 14} y2={16 + Math.sin(a) * 14} />
        ))}
      </g>
      <circle cx="16" cy="16" r="6.5" fill="var(--color-signal)" />
    </svg>
  );
}

const services = nav.find((n) => n.children);
const solarLink = services?.children?.find((c) => c.href.includes("#solar"));
const equipmentLinks = services?.children?.filter((c) => !c.href.includes("#solar")) ?? [];

// The Services card menu: three cards (owner rule: never more than three), copy from the existing nav notes/intro
const serviceCards: NavCard[] = [
  {
    label: "Solar",
    description: solarLink?.note,
    tinted: true,
    links: solarLink ? [{ label: solarLink.label, href: solarLink.href }] : [],
  },
  {
    label: "Power & Equipment",
    description: equipmentLinks.map((c) => c.note).filter(Boolean).join(" · "),
    links: equipmentLinks.map((c) => ({ label: c.label, href: c.href })),
  },
  {
    label: servicesPage.banner.replace(/\.$/, ""),
    description: solarIntro.title,
    links: [
      { label: "All services", href: "/services" },
      { label: getStarted.label, href: getStarted.href },
    ],
  },
];

export function Header() {
  const pathname = usePathname();
  const cardsId = useId();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false); // manually grown back while scrolled
  const [cardsFor, setCardsFor] = useState<string | null>(null); // page the card menu was opened on
  const anchorY = useRef(0);
  const headerRef = useRef<HTMLElement>(null);
  // Nav entry: the pills clone out of the logo once the loader's circle lands there (src/lib/nav-entry.ts)
  useEffect(() => onNavEnter(() => playNavEntry(headerRef.current)), []);
  const collapsed = scrolled && !open;
  const cardsOpen = cardsFor === pathname && !collapsed; // closes on navigation and when the bar folds

  const items: PillItem[] = nav.map((n) =>
    n.children ? { label: n.label, children: n.children, overview: { label: "All services", href: n.href }, controls: cardsId } : { label: n.label, href: n.href },
  );
  const activeIndex = nav.findIndex((n) => (n.href === "/" ? pathname === "/" : pathname === n.href || pathname.startsWith(`${n.href}/`)));
  const servicesIndex = nav.findIndex((n) => n.children);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const y = window.scrollY;
      const s = y > COLLAPSE_AT;
      setScrolled(s);
      setOpen((o) => (o && s && Math.abs(y - anchorY.current) < REFOLD_AFTER ? o : false));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const closeCards = useCallback(
    (returnFocus: boolean) => {
      setCardsFor(null);
      if (returnFocus) document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(cardsId)}"]`)?.focus();
    },
    [cardsId],
  );

  return (
    <>
      {/* No spacer or backing band (owner decision): the capsules float over each page's top section */}
      <header
        ref={headerRef}
        inert={collapsed}
        className={`pointer-events-none fixed inset-x-0 top-0 z-40 text-navy-900 transition-[clip-path,transform] duration-[450ms] ease-(--ease-current) motion-reduce:transition-none ${
          collapsed ? "delay-100" : "delay-0"
        }`}
        style={{
          // expanded: no clipping (negative bottom inset leaves room for the menus);
          // collapsed: a 52px circle at the bar's top-left, nudged 12px in from the screen corner
          clipPath: collapsed ? "inset(0 calc(100% - 52px) 20px 0 round 26px)" : "inset(0 0 -100vh 0 round 0px)",
          transform: collapsed ? "translate(12px, 12px)" : "none",
        }}
      >
        <Container
          className={`relative flex h-[72px] items-center gap-3 transition-opacity motion-reduce:transition-none ${
            collapsed ? "opacity-0 duration-150" : "opacity-100 delay-200 duration-300"
          }`}
        >
          <div data-nav-capsule className="pointer-events-auto min-w-0 flex-1">
            <PillNav
              intro={false} // the entry is played from the loader's hand-off (playNavEntry)
              logo={<Image src="/brand/mark.png" alt="" width={60} height={60} priority draggable={false} />}
              logoAlt="Maplesgate Nigeria, home"
              logoHref="/"
              items={items}
              activeIndex={activeIndex}
              expandedIndex={cardsOpen ? servicesIndex : -1}
              linkComponent={Link}
              onItemClick={(item) => {
                if (!item.href && item.children) setCardsFor((f) => (f === pathname ? null : pathname));
              }}
              menuExtras={
                <>
                  <Link href={shopLink.href} className="pill-nav__row">
                    {shopLink.label}
                  </Link>
                  <Link href={getStarted.href} className="flex min-h-[46px] items-center justify-center rounded-[14px] bg-signal-ink px-4 text-[16px] font-semibold text-white hover:bg-signal-ink-hover">
                    {getStarted.label}
                  </Link>
                </>
              }
            />
          </div>

          {/* Shop (where the live header's cart icon was) + Get started, in their own capsule (md+) */}
          <div data-nav-capsule data-nav-end className="pointer-events-auto relative hidden h-[52px] shrink-0 items-center gap-1 rounded-full bg-white p-[5px] shadow-[0_14px_34px_-18px_rgb(9_35_87/0.45),0_4px_12px_-8px_rgb(9_35_87/0.25),inset_0_0_0_1px_rgb(9_35_87/0.12)] md:flex">
            <Link href={shopLink.href} className="inline-flex h-full items-center rounded-full px-4 text-[15px] font-medium text-navy-700 transition-colors hover:bg-paper hover:text-navy-900">
              {shopLink.label}
            </Link>
            <Link
              href={getStarted.href}
              className="inline-flex h-full items-center rounded-full bg-signal-ink px-5 text-[15px] font-semibold text-white transition-colors hover:bg-signal-ink-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900"
            >
              {getStarted.label}
            </Link>
          </div>

          {/* Services card menu (opens on click from the Services pill) */}
          <div className="pointer-events-auto">
            <NavCards id={cardsId} open={cardsOpen} onClose={closeCards} cards={serviceCards} linkComponent={Link} />
          </div>
        </Container>
      </header>

      {/* The sun: appears exactly where the bar's circle ends up */}
      <button
        data-nav-capsule
        type="button"
        aria-label="Open navigation"
        aria-expanded={!collapsed}
        tabIndex={collapsed ? 0 : -1}
        onClick={() => {
          anchorY.current = window.scrollY;
          setOpen(true);
        }}
        className={`fixed left-3 top-3 z-50 flex size-[52px] items-center justify-center rounded-full bg-paper shadow-[0_10px_28px_-10px_rgb(11_23_51/0.45),inset_0_0_0_1px_var(--color-navy-200)] transition-[scale,rotate,opacity] duration-300 ease-(--ease-current) hover:scale-105 motion-reduce:transition-none ${
          collapsed ? "scale-100 rotate-0 opacity-100 delay-[380ms]" : "pointer-events-none -rotate-90 scale-50 opacity-0 delay-0"
        }`}
      >
        <Sun />
      </button>
    </>
  );
}
