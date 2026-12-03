// Page-view collector for the built-in, cookieless analytics (owner, 2026-12-03). The public site's <Analytics />
// beacon posts { p: path, r?: referrer, u?: utm } here on every page; the view is stored after the response is sent.
// Privacy: no cookies are read or set for this, raw IPs are never stored. The visitor key is an HMAC of
// (Lagos date, IP, user agent), so a person is counted once a day and can't be followed from one day to the next.
// Skipped: bots, signed-in staff (a Supabase auth cookie is present), admin/auth/API paths. Rate limited per IP.
import { createHmac } from "node:crypto";
import { after, type NextRequest } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/ratelimit";
import { createAdminClient } from "@/lib/supabase/admin";

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|curl|wget|python|axios|node-fetch|go-http|java\/|httpclient|monitor|uptime/i;
const SKIP = /^\/(admin|api|auth|login|forgot-password|update-password|mfa|suspended|art|media|_next)(\/|$)/;
const lagosDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" });

const utmField = z.string().trim().toLowerCase().max(100).optional().catch(undefined);
const body = z.object({
  p: z.string().max(600),
  r: z.string().max(1000).optional().catch(undefined),
  u: z.object({ s: utmField, m: utmField, c: utmField }).partial().optional().catch(undefined),
});

const noContent = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });

function cleanPath(raw: string) {
  let path: string;
  try {
    path = new URL(raw, "http://x").pathname;
  } catch {
    return null;
  }
  path = decodeURIComponent(path).replace(/\/{2,}/g, "/");
  if (path.length > 1) path = path.replace(/\/$/, "");
  if (!path.startsWith("/") || path.length > 300 || SKIP.test(path)) return null;
  return path;
}

function referrerHost(raw: string | undefined, ownHost: string) {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (!/^https?:$/.test(u.protocol) && u.protocol !== "android-app:") return null;
    const host = u.hostname.toLowerCase().replace(/^www\./, "").slice(0, 200);
    const own = ownHost.toLowerCase().replace(/^www\./, "").split(":")[0];
    return host && host !== own ? host : null;
  } catch {
    return null;
  }
}

function device(ua: string) {
  if (/iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(ua)) return "tablet";
  if (/Mobi|iPhone|iPod|Android|Opera Mini|IEMobile/i.test(ua)) return "mobile";
  return "desktop";
}

export async function POST(req: NextRequest) {
  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return noContent();
  // Staff browsing the site while signed in don't count.
  if (req.cookies.getAll().some((c) => /^sb-.+-auth-token/.test(c.name))) return noContent();

  let json: unknown;
  try {
    json = JSON.parse(await req.text());
  } catch {
    return noContent();
  }
  const parsed = body.safeParse(json);
  if (!parsed.success) return noContent();
  const path = cleanPath(parsed.data.p);
  if (!path) return noContent();

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) return noContent();
  if (!(await rateLimit("collect", ip, 300, 600))) return noContent();

  const country = (req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || "").toUpperCase();
  const u = parsed.data.u;
  const row = {
    path,
    product_slug: /^\/shop\/([a-z0-9-]{1,120})$/.exec(path)?.[1] ?? null,
    visitor: createHmac("sha256", secret).update(`${lagosDay.format(new Date())}|${ip}|${ua}`).digest("hex").slice(0, 32),
    referrer_host: referrerHost(parsed.data.r, req.headers.get("host") ?? ""),
    utm_source: u?.s || null,
    utm_medium: u?.m || null,
    utm_campaign: u?.c || null,
    country: /^[A-Z]{2}$/.test(country) && country !== "XX" ? country : null,
    device: device(ua),
  };

  after(async () => {
    const { error } = await createAdminClient().from("page_views").insert(row);
    if (error) console.error("[analytics] insert failed:", error.message);
  });
  return noContent();
}
