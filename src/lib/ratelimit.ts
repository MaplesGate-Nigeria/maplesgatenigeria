// Fixed-window rate limiting for every publicly reachable write point (owner, 2026-12-03): sign-in, password reset,
// MFA, the Google start, the auth email links, the Contact form and quote requests, plus staff uploads.
// Upstash Redis (REST) when UPSTASH_REDIS_REST_URL/TOKEN are set; otherwise a Postgres counter
// (public.rate_limit_hit, service role only), so limits apply in every environment.
// Keys are hashed, so no email address or IP is stored in Redis or Postgres.
// Fails open: an outage of the limiter must not lock staff out or drop a customer's enquiry.
import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/** Returns true when the request is allowed. */
export async function rateLimit(scope: string, identifier: string, limit: number, windowSeconds: number) {
  const id = createHash("sha256").update(identifier.toLowerCase()).digest("hex").slice(0, 32);
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return upstash(url, token, `rl:${scope}:${id}:${Math.floor(Date.now() / 1000 / windowSeconds)}`, limit, windowSeconds);
  return postgres(`${scope}:${id}`, limit, windowSeconds);
}

async function upstash(url: string, token: string, key: string, limit: number, windowSeconds: number) {
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([["INCR", key], ["EXPIRE", key, String(windowSeconds)]]),
      cache: "no-store",
    });
    if (!res.ok) return true;
    const out = (await res.json()) as { result?: number }[];
    return Number(out?.[0]?.result ?? 0) <= limit;
  } catch {
    return true;
  }
}

async function postgres(key: string, limit: number, windowSeconds: number) {
  try {
    const { data, error } = await createAdminClient().rpc("rate_limit_hit", { p_key: key, p_limit: limit, p_window_seconds: windowSeconds });
    if (error) return true;
    return data !== false;
  } catch {
    return true;
  }
}
