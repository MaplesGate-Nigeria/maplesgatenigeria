// B4: irradiance contour lines, generated (not drawn) from a sum of sines so every ring is unique.
const f = (n: number) => n.toFixed(1);

function ring(cx: number, cy: number, r: number, k: number) {
  const pts: string[] = [];
  const steps = 96;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const rr =
      r +
      Math.sin(a * 3 + k * 0.7) * (6 + k * 1.6) +
      Math.sin(a * 5 - k * 0.4) * (3 + k * 0.6) +
      Math.cos(a * 2 + k * 0.25) * k * 1.2;
    pts.push(`${f(cx + Math.cos(a) * rr * 1.35)},${f(cy + Math.sin(a) * rr)}`);
  }
  return `M${pts.join("L")}Z`;
}

export function ContourField({ className }: { className?: string }) {
  const rings = Array.from({ length: 16 }, (_, k) => ring(980, 120, 40 + k * 34, k));
  return (
    <svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <g className="anim-drift" fill="none" strokeWidth="1">
        {rings.map((d, k) => (
          <path key={k} d={d} stroke={k === 3 ? "var(--color-signal)" : "var(--color-navy-200)"} opacity={k === 3 ? 0.7 : 1} />
        ))}
      </g>
    </svg>
  );
}
