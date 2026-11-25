// Power Generating Sets: maplesgatenigeria.com/power-generating-sets-diesel-and-gas-gensets, every section in
// order, copy verbatim (src/content/subpages.ts). Order: intro → product range / sales / service / customers →
// important considerations → partner CTA. The live page's two AI images are replaced by the range drawing.
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { GensetRange } from "@/components/art/GensetRange";
import { ClosingBand } from "@/components/site/ClosingBand";
import { equipmentPhoto, PageBanner } from "@/components/site/PageBanner";
import { PartnerCta } from "@/components/site/PartnerCta";
import { StoryThread } from "@/components/site/StoryThread";
import { Container } from "@/components/ui/primitives";
import { gensetsPage as g } from "@/content/subpages";

export const metadata: Metadata = {
  title: "Power Generating Sets: Diesel and Gas Gensets",
  description: g.intro,
};

const pad = (n: number) => String(n).padStart(2, "0");

export default function GensetsPage() {
  return (
    <>
      <PageBanner title={g.banner} crumb={g.crumb} trail={[{ label: "Services", href: "/services" }]} photo={equipmentPhoto} />
      <div className="relative">
        <StoryThread />

        {/* Intro + range drawing */}
        <section data-chapter className="bg-white">
          <Container className="grid items-center gap-12 py-20 md:py-28 lg:grid-cols-12 lg:gap-16">
            <div className="story-rise lg:col-span-6">
              <p className="font-mono text-[15px] font-medium text-signal-ink md:text-[17px]">{g.spec}</p>
              <p className="mt-6 text-lede text-navy-800">{g.intro}</p>
            </div>
            <div className="story-power lg:col-span-6">
              <div className="border border-navy-200 bg-paper p-4 md:p-6">
                <GensetRange className="h-auto w-full" />
              </div>
            </div>
          </Container>
        </section>

        {/* Product range · Sales services · Service and maintenance · Potential customer base */}
        <section data-chapter className="bg-paper">
          <Container className="grid gap-x-16 gap-y-14 py-20 md:grid-cols-2 md:py-28">
            {g.lists.map((l, i) => (
              <div key={l.title} className="story-rise" style={{ "--d": `${(i % 2) * 140}ms` } as CSSProperties}>
                <h2 className="flex items-baseline gap-3 border-b-[1.5px] border-navy-900 pb-4 text-h3 font-black text-ink">
                  <span className="font-mono text-[13px] font-medium tabular-nums text-signal-ink">{pad(i + 1)}</span>
                  {l.title}
                </h2>
                <ul>
                  {l.items.map((it) => (
                    <li key={it} className="flex gap-3 border-b border-navy-200 py-3.5 text-[16px] leading-relaxed text-navy-800">
                      <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 bg-signal" />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Container>
        </section>

        {/* Important considerations */}
        <section data-chapter className="bg-white">
          <Container className="pb-44 pt-20 md:pb-56 md:pt-28">
            <h2 className="story-rise text-h2 font-black text-ink">
              {g.considerations.title}
              <span className="text-signal">.</span>
            </h2>
            <ol className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {g.considerations.items.map((c, i) => (
                <li key={c.title} className="story-rise border-t-[1.5px] border-navy-900 pt-5" style={{ "--d": `${i * 110}ms` } as CSSProperties}>
                  <span className="font-mono text-[13px] tabular-nums text-signal-ink">{pad(i + 1)}</span>
                  <h3 className="mt-2 text-[19px] font-bold text-navy-900">{c.title}</h3>
                  <p className="mt-3 text-[16px] leading-relaxed text-navy-700">{c.body}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        <ClosingBand>
          <PartnerCta />
        </ClosingBand>
      </div>
    </>
  );
}
