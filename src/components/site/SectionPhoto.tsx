// Section photo background: an art-directed photo (desktop / mobile sources) pinned to the bottom edge at full
// width, under a solid token colour layer (no gradients). Each photo's sky is chosen to match its section colour,
// so the top edge disappears into the section above it and nothing is cropped at the sides.
// Decorative only: empty alt, aria-hidden, never captioned as a Maplesgate project (interim images; see
// docs/DECISIONS.md and docs/CONTENT_GAPS.md). The parent must create a stacking context (`isolate`), because
// the layer sits at z-index -2, below the B2 grain (-1) and the content.
import { getImageProps } from "next/image";

type Src = { src: string; width: number; height: number };

// fit: "bottom" (default) pins the photo to the bottom edge at full width (sky blends upward);
//      "cover" fills the whole section, cropping as needed (for full-bleed photo sections).
// priority: for a photo that is on screen at first paint (e.g. the sign-in backdrop). Loads eagerly at high fetch
//      priority; <picture> still fetches only the one source that matches the screen, so this is safe to use here.
export function SectionPhoto({
  desktop, mobile, overlay, fit = "bottom", position = "50% 50%", priority = false,
}: { desktop: Src; mobile: Src; overlay: string; fit?: "bottom" | "cover"; position?: string; priority?: boolean }) {
  // "cover" scales the photo to the taller of width or height, so on a screen shaped differently from the photo it
  // renders wider than the viewport; size each source by its own aspect ratio so the browser picks a sharp candidate.
  const sizesFor = (s: Src) => (fit === "cover" ? `max(100vw, ${Math.ceil((s.width / s.height) * 100)}vh)` : "100vw");
  const desktopSizes = sizesFor(desktop);
  const mobileSizes = sizesFor(mobile);
  const { props: { srcSet: desktopSet } } = getImageProps({ alt: "", sizes: desktopSizes, ...desktop });
  const { props: { srcSet: mobileSet, ...rest } } = getImageProps({ alt: "", sizes: mobileSizes, ...mobile });
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[-2] overflow-hidden">
      <picture>
        <source media="(min-width: 48rem)" srcSet={desktopSet} sizes={desktopSizes} />
        <source srcSet={mobileSet} sizes={mobileSizes} />
        <img
          {...rest}
          alt=""
          {...(priority ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
          className={fit === "cover" ? "absolute inset-0 size-full object-cover" : "absolute inset-x-0 bottom-0 h-auto w-full"}
          style={fit === "cover" ? { objectPosition: position } : undefined}
        />
      </picture>
      <div className={`absolute inset-0 ${overlay}`} />
    </div>
  );
}
