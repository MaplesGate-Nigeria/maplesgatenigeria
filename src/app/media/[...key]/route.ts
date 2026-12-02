// Serves R2 media at /media/<key> until media.maplesgatenigeria.com is connected (see src/lib/media.ts).
// Keys are random and never reused, so responses are cached as immutable by browsers and the CDN.
import { MEDIA_KEY } from "@/lib/media";
import { getObject } from "@/lib/r2";

export async function GET(_request: Request, ctx: RouteContext<"/media/[...key]">) {
  const { key: parts } = await ctx.params;
  const key = parts.join("/");
  if (!MEDIA_KEY.test(key)) return new Response("Not found", { status: 404 });

  const res = await getObject(key);
  if (!res.ok || !res.body) return new Response("Not found", { status: res.status === 404 ? 404 : 502 });

  const headers = new Headers({
    "Content-Type": res.headers.get("content-type") ?? "application/octet-stream",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  });
  const length = res.headers.get("content-length");
  if (length) headers.set("Content-Length", length);
  if (key.endsWith(".pdf")) headers.set("Content-Disposition", "inline");
  return new Response(res.body, { headers });
}
