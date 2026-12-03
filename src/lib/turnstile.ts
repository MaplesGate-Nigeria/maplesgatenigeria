// Cloudflare Turnstile (bot check) for the public forms. The widget runs in the browser (components/site/Turnstile.tsx)
// and the server verifies its token here before anything is stored.
// In development, Cloudflare's documented always-pass test keys are used, because the real widget may not list
// localhost as an allowed hostname. In production a missing secret refuses the submission (fails closed).
import "server-only";

const TEST_SECRET = "1x0000000000000000000000000000000AA";

export async function verifyTurnstile(token: string | null, ip: string): Promise<boolean> {
  const dev = process.env.NODE_ENV === "development";
  const secret = dev ? TEST_SECRET : process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return false;
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    const out = (await res.json()) as { success?: boolean };
    return out.success === true;
  } catch {
    return false;
  }
}
