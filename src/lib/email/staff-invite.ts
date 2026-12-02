// Branded staff email: invite / set-password link. Table layout with inline styles for email clients.
// Brand: paper background, white card, navy ink, signal-red button with a white 19px bold label (CLAUDE.md → Colour).
import "server-only";
import { siteUrl } from "@/lib/site-url";

const NAVY = "#092357";
const INK = "#0b1733";
const MUTED = "#3a5a9b";
const PAPER = "#f7f4ee";
const RED = "#FF3131";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function staffInviteEmail({ name, role, link, kind, invitedBy }: {
  name: string;
  role: string;
  link: string;
  kind: "invite" | "reset";
  invitedBy: string;
}) {
  const subject = kind === "invite" ? "You're invited to the Maplesgate admin" : "Set your Maplesgate admin password";
  const lead =
    kind === "invite"
      ? `${invitedBy} has added you to the Maplesgate website admin as ${role === "admin" ? "an Admin" : "an Editor"}.`
      : `${invitedBy} has sent you a link to set a new password for the Maplesgate website admin.`;
  const steps = "Open the link, choose a password, then set up two-step sign-in with an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password or similar).";
  const greeting = name ? `Hello ${name},` : "Hello,";
  const logo = siteUrl("/brand/logo.png");

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${PAPER};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};">
<tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
    <tr><td style="padding:0 4px 20px;"><img src="${logo}" alt="Maplesgate Nigeria" width="180" style="display:block;width:180px;height:auto;border:0;"></td></tr>
    <tr><td style="background:#ffffff;border-radius:16px;border-top:4px solid ${RED};padding:36px 32px;font-family:Chivo,Arial,Helvetica,sans-serif;color:${INK};">
      <p style="margin:0 0 16px;font-size:16px;line-height:1.5;">${esc(greeting)}</p>
      <p style="margin:0 0 16px;font-size:16px;line-height:1.5;">${esc(lead)}</p>
      <p style="margin:0 0 28px;font-size:15px;line-height:1.6;color:${MUTED};">${esc(steps)}</p>
      <table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:12px;background:${RED};">
        <a href="${esc(link)}" style="display:inline-block;padding:16px 28px;font-size:19px;font-weight:700;line-height:1;color:#ffffff;text-decoration:none;border-radius:12px;">${kind === "invite" ? "Accept the invite" : "Set a password"}</a>
      </td></tr></table>
      <p style="margin:28px 0 0;font-size:13px;line-height:1.6;color:${MUTED};">The link works once and expires after one hour. If it has expired, ask an admin to send a new one. If you weren't expecting this email, you can ignore it.</p>
    </td></tr>
    <tr><td style="padding:20px 4px 0;font-family:Chivo,Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:${NAVY};">
      Maplesgate Nigeria · Staff admin · ${esc(siteUrl().replace(/^https?:\/\//, ""))}
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;

  const text = `${greeting}\n\n${lead}\n\n${steps}\n\n${link}\n\nThe link works once and expires after one hour. If you weren't expecting this email, you can ignore it.\n\nMaplesgate Nigeria · Staff admin`;
  return { subject, html, text };
}
