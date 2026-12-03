// Inner-page banner: the live site's page title ("Our services.", "Equipment & Machinery.") with its breadcrumb.
// Two looks:
// · default: on paper, with generated irradiance contours (B4) drifting faintly on the right
// · photo: an art-directed background photo under a solid navy layer with white text (Services and its
//   sub-pages use the owner's "all equipment" image, owner decision 2026-11-21; Blog uses the owner's sunset
//   image, 2026-11-25; Shop uses the owner's generator close-up, 2026-12-03)
// The title's closing period is the brand red. A single <h1> per page.
import Link from "next/link";
import { ContourField } from "@/components/art/ContourField";
import { SectionPhoto } from "@/components/site/SectionPhoto";
import { Container } from "@/components/ui/primitives";

type Crumb = { label: string; href: string };
type Photo = { desktop: { src: string; width: number; height: number }; mobile: { src: string; width: number; height: number }; position?: string };

// Services and its sub-pages: aerial combine harvester (owner-supplied; source/licence to confirm, see docs/ASSETS.md)
export const equipmentPhoto: Photo = {
  desktop: { src: "/bg/equipment-desktop-v1.jpg", width: 1920, height: 1080 },
  mobile: { src: "/bg/equipment-mobile-v1.jpg", width: 720, height: 960 },
  position: "55% 50%",
};

// Blog: sunset over the sea with a boat in silhouette (owner-supplied concept "blog-strip-background", 2026-11-25;
// from Unsplash, free under the Unsplash License, no attribution required). Positioned so the sun and the boat stay
// in frame on the short desktop strip.
export const blogPhoto: Photo = {
  desktop: { src: "/bg/blog-desktop-v1.jpg", width: 1920, height: 1080 },
  mobile: { src: "/bg/blog-mobile-v1.jpg", width: 720, height: 960 },
  position: "50% 68%",
};

// Shop: close-up of a blue generator's air filter housing and pipework (owner-supplied concept "shop-banner-image",
// 2026-12-03; source/licence to confirm, see docs/ASSETS.md). Positioned so the filter housing stays in frame.
export const shopPhoto: Photo = {
  desktop: { src: "/bg/shop-desktop-v1.jpg", width: 1920, height: 1080 },
  mobile: { src: "/bg/shop-mobile-v1.jpg", width: 720, height: 960 },
  position: "60% 55%",
};

export function PageBanner({
  title, crumb, trail = [], photo, texture = true,
}: { title: string; crumb: string; trail?: Crumb[]; photo?: Photo; texture?: boolean }) {
  const dot = title.endsWith(".");
  const dark = !!photo;
  return (
    <section className={`relative isolate overflow-hidden ${dark ? "bg-navy-950" : "border-b border-navy-200 bg-paper"}`}>
      {photo ? (
        <SectionPhoto desktop={photo.desktop} mobile={photo.mobile} overlay="bg-navy-950/55" fit="cover" position={photo.position} />
      ) : texture ? (
        <ContourField className="pointer-events-none absolute -right-24 top-1/2 h-[140%] w-[70%] -translate-y-1/2 opacity-60 max-md:hidden" />
      ) : null}
      {/* photo banners are 50% taller than the paper ones (owner decision): one-line title 304 → ~456px on desktop */}
      <Container className={`relative ${dark ? "py-[116px] md:py-[172px]" : "py-16 md:py-24"}`}>
        <nav aria-label="Breadcrumb" className={`font-mono text-[13px] ${dark ? "text-navy-200" : "text-navy-600"}`}>
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className={dark ? "font-medium text-white hover:text-signal" : "hover:text-signal-ink"}>Home</Link>
            </li>
            {trail.map((t) => (
              <li key={t.href} className="flex items-center gap-2">
                <span aria-hidden>/</span>
                <Link href={t.href} className={dark ? "font-medium text-white hover:text-signal" : "hover:text-signal-ink"}>{t.label}</Link>
              </li>
            ))}
            <li aria-hidden>/</li>
            <li aria-current="page" className={dark ? "text-navy-100" : "text-navy-900"}>{crumb}</li>
          </ol>
        </nav>
        <h1 className={`mt-5 max-w-[22ch] text-balance text-display font-black ${dark ? "text-white" : "text-ink"}`}>
          {dot ? title.slice(0, -1) : title}
          {dot && <span className="text-signal">.</span>}
        </h1>
      </Container>
    </section>
  );
}
