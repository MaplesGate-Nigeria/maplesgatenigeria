// Equipment & Machinery: maplesgatenigeria.com/equipment-machinery, every section in order, copy verbatim
// (src/content/subpages.ts). Order: intro (with the "3S" set as type) → products catalogue (10 categories) →
// brands that we sell (text only, never logos) → partner CTA.
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { ClosingBand } from "@/components/site/ClosingBand";
import { equipmentPhoto, PageBanner } from "@/components/site/PageBanner";
import { PartnerCta } from "@/components/site/PartnerCta";
import { StoryThread } from "@/components/site/StoryThread";
import { Container } from "@/components/ui/primitives";
import { machineryPage as m } from "@/content/subpages";

export const metadata: Metadata = {
  title: "Equipment & Machinery",
  description: m.intro[0],
};

const pad = (n: number) => String(n).padStart(2, "0");
const threeS = ["Sales", "Service", "Spares"];

export default function MachineryPage() {
  return (
    <>
      <PageBanner title={m.banner} crumb={m.crumb} trail={[{ label: "Services", href: "/services" }]} photo={equipmentPhoto} />
      <div className="relative">
        <StoryThread />

        {/* Intro + the 3S */}
        <section data-chapter className="bg-white">
          <Container className="grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:gap-16">
            <div className="story-rise space-y-6 lg:col-span-7">
              {m.intro.map((p, i) => (
                <p key={i} className={i === 0 ? "text-lede text-navy-800" : "text-[17px] leading-relaxed text-navy-700"}>
                  {p}
                </p>
              ))}
            </div>
            <div className="story-rise lg:col-span-5" style={{ "--d": "160ms" } as CSSProperties}>
              <p className="font-mono text-[13px] font-medium uppercase tracking-[0.14em] text-navy-600">3S operations</p>
              <ul aria-label={m.spec} className="mt-4 border-t-[1.5px] border-navy-900">
                {threeS.map((w) => (
                  <li key={w} className="border-b border-navy-200 py-4 text-[clamp(40px,4vw+16px,64px)] font-black leading-none tracking-[-0.03em] text-ink">
                    <span className="text-signal">S</span>
                    {w.slice(1)}
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>

        {/* Products: ten categories flowing in columns (ruled lists, not cards) */}
        <section data-chapter className="bg-paper">
          <Container className="py-20 md:py-28">
            <h2 className="story-rise text-h2 font-black text-ink">
              {m.productsTitle}
              <span className="text-signal">.</span>
            </h2>
            <div className="mt-12 gap-x-12 sm:columns-2 lg:columns-3">
              {m.products.map((cat, i) => (
                <section key={cat.title} aria-labelledby={`cat-${i}`} className="story-rise mb-10 break-inside-avoid">
                  <h3 id={`cat-${i}`} className="flex items-baseline justify-between gap-3 border-b-[1.5px] border-navy-900 pb-3 text-[19px] font-bold text-navy-900">
                    {cat.title}
                    <span className="font-mono text-[12px] font-medium tabular-nums text-navy-500">{pad(cat.items.length)}</span>
                  </h3>
                  <ul>
                    {cat.items.map((it) => (
                      <li key={it} className="border-b border-navy-200 py-2.5 text-[15px] text-navy-800">
                        {it}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </Container>
        </section>

        {/* Brands that we sell: names as type (dealer status to be confirmed; no logos) */}
        <section data-chapter className="bg-white">
          <Container className="pb-44 pt-20 md:pb-56 md:pt-28">
            <h2 className="story-rise text-h2 font-black text-ink">
              {m.brandsTitle}
              <span className="text-signal">.</span>
            </h2>
            <ul className="story-rise mt-10 flex flex-wrap gap-x-3 gap-y-3" style={{ "--d": "140ms" } as CSSProperties}>
              {m.brands.map((b) => (
                <li key={b} className="border-[1.5px] border-navy-200 px-4 py-2.5 text-[16px] font-semibold text-navy-900">
                  {b}
                </li>
              ))}
            </ul>
          </Container>
        </section>

        <ClosingBand>
          <PartnerCta />
        </ClosingBand>
      </div>
    </>
  );
}
