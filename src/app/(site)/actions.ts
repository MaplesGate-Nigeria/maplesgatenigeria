"use server";

// Public form submissions: the Contact form and the product "Request a quote" modal (owner, 2026-12-03).
// Each submission is validated, checked by a honeypot field, Cloudflare Turnstile and two rate limits (src/lib/ratelimit
// per IP, plus a database count per hashed IP), then stored in public.enquiries with the service role (visitors have
// no insert rights). Idempotent: every form fill carries a client-made key (unique in the table), so a double
// click or a retry after a dropped connection stores one enquiry and sends one email. After the response is sent, every active admin gets a Resend email
// with a link to the enquiry in the admin and reply-to set to the visitor.
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { after } from "next/server";
import { enquiryEmail } from "@/lib/email/enquiry";
import { sendEmail } from "@/lib/email/send";
import { contactInput, ENQUIRY_COLUMNS, fieldErrors, mapEnquiry, quoteInput, type EnquiryState } from "@/lib/enquiries/schema";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyTurnstile } from "@/lib/turnstile";

const WINDOW_MINUTES = 10;
const MAX_PER_WINDOW = 5;
const GENERIC = "Something went wrong and your message wasn't sent. Please try again, or call or WhatsApp us.";

type Admin = ReturnType<typeof createAdminClient>;

const idempotencyKey = z.uuid();

/** The form fill's key, or null when missing/malformed (then the submission is simply not deduplicated). */
const keyOf = (form: FormData) => {
  const k = idempotencyKey.safeParse(form.get("idempotencyKey"));
  return k.success ? k.data : null;
};

/** Already stored under this key? Then answer "sent" again without storing or emailing twice. */
async function alreadyStored(db: Admin, key: string | null) {
  if (!key) return false;
  const { data } = await db.from("enquiries").select("id").eq("idempotency_key", key).maybeSingle();
  return Boolean(data);
}

/** Insert, treating a unique-key clash (two identical submits racing) as already stored. */
async function insertOnce(db: Admin, row: Record<string, unknown>) {
  const { data, error } = await db.from("enquiries").insert(row).select(ENQUIRY_COLUMNS).single();
  if (error?.code === "23505") return { duplicate: true as const };
  return { duplicate: false as const, data, error };
}

async function guard(form: FormData): Promise<{ ok: true; ipHash: string; meta: { source_path: string | null; user_agent: string | null } } | { ok: false; state: EnquiryState }> {
  // Honeypot: a field people never see. Bots that fill it get a quiet "thanks" and nothing is stored.
  if (String(form.get("website") ?? "").trim()) return { ok: false, state: { ok: true, name: "there" } };

  const ip = await clientIp();
  const key = process.env.SUPABASE_SECRET_KEY ?? "";
  const ipHash = createHmac("sha256", key).update(ip).digest("hex").slice(0, 40);

  if (!(await verifyTurnstile(String(form.get("cf-turnstile-response") ?? "") || null, ip))) {
    return { ok: false, state: { ok: false, error: "We couldn't confirm you're not a bot. Please wait for the check to finish, then send again." } };
  }
  if (!(await rateLimit("enquiry", ip, MAX_PER_WINDOW, WINDOW_MINUTES * 60))) {
    return { ok: false, state: { ok: false, error: "Too many messages from this connection. Please try again in a few minutes, or call us." } };
  }

  const h = await headers();
  let source: string | null = null;
  try {
    source = new URL(h.get("referer") ?? "").pathname.slice(0, 500) || null;
  } catch {
    source = null;
  }
  return { ok: true, ipHash, meta: { source_path: source, user_agent: h.get("user-agent")?.slice(0, 500) ?? null } };
}

async function tooMany(db: Admin, ipHash: string) {
  const since = new Date(Date.now() - WINDOW_MINUTES * 60_000).toISOString();
  const { count } = await db.from("enquiries").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since);
  return (count ?? 0) >= MAX_PER_WINDOW;
}

