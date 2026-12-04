// Cloudflare R2 over its S3 API (signed with aws4fetch). Server only: the keys never reach the browser.
import "server-only";
import { AwsClient } from "aws4fetch";

let client: AwsClient | null = null;

function r2() {
  const { S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_REGION } = process.env;
  if (!S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) throw new Error("R2 credentials are not configured");
  client ??= new AwsClient({ accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY, service: "s3", region: S3_REGION || "auto" });
  return client;
}

function objectUrl(key: string) {
  const { S3_ENDPOINT, S3_BUCKET } = process.env;
  if (!S3_ENDPOINT || !S3_BUCKET) throw new Error("R2 bucket is not configured");
  return `${S3_ENDPOINT.replace(/\/$/, "")}/${S3_BUCKET}/${key.split("/").map(encodeURIComponent).join("/")}`;
}

export async function putObject(key: string, body: Uint8Array, contentType: string) {
  const res = await r2().fetch(objectUrl(key), {
    method: "PUT",
    body: body as BodyInit,
    headers: { "content-type": contentType, "cache-control": "public, max-age=31536000, immutable" },
  });
  if (!res.ok) throw new Error(`R2 upload failed (${res.status})`);
}

export function getObject(key: string) {
  return r2().fetch(objectUrl(key));
}

/**
 * A short-lived URL the browser can PUT one file to, straight into R2, for files too big to pass through a Vercel
 * function (4.5MB request limit): PDF datasheets up to 20MB. The URL is the only credential and works for this key
 * only. The bucket needs a CORS rule allowing PUT from the site (docs/SETUP.md). Size and type can't be enforced by
 * the signature, so the server checks the stored file afterwards (statObject, readHead) and deletes a bad one.
 */
export async function presignPut(key: string, expiresSeconds = 600) {
  const url = new URL(objectUrl(key));
  url.searchParams.set("X-Amz-Expires", String(expiresSeconds));
  const signed = await r2().sign(url.toString(), { method: "PUT", aws: { signQuery: true } });
  return signed.url;
}

/** Size in bytes of a stored file, or null when it isn't there. */
export async function statObject(key: string) {
  const res = await r2().fetch(objectUrl(key), { method: "HEAD" });
  if (!res.ok) return null;
  return Number(res.headers.get("content-length") ?? 0);
}

/** The first bytes of a stored file (for checking its real type). */
export async function readHead(key: string, bytes = 8) {
  const res = await r2().fetch(objectUrl(key), { headers: { range: `bytes=0-${bytes - 1}` } });
  if (!res.ok) return null;
  return new Uint8Array(await res.arrayBuffer()).subarray(0, bytes);
}

/** Best effort: a failed delete leaves an orphaned file, never a broken page. */
export async function deleteObjects(keys: string[]) {
  await Promise.allSettled(keys.map((k) => r2().fetch(objectUrl(k), { method: "DELETE" })));
}
