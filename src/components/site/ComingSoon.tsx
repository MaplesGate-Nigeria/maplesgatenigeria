// Placeholder body for pages the in-house CMS will power later (Blog, Shop). Honest by design: it says the page is on
// the way and shows no invented posts or products, then routes visitors to real pages (a ruled list, not cards).
// The pages using it are noindex until real content exists.
import type { ReactNode } from "react";
import Link from "next/link";
import { IconArrow } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { heroSlides, site } from "@/content/site";

type Row = { label: string; body: string; href: string };

export function ComingSoon({ title, body, rowsTitle, rows, art }: { title: string; body: string; rowsTitle: string; rows: Row[]; art?: ReactNode }) {
  return (
    <section className="bg-white">
      <Container className="grid items-start gap-14 py-20 md:py-28 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="inline-flex items-center gap-2 font-mono text-[13px] font-medium uppercase tracking-[0.14em] text-signal-ink">
            <span aria-hidden className="size-2 rounded-full bg-signal" />
            Coming soon
          </p>
          <h2 className="mt-4 text-h2 font-black text-ink">
            {title.slice(0, -1)}
            <span className="text-signal">{title.slice(-1)}</span>
          </h2>
          <p className="mt-6 text-[17px] leading-relaxed text-navy-700">{body}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <a
              href={site.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 rounded-xs bg-signal px-6 py-4 text-[19px] font-bold leading-none text-white hover:bg-signal-hover"
            >
              {heroSlides[1].cta.short}
              <IconArrow className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
            </a>
            <Link href="/contact" className="text-[16px] font-semibold text-signal-ink underline underline-offset-4 hover:text-signal-ink-hover">
              Contact Us
            </Link>
          </div>
          {art && <div className="mt-14 border border-navy-200 bg-paper p-4 max-lg:hidden">{art}</div>}
        </div>
        <div className="lg:col-span-7">
          <p className="font-mono text-[13px] font-medium uppercase tracking-[0.14em] text-navy-600">{rowsTitle}</p>
          <ul className="mt-4 border-t-[1.5px] border-navy-900">
            {rows.map((r) => (
              <li key={r.href + r.label}>
                <Link href={r.href} className="group relative grid gap-x-6 gap-y-1 border-b border-navy-300 py-6 md:grid-cols-[1fr_auto] md:items-center">
                  <span>
                    <span className="block text-[19px] font-bold text-navy-900">{r.label}</span>
                    <span className="mt-1 block text-[15px] text-navy-700">{r.body}</span>
                  </span>
                  <IconArrow className="size-5 text-signal-ink transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  <span aria-hidden className="absolute inset-x-0 -bottom-px h-[2px] origin-left scale-x-0 bg-signal transition-[scale] duration-300 ease-(--ease-current) group-hover:scale-x-100 motion-reduce:transition-none" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
