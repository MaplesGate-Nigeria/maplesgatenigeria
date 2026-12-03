// The light half of the illustrations: an <img> of the static drawing file and the "Illustration" tag. Imports none of
// the drawing code, so client components (the product form) can use it without shipping 116 drawings to the browser.

/** A product illustration from /art/<key>.svg. Pass `alt` where the drawing stands alone; rows that name the
 * product in text leave it empty (decorative). */
export function ArtImage({ artKey, className, alt = "", eager = false }: { artKey: string; className?: string; alt?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a static line drawing; next/image would add nothing for SVG
    <img
      src={`/art/${artKey}.svg`}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={`object-contain ${className ?? ""}`}
    />
  );
}

/** Small label so a drawing is never mistaken for a photo of the actual machine. */
export function IllustrationTag({ className = "" }: { className?: string }) {
  return (
    <span className={`pointer-events-none absolute bottom-2 left-2 bg-paper px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-navy-700 shadow-[inset_0_0_0_1px_var(--color-navy-200)] ${className}`}>
      Illustration
    </span>
  );
}
