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

/** Best effort: a failed delete leaves an orphaned file, never a broken page. */
export async function deleteObjects(keys: string[]) {
  await Promise.allSettled(keys.map((k) => r2().fetch(objectUrl(k), { method: "DELETE" })));
}
