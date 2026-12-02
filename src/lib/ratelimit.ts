// Fixed-window rate limiting on Upstash Redis (REST), used on sign-in, password reset, MFA and uploads.
// No-op fallback: while UPSTASH_REDIS_REST_URL/TOKEN are empty (local preview), every request is allowed.
// Keys are hashed so no email address or IP is stored in Redis.
import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/** Returns true when the request is allowed. */
export async function rateLimit(scope: string, identifier: string, limit: number, windowSeconds: number) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return true;

  const id = createHash("sha256").update(identifier.toLowerCase()).digest("hex").slice(0, 32);
  const key = `rl:${scope}:${id}:${Math.floor(Date.now() / 1000 / windowSeconds)}`;
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([["INCR", key], ["EXPIRE", key, String(windowSeconds)]]),
      cache: "no-store",
    });
    if (!res.ok) return true; // fail open: an Upstash outage must not lock staff out
    const out = (await res.json()) as { result?: number }[];
    return Number(out?.[0]?.result ?? 0) <= limit;
  } catch {
    return true;
  }
}
