// Home: mirrors the live maplesgatenigeria.com home page structure, section for section, with copy verbatim
// from src/content/site.ts. Dropped per docs/PLAN.md: the theme-demo timeline (1930–1982), the demo news
// carousel and the demo video. Proof-type content (client logos, years) is flagged CONFIRM in content.
import type { CSSProperties } from "react";
import Link from "next/link";
import { Heading } from "@/components/site/Bits";
import { Faq } from "@/components/site/Faq";
import { HeroSlider } from "@/components/site/HeroSlider";
import { ProcessJourney } from "@/components/site/ProcessJourney";
import { SectionPhoto } from "@/components/site/SectionPhoto";
import { ClosingBand } from "@/components/site/ClosingBand";
import { ExpertsBody } from "@/components/site/ExpertsPanel";
import ReflectiveCard from "@/components/bits/ReflectiveCard";
import ScrollStack, { ScrollStackItem } from "@/components/bits/ScrollStack";
import { StoryThread } from "@/components/site/StoryThread";
import { IconArrow, IconChat, IconClock, IconPhone } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { heroSlides, home, journey, reach, site, transform, welcome, whoWeAre } from "@/content/site";

// Outcome CTAs reused verbatim from the hero slides
const assessCta = heroSlides[0].cta;
const whatsappCta = heroSlides[1].cta;
const solarCta = heroSlides[2].cta;

// Reach directory rows (verbatim copy). Contact is left out: the FAQ card and the footer carry it.
const reachRows = [
  { label: reach.cards[1].title, body: reach.cards[1].body, link: reach.cards[1].link, href: reach.cards[1].href },
  { label: reach.cards[2].title, body: reach.cards[2].body, link: solarCta.label, href: solarCta.href }, // was "Suppliers Portal" (no portal exists)
  { label: reach.cards[3].title, body: reach.cards[3].body, link: reach.cards[3].link, href: reach.cards[3].href },
];

