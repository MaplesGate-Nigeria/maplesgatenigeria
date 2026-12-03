"use client";

// Client forms for the sign-in steps after the password: reset request, new password, TOTP set-up and TOTP verify.
import { useActionState, useEffect, useId, useRef, useState, useTransition, type FormEvent } from "react";
import {
  enrollTotp,
  requestPasswordReset,
  updatePassword,
  verifyTotp,
  type EnrollResult,
  type FormState,
} from "@/app/(auth)/actions";
import { Turnstile } from "@/components/site/Turnstile";
import { fieldHint, fieldInput, fieldLabel, Notice, primaryButton } from "./auth-ui";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordReset, null);
  const [, startReset] = useTransition();
  const [attempt, setAttempt] = useState(0); // fresh single-use Turnstile token each attempt
  const id = useId();
  if (state?.message) return <Notice title="Check your inbox.">{state.message}</Notice>;
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setAttempt((n) => n + 1);
    startReset(() => action(data));
  };
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <div>
        <label htmlFor={`${id}-email`} className={fieldLabel}>Email</label>
        <input id={`${id}-email`} name="email" type="email" required autoComplete="username" placeholder="(the email on your staff account)" className={fieldInput} />
      </div>
      <Turnstile key={attempt} action="admin-reset" />
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}

export function UpdatePasswordForm({ email, name }: { email: string; name: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updatePassword, null);
  const id = useId();
  return (
    <form action={action} className="space-y-5">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      {/* lets password managers save the new password against the right account */}
      <input type="email" name="username" value={email} autoComplete="username" readOnly hidden />
      <div>
        <label htmlFor={`${id}-name`} className={fieldLabel}>Preferred name</label>
        <input id={`${id}-name`} name="name" required maxLength={80} autoComplete="nickname" defaultValue={name} placeholder="(what colleagues call you, e.g. Ada)" className={fieldInput} />
        <p className={fieldHint}>(Shown in the admin and in emails you send from it.)</p>
      </div>
      <div>
        <label htmlFor={`${id}-pw`} className={fieldLabel}>New password</label>
        <input id={`${id}-pw`} name="password" type="password" required minLength={10} autoComplete="new-password" placeholder="(at least 10 characters)" className={fieldInput} />
        <p className={fieldHint}>(A short sentence works well, e.g. three or four words you&apos;ll remember.)</p>
      </div>
      <div>
        <label htmlFor={`${id}-confirm`} className={fieldLabel}>Type it again</label>
        <input id={`${id}-confirm`} name="confirm" type="password" required minLength={10} autoComplete="new-password" placeholder="(the same password again)" className={fieldInput} />
      </div>
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Saving…" : "Save and continue"}
      </button>
    </form>
  );
}

function CodeField({ id }: { id: string }) {
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>6-digit code</label>
      <input
        id={id}
        name="code"
        required
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="\d{6}"
        maxLength={6}
        placeholder="000000"
        aria-describedby={`${id}-hint`}
        className={`${fieldInput} font-mono text-[22px] tracking-[0.4em]`}
      />
      <p id={`${id}-hint`} className={fieldHint}>(the 6 digits shown for Maplesgate Admin in your authenticator app; they change every 30 seconds)</p>
    </div>
  );
}

/** Supabase returns `data:image/svg+xml;utf-8,<svg …>` with the SVG unescaped; re-encode it so characters like `#`
 * can't cut the URL short. */
function qrSrc(qr: string) {
  const comma = qr.indexOf(",");
  const svg = qr.slice(comma + 1);
  return svg.trimStart().startsWith("<") ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : qr;
}

export function MfaSetup() {
  const [enrolment, setEnrolment] = useState<EnrollResult | null>(null);
  const [loading, start] = useTransition();
  const [state, action, pending] = useActionState<FormState, FormData>(verifyTotp, null);
  const id = useId();

  // A fresh QR code is issued once the page opens (enrolling is an action, so it never runs during render).
  // The ref stops React's dev double-effect from enrolling twice.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    start(async () => setEnrolment(await enrollTotp()));
  }, []);

  if (!enrolment || loading) return <p className="text-[15px] text-navy-700">Preparing your QR code…</p>;
  if ("error" in enrolment) return <Notice tone="error">{enrolment.error}</Notice>;

  return (
    <div className="space-y-6">
      <ol className="space-y-2 text-[15px] leading-relaxed text-navy-700">
        <li><span className="font-mono font-bold text-navy-900">01</span> Open an authenticator app (Google Authenticator, Microsoft Authenticator, 1Password or similar).</li>
        <li><span className="font-mono font-bold text-navy-900">02</span> Scan this code, or type the key below.</li>
        <li><span className="font-mono font-bold text-navy-900">03</span> Enter the 6-digit code the app shows.</li>
      </ol>
      <div className="flex justify-center rounded-[18px] bg-white p-4 shadow-[inset_0_2px_0_rgb(255_255_255/1),6px_8px_18px_-8px_rgb(6_24_56/0.35)]">
        {/* next/image refuses SVG data URLs; this QR is generated by Supabase for this session only, so a plain img is right */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qrSrc(enrolment.qr)} alt="QR code for your authenticator app" width={196} height={196} />
      </div>
      <details className="text-[14px] text-navy-700">
        <summary className="cursor-pointer font-medium text-navy-900">Can’t scan it? Show the key</summary>
        <p className="mt-2 break-all rounded-[12px] bg-paper/90 p-3 font-mono text-[14px] tracking-wider text-ink shadow-[inset_2px_2px_5px_rgb(9_35_87/0.12)]">{enrolment.secret}</p>
      </details>
      <form action={action} className="space-y-5">
        {state?.error && <Notice tone="error">{state.error}</Notice>}
        <input type="hidden" name="factorId" value={enrolment.factorId} />
        <input type="hidden" name="next" value="/admin" />
        <CodeField id={`${id}-code`} />
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Checking…" : "Turn on two-factor"}
        </button>
      </form>
    </div>
  );
}

export function MfaVerifyForm({ factorId, next }: { factorId: string; next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(verifyTotp, null);
  const id = useId();
  return (
    <form action={action} className="space-y-5">
      {state?.error && <Notice tone="error">{state.error}</Notice>}
      <input type="hidden" name="factorId" value={factorId} />
      <input type="hidden" name="next" value={next} />
      <CodeField id={`${id}-code`} />
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Checking…" : "Verify"}
      </button>
    </form>
  );
}
