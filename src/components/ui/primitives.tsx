import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { IconArrow, NodeSymbol, type NodeKind } from "./icons";

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("mx-auto w-full max-w-[1320px] px-4 md:px-8 lg:px-12", className)}>{children}</div>;
}

type ButtonProps = {
  href: string;
  variant?: "primary" | "ghost-dark" | "ghost-light" | "ink";
  icon?: ReactNode;
  children: ReactNode;
} & Omit<ComponentProps<typeof Link>, "href" | "children">;

/**
 * primary: signal #FF3131 fill; the label is 19px bold, which counts as large text (3.66:1 passes AA large)
 * ink: red-ink #D42020 fill for small buttons on light surfaces (5.21:1)
 * ghost-*: outline buttons for navy (dark) or paper (light) surfaces
 */
export function Button({ href, variant = "primary", icon, children, className, ...rest }: ButtonProps) {
  const styles = {
    primary:
      "bg-signal text-white text-[19px] font-bold px-6 py-4 hover:bg-signal-hover active:translate-y-px",
    ink: "bg-signal-ink text-white text-[15px] font-semibold px-5 py-3 hover:bg-signal-ink-hover active:translate-y-px",
    "ghost-dark":
      "text-white text-[17px] font-semibold px-6 py-4 shadow-[inset_0_0_0_1.5px_var(--color-navy-400)] hover:shadow-[inset_0_0_0_1.5px_#fff]",
    "ghost-light":
      "text-navy-900 text-[17px] font-semibold px-6 py-4 shadow-[inset_0_0_0_1.5px_var(--color-navy-900)] hover:bg-navy-900 hover:text-white",
  }[variant];
  return (
    <Link
      href={href}
      className={cx(
        "group inline-flex items-center gap-3 rounded-xs leading-none transition-[background-color,color,box-shadow,transform] duration-150 ease-(--ease-current)",
        styles,
        className,
      )}
      {...rest}
    >
      {icon}
      <span>{children}</span>
      <IconArrow className="size-5 transition-transform duration-200 ease-(--ease-current) group-hover:translate-x-1" />
    </Link>
  );
}

/**
 * Section label on the PowerLine: a single-line-diagram node, a numbered mono label,
 * and a rule that ties back to the vertical rail.
 */
export function Eyebrow({
  n, label, node, tone = "light",
}: { n: string; label: string; node: NodeKind; tone?: "light" | "dark" }) {
  return (
    <div
      className={cx(
        "flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.18em]",
        tone === "dark" ? "text-navy-200" : "text-navy-600",
      )}
    >
      <NodeSymbol kind={node} className="size-6 shrink-0 text-signal" />
      <span className="tabular-nums">{n}</span>
      <span aria-hidden className={cx("h-px w-8", tone === "dark" ? "bg-navy-600" : "bg-navy-300")} />
      <span>{label}</span>
    </div>
  );
}

/**
 * Vertical PowerLine rail segment (desktop only), placed inside a `relative` Container that carries
 * the section's vertical padding. It lines up with the Eyebrow node symbol and draws in on scroll where supported.
 */
export function Rail() {
  return (
    <span
      aria-hidden
      className="rail-draw pointer-events-none absolute top-0 bottom-0 left-[calc(2rem+11.5px)] hidden w-px bg-signal/70 md:block lg:left-[calc(3rem+11.5px)]"
    />
  );
}
