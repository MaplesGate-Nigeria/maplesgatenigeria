"use server";

// Staff user management (admins only): invite, re-send a set-password link, change role, suspend / reactivate,
// reset two-step sign-in, delete. Every action re-checks the caller with the DAL, then uses the service-role client
// for the Auth admin API. Guards (enforced here, not just hidden in the UI):
//   - an admin can't change, suspend, reset or delete their own account from this screen;
//   - the last active admin can't be demoted, suspended or deleted (the admin would be locked out).
// Role lives on profiles.role (what RLS and the DAL read, so changes apply on the next request) and is mirrored to
// app_metadata.role (what the sign-in step reads).
// Invite links: generateLink creates a one-time token_hash; we build our own /auth/confirm link and email it with
// Resend. If the email can't be sent, the admin gets the link once to pass on privately.
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/dal";
import { STAFF_ROLES, type StaffRole } from "@/lib/auth/roles";
import { sendEmail } from "@/lib/email/send";
import { staffInviteEmail } from "@/lib/email/staff-invite";
import { rateLimit } from "@/lib/ratelimit";
import { siteUrl } from "@/lib/site-url";
import { createAdminClient } from "@/lib/supabase/admin";

export type UserActionState = { error?: string; fieldErrors?: Record<string, string>; message?: string; link?: string } | null;

const ADMIN_ONLY: StaffRole[] = ["admin"];
const roleSchema = z.enum(STAFF_ROLES, "Choose Admin or Editor.");
const idSchema = z.uuid("Unknown user.");

async function requireAdmin() {
  return requireStaff(ADMIN_ONLY);
}

/** True when at least one other active admin would remain if `userId` stopped being an active admin. */
async function anotherAdminRemains(userId: string) {
  const db = createAdminClient();
  const { count } = await db.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin").eq("is_active", true).neq("id", userId);
  return (count ?? 0) > 0;
}

function confirmLink(tokenHash: string, type: "invite" | "recovery") {
  return siteUrl(`/auth/confirm?token_hash=${encodeURIComponent(tokenHash)}&type=${type}&next=/update-password`);
}

async function deliver(opts: { email: string; name: string; role: string; link: string; kind: "invite" | "reset"; invitedBy: string }) {
  const mail = staffInviteEmail(opts);
  return sendEmail({ to: opts.email, ...mail });
}

// ---------------------------------------------------------------------------------------------------------------

const inviteInput = z.object({
  email: z.email("Enter a valid email address.").max(254).transform((v) => v.trim().toLowerCase()),
  name: z.string().trim().max(80, "Keep the name under 80 characters.").optional().default(""),
  role: roleSchema,
});

export async function inviteStaff(_prev: UserActionState, formData: FormData): Promise<UserActionState> {
  const { user } = await requireAdmin();
  const parsed = inviteInput.safeParse({ email: formData.get("email"), name: formData.get("name") ?? "", role: formData.get("role") });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { error: "Check the highlighted fields.", fieldErrors };
  }
  if (!(await rateLimit("staff-invite", user.id, 20, 3600))) return { error: "Too many invites in the last hour. Try again later." };

  const { email, name, role } = parsed.data;
  const db = createAdminClient();
  const { data, error } = await db.auth.admin.generateLink({ type: "invite", email });
  if (error || !data?.user) {
    if (error && /already|exists|registered/i.test(error.message)) {
      return { fieldErrors: { email: "This email already has an account. Find it in the list to change its role or send a new link." } };
    }
    return { error: "Couldn't create the account. Try again." };
  }

  const id = data.user.id;
  const [meta, prof] = await Promise.all([
    db.auth.admin.updateUserById(id, { app_metadata: { ...data.user.app_metadata, role } }),
    db.from("profiles").upsert({ id, role, is_active: true, ...(name ? { display_name: name } : {}) }).select("id"),
  ]);
  if (meta.error || prof.error) {
    await db.auth.admin.deleteUser(id); // don't leave a half-made account behind
    return { error: "Couldn't set up the account. Nothing was created; try again." };
  }

  const link = confirmLink(data.properties.hashed_token, "invite");
  const sent = await deliver({ email, name, role, link, kind: "invite", invitedBy: user.displayName });
  refresh();
  if (sent.ok) return { message: `Invite sent to ${email}. The link expires in one hour.` };
  return {
    message: `Account created for ${email}, but the email couldn't be sent (${sent.error}). Send them this one-time link privately. It expires in one hour.`,
    link,
  };
}

// ---------------------------------------------------------------------------------------------------------------

