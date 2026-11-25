// About: layout after the owner's capture of the live About page (art-direction/concepts/about-page-real.png),
// copy verbatim (src/content/site.ts → aboutPage), built from sections we already have.
// Order: dark photo banner → centred statement → intro on the fading photo panel → Mission / Vision / Goals boxes over a paper
// band → experts panel (+3 services) → centred partner CTA on white → Trusted by (the Home spinning disk,
// directly above the footer silhouette).
// The live page's photos (theme demo images, an AI "team" photo) are replaced by our line-art scenes.
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { FumesScene } from "@/components/art/FumesScene";
import { MiniGridArt, NationwideScene } from "@/components/art/MoreScenes";
import { ExpertsPanel } from "@/components/site/ExpertsPanel";
import { PartnerCta } from "@/components/site/PartnerCta";
import { PhotoBanner } from "@/components/site/PhotoBanner";
import { SectionPhoto } from "@/components/site/SectionPhoto";
import { SectionVideo, type VideoSources } from "@/components/site/SectionVideo";
import { StoryThread } from "@/components/site/StoryThread";
import { ClosingBand } from "@/components/site/ClosingBand";
import { IconArrow } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { aboutPage } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  description: aboutPage.intro.p1,
};

// Mission/Vision/Goals background: owner's eclipse clip as a forward → reverse loop, 3 tiers × AV1/H.264 + posters
// (recipe in docs/ASSETS.md)
const v = (n: string) => ({ av1: `/video/mission/${n}.av1.mp4`, h264: `/video/mission/${n}.h264.mp4`, poster: `/video/mission/${n}.poster.webp` });
const missionVideo: VideoSources = { mobile: v("mvg-mobile"), "720": v("mvg-720"), "1080": v("mvg-1080") };

const pillarArt = [
  <MiniGridArt key="m" className="h-full w-full" />,
  <NationwideScene key="v" className="h-full w-full" />,
  <FumesScene key="g" className="h-full w-full" />,
];

export default function AboutPage() {
  const { statement, intro, pillars } = aboutPage;
  return (
    <>
      <PhotoBanner title={aboutPage.banner} crumb="About" />

      <div className="relative">
        <StoryThread />

        {/* Centred statement (as on the live page) */}
        <section data-chapter className="bg-white">
          <Container className="pb-14 pt-20 md:pb-20 md:pt-28">
            <h2 className="story-rise mx-auto max-w-[26ch] text-center text-h2 font-black text-ink">
              {statement.slice(0, -1)}
              <span className="text-signal">.</span>
            </h2>
          </Container>
        </section>

        {/* "Harnessing the Power of the Sun": the owner's photo (dusk rooftop install and a solar water point; interim
            AI image, owner override; decorative, never captioned as a Maplesgate project) is clearly visible on the
            left and fades to near-solid navy behind the text on the right (top → bottom on phones). The gradient is
            an owner override, like the footer's dusk sky. Inset panel like the experts panel. */}
        <section data-chapter className="bg-white">
          <div className="relative isolate mx-auto w-[97%] overflow-hidden rounded-lg bg-navy-950">
            <SectionPhoto
              desktop={{ src: "/bg/harness-desktop-v1.jpg", width: 2400, height: 1340 }}
              mobile={{ src: "/bg/harness-mobile-v1.jpg", width: 960, height: 1280 }}
              overlay="bg-linear-to-b from-navy-950/0 from-5% via-navy-950/88 via-30% to-navy-950/95 lg:bg-linear-to-r lg:from-navy-950/0 lg:from-10% lg:via-navy-950/70 lg:via-50% lg:to-navy-950/95"
              fit="cover"
              position="30% 50%"
            />
            <Container className="grid lg:min-h-[640px] lg:grid-cols-12 lg:items-center">
              {/* phones: room for the photo to show above the text */}
              <div aria-hidden className="h-72 sm:h-96 lg:hidden" />
              <div className="story-rise pb-16 md:pb-24 lg:col-span-6 lg:col-start-7 lg:py-24 lg:pl-8" style={{ "--d": "160ms" } as CSSProperties}>
                <h3 className="text-h2 font-black text-white">{intro.title}</h3>
                <span aria-hidden className="mt-5 block h-[3px] w-24 bg-signal" />
                <p className="mt-8 text-[17px] leading-relaxed text-navy-100">{intro.p1}</p>
                <p className="mt-5 text-[17px] leading-relaxed text-navy-100">{intro.p2}</p>
                <Link
                  href={intro.cta.href}
                  className="group mt-10 inline-flex items-center gap-3 rounded-xs bg-signal px-6 py-4 text-[19px] font-bold leading-none text-white hover:bg-signal-hover"
                >
                  {intro.cta.label}
                  <IconArrow className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                </Link>
              </div>
            </Container>
          </div>
        </section>

        {/* Mission · Vision · Goals: three white boxes over a band (97% wide, the top 62% of the section) with the lower
            half of each box bleeding past the band into the white below (layout unchanged, owner decision). The band
            now carries the owner's eclipse video instead of paper; it plays only while the section is on screen
            (SectionVideo guard rails). Big outlined labels; art at the foot of each box. */}
        <section data-chapter className="relative isolate bg-white">
          <div aria-hidden className="absolute inset-x-0 top-0 z-[-1] mx-auto h-[62%] w-[97%] overflow-hidden bg-navy-950">
            <div className="relative isolate size-full">
              <SectionVideo sources={missionVideo} overlay="bg-navy-950/30" />
            </div>
          </div>
          <Container className="relative pb-20 pt-16 md:pb-28 md:pt-20">
            <ol className="grid gap-8 md:grid-cols-3 md:gap-6 lg:gap-10">
              {pillars.map((p, i) => (
                <li
                  key={p.label}
                  className="story-rise flex flex-col border border-navy-200 bg-white p-8 shadow-[0_30px_60px_-40px_rgb(9_35_87/0.3)] md:p-9"
                  style={{ "--d": `${i * 160}ms` } as CSSProperties}
                >
                  <p
                    aria-hidden
                    className="text-[clamp(44px,3.6vw+12px,64px)] font-black leading-none tracking-[-0.02em] text-signal"
                  >
                    {p.label}
                  </p>
                  <p className="sr-only">{p.label}</p>
                  <h3 className="mt-7 text-h3 font-black text-navy-900">{p.title}</h3>
                  <p className="mt-4 text-[16px] leading-relaxed text-navy-700">{p.body}</p>
                  <div className="mt-auto pt-8">
                    <div className="aspect-[36/23] border border-navy-200 bg-paper p-3">{pillarArt[i]}</div>
                  </div>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        {/* Experts + the three services (the live About page repeats the Home section) */}
        <ExpertsPanel />

        {/* Partner call to action, centred on white (as on the live page); bottom run-out for the band's fade */}
        <section data-chapter className="bg-white">
          <Container className="story-rise pb-44 pt-24 md:pb-56 md:pt-32">
            <PartnerCta tone="light" />
          </Container>
        </section>

        {/* Trusted by: directly above the footer silhouette (placement rule in ClosingBand.tsx) */}
        <ClosingBand trust />
      </div>
    </>
  );
}
