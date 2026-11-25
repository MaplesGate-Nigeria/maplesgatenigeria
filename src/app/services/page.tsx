// Services: mirrors maplesgatenigeria.com/services section for section, copy verbatim (solarIntro, solarServices,
// servicesPage, partnerCta in src/content/site.ts). Order: banner → intro + the 6 solar services → the 3 Power &
// Equipment lines → Benefits of choosing Maplesgate → partner CTA. The nav's "Solar" and "Power & Equipment"
// links land on #solar and #power-equipment. No card grids: ruled lists and columns instead (owner preference).
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { VillageScene } from "@/components/art/VillageScene";
import { ClosingBand } from "@/components/site/ClosingBand";
import { equipmentPhoto, PageBanner } from "@/components/site/PageBanner";
import { PartnerCta } from "@/components/site/PartnerCta";
import { StoryThread } from "@/components/site/StoryThread";
import { IconArrow, NodeSymbol, type NodeKind } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { partnerCta, servicesPage, solarIntro, solarServices } from "@/content/site";

export const metadata: Metadata = {
  title: "Services",
  description: solarIntro.body,
};

// one single-line-diagram symbol per service (the PowerLine vocabulary)
const serviceNode: NodeKind[] = ["pv", "load", "battery", "inverter", "breaker", "load"];
const pad = (n: number) => String(n).padStart(2, "0");

export default function ServicesPage() {
  const { equipment, benefits } = servicesPage;
  return (
    <>
      <PageBanner title={servicesPage.banner} crumb="Services" photo={equipmentPhoto} />

      <div className="relative">
        <StoryThread />

        {/* Solar: intro (sticky on desktop) beside the ruled index of six services */}
        <section id="solar" data-chapter className="scroll-mt-20 bg-white">
          <Container className="grid items-start gap-12 py-20 md:py-28 lg:grid-cols-12 lg:gap-16">
            <div className="story-rise lg:sticky lg:top-24 lg:col-span-5">
              <p className="font-mono text-[13px] font-medium uppercase tracking-[0.14em] text-signal-ink">Solar</p>
              <h2 className="mt-3 text-h2 font-black text-ink">
                {solarIntro.title.slice(0, -1)}
                <span className="text-signal">.</span>
              </h2>
              <p className="mt-6 text-[17px] leading-relaxed text-navy-700">{solarIntro.body}</p>
              <div className="story-power mt-10 border border-navy-200 bg-paper p-4 max-lg:hidden">
                <VillageScene className="h-auto w-full" />
              </div>
            </div>
            <ol className="border-t-[1.5px] border-navy-900 lg:col-span-7">
              {solarServices.map((s, i) => (
                <li
                  key={s.slug}
                  className="story-rise grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 border-b border-navy-200 py-7 md:grid-cols-[3rem_auto_1fr] md:gap-x-6"
                  style={{ "--d": `${i * 90}ms` } as CSSProperties}
                >
                  <span className="pt-1 font-mono text-[13px] tabular-nums text-navy-500 max-md:hidden">{pad(i + 1)}</span>
                  <span className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-navy-900 text-signal-ink">
                    <NodeSymbol kind={serviceNode[i]} className="size-5" />
                  </span>
                  <div>
                    <h3 className="text-[19px] font-bold leading-snug text-navy-900 md:text-[20px]">{s.title}</h3>
                    <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-navy-700">{s.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        {/* Power & Equipment: three columns divided by rules; each leads with its real range as a spec line */}
        <section id="power-equipment" data-chapter className="scroll-mt-20 bg-paper">
          <Container className="py-20 md:py-28">
            <p className="story-rise font-mono text-[13px] font-medium uppercase tracking-[0.14em] text-signal-ink">Power &amp; Equipment</p>
            <div className="mt-10 border-t-[1.5px] border-navy-900 pt-10">
            <ol className="grid gap-y-12 md:-mx-8 md:grid-cols-3 md:divide-x md:divide-navy-200">
              {equipment.map((e, i) => (
                <li key={e.title} className="story-rise md:px-8" style={{ "--d": `${i * 140}ms` } as CSSProperties}>
                  <p className="font-mono text-[clamp(15px,0.6vw+11px,19px)] font-medium tracking-[-0.01em] whitespace-nowrap text-ink">{e.spec}</p>
                  <h3 className="mt-5 text-h3 font-black text-navy-900">
                    <Link href={e.href} className="transition-colors hover:text-signal-ink">{e.title}</Link>
                  </h3>
                  <p className="mt-4 text-[16px] leading-relaxed text-navy-700">{e.body}</p>
                  {/* to the live sub-page (Services dropdown) */}
                  <Link href={e.href} aria-label={`${e.title}: full details`} className="group mt-5 inline-flex items-center gap-2 text-[15px] font-semibold text-signal-ink hover:text-signal-ink-hover">
                    Full details
                    <IconArrow className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  </Link>
                </li>
              ))}
            </ol>
            </div>
            <Link
              href={partnerCta.link.href}
              className="story-rise group mt-12 inline-flex items-center gap-2 text-[16px] font-semibold text-signal-ink hover:text-signal-ink-hover"
            >
              {partnerCta.link.label}
              <IconArrow className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
            </Link>
          </Container>
        </section>

        {/* Benefits: statement left, four numbered points right (ruled, not boxed) */}
        <section data-chapter className="bg-white">
          <Container className="grid gap-12 pb-44 pt-20 md:pb-56 md:pt-28 lg:grid-cols-12 lg:gap-16">
            <div className="story-rise lg:col-span-5">
              <h2 className="text-h2 font-black text-ink">
                {benefits.title.slice(0, -1)}
                <span className="text-signal">.</span>
              </h2>
              <p className="mt-6 text-[17px] leading-relaxed text-navy-700">{benefits.body}</p>
            </div>
            <ol className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7">
              {benefits.items.map((b, i) => (
                <li key={b.title} className="story-rise border-t-[1.5px] border-navy-900 pt-5" style={{ "--d": `${i * 110}ms` } as CSSProperties}>
                  <span className="font-mono text-[13px] tabular-nums text-signal-ink">{pad(i + 1)}</span>
                  <h3 className="mt-2 text-[19px] font-bold text-navy-900">{b.title}</h3>
                  <p className="mt-3 text-[16px] leading-relaxed text-navy-700">{b.body}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        {/* Partner call to action, leading into the footer silhouette */}
        <ClosingBand>
          <PartnerCta />
        </ClosingBand>
      </div>
    </>
  );
}
