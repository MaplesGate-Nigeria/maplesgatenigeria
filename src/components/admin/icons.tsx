// Admin icon set, drawn to the site's A8 rules (src/components/ui/icons.tsx): 24px grid, 2px stroke, square caps.
// Hand-built; no Lucide/Heroicons.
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

export const IconHome = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z" />
  </svg>
);
export const IconTag = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 4h7.5l8.5 8.5-7.5 7.5L4 11.5z" />
    <path d="M8.5 8.5h.01" strokeWidth={3} />
  </svg>
);
export const IconFolder = (p: P) => (
  <svg {...base} {...p}>
    <path d="M3.5 6h6l2 2.5h9V19h-17z" />
  </svg>
);
export const IconStore = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5c0 1.7 1.3 2.5 2.7 2.5s2.6-.8 2.6-2.5c0 1.7 1.3 2.5 2.7 2.5s2.7-.8 2.7-2.5c0 1.7 1.2 2.5 2.6 2.5S20 11.2 20 9.5M5.5 12v8h13v-8M10 20v-4.5h4V20" />
  </svg>
);
export const IconUsers = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="9" cy="8.5" r="3.5" />
    <path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15.5 5.2a3.5 3.5 0 0 1 0 6.6M17.5 14.8c2.1.6 3.5 2.6 3.5 5.2" />
  </svg>
);
export const IconSearch = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="m15 15 5 5" />
  </svg>
);
export const IconExternal = (p: P) => (
  <svg {...base} {...p}>
    <path d="M13 4h7v7M20 4l-9 9M18 14.5V20H4V6h5.5" />
  </svg>
);
export const IconChevron = (p: P) => (
  <svg {...base} {...p}>
    <path d="m9 5 7 7-7 7" />
  </svg>
);
export const IconAlert = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 3.5 21.5 20h-19z" />
    <path d="M12 10v4.5M12 17.2h.01" />
  </svg>
);
export const IconCheck = (p: P) => (
  <svg {...base} {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
export const IconMail = (p: P) => (
  <svg {...base} {...p}>
    <path d="M3.5 5.5h17v13h-17z" />
    <path d="m4 6 8 6.5L20 6" />
  </svg>
);
export const IconLock = (p: P) => (
  <svg {...base} {...p}>
    <path d="M5 10.5h14V20H5zM8 10.5V7.5a4 4 0 0 1 8 0v3" />
  </svg>
);
export const IconInbox = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 13.5 6.5 5h11l2.5 8.5V19H4z" />
    <path d="M4 13.5h4.5l1 2h5l1-2H20" />
  </svg>
);
export const IconChart = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 4v16h16" />
    <path d="M8 16v-4M12 16V8M16 16v-6" />
  </svg>
);
