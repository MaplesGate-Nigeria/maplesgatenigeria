// Closing band: the last section on a page. A full-bleed navy band whose top fades in over the section above
// (transparent → navy-950) and whose plain navy (no grain, so no edge) runs straight into the footer silhouette.
// data-footer-lead="dusk" switches the footer skyline to its dusk palette, so band, sky and skyline read as one
// evening scene. Clips horizontally (the Trusted disk is wider than a phone).
//
// TRUSTED-BY PLACEMENT RULE (owner decision, 2026-11-21): on any page with a "Trusted by" section, it sits
// directly above the footer silhouette, i.e. as this band (`trust`). Exception: when the section above the footer
// is itself navy (e.g. the dark partner CTA), Trusted by sits directly above that section, sharing its navy. Both
// cases are `trust` + optional navy `children`: the disk comes first, then whatever navy content follows it.
// Never place the disk mid-page.
import type { ReactNode } from "react";
import { TrustedDisk } from "@/components/site/TrustedDisk";
import { Container } from "@/components/ui/primitives";

export function ClosingBand({ children, trust = false, className = "" }: { children?: ReactNode; trust?: boolean; className?: string }) {
  return (
    <section data-chapter data-footer-lead="dusk" className={`relative overflow-x-clip bg-navy-950 pt-6 ${className}`}>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-full h-32 bg-linear-to-b from-transparent to-navy-950 md:h-44" />
      <Container className="story-rise">
        {trust && <TrustedDisk />}
        {trust && children ? <div className="mt-6 border-t border-white/15">{children}</div> : children}
      </Container>
    </section>
  );
}