export async function resendLink(_prev: UserActionState, formData: FormData): Promise<UserActionState> {
  const { user } = await requireAdmin();
  const id = idSchema.safeParse(formData.get("id"));
  if (!id.success) return { error: "Unknown user." };
  if (!(await rateLimit("staff-link", `${user.id}:${id.data}`, 5, 3600))) return { error: "Too many links for this person in the last hour." };

  const db = createAdminClient();
  const { data: target } = await db.auth.admin.getUserById(id.data);
  const email = target.user?.email;
  if (!target.user || !email) return { error: "That user no longer exists." };

  // Never signed in: a fresh invite. Otherwise a password-reset (recovery) link.
  const fresh = !target.user.last_sign_in_at;
  let type: "invite" | "recovery" = fresh ? "invite" : "recovery";
  let res = await db.auth.admin.generateLink({ type, email });
  if (res.error && type === "invite") {
    type = "recovery";
    res = await db.auth.admin.generateLink({ type, email });
  }
  if (res.error || !res.data?.properties) return { error: "Couldn't create a link. Try again." };

  const { data: profile } = await db.from("profiles").select("display_name, role").eq("id", id.data).maybeSingle();
  const link = confirmLink(res.data.properties.hashed_token, type);
  const sent = await deliver({ email, name: profile?.display_name ?? "", role: profile?.role ?? "editor", link, kind: fresh ? "invite" : "reset", invitedBy: user.displayName });
  if (sent.ok) return { message: `A new link is on its way to ${email}. It expires in one hour.` };
  return { message: `The email couldn't be sent (${sent.error}). Send this one-time link privately. It expires in one hour.`, link };
}

// ---------------------------------------------------------------------------------------------------------------

export async function changeRole(_prev: UserActionState, formData: FormData): Promise<UserActionState> {
  const { user } = await requireAdmin();
  const id = idSchema.safeParse(formData.get("id"));
  const role = roleSchema.safeParse(formData.get("role"));
  if (!id.success || !role.success) return { error: "Choose Admin or Editor." };
  if (id.data === user.id) return { error: "You can't change your own role. Ask another admin." };

  const db = createAdminClient();
  const { data: current } = await db.from("profiles").select("role").eq("id", id.data).maybeSingle();
  if (!current) return { error: "That user no longer exists." };
  if (current.role === role.data) return { message: "No change: that's already their role." };
  if (current.role === "admin" && !(await anotherAdminRemains(id.data))) return { error: "They're the only active admin. Make someone else an admin first." };

  const { data: target } = await db.auth.admin.getUserById(id.data);
  const [prof, meta] = await Promise.all([
    db.from("profiles").update({ role: role.data }).eq("id", id.data).select("id"),
    db.auth.admin.updateUserById(id.data, { app_metadata: { ...(target.user?.app_metadata ?? {}), role: role.data } }),
  ]);
  if (prof.error || !prof.data?.length || meta.error) return { error: "Couldn't change the role. Try again." };
  refresh();
  return { message: `Role changed to ${role.data === "admin" ? "Admin" : "Editor"}. It applies on their next page load.` };
}

// ---------------------------------------------------------------------------------------------------------------

export async function setActive(formData: FormData) {
  const { user } = await requireAdmin();
  const id = idSchema.parse(formData.get("id"));
  const active = formData.get("active") === "true";
  if (id === user.id) redirect(`/admin/users/${id}?error=self`);

  const db = createAdminClient();
  const { data: current } = await db.from("profiles").select("role").eq("id", id).maybeSingle();
  if (!current) redirect("/admin/users");
  if (!active && current.role === "admin" && !(await anotherAdminRemains(id))) redirect(`/admin/users/${id}?error=last-admin`);

  const { error } = await db.from("profiles").update({ is_active: active }).eq("id", id);
  if (error) redirect(`/admin/users/${id}?error=failed`);
  redirect(`/admin/users/${id}?done=${active ? "reactivated" : "suspended"}`);
}

export async function resetTwoStep(formData: FormData) {
  const { user } = await requireAdmin();
  const id = idSchema.parse(formData.get("id"));
  if (id === user.id) redirect(`/admin/users/${id}?error=self`);

  const db = createAdminClient();
  const { data, error } = await db.auth.admin.mfa.listFactors({ userId: id });
  if (error) redirect(`/admin/users/${id}?error=failed`);
  for (const f of data?.factors ?? []) {
    const { error: e } = await db.auth.admin.mfa.deleteFactor({ userId: id, id: f.id });
    if (e) redirect(`/admin/users/${id}?error=failed`);
  }
  redirect(`/admin/users/${id}?done=two-step`);
}

export async function deleteStaff(formData: FormData) {
  const { user } = await requireAdmin();
  const id = idSchema.parse(formData.get("id"));
  if (id === user.id) redirect(`/admin/users/${id}?error=self`);

  const db = createAdminClient();
  const { data: current } = await db.from("profiles").select("role").eq("id", id).maybeSingle();
  if (current?.role === "admin" && !(await anotherAdminRemains(id))) redirect(`/admin/users/${id}?error=last-admin`);

  // Their profile goes with the account (on delete cascade); products they edited keep their content.
  const { error } = await db.auth.admin.deleteUser(id);
  if (error) redirect(`/admin/users/${id}?error=failed`);
  redirect("/admin/users?deleted=1");
}
