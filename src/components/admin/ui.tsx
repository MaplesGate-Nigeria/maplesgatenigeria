// Admin UI kit (owner direction 2026-12-02: "shopify texture"). A tactile, Shopify-admin-style system on our tokens:
// raised white cards on a mist canvas, bevelled buttons that press in, tinted badges, banners. Shadows only, no
// gradients. Every form field carries a placeholder or a bracketed explanation (owner rule).
import Link from "next/link";
import type { ReactNode } from "react";
import { IconArrow, IconPlus } from "@/components/ui/icons";
import { IconAlert } from "./icons";

export const label = "block text-[13px] font-semibold text-navy-900";
export const hint = "mt-1.5 text-[13px] leading-snug text-navy-600";
export const input =
  "mt-1.5 block w-full rounded-lg border border-navy-300 border-t-navy-400 bg-white px-3 py-2 text-[14px] text-ink placeholder:text-navy-500 transition-[border-color,box-shadow] hover:border-navy-400 focus:border-navy-900 focus:outline-none focus:ring-2 focus:ring-navy-900/15 disabled:cursor-not-allowed disabled:bg-navy-50 disabled:text-navy-500 aria-invalid:border-signal-ink aria-invalid:ring-2 aria-invalid:ring-signal-ink/15";
export const select = `${input} pr-8`;
export const errorText = "mt-1.5 text-[13px] font-medium text-signal-ink";

const btn =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-[background-color,box-shadow,transform] active:translate-y-px disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-900";
/** Secondary: white, bevelled. */
export const smallButton = `${btn} bg-white px-3 py-1.5 text-[13px] text-navy-900 shadow-bevel hover:bg-navy-50 active:bg-navy-100 active:shadow-pressed`;
/** Primary: navy, bevelled (Shopify's dark primary). */
export const inkButton = `${btn} bg-navy-900 px-3.5 py-2 text-[14px] text-white shadow-bevel-dark hover:bg-navy-800 active:shadow-pressed disabled:cursor-wait`;
export const primaryButton = inkButton;
/** Destructive: red-ink fill (white 14px bold on #D42020 passes AA), bevelled. */
export const dangerButton = `${btn} bg-signal-ink px-3.5 py-2 text-[14px] text-white shadow-bevel-dark hover:bg-signal-ink-hover active:shadow-pressed`;
/** Plain text action inside cards. */
export const textLink = "font-semibold text-navy-800 underline decoration-navy-300 underline-offset-4 hover:decoration-navy-900";

export function PageHeader({ title, lede, crumbs, action }: { title: string; lede?: ReactNode; crumbs?: { href: string; label: string }[]; action?: ReactNode }) {
  const back = crumbs?.at(-1);
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div className="flex min-w-0 items-start gap-3">
        {back && (
          <Link href={back.href} aria-label={`Back to ${back.label}`} className={`${smallButton} mt-0.5 size-8 px-0`}>
            <IconArrow className="size-4 rotate-180" />
          </Link>
        )}
        <div className="min-w-0">
          <h1 className="text-[22px] font-black leading-tight tracking-[-0.01em] text-ink md:text-[24px]">
            {title}
            <span className="text-signal">.</span>
          </h1>
          {lede && <div className="mt-1 max-w-[68ch] text-[14px] leading-relaxed text-navy-700">{lede}</div>}
        </div>
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </header>
  );
}

export function AddButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={inkButton}>
      <IconPlus className="size-4" />
      {children}
    </Link>
  );
}

/** Raised card. `flush` drops the body padding for tables and lists that run edge to edge. */
export function Panel({ title, description, action, children, className = "", flush = false }: {
  title?: string;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  flush?: boolean;
}) {
  const head = title || description || action;
  return (
    <section className={`rounded-xl bg-white shadow-card ${className}`}>
      {head && (
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 pt-4 md:px-5">
          <div className="min-w-0">
            {title && <h2 className="text-[15px] font-bold text-navy-900">{title}</h2>}
            {description && <p className="mt-0.5 text-[13px] leading-relaxed text-navy-600">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={flush ? (head ? "mt-3" : "") : head ? "px-4 pb-4 pt-3 md:px-5 md:pb-5" : "p-4 md:p-5"}>{children}</div>
    </section>
  );
}

type Tone = "live" | "neutral" | "muted" | "attention" | "critical";
const TONE: Record<Tone, string> = {
  live: "bg-navy-100 text-navy-900 before:bg-signal",
  neutral: "bg-paper-200 text-navy-800 before:bg-navy-500",
  muted: "bg-navy-50 text-navy-600 ring-1 ring-inset ring-navy-200 before:bg-navy-300",
  attention: "bg-paper-200 text-navy-900 before:bg-navy-900",
  critical: "bg-white text-signal-ink ring-1 ring-inset ring-signal-ink/40 before:bg-signal-ink",
};

/** Tinted badge with a dot; the word carries the meaning, colour only supports it. */
export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[12px] font-semibold before:size-1.5 before:rounded-full before:content-[''] ${TONE[tone]}`}>
      {children}
    </span>
  );
}

const STATUS_TONE: Record<string, { tone: Tone; label: string }> = {
  published: { tone: "live", label: "Published" },
  draft: { tone: "neutral", label: "Draft" },
  archived: { tone: "muted", label: "Archived" },
};

export function StatusPill({ status }: { status: string }) {
  const s = STATUS_TONE[status] ?? STATUS_TONE.draft;
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

/** Banner (Shopify-style): info or critical, with an icon so it never relies on colour alone. */
export function Flash({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "error" }) {
  const error = tone === "error";
  return (
    <div
      role={error ? "alert" : "status"}
      className={`mb-5 flex items-start gap-3 rounded-xl px-4 py-3 text-[14px] leading-relaxed shadow-card ${error ? "bg-white text-signal-ink ring-1 ring-inset ring-signal-ink/30" : "bg-navy-100 text-navy-900"}`}
    >
      {error ? <IconAlert className="mt-0.5 size-4 shrink-0" /> : <span aria-hidden className="mt-[7px] size-2 shrink-0 rounded-full bg-navy-900" />}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return <p id={id} className={errorText}>{message}</p>;
}

/** Thin metric for card headers and tables: mono uppercase label. */
export const eyebrow = "font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-navy-600";

export const dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });
export const dateTimeFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });
