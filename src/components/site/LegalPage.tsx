// Shared layout for the Terms of Use and Privacy Policy: paper banner, then a contents list (sticky on desktop) beside
// numbered, ruled sections. Text comes from src/content/legal.ts. Mentions of the Contact page and the other legal
// page become links.
import Link from "next/link";
import type { ReactNode } from "react";
import { PageBanner } from "@/components/site/PageBanner";
import { Container } from "@/components/ui/primitives";
import type { LegalBlock, LegalDoc } from "@/content/legal";

const LINKS: [RegExp, string][] = [
  [/Contact page/, "/contact"],
  [/Privacy Policy/, "/privacy"],
];

function linked(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let rest = text;
  let key = 0;
  while (rest) {
    const hits = LINKS.map(([re, href]) => ({ m: re.exec(rest), href })).filter((h) => h.m);
    if (!hits.length) {
      out.push(rest);
      break;
    }
    const { m, href } = hits.sort((a, b) => a.m!.index - b.m!.index)[0];
    out.push(rest.slice(0, m!.index));
    out.push(
      <Link key={key++} href={href} className="font-semibold text-signal-ink underline decoration-signal-ink/40 underline-offset-4 hover:decoration-signal-ink">
        {m![0]}
      </Link>,
    );
    rest = rest.slice(m!.index + m![0].length);
  }
  return out;
}

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === "string") return <p>{linked(block)}</p>;
  return (
    <ul className="space-y-2.5 pl-5 marker:text-signal">
      {block.list.map((item) => (
        <li key={item} className="list-[square] pl-1">{linked(item)}</li>
      ))}
    </ul>
  );
}

export function LegalPage({ doc, current }: { doc: LegalDoc; current: "/privacy" | "/terms" }) {
  const other = current === "/privacy" ? { href: "/terms", label: "Terms of Use" } : { href: "/privacy", label: "Privacy Policy" };
  return (
    <>
      <PageBanner title={doc.title} crumb={doc.crumb} />
      <section className="bg-paper">
        <Container className="grid gap-12 py-16 md:py-24 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-navy-600">On this page</p>
            <ol className="mt-4 space-y-2 border-l border-navy-200 text-[14px]">
              {doc.sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="-ml-px flex gap-2.5 border-l border-transparent py-0.5 pl-4 text-navy-700 hover:border-signal hover:text-signal-ink">
                    <span className="font-mono text-[12px] text-navy-500">{String(i + 1).padStart(2, "0")}</span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="min-w-0 max-w-[72ch]">
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-navy-600">Last updated {doc.updated}</p>
            <p className="mt-5 text-[19px] leading-relaxed text-navy-900">{doc.intro}</p>
            <div className="mt-12 border-t border-navy-200">
              {doc.sections.map((s, i) => (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-28 border-b border-navy-200 py-9">
                  <h2 id={`${s.id}-h`} className="flex items-baseline gap-4 text-[22px] font-bold leading-snug text-navy-900">
                    <span className="font-mono text-[13px] font-medium text-signal-ink">{String(i + 1).padStart(2, "0")}</span>
                    {s.title}
                  </h2>
                  <div className="mt-4 space-y-4 text-[16px] leading-relaxed text-navy-800 md:pl-9">
                    {s.body.map((b, j) => (
                      <Block key={j} block={b} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
            <p className="mt-10 text-[15px] text-navy-700">
              See also our{" "}
              <Link href={other.href} className="font-semibold text-signal-ink underline decoration-signal-ink/40 underline-offset-4 hover:decoration-signal-ink">
                {other.label}
              </Link>
              .
            </p>
          </article>
        </Container>
      </section>
    </>
  );
}
