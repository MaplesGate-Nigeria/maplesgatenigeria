// The shop's statement above the products (owner, 2026-12-03): "Power. Equipment. Clean Energy. Delivered with
// Confidence." Set in a face used nowhere else on the site (owner asked for one): Big Shoulders 900, a condensed
// industrial poster face (SIL OFL, self-hosted like Chivo, loaded only where this component renders).
// Layout (owner): the three words as a clean stack on the left; "Delivered with Confidence." fills the space to their
// right, set 1.5× larger so its two lines span the stack's three. On phones the second part drops below the stack.
// The 3D effect is a solid extrusion built from stacked hard text-shadows, no gradients: navy letters on a mist
// extrusion, and "Confidence." and the full stops in signal red on a clay extrusion (large text, so signal red is allowed).
import localFont from "next/font/local";

const bigShoulders = localFont({
  src: "../../app/fonts/big-shoulders-latin-900.woff2",
  weight: "900",
  display: "swap",
  preload: false,
});

// Depth in em, so the extrusion scales with the type: 9 hard layers stepping down-right, then a soft contact shadow.
const extrude = (color: string, soft: string) =>
  [...Array.from({ length: 9 }, (_, i) => `${((i + 1) * 0.009).toFixed(3)}em ${((i + 1) * 0.009).toFixed(3)}em 0 ${color}`), `0.11em 0.13em 0.12em ${soft}`].join(", ");

const navy = extrude("var(--color-navy-200)", "rgb(9 35 87 / 0.16)");
const red = extrude("var(--color-signal-shade)", "rgb(122 13 13 / 0.22)");

export function ShopTagline() {
  return (
    <p
      className={`${bigShoulders.className} flex select-none flex-col gap-x-[0.5em] gap-y-3 pb-[0.14em] uppercase leading-[0.95] tracking-[0.005em] text-navy-900 sm:flex-row sm:items-end sm:gap-x-[clamp(1.5rem,4vw,4rem)]`}
      style={{ textShadow: navy }}
    >
      {/* The three words, a clean stack */}
      <span className="block shrink-0 text-[clamp(1.75rem,0.6rem+3.6vw,3.375rem)]">
        <span className="block">Power<Dot /></span>
        <span className="block">Equipment<Dot /></span>
        <span className="block">Clean Energy<Dot /></span>
      </span>
      {/* Two lines at 1.5× the size, so they span the stack's three */}
      <span className="block text-[clamp(2.625rem,0.9rem+5.4vw,5.0625rem)]">
        <span className="block">Delivered with</span>
        <span className="block text-signal" style={{ textShadow: red }}>
          Confidence.
        </span>
      </span>
    </p>
  );
}

function Dot() {
  return (
    <span className="text-signal" style={{ textShadow: red }}>
      .
    </span>
  );
}
