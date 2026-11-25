// Experts panel: inset navy panel (97% width, 8px radius, navy-950 + grain; owner decisions) with the dusk
// mini-grid photo under a solid navy layer and the service selector (tabs + feature panel; it replaced the three
// L-shadow cards, owner decision 2026-11-21). Used on Home and About
// (the live About page repeats this section word for word).
import type { CSSProperties } from "react";
import { SectionPhoto } from "@/components/site/SectionPhoto";
import { ServiceSelector } from "@/components/site/ServiceSelector";
import { Container } from "@/components/ui/primitives";
import { experts } from "@/content/site";

/** Red corner triangles: a signature detail carried over from the live site. */
export function Corners() {
  return (
    <>
      <span aria-hidden className="absolute right-0 top-0 size-0 border-l-[34px] border-t-[34px] border-l-transparent border-t-signal" />
      <span aria-hidden className="absolute bottom-0 left-0 size-0 border-b-[34px] border-r-[34px] border-b-signal border-r-transparent" />
    </>
  );
}


/** The panel's contents (photo, corners, heading, selector). The parent supplies the navy surface and must create
 *  a stacking context (`isolate`), because the photo layer sits at z-index -2. Used as a Home ScrollStack card. */
export function ExpertsBody({ className = "py-20 md:py-28" }: { className?: string }) {
  return (
    <div className={className}>
      {/* Dusk mini-grid photo under a solid navy layer (interim AI image, owner override; decorative) */}
      <SectionPhoto
        desktop={{ src: "/bg/experts-desktop-v2.jpg", width: 2400, height: 1899 }}
        mobile={{ src: "/bg/experts-mobile-v2.jpg", width: 1200, height: 2571 }}
        overlay="bg-navy-950/80"
      />
      <Corners />
      <Container>
        <div className="story-rise text-center text-white">
          <h2 className="text-h2 font-black">
            {experts.title}
            <span className="text-signal">.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-navy-100">{experts.body}</p>
        </div>
        {/* Service selector (owner's pattern) in place of the generic three-card row */}
        <div className="story-rise mt-14" style={{ "--d": "200ms" } as CSSProperties}>
          <ServiceSelector label="Our services" items={experts.cards.map((c) => ({ title: c.title, body: c.body }))} />
        </div>
      </Container>
    </div>
  );
}

/** Inset navy panel (97% width, 8px radius) wrapping ExpertsBody. Used on About. */
export function ExpertsPanel() {
  return (
    <section data-chapter className="bg-white">
      <div className="tex-grain relative isolate mx-auto w-[97%] overflow-hidden rounded-lg bg-navy-950">
        <ExpertsBody />
      </div>
    </section>
  );
}
