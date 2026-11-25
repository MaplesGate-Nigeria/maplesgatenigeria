import type { ReactNode } from "react";
import { site, topbar } from "@/content/site";
import { IconClock, IconPhone } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";

/** Top utility bar, as on the live site: hours + phone. */
export function TopBar() {
  return (
    <div className="hidden border-b border-navy-200/70 bg-white text-[13px] text-navy-700 sm:block">
      <Container className="flex h-10 items-center gap-6">
        <span className="flex items-center gap-2">
          <IconClock className="size-4 text-signal-ink" />
          {topbar.hours}
        </span>
        <a href={site.phoneHref} className="flex items-center gap-2 hover:text-ink">
          <IconPhone className="size-4 text-signal-ink" />
          {topbar.phone}
        </a>
      </Container>
    </div>
  );
}

/** Section heading with the live site's short red rule underneath. */
export function Heading({
  as: Tag = "h2", children, center, className = "",
}: { as?: "h2" | "h3"; children: ReactNode; center?: boolean; className?: string }) {
  return (
    <div className={center ? "text-center" : ""}>
      <Tag className={`text-h2 font-black text-ink ${className}`}>{children}</Tag>
      <span aria-hidden className={`mt-4 block h-[3px] w-16 bg-signal ${center ? "mx-auto" : ""}`} />
    </div>
  );
}

/** Rotating "Welcome to Maplesgate Nigeria" badge, rebuilt as live SVG text (fixes the original's "Mapelsgate" typo). */
export function WelcomeBadge({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <defs>
        <path id="badge-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
      </defs>
      <circle cx="60" cy="60" r="58" fill="var(--color-paper)" stroke="var(--color-navy-200)" />
      <g className="anim-spin" style={{ transformOrigin: "60px 60px" }}>
        <text fontSize="10.2" letterSpacing="1.6" fill="var(--color-navy-900)" fontFamily="var(--font-mono)">
          <textPath href="#badge-circle">WELCOME TO MAPLESGATE NIGERIA · WELCOME ·</textPath>
        </text>
      </g>
      <circle cx="60" cy="60" r="7" fill="var(--color-signal)" />
    </svg>
  );
}
