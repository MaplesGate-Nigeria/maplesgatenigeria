"use server";

// Staff auth steps on Supabase Auth: password or Google sign-in → TOTP (AAL2) → /admin.
// Every step is rate-limited (Upstash, no-op while unconfigured) and gives generic errors that don't reveal which
// emails have accounts.
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireSignedInStaff } from "@/lib/auth/dal";
import { isStaffRole } from "@/lib/auth/roles";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { verifyTurnstile } from "@/lib/turnstile";
import { safeNext, siteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string } | null;

const TOO_MANY = "Too many attempts. Wait a few minutes, then try again.";

// ---------------------------------------------------------------------------------------------------------------
// Sign in
// ---------------------------------------------------------------------------------------------------------------
// Cloudflare Turnstile on the password sign-in and the reset request (owner, 2026-12-03). The widget adds this field.
const BOT_CHECK = "We couldn't confirm you're not a bot. Wait for the security check to finish, then try again.";
const turnstileToken = (formData: FormData) => String(formData.get("cf-turnstile-response") ?? "") || null;

const credentials = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(200),
});

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: "Enter your email and password." };
  const { email, password } = parsed.data;

  const ip = await clientIp();
  if (!(await rateLimit("signin-ip", ip, 20, 600)) || !(await rateLimit("signin-email", email, 8, 600))) return { error: TOO_MANY };
  if (!(await verifyTurnstile(turnstileToken(formData), ip))) return { error: BOT_CHECK };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    if (error?.code === "email_not_confirmed") return { error: "Accept your invite email first, then sign in." };
    return { error: "That email and password don't match a staff account." };
  }
  if (!isStaffRole(data.user.app_metadata?.role)) {
    await supabase.auth.signOut();
    return { error: "This account doesn't have admin access. Ask an administrator for an invite." };
  }

  const next = safeNext(formData.get("next"));
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const hasTotp = (factors?.totp ?? []).some((f) => f.status === "verified");
  redirect(hasTotp ? `/mfa/verify?next=${encodeURIComponent(next)}` : "/mfa/setup");
}

export async function signInWithGoogle(): Promise<FormState> {
  if (!(await rateLimit("google-ip", await clientIp(), 20, 600))) return { error: TOO_MANY };
  // Supabase lists enabled providers publicly; check first so a disabled provider gives a clear message here
  // rather than a raw JSON error page.
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
      cache: "no-store",
    });
    const settings = (await res.json()) as { external?: Record<string, boolean> };
    if (!settings.external?.google) return { error: "Google sign-in isn't switched on yet. Use your email and password." };
  } catch {
    return { error: "Couldn't reach the sign-in service. Try again." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: siteUrl("/auth/callback?next=/admin") },
  });
  if (error || !data.url) return { error: "Couldn't start Google sign-in. Try again." };
  redirect(data.url);
}

// ---------------------------------------------------------------------------------------------------------------
// Password reset + new password
// ---------------------------------------------------------------------------------------------------------------
export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = z.email().max(254).safeParse(formData.get("email"));
  if (!email.success) return { error: "Enter the email address on your staff account." };

  const ip = await clientIp();
  if (!(await rateLimit("reset-ip", ip, 10, 3600)) || !(await rateLimit("reset-email", email.data, 3, 3600))) return { error: TOO_MANY };
  if (!(await verifyTurnstile(turnstileToken(formData), ip))) return { error: BOT_CHECK };

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email.data, { redirectTo: siteUrl("/auth/callback?next=/update-password") });
  // Same answer whether or not the account exists.
  return { message: "If that email belongs to a staff account, a reset link is on its way. It works once and expires within an hour." };
}

const newPassword = z
  .object({
    name: z.string().trim().min(1, "Enter the name you'd like to be called.").max(80, "Keep your name under 80 characters."),
    password: z.string().min(10, "Use at least 10 characters.").max(200),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The two passwords don't match." });

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, claims } = await requireSignedInStaff();
  const parsed = newPassword.safeParse({ name: formData.get("name"), password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the password." };
  if (!(await rateLimit("set-password", claims.sub, 10, 600))) return { error: TOO_MANY };

  // Staff who already have an authenticator must confirm a code before changing the password.
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") redirect("/mfa/verify?next=/update-password");

  // Preferred name: own row, display_name column only (RLS + column grant).
  const { error: nameError } = await supabase.from("profiles").update({ display_name: parsed.data.name }).eq("id", claims.sub).select("id");
  if (nameError) return { error: "Couldn't save your name. Try again." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "same_password") return { error: "Choose a password you haven't used here before." };
    if (error.code === "weak_password") return { error: "That password is too easy to guess. Try a longer one." };
    return { error: "Couldn't save the password. Try again." };
  }
  redirect(aal?.nextLevel === "aal2" ? "/admin" : "/mfa/setup");
}

// ---------------------------------------------------------------------------------------------------------------
// TOTP two-factor
// ---------------------------------------------------------------------------------------------------------------
export type EnrollResult = { factorId: string; qr: string; secret: string } | { error: string };

export async function enrollTotp(): Promise<EnrollResult> {
  const { supabase, claims } = await requireSignedInStaff();
  if (!(await rateLimit("mfa-enroll", claims.sub, 10, 600))) return { error: TOO_MANY };
  const { data: factors } = await supabase.auth.mfa.listFactors();
  if ((factors?.totp ?? []).some((f) => f.status === "verified")) redirect("/mfa/verify");

  // Clear half-finished set-ups so a fresh QR code can be issued.
  for (const f of factors?.all ?? []) {
    if (f.factor_type === "totp" && f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id });
  }
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "Authenticator app", issuer: "Maplesgate Admin" });
  if (error || !data) return { error: "Couldn't start the set-up. Refresh the page and try again." };
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

const codeForm = z.object({
  factorId: z.uuid(),
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code from your app."),
});

export async function verifyTotp(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, claims } = await requireSignedInStaff();
  const parsed = codeForm.safeParse({ factorId: formData.get("factorId"), code: String(formData.get("code") ?? "").replace(/\s/g, "") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Enter the 6-digit code from your app." };

  if (!(await rateLimit("mfa", claims.sub, 10, 600))) return { error: TOO_MANY };

  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: parsed.data.factorId, code: parsed.data.code });
  if (error) return { error: "That code didn't match. Codes change every 30 seconds, so check your app and try again." };
  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