/** Email every active admin about a stored enquiry, after the visitor has their answer. */
function notifyAdmins(db: Admin, row: Record<string, unknown>) {
  after(async () => {
    const enquiry = mapEnquiry(row);
    const { data: admins, error } = await db.rpc("admin_notification_emails");
    if (error || !admins?.length) {
      console.error("[enquiries] no admin recipients for notification", error?.message ?? "none found");
      return;
    }
    const to = [...new Set((admins as { email: string }[]).map((a) => a.email).filter(Boolean))];
    const { subject, html, text } = enquiryEmail(enquiry);
    const sent = await sendEmail({ to, subject, html, text, replyTo: enquiry.email });
    if (!sent.ok) {
      console.error("[enquiries] notification email failed:", sent.error);
      return;
    }
    await db.from("enquiries").update({ notified_at: new Date().toISOString() }).eq("id", enquiry.id);
  });
}

export async function submitContact(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const parsed = contactInput.safeParse({
    name: form.get("name") ?? "",
    email: form.get("email") ?? "",
    phone: form.get("phone") ?? "",
    message: form.get("message") ?? "",
  });
  if (!parsed.success) return { ok: false, fields: fieldErrors(parsed.error) };

  const v = parsed.data;
  const key = keyOf(form);
  const first = v.name.split(/\s+/)[0];
  try {
    const db = createAdminClient();
    // A retry of a message that already went through: same answer, nothing new stored or sent.
    if (await alreadyStored(db, key)) return { ok: true, name: first };

    const g = await guard(form);
    if (!g.ok) return g.state;
    if (await tooMany(db, g.ipHash)) return { ok: false, error: "Too many messages from this connection. Please try again in a few minutes, or call us." };

    const res = await insertOnce(db, { kind: "contact", name: v.name, email: v.email, phone: v.phone, message: v.message, idempotency_key: key, ip_hash: g.ipHash, ...g.meta });
    if (res.duplicate) return { ok: true, name: first };
    const { data, error } = res;
    if (error || !data) {
      console.error("[enquiries] contact insert failed:", error?.message);
      return { ok: false, error: GENERIC };
    }
    notifyAdmins(db, data);
    return { ok: true, name: first };
  } catch (e) {
    console.error("[enquiries] contact failed:", e instanceof Error ? e.message : e);
    return { ok: false, error: GENERIC };
  }
}

export async function submitQuote(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const parsed = quoteInput.safeParse({
    name: form.get("name") ?? "",
    email: form.get("email") ?? "",
    phone: form.get("phone") ?? "",
    company: form.get("company") ?? "",
    productSlug: form.get("productSlug") ?? "",
    quantity: form.get("quantity") ?? "",
    location: form.get("location") ?? "",
    timeline: form.get("timeline") ?? "",
    contactMethod: form.get("contactMethod") ?? "",
    message: form.get("message") ?? "",
  });
  if (!parsed.success) return { ok: false, fields: fieldErrors(parsed.error) };

  const v = parsed.data;
  const key = keyOf(form);
  const first = v.name.split(/\s+/)[0];
  try {
    const db = createAdminClient();
    if (await alreadyStored(db, key)) return { ok: true, name: first };

    const g = await guard(form);
    if (!g.ok) return g.state;
    if (await tooMany(db, g.ipHash)) return { ok: false, error: "Too many requests from this connection. Please try again in a few minutes, or call us." };
    // Only published products can be quoted; the name is snapshotted from the database, not taken from the form.
    const { data: product } = await db.from("products").select("id, name, slug").eq("slug", v.productSlug).eq("status", "published").maybeSingle();
    if (!product) return { ok: false, error: "This product is no longer available. Please contact us instead." };

    const res = await insertOnce(db, {
        kind: "quote",
        name: v.name,
        email: v.email,
        phone: v.phone,
        company: v.company,
        message: v.message,
        product_id: product.id,
        product_name: product.name,
        product_slug: product.slug,
        details: { quantity: v.quantity, location: v.location, timeline: v.timeline, contactMethod: v.contactMethod },
        idempotency_key: key,
        ip_hash: g.ipHash,
        ...g.meta,
      });
    if (res.duplicate) return { ok: true, name: first };
    const { data, error } = res;
    if (error || !data) {
      console.error("[enquiries] quote insert failed:", error?.message);
      return { ok: false, error: GENERIC };
    }
    notifyAdmins(db, data);
    return { ok: true, name: first };
  } catch (e) {
    console.error("[enquiries] quote failed:", e instanceof Error ? e.message : e);
    return { ok: false, error: GENERIC };
  }
}
