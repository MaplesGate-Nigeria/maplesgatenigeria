// Branded staff notification: a new enquiry from the website. Sent to every active admin (owner, 2026-12-03).
// Lists exactly what the visitor sent, with a button to the enquiry in the admin; replying to the email goes to the
// visitor (reply-to). Table layout with inline styles for email clients; paper background, white card, navy ink,
// signal-red button with a white 19px bold label (CLAUDE.md → Colour).
import "server-only";
import { contactMethodLabel, kindLabel, timelineLabel, type Enquiry } from "@/lib/enquiries/schema";
import { siteUrl } from "@/lib/site-url";

const NAVY = "#092357";
const INK = "#0b1733";
const MUTED = "#3a5a9b";
const RULE = "#e3e8f2";
const PAPER = "#f7f4ee";
const RED = "#FF3131";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function enquiryEmail(e: Enquiry) {
  const quote = e.kind === "quote";
  const subject = quote ? `Quote request: ${e.productName ?? "a product"} (${e.name})` : `New message from ${e.name}`;
  const link = siteUrl(`/admin/enquiries/${e.id}`);

  const rows: [string, string][] = [
    ["Type", kindLabel(e.kind)],
    ...(quote && e.productName ? ([["Product", e.productName]] as [string, string][]) : []),
    ...(quote && e.details.quantity ? ([["Quantity", String(e.details.quantity)]] as [string, string][]) : []),
    ...(quote && e.details.location ? ([["Delivery location", e.details.location]] as [string, string][]) : []),
    ...(quote && e.details.timeline ? ([["Timeline", timelineLabel(e.details.timeline)]] as [string, string][]) : []),
    ["Name", e.name],
    ...(e.company ? ([["Company", e.company]] as [string, string][]) : []),
    ["Email", e.email],
    ...(e.phone ? ([["Phone", e.phone]] as [string, string][]) : []),
    ...(quote && e.details.contactMethod ? ([["Preferred contact", contactMethodLabel(e.details.contactMethod)]] as [string, string][]) : []),
  ];

  const table = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 0;border-bottom:1px solid ${RULE};width:38%;vertical-align:top;font-size:13px;color:${MUTED};">${esc(k)}</td>` +
        `<td style="padding:10px 0;border-bottom:1px solid ${RULE};vertical-align:top;font-size:15px;font-weight:600;color:${INK};">${esc(v)}</td></tr>`,
    )
    .join("");
  const message = e.message
    ? `<p style="margin:24px 0 6px;font-size:13px;color:${MUTED};">Message</p><p style="margin:0;font-size:15px;line-height:1.6;color:${INK};white-space:pre-wrap;">${esc(e.message)}</p>`
    : "";

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${PAPER};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
    <tr><td style="padding:0 4px 20px;"><img src="${siteUrl("/brand/logo.png")}" alt="Maplesgate Nigeria" width="180" style="display:block;width:180px;height:auto;border:0;"></td></tr>
    <tr><td style="background:#ffffff;border-radius:16px;border-top:4px solid ${RED};padding:32px;font-family:Chivo,Arial,Helvetica,sans-serif;color:${INK};">
      <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:${MUTED};">${esc(kindLabel(e.kind))} · from the website</p>
      <p style="margin:0 0 20px;font-size:22px;font-weight:800;line-height:1.25;color:${NAVY};">${esc(subject)}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${RULE};">${table}</table>
      ${message}
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:28px;"><tr><td style="border-radius:12px;background:${RED};">
        <a href="${esc(link)}" style="display:inline-block;padding:16px 28px;font-size:19px;font-weight:700;line-height:1;color:#ffffff;text-decoration:none;border-radius:12px;">Open in the admin</a>
      </td></tr></table>
      <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:${MUTED};">Reply to this email to answer ${esc(e.name)} directly. Mark the enquiry as in progress or closed in the admin so the team knows it's handled.</p>
    </td></tr>
    <tr><td style="padding:20px 4px 0;font-family:Chivo,Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:${NAVY};">
      Maplesgate Nigeria · Sent to the site's admins · ${esc(siteUrl().replace(/^https?:\/\//, ""))}
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;

  const text = [
    subject,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    ...(e.message ? ["", "Message:", e.message] : []),
    "",
    `Open in the admin: ${link}`,
    `Reply to this email to answer ${e.name} directly.`,
  ].join("\n");

  return { subject, html, text };
}
