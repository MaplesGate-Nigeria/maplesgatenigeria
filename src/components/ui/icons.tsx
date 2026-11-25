// A8 custom icon set: 24px grid, 2px stroke, square caps. Replaces Lucide/Heroicons.
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
  "aria-hidden": true,
};

export const IconArrow = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);
export const IconChat = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 5h16v11H10l-4 4v-4H4z" />
    <path d="M8 10h8M8 13h5" />
  </svg>
);
export const IconPhone = (p: P) => (
  <svg {...base} {...p}>
    <path d="M7 3h4l1 5-3 2c1 2.5 2.5 4 5 5l2-3 5 1v4c0 1-1 2-2 2C10 19 5 14 4 5c0-1 1-2 2-2z" />
  </svg>
);
export const IconPin = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
export const IconClock = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7v5l3 2" />
  </svg>
);
export const IconPlus = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const IconMenu = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </svg>
);

/** Single-line-diagram symbols used by the PowerLine section markers. */
export type NodeKind = "pv" | "inverter" | "battery" | "breaker" | "load";
export function NodeSymbol({ kind, className }: { kind: NodeKind; className?: string }) {
  return (
    <svg {...base} strokeWidth={1.75} className={className}>
      {kind === "pv" && (
        <>
          <rect x="3" y="5" width="18" height="14" />
          <path d="M3 5l18 14" />
        </>
      )}
      {kind === "inverter" && (
        <>
          <rect x="3" y="3" width="18" height="18" />
          <path d="M3 21L21 3M6 8h5M13 16c1-2 2-2 2.5 0s1.5 2 2.5 0" />
        </>
      )}
      {kind === "battery" && <path d="M12 2v6M5 8h14M8 12h8M5 16h14M8 20h8M12 20v2" />}
      {kind === "breaker" && (
        <>
          <path d="M12 2v6M12 16v6M12 16l-5-7" />
          <circle cx="12" cy="16" r="1" />
        </>
      )}
      {kind === "load" && (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
        </>
      )}
    </svg>
  );
}
