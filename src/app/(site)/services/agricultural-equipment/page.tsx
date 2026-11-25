// Agricultural Equipment: maplesgatenigeria.com/agricultural-equipment, every section in order, copy verbatim
// (src/content/subpages.ts). Order: intro → 10 maintenance tips → product range (tractor ranges, implements,
// closing paragraph) → partner CTA.
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { ClosingBand } from "@/components/site/ClosingBand";
import { equipmentPhoto, PageBanner } from "@/components/site/PageBanner";
import { PartnerCta } from "@/components/site/PartnerCta";
import { StoryThread } from "@/components/site/StoryThread";
import { Container } from "@/components/ui/primitives";
import { agriPage as a } from "@/content/subpages";

export const metadata: Metadata = {
  title: "Agricultural Equipment",
  description: a.intro[0],
};

const pad = (n: number) => String(n).padStart(2, "0");

export default function AgriPage() {
  return (
    <>
      <PageBanner title={a.banner} crumb={a.crumb} trail={[{ label: "Services", href: "/services" }]} photo={equipmentPhoto} />
      <div className="relative">
        <StoryThread />

        {/* Intro */}
        <section data-chapter className="bg-white">
          <Container className="grid gap-10 py-20 md:py-28 lg:grid-cols-12 lg:gap-16">
            <p className="story-rise font-mono text-[15px] font-medium text-signal-ink md:text-[17px] lg:col-span-4">{a.spec}</p>
            <div className="story-rise space-y-6 lg:col-span-8" style={{ "--d": "120ms" } as CSSProperties}>
              <p className="text-lede text-navy-800">{a.intro[0]}</p>
              <p className="text-[17px] leading-relaxed text-navy-700">{a.intro[1]}</p>
            </div>
          </Container>
        </section>

        {/* 10 maintenance tips */}
        <section data-chapter className="bg-paper">
          <Container className="grid gap-12 py-20 md:py-28 lg:grid-cols-12 lg:gap-16">
            <div className="story-rise lg:col-span-5">
              <h2 className="text-h2 font-black text-ink">{a.tips.title}</h2>
              <p className="mt-6 text-[17px] leading-relaxed text-navy-700">{a.tips.lead}</p>
            </div>
            <ol className="grid gap-x-10 border-t-[1.5px] border-navy-900 sm:grid-cols-2 lg:col-span-7">
              {a.tips.items.map((t, i) => (
                <li key={t} className="story-rise flex gap-4 border-b border-navy-200 py-4" style={{ "--d": `${(i % 2) * 90}ms` } as CSSProperties}>
                  <span className="font-mono text-[13px] tabular-nums text-signal-ink">{pad(i + 1)}</span>
                  <span className="text-[16px] font-semibold leading-snug text-navy-900">{t}</span>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        {/* Product range */}
        <section data-chapter className="bg-white">
          <Container className="pb-44 pt-20 md:pb-56 md:pt-28">
            <h2 className="story-rise text-h2 font-black text-ink">
              {a.rangeTitle}
              <span className="text-signal">.</span>
            </h2>

            <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
              {a.tractors.map((t, i) => (
                <div key={t.title} className="story-rise" style={{ "--d": `${i * 140}ms` } as CSSProperties}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-[1.5px] border-navy-900 pb-3">
                    <h3 className="text-h3 font-black text-navy-900">{t.title}</h3>
                    <span className="font-mono text-[14px] font-medium text-signal-ink">{t.spec}</span>
                  </div>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {t.models.map((mdl) => (
                      <li key={mdl} className="border border-navy-200 bg-paper px-3 py-1.5 font-mono text-[13px] text-navy-900">
                        {mdl}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="story-rise mt-16">
              <div className="flex items-baseline justify-between gap-6 border-b-[1.5px] border-navy-900 pb-3">
                <h3 className="text-h3 font-black text-navy-900">{a.implements.title}</h3>
                <span className="font-mono text-[12px] font-medium tabular-nums text-navy-500">{a.implements.items.length}+</span>
              </div>
              <ul className="gap-x-10 sm:columns-2 lg:columns-4">
                {a.implements.items.map((it) => (
                  <li key={it} className="break-inside-avoid border-b border-navy-200 py-2.5 text-[15px] text-navy-800">
                    {it}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[15px] font-semibold text-navy-700">{a.implements.more}</p>
            </div>

            <p className="story-rise mt-14 max-w-3xl border-l-[3px] border-signal pl-6 text-[17px] leading-relaxed text-navy-700">{a.closing}</p>
          </Container>
        </section>

        <ClosingBand>
          <PartnerCta />
        </ClosingBand>
      </div>
    </>
  );
}
