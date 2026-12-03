"use client";

// Staff sign-in: email + password (or Google) on Supabase Auth. After the password step, the action sends staff to
// TOTP verification (or first-time set-up) before /admin.
// Cloudflare Turnstile guards the password step (verified in the signIn action). Submitted through a transition so
// the email stays filled in after an error, and the widget is remounted for a fresh single-use token each attempt.
import Link from "next/link";
import { useActionState, useId, useState, useTransition, type FormEvent } from "react";
import { signIn, signInWithGoogle, type FormState } from "@/app/(auth)/actions";
import { Turnstile } from "@/components/site/Turnstile";
import { fieldInput, fieldLabel, Notice, primaryButton, softButton } from "./auth-ui";

export function LoginForm({ next, initialError }: { next?: string; initialError?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, initialError ? { error: initialError } : null);
  const [googleState, setGoogleState] = useState<FormState>(null);
  const [googlePending, startGoogle] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const [, startSignIn] = useTransition();
  const [attempt, setAttempt] = useState(0);
  const id = useId();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setAttempt((n) => n + 1);
    startSignIn(() => action(data));
  };
  const error = googleState?.error ?? state?.error;

  return (
    <div>
      {error && <Notice tone="error">{error}</Notice>}

      <form onSubmit={onSubmit} className="space-y-5">
        <input type="hidden" name="next" value={next ?? ""} />
        <div>
          <label htmlFor={`${id}-email`} className={fieldLabel}>Email</label>
          <input id={`${id}-email`} name="email" type="email" required autoComplete="username" placeholder="(the email your invite was sent to)" className={fieldInput} />
        </div>
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor={`${id}-password`} className={fieldLabel}>Password</label>
            <Link href="/forgot-password" className="text-[14px] font-semibold text-navy-900 underline decoration-navy-900/40 underline-offset-4 hover:decoration-signal">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id={`${id}-password`}
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="(your staff password)"
              className={`${fieldInput} pr-20`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-pressed={showPassword}
              aria-controls={`${id}-password`}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xs px-2 py-1 font-mono text-[12px] font-medium uppercase tracking-[0.1em] text-navy-600 hover:text-navy-900"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
        <Turnstile key={attempt} action="admin-login" />
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-4" aria-hidden>
        <span className="h-px flex-1 bg-navy-300" />
        <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-navy-700">or</span>
        <span className="h-px flex-1 bg-navy-300" />
      </div>

      <button
        type="button"
        disabled={googlePending}
        onClick={() => startGoogle(async () => setGoogleState(await signInWithGoogle()))}
        className={softButton}
      >
        <GoogleMark />
        Continue with Google
      </button>
    </div>
  );
}

/** Google's "G", in its own brand colours (required by Google's sign-in branding rules). */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
