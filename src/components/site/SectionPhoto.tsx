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
export function SectionPhoto({
  desktop, mobile, overlay, fit = "bottom", position = "50% 50%",
}: { desktop: Src; mobile: Src; overlay: string; fit?: "bottom" | "cover"; position?: string }) {
  const common = { alt: "", sizes: "100vw" };
  const { props: { srcSet: desktopSet } } = getImageProps({ ...common, ...desktop });
  const { props: { srcSet: mobileSet, ...rest } } = getImageProps({ ...common, ...mobile });
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[-2] overflow-hidden">
      <picture>
        <source media="(min-width: 48rem)" srcSet={desktopSet} />
        <source srcSet={mobileSet} />
        <img
          {...rest}
          alt=""
          className={fit === "cover" ? "absolute inset-0 size-full object-cover" : "absolute inset-x-0 bottom-0 h-auto w-full"}
          style={fit === "cover" ? { objectPosition: position } : undefined}
        />
      </picture>
      <div className={`absolute inset-0 ${overlay}`} />
    </div>
  );
}
