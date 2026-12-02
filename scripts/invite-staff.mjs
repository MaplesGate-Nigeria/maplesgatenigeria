// Invite a staff member (or re-issue a set-password link) without sending email.
//
//   npm run staff:invite -- someone@example.com admin      (staff roles: admin | editor)
//
// Creates the account if it doesn't exist, sets app_metadata.role with the service key, and prints a one-time link
// to /auth/confirm. Open it (or send it to the person privately). It leads to: choose a password → set up two-factor
// → /admin. The admin Users module (/admin/users) does the same from the browser and emails the link; this script
// stays for bootstrapping the first admin. The role is synced to profiles.role by a database trigger.
// Reads NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY and NEXT_PUBLIC_SITE_URL from .env.
import { createClient } from "@supabase/supabase-js";

// The only roles in the present setup (src/lib/auth/roles.ts).
const ROLES = ["admin", "editor"];
const [email, role = "admin"] = process.argv.slice(2);

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !ROLES.includes(role)) {
  console.error("Usage: npm run staff:invite -- <email> [admin|editor]");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
const site = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

let type = "invite";
let { data, error } = await supabase.auth.admin.generateLink({ type, email });
if (error && /already|exists|registered/i.test(error.message)) {
  type = "recovery"; // existing account: issue a set-password link instead
  ({ data, error } = await supabase.auth.admin.generateLink({ type, email }));
}
if (error || !data?.user) {
  console.error("Couldn't create the link:", error?.message ?? "unknown error");
  process.exit(1);
}

const { error: roleError } = await supabase.auth.admin.updateUserById(data.user.id, {
  app_metadata: { ...data.user.app_metadata, role },
});
if (roleError) {
  console.error("Couldn't set the role:", roleError.message);
  process.exit(1);
}

const link = `${site}/auth/confirm?token_hash=${encodeURIComponent(data.properties.hashed_token)}&type=${type}&next=/update-password`;
console.log(`\n${type === "invite" ? "Invited" : "Existing account"}: ${email} (${role})`);
console.log("One-time link (expires; don't share publicly):\n");
console.log(link + "\n");
