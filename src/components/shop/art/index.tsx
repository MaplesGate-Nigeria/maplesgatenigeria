// Category illustrations: the default picture for any product without photos (owner, 2026-12-02, option 1).
// They live in code, matched by category slug: a product uses its subcategory's drawing, else its top-level
// category's, else a generic crate. Editors can't upload or change them. A real photo always wins.
// Long lists draw each illustration once in a hidden sprite (ArtSprite) and reference it per row (ArtUse), so 140
// products don't repeat 140 inline drawings.
import { day, HatchDef } from "@/components/art/iso-kit";
import { fitBox, trackedIso } from "./kit";
import { ART, TOP_LEVEL_ART } from "./scenes";

type CategoryLike = { slug: string; parent?: { slug: string } | null } | null | undefined;

/** Which illustration a product shows, from its category (and that category's parent). */
export function artKeyFor(category: CategoryLike): string {
  if (!category) return "generic";
  const pick = (slug: string) => (ART[slug] ? slug : TOP_LEVEL_ART[slug] ?? null);
  return pick(category.slug) ?? (category.parent ? pick(category.parent.slug) : null) ?? "generic";
}

function render(key: string) {
  const id = ART[key] ? key : "generic";
  const def = ART[id];
  const { iso, bounds } = trackedIso(def.u);
  const hatchId = `art-${id}-h`;
  const content = def.build({ iso, t: day, hatchId });
  return { id, def, hatchId, viewBox: fitBox(bounds), content };
}

/** One illustration, drawn inline (product page, product form). */
export function ProductArt({ artKey, className, decorative = false }: { artKey: string; className?: string; decorative?: boolean }) {
  const r = render(artKey);
  return (
    <svg viewBox={r.viewBox} className={className} {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": r.def.label })}>
      <defs>
        <HatchDef id={r.hatchId} t={day} />
      </defs>
      {r.content}
    </svg>
  );
}

/** Hidden sprite holding each illustration a list needs, once. Render it before the rows that use it. */
export function ArtSprite({ keys }: { keys: string[] }) {
  const unique = [...new Set(keys.map((k) => (ART[k] ? k : "generic")))];
  if (!unique.length) return null;
  return (
    // Not display:none: patterns inside a display:none SVG don't paint in every browser.
    <svg aria-hidden width="0" height="0" focusable="false" style={{ position: "absolute", overflow: "hidden" }}>
      <defs>
        {unique.map((key) => {
          const r = render(key);
          return (
            <g key={key}>
              <HatchDef id={r.hatchId} t={day} />
              <symbol id={`art-${r.id}`} viewBox={r.viewBox}>
                {r.content}
              </symbol>
            </g>
          );
        })}
      </defs>
    </svg>
  );
}

/** A row's copy of a sprite illustration. Decorative: the row's own text names the product. */
export function ArtUse({ artKey, className }: { artKey: string; className?: string }) {
  return (
    <svg aria-hidden focusable="false" className={className}>
      <use href={`#art-${ART[artKey] ? artKey : "generic"}`} width="100%" height="100%" />
    </svg>
  );
}

/** Small label so a drawing is never mistaken for a photo of the actual machine. */
export function IllustrationTag({ className = "" }: { className?: string }) {
  return (
    <span className={`pointer-events-none absolute bottom-2 left-2 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-navy-700 shadow-[inset_0_0_0_1px_var(--color-navy-200)] ${className}`}>
      Illustration
    </span>
  );
}
