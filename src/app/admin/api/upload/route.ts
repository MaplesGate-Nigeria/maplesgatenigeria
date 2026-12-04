// Product media upload: the browser shrinks images first (≤2400px WebP), then posts them here. The server checks the
// session and role, verifies the file's real type from its first bytes (not the name or the browser's claim), and
// writes it to R2 under a random key. Files are capped at 4MB to stay under Vercel's 4.5MB request limit; bigger PDF
// datasheets (up to 20MB) go straight to R2 through /admin/api/upload/direct.
import { randomUUID } from "node:crypto";
import { getStaff } from "@/lib/auth/dal";
import { CATALOG_ROLES } from "@/lib/auth/roles";
import { mediaUrl, SERVER_UPLOAD_MAX as MAX_BYTES } from "@/lib/media";
import { rateLimit } from "@/lib/ratelimit";
import { putObject } from "@/lib/r2";

type Kind = { ext: string; mime: string };

function sniff(b: Uint8Array): Kind | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b[0] === 0x89 && ascii(1, 4) === "PNG") return { ext: "png", mime: "image/png" };
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { ext: "webp", mime: "image/webp" };
  if (ascii(4, 8) === "ftyp" && /^avi[fs]$/.test(ascii(8, 12))) return { ext: "avif", mime: "image/avif" };
  if (ascii(0, 5) === "%PDF-") return { ext: "pdf", mime: "application/pdf" };
  return null;
}

export async function POST(request: Request) {
  const staff = await getStaff(CATALOG_ROLES);
  if (!staff) return Response.json({ error: "Your session has ended, or your role can't upload. Sign in again." }, { status: 401 });
  // Generous enough for a bulk photo import (a media kit can hold a few hundred photos), still a ceiling on abuse.
  if (!(await rateLimit("upload", staff.user.id, 600, 600))) return Response.json({ error: "Too many uploads. Wait a few minutes." }, { status: 429 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "The upload didn't arrive. Try again." }, { status: 400 });
  }
  const file = form.get("file");
  const purpose = form.get("purpose");
  if (!(file instanceof File)) return Response.json({ error: "No file was attached." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "That file is over 4MB. Use a smaller one." }, { status: 413 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniff(bytes);
  const wantPdf = purpose === "datasheet";
  if (!kind || (wantPdf ? kind.ext !== "pdf" : kind.ext === "pdf")) {
    return Response.json({ error: wantPdf ? "Datasheets must be PDF files." : "Use a JPEG, PNG, WebP or AVIF image." }, { status: 415 });
  }

  const now = new Date();
  const key = `products/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${kind.ext}`;
  try {
    await putObject(key, bytes, kind.mime);
  } catch (e) {
    console.error("[upload]", e instanceof Error ? e.message : e);
    return Response.json({ error: "Storage didn't accept the file. Try again in a moment." }, { status: 502 });
  }
  return Response.json({ key, url: mediaUrl(key), size: bytes.byteLength });
}
