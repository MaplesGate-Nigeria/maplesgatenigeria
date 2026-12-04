// Public URL for an R2 object key. Safe on client and server.
// The r2.dev "Public Development URL" is rate-limited and not for production (docs/PLAN.md), and it doesn't load
// from every network. So until media.maplesgatenigeria.com is connected, files are served through /media/<key>
// (src/app/media/[...key]/route.ts), which streams them from R2 with long-lived cache headers.
export function mediaUrl(key: string) {
  const base = process.env.NEXT_PUBLIC_MEDIA_URL;
  if (base && !/\.r2\.dev\b/.test(base)) return `${base.replace(/\/$/, "")}/${key}`;
  return `/media/${key}`;
}

/** Uploads that pass through the server (/admin/api/upload) stay under Vercel's 4.5MB request limit. */
export const SERVER_UPLOAD_MAX = 4 * 1024 * 1024;
/** PDF datasheets go straight from the browser to R2 (/admin/api/upload/direct) and may be this big (owner, 2026-12-04). */
export const PDF_UPLOAD_MAX = 20 * 1024 * 1024;

/** Object keys the app writes: products/YYYY/MM/<uuid>.<ext> */
export const MEDIA_KEY = /^products\/\d{4}\/\d{2}\/[0-9a-f-]{36}\.(webp|jpg|png|avif|pdf)$/;
