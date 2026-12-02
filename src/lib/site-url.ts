// The site's own origin for auth redirect links. Taken from env, never from the request's Host header, so a forged
// header can't point a reset or OAuth link at another domain.
export function siteUrl(path = "") {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path}`;
}

/** Only same-site admin paths are allowed as a post-sign-in destination (no open redirects). */
export function safeNext(next: unknown, fallback = "/admin") {
  if (typeof next !== "string") return fallback;
  if (!/^\/(admin|update-password)(\/[\w\-/]*)?(\?[\w=&%-]*)?$/.test(next)) return fallback;
  return next;
}