export default function Home() {
  return (
    <>
      {/* 1 · Hero slider (4 slides, one section) */}
      <HeroSlider />

      {/* Story thread: the PowerLine current runs down this wrapper; [data-chapter] blocks switch on as it arrives */}
      <div className="relative">
        <StoryThread />

      {/* 2 · Welcome statement (normal flow, above the stack) */}
      <section className="bg-white">
        <Container className="pb-14 pt-20 md:pb-20 md:pt-28">
          <div data-chapter className="mx-auto max-w-3xl text-center">
            <p className="story-rise text-[13px] font-semibold uppercase tracking-[0.14em] text-signal-ink">{welcome.eyebrow}</p>
            <h2 className="story-rise mt-5 text-h2 font-black text-ink" style={{ "--d": "140ms" } as CSSProperties}>
              {welcome.title.slice(0, -1)}
              <span className="text-signal">.</span>
            </h2>
          </div>
        </Container>
      </section>

      {/* 3 · The main sections as a ScrollStack (owner decision): on screens where every card fits (≥1024 × 720) they
          pin and pile up as you scroll, each card easing in; a covered card pauses everything animating inside it
          (the solar SVG, the van tour, CSS loops) until it's uncovered. Elsewhere the cards simply flow. */}
      <ScrollStack itemDistance={110} itemStackDistance={16} stackPosition={24} holdDistance={180}>
        {/* Who we are */}
        <ScrollStackItem itemClassName="border border-navy-200 bg-white">
          <div data-chapter>
            <Container className="grid items-center gap-12 py-16 lg:grid-cols-12 lg:py-10">
              <div className="story-rise lg:col-span-5">
                <Heading>{whoWeAre.title}</Heading>
                <p className="mt-7 max-w-md text-[17px] leading-relaxed text-navy-700">{whoWeAre.body}</p>
                <Link
                  href={whoWeAre.cta.href}
                  className="group mt-9 inline-flex items-center gap-3 rounded-xs bg-signal px-6 py-4 text-[19px] font-bold leading-none text-white hover:bg-signal-hover"
                >
                  {whoWeAre.cta.label}
                  <IconArrow className="size-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
              {/* Owner-supplied animated SVG, framed in an iframe so its own CSS/SMIL animations and hover interactions
                  run untouched; lazy-loaded; paused while another card covers it. */}
              <div className="story-power relative lg:col-span-7">
                <iframe
                  src="/art/who-we-are-solar.svg"
                  data-live-svg
                  title="Animated illustration: a home with rooftop solar, a battery cabinet and a ground-mounted solar array, with current flowing along the power line"
                  loading="lazy"
                  className="block aspect-[640/520] w-full border-0 bg-transparent"
                  style={{ colorScheme: "normal" }}
                />
              </div>
            </Container>
          </div>
        </ScrollStackItem>

        {/* We transform reality */}
        <ScrollStackItem itemClassName="bg-paper">
          <div data-chapter>
            <Container className="grid items-center gap-12 py-16 lg:grid-cols-12 lg:py-10">
              <div className="story-rise lg:col-span-4">
                {/* "5 Years of Experience" frame: hatched border in place of the theme's leaf texture */}
                <div className="mx-auto aspect-square w-64 bg-[repeating-linear-gradient(-45deg,var(--color-navy-900)_0_1.5px,transparent_1.5px_7px)] p-3 lg:mx-0">
                  <div className="flex h-full flex-col items-center justify-center bg-white text-center">
                    <span className="text-[88px] font-black leading-none text-ink">{transform.years}</span>
                    <span className="mt-1 text-[26px] font-bold text-navy-900">{transform.yearsLabel}</span>
                    <span className="text-[15px] font-semibold text-navy-600">{transform.yearsSub}</span>
                  </div>
                </div>
              </div>
              <div className="story-rise lg:col-span-8" style={{ "--d": "160ms" } as CSSProperties}>
                <Heading>{transform.title}</Heading>
                <div className="mt-8 grid gap-8 text-[16px] leading-relaxed text-navy-700 md:grid-cols-2">
                  <p>{transform.p1}</p>
                  <p>{transform.p2}</p>
                </div>
              </div>
            </Container>
          </div>
        </ScrollStackItem>

        {/* How we work: process journey ("The Line" concept), copy verbatim from the WP site */}
        <ScrollStackItem itemClassName="border border-navy-200 bg-white">
          <div data-chapter>
            <Container className="py-16 lg:py-10">
              <div className="story-rise max-w-3xl">
                <Heading>
                  {journey.title.slice(0, journey.title.lastIndexOf(" ") + 1)}
                  <span className="text-signal">{journey.title.slice(journey.title.lastIndexOf(" ") + 1)}</span>
                </Heading>
              </div>
              <div className="story-rise mt-10" style={{ "--d": "180ms" } as CSSProperties}>
                <ProcessJourney />
              </div>
            </Container>
          </div>
        </ScrollStackItem>

        {/* Experts (shared body with About's inset panel) */}
        <ScrollStackItem itemClassName="tex-grain isolate bg-navy-950">
          <div data-chapter>
            <ExpertsBody className="py-16 lg:py-10" />
          </div>
        </ScrollStackItem>

        {/* FAQ (layout after the owner's "FAQ section, improved" concept); copy verbatim from the live site */}
        <ScrollStackItem itemClassName="bg-paper">
          <div data-chapter>
            <Container className="py-16 lg:py-10">
            <div className="story-rise mx-auto max-w-2xl text-center">
              <h2 className="text-h2 font-black text-ink">
                {home.faq.title.slice(0, -1)}
                <span className="text-signal">{home.faq.title.slice(-1)}</span>
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-navy-700">{home.faq.intro}</p>
            </div>

            <div className="mt-14 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
              {/* Talk-to-us card: stays in view beside the questions on desktop; follows the questions on phones */}
              {/* sticky lives on this wrapper: .tex-grain sets position: relative in unlayered CSS, which would beat lg:sticky */}
              <div className="story-rise order-last lg:sticky lg:top-24 lg:order-none lg:col-span-5 xl:col-span-4" style={{ "--d": "120ms" } as CSSProperties}>
              {/* Reflective navy metal card (React Bits ReflectiveCard, brand-adapted; WebGL loads on demand) */}
              <ReflectiveCard>
              <aside className="p-8 text-white">
                <IconChat className="size-8 text-signal" />
                <p className="mt-5 text-[13px] font-semibold uppercase tracking-[0.14em] text-navy-200">{reach.cards[0].title}</p>
                <h3 className="mt-2 text-[24px] font-black leading-tight">{reach.cards[0].body}</h3>
                <a
                  href={site.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-7 flex items-center justify-center gap-3 bg-white px-5 py-4 text-[16px] font-bold text-navy-900 transition-colors hover:bg-signal hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  {whatsappCta.short}
                  <IconArrow className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                </a>
                <ul className="mt-6 space-y-2 text-[14px] text-navy-200">
                  <li className="flex items-center gap-2.5">
                    <IconPhone className="size-4 shrink-0 text-signal" />
                    <a href={site.phoneHref} className="hover:text-white">{site.phone}</a>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <IconClock className="size-4 shrink-0 text-signal" />
                    {site.hours}
                  </li>
                </ul>
              </aside>
              </ReflectiveCard>
              </div>

              <div className="story-rise lg:col-span-7 xl:col-span-8" style={{ "--d": "220ms" } as CSSProperties}>
                <Faq />
                <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                  <Link
                    href={assessCta.href}
                    className="group inline-flex items-center gap-3 rounded-xs bg-signal px-6 py-4 text-[19px] font-bold leading-none text-white hover:bg-signal-hover"
                  >
                    {assessCta.label}
                    <IconArrow className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                  </Link>
                  <Link href={solarCta.href} className="text-[16px] font-semibold text-signal-ink underline underline-offset-4 hover:text-signal-ink-hover">
                    {solarCta.label}
                  </Link>
                </div>
              </div>
            </div>
            </Container>
          </div>
        </ScrollStackItem>
      </ScrollStack>

      {/* white run-out between the stack and the reach section */}
      <div aria-hidden className="h-20 bg-white md:h-28" />

      {/* 6 · Reach: one statement + a ruled three-row directory (no card grid: owner decision). Same treatment as the
          About "Harnessing" panel (owner decision): the Abuja rooftop-solar photo (interim AI image, owner override;
          decorative) is clear on the right and fades continuously to near-solid navy behind the text on the left
          (bottom → top on phones, with the house below the text). Full-bleed, so it runs straight into the navy
          Trusted by band below. Gradient: owner override. */}
      <section data-chapter className="relative isolate bg-navy-950">
        <SectionPhoto
          desktop={{ src: "/bg/reach-desktop-v3.jpg", width: 2400, height: 1340 }}
          mobile={{ src: "/bg/reach-mobile-v3.jpg", width: 1200, height: 1607 }}
          overlay="bg-linear-to-t from-navy-950/0 from-5% via-navy-950/88 via-35% to-navy-950/95 lg:bg-linear-to-l lg:from-navy-950/0 lg:from-5% lg:via-navy-950/90 lg:via-45% lg:to-navy-950/95"
          fit="cover"
          position="72% 50%"
        />
        <Container className="pb-40 pt-20 md:pb-56 md:pt-28">
          <h2 className="story-rise max-w-[17ch] text-h2 font-black text-white lg:max-w-[22ch]">
            {reach.title.slice(0, -1)}
            <span className="text-signal">.</span>
          </h2>
          <ul className="mt-12 border-t-[1.5px] border-white/70 md:mt-16 lg:max-w-[46rem]">
            {reachRows.map((r, i) => (
              <li key={r.label} className="story-rise" style={{ "--d": `${120 + i * 120}ms` } as CSSProperties}>
                <Link
                  href={r.href}
                  className="group relative grid gap-x-8 gap-y-2 border-b border-white/20 py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white md:grid-cols-[8.5rem_1fr_auto] md:items-center md:py-7"
                >
                  <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-signal">{r.label}</span>
                  <span className="text-[19px] font-bold leading-snug text-white md:text-[20px]">{r.body}</span>
                  <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-signal">
                    {r.link}
                    <IconArrow className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
                  </span>
                  {/* hover/focus: the rule under the row charges red from the left */}
                  <span
                    aria-hidden
                    className="absolute inset-x-0 -bottom-px h-[2px] origin-left scale-x-0 bg-signal transition-[scale] duration-300 ease-(--ease-current) group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
                  />
                </Link>
              </li>
            ))}
          </ul>
          {/* phones: room below the text for the house to show */}
          <div aria-hidden className="h-72 sm:h-96 lg:hidden" />
        </Container>
      </section>

      {/* 7 · Trusted by: the closing navy band (fades in from the section above, runs into the footer silhouette) */}
      <ClosingBand trust />
      </div>
    </>
  );
}
