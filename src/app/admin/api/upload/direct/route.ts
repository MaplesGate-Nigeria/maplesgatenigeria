// Large PDF datasheets (up to 20MB, owner 2026-12-04) go from the browser straight into R2, because a Vercel function
// can't receive more than 4.5MB. Two steps, both for signed-in catalogue staff only:
//   { step: "start", size }  → a random key and a 10-minute presigned PUT URL for it
//   { step: "finish", key }  → the server reads the stored file back: it must exist, be at most 20MB and really be a
//                               PDF (its first bytes, not its name). A file that fails is deleted.
// Photos and PDFs up to 4MB keep using /admin/api/upload, which checks the bytes before storing them.
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getStaff } from "@/lib/auth/dal";
import { CATALOG_ROLES } from "@/lib/auth/roles";
import { MEDIA_KEY, mediaUrl, PDF_UPLOAD_MAX } from "@/lib/media";
import { rateLimit } from "@/lib/ratelimit";
import { deleteObjects, presignPut, readHead, statObject } from "@/lib/r2";

const body = z.discriminatedUnion("step", [
  z.object({ step: z.literal("start"), size: z.number().int().positive() }),
  z.object({ step: z.literal("finish"), key: z.string().regex(MEDIA_KEY).endsWith(".pdf") }),
]);

const tooBig = `That PDF is over ${PDF_UPLOAD_MAX / 1024 / 1024}MB. Use a smaller one.`;

export async function POST(request: Request) {
  const staff = await getStaff(CATALOG_ROLES);
  if (!staff) return Response.json({ error: "Your session has ended, or your role can't upload. Sign in again." }, { status: 401 });

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "The upload request wasn't understood. Try again." }, { status: 400 });
  const input = parsed.data;

  if (input.step === "start") {
    // Same budget as the server upload route: one upload is one hit.
    if (!(await rateLimit("upload", staff.user.id, 600, 600))) return Response.json({ error: "Too many uploads. Wait a few minutes." }, { status: 429 });
    if (input.size > PDF_UPLOAD_MAX) return Response.json({ error: tooBig }, { status: 413 });
    const now = new Date();
    const key = `products/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.pdf`;
    try {
      return Response.json({ key, url: await presignPut(key) });
    } catch (e) {
      console.error("[upload/direct]", e instanceof Error ? e.message : e);
      return Response.json({ error: "Storage isn't available right now. Try again in a moment." }, { status: 502 });
    }
  }

  const size = await statObject(input.key);
  if (size == null) return Response.json({ error: "The PDF didn't arrive in storage. Try again." }, { status: 404 });
  if (size > PDF_UPLOAD_MAX) {
    await deleteObjects([input.key]);
    return Response.json({ error: tooBig }, { status: 413 });
  }
  const head = await readHead(input.key, 5);
  if (!head || String.fromCharCode(...head) !== "%PDF-") {
    await deleteObjects([input.key]);
    return Response.json({ error: "Datasheets must be PDF files." }, { status: 415 });
  }
  return Response.json({ key: input.key, url: mediaUrl(input.key), size });
}
