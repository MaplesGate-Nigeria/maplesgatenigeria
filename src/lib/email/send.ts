// Transactional email through Resend's REST API (no SDK). Server-only. Reads RESEND_API_KEY and EMAIL_FROM.
// Returns a result instead of throwing, so callers can fall back (e.g. show a one-time link to the admin).
import "server-only";

export type SendResult = { ok: true; id: string } | { ok: false; error: string };

export async function sendEmail(msg: { to: string | string[]; subject: string; html: string; text: string; replyTo?: string }): Promise<SendResult> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return { ok: false, error: "Email isn't configured (RESEND_API_KEY / EMAIL_FROM)." };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: Array.isArray(msg.to) ? msg.to : [msg.to], subject: msg.subject, html: msg.html, text: msg.text, ...(msg.replyTo ? { reply_to: msg.replyTo } : {}) }),
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok || !body.id) return { ok: false, error: body.message || `Resend answered ${res.status}.` };
    return { ok: true, id: body.id };
  } catch {
    return { ok: false, error: "Couldn't reach the email service." };
  }
}
