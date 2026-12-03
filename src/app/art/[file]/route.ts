// Product illustrations as static SVG files: /art/<key>.svg. Every drawing is generated at build time from the code in
// src/components/shop/art (nothing is uploaded or editable), so the files are plain static assets.
import { artSvg } from "@/components/shop/art/svg";
import { ART } from "@/components/shop/art/scenes";

export function generateStaticParams() {
  return Object.keys(ART).map((key) => ({ file: `${key}.svg` }));
}

export async function GET(_request: Request, ctx: RouteContext<"/art/[file]">) {
  const { file } = await ctx.params;
  const svg = file.endsWith(".svg") ? artSvg(file.slice(0, -4)) : null;
  if (!svg) return new Response("Not found", { status: 404 });
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      // Same URL across deploys, so browsers keep a copy for an hour and refresh it quietly after that.
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
