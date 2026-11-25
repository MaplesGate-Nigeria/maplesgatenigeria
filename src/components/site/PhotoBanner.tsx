// Dark photo banner (Contact): replicates the concept's hero, with a centred title, red rule and centred breadcrumb
// over a dark photo, plus the theme's thin vertical guide lines. The concept's photo is theme stock, so this uses
// our dusk mini-grid image (interim AI image, owner override; decorative) under a solid navy layer.
import Link from "next/link";
import { SectionPhoto } from "@/components/site/SectionPhoto";

export function PhotoBanner({ title, crumb }: { title: string; crumb: string }) {
  const dot = title.endsWith(".");
  return (
    <section className="relative isolate overflow-hidden bg-navy-950">
      <SectionPhoto
        desktop={{ src: "/bg/experts-desktop-v2.jpg", width: 2400, height: 1899 }}
        mobile={{ src: "/bg/experts-mobile-v2.jpg", width: 1200, height: 2571 }}
        overlay="bg-navy-950/70"
      />
      {/* thin vertical guide lines, as in the concept */}
      <div aria-hidden className="pointer-events-none absolute inset-0 mx-auto grid max-w-[1320px] grid-cols-4 max-md:hidden">
        {[0, 1, 2, 3].map((k) => (
          <span key={k} className={`border-white/15 ${k > 0 ? "border-l" : ""}`} />
        ))}
      </div>
      <div className="relative mx-auto flex min-h-[clamp(300px,42svh,480px)] max-w-[1320px] flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-display font-black text-white">
          {dot ? title.slice(0, -1) : title}
          {dot && <span className="text-signal">.</span>}
        </h1>
        <span aria-hidden className="mt-6 block h-[3px] w-24 bg-signal" />
        <nav aria-label="Breadcrumb" className="mt-6 font-mono text-[14px] text-navy-200">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="font-medium text-white hover:text-signal">Home</Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page">{crumb}</li>
          </ol>
        </nav>
      </div>
    </section>
  );
}
