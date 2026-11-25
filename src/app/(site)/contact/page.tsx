// Contact: replicates the owner's concept (art-direction/concepts/about page.png, a capture of the live Contact
// page) section for section, copy verbatim from the live page (src/content/contact.ts).
// Order: dark photo banner → statement → four services beside the navy "learn more" panel → FAQ panel with the
// message form → mission → Trusted by (the Home spinning disk, directly above the footer silhouette; placement rule
// in ClosingBand.tsx). The live testimonials are removed (owner decision) and the form is a front-end dummy until
// the form backend + Resend are wired (owner decision).
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { ContactForm } from "@/components/site/ContactForm";
import { Faq } from "@/components/site/Faq";
import { PhotoBanner } from "@/components/site/PhotoBanner";
import { StoryThread } from "@/components/site/StoryThread";
import { ClosingBand } from "@/components/site/ClosingBand";
import { IconArrow, IconPhone, IconPin, NodeSymbol, type NodeKind } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { contactPage as c } from "@/content/contact";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: c.statement,
};

const serviceNode: NodeKind[] = ["pv", "load", "battery", "breaker"];

export default function ContactPage() {
  return (
    <>
      <PhotoBanner title={c.banner} crumb="Contact" />
      <div className="relative">
        <StoryThread />

        {/* Statement */}
        <section data-chapter className="bg-white">
          <Container className="pb-14 pt-20 text-center md:pb-20 md:pt-28">
            <h2 className="story-rise mx-auto max-w-[24ch] text-h2 font-black text-ink">
              {c.statement.slice(0, -1)}
              <span className="text-signal">.</span>
            </h2>
            <p className="story-rise mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-navy-700" style={{ "--d": "120ms" } as CSSProperties}>
              {c.statementBody}
            </p>
          </Container>
        </section>

        {/* Four services (ruled 2×2) joined to the navy "learn more" panel, as in the concept */}
        <section data-chapter className="bg-white">
          <Container className="pb-20 md:pb-28">
            <div className="story-rise grid border border-navy-200 bg-white shadow-[0_30px_60px_-30px_rgb(9_35_87/0.25)] lg:grid-cols-12">
              <ul className="grid sm:grid-cols-2 lg:col-span-8">
                {c.services.map((s, i) => (
                  <li
                    key={s.title}
                    className={`border-navy-200 p-8 md:p-10 ${i % 2 === 0 ? "sm:border-r" : ""} ${i < 2 ? "border-b" : "max-sm:border-b sm:border-b-0"}`}
                  >
                    <span className="flex size-12 items-center justify-center rounded-full border-[1.5px] border-navy-900 text-signal-ink">
                      <NodeSymbol kind={serviceNode[i]} className="size-6" />
                    </span>
                    <h3 className="mt-6 text-[20px] font-bold text-navy-900">{s.title}</h3>
                    <p className="mt-2 text-[16px] leading-relaxed text-navy-700">{s.body}</p>
                  </li>
                ))}
              </ul>
              <div className="tex-grain flex flex-col justify-center bg-navy-950 p-8 text-center text-white md:p-12 lg:col-span-4">
                <p className="font-mono text-[13px] font-medium uppercase tracking-[0.14em] text-navy-200">{c.panel.eyebrow}</p>
                <h3 className="mx-auto mt-4 max-w-[16ch] text-h3 font-black leading-tight">{c.panel.title}</h3>
                <span aria-hidden className="mx-auto mt-5 block h-[3px] w-16 bg-signal" />
                <p className="mt-6 text-[16px] leading-relaxed text-navy-100">{c.panel.body}</p>
                <Link
                  href={c.panel.cta.href}
                  className="group mx-auto mt-8 inline-flex items-center gap-3 rounded-xs bg-signal px-6 py-4 text-[19px] font-bold leading-none text-white hover:bg-signal-hover"
                >
                  {c.panel.cta.label}
                  <IconArrow className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                </Link>
              </div>
            </div>
          </Container>
        </section>

        {/* FAQ panel with the message form */}
        <section data-chapter className="bg-white">
          <div className="mx-auto w-[97%] bg-paper py-20 md:py-28">
            <Container>
              <h2 className="story-rise mx-auto max-w-[26ch] text-center text-h2 font-black text-ink">
                {c.faqTitle.slice(0, -1)}
                <span className="text-signal">.</span>
              </h2>
              <div className="mt-14 grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
                {/* #message: every "Get started" button lands here, with the form near the top of the screen */}
                <div id="message" className="story-rise scroll-mt-6 lg:col-span-6 xl:col-span-5" style={{ "--d": "120ms" } as CSSProperties}>
                  <ContactForm />
                </div>
                <div className="story-rise lg:col-span-6 xl:col-span-7" style={{ "--d": "220ms" } as CSSProperties}>
                  <Faq />
                </div>
              </div>
            </Container>
          </div>
        </section>

        {/* Office map: Home's "View Map" link lands here (#map) */}
        <section data-chapter id="map" className="scroll-mt-6 bg-white">
          <Container className="pt-20 md:pt-28">
            <div className="story-rise grid border border-navy-200 bg-white shadow-[0_30px_60px_-30px_rgb(9_35_87/0.25)] lg:grid-cols-12">
              <div className="relative aspect-[4/3] border-navy-200 max-lg:border-b sm:aspect-[16/9] lg:col-span-8 lg:aspect-auto lg:min-h-[440px] lg:border-r">
                <iframe
                  title={`Map: ${site.address}`}
                  src={site.map.embedSrc}
                  className="absolute inset-0 size-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
              <div className="flex flex-col justify-center p-8 md:p-10 lg:col-span-4">
                <span className="flex size-12 items-center justify-center rounded-full border-[1.5px] border-navy-900 text-signal-ink">
                  <IconPin className="size-6" />
                </span>
                <h2 className="mt-6 text-[20px] font-bold text-signal-ink">{site.officeLabel}</h2>
                <p className="mt-2 text-[17px] leading-relaxed text-navy-900">{site.address}</p>
                <ul className="mt-6 space-y-2" aria-label="Phone numbers">
                  {site.phones.map((p) => (
                    <li key={p.href}>
                      <a href={p.href} className="inline-flex items-center gap-3 text-[16px] font-medium tabular-nums text-navy-900 hover:text-signal-ink">
                        <IconPhone className="size-5 text-signal-ink" />
                        {p.label}
                      </a>
                    </li>
                  ))}
                </ul>
                <a
                  href={site.map.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-8 inline-flex items-center gap-2 text-[16px] font-bold text-signal-ink underline-offset-4 hover:underline"
                >
                  Get directions on Google Maps
                  <IconArrow className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                </a>
              </div>
            </div>
          </Container>
        </section>

        {/* Mission, on white as in the concept (the live testimonials that followed are removed) */}
        <section data-chapter className="bg-white">
          <Container className="pb-44 pt-20 text-center md:pb-56 md:pt-28">
            <h2 className="story-rise mx-auto max-w-[28ch] text-h2 font-black text-ink">
              {c.mission.title.slice(0, -1)}
              <span className="text-signal">.</span>
            </h2>
            <p className="story-rise mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-navy-700" style={{ "--d": "120ms" } as CSSProperties}>
              {c.mission.body}
            </p>
          </Container>
        </section>

        {/* Trusted by: directly above the footer silhouette (placement rule in ClosingBand.tsx) */}
        <ClosingBand trust />
      </div>
    </>
  );
}
