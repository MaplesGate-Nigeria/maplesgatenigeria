"use client";

// Contact form: the live site's four required fields (name, email, telephone, comment) as placeholders like the
// concept (labels kept for screen readers). Sends to the submitContact server action (src/app/(site)/actions.ts):
// stored as an enquiry in the admin, every admin is emailed (owner, 2026-12-03). Protected by a honeypot field,
// Cloudflare Turnstile and rate limiting. Browser validation first, then the server's field errors.
import Link from "next/link";
import { useActionState, useRef, useState, useTransition, type FormEvent } from "react";
import { submitContact } from "@/app/(site)/actions";
import { Turnstile } from "@/components/site/Turnstile";
import { contactPage } from "@/content/contact";
import { site } from "@/content/site";
import type { EnquiryState } from "@/lib/enquiries/schema";

const field =
  "peer block w-full border-0 border-b-[1.5px] border-white/40 bg-transparent px-0 pb-2.5 pt-1 text-[16px] text-white placeholder:text-navy-200 focus:border-signal focus:outline-none user-invalid:border-signal aria-invalid:border-signal";

export function ContactForm() {
  const f = contactPage.form;
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitContact, null);
  const [, startTransition] = useTransition();
  const [dismissed, setDismissed] = useState<EnquiryState>(null); // the success message "Write another" closed
  const [attempt, setAttempt] = useState(0); // remounts Turnstile: each token works once
  // Idempotency key for this message: made on the first submit, reused by retries, so a double click or a retry
  // after a dropped connection is stored once. A new message gets a new key.
  const keyRef = useRef<string | null>(null);
  const sent = state?.ok && state !== dismissed ? state.name : null;

  // Submitted through a transition rather than <form action>, so React keeps the fields when the server sends back
  // errors. The browser's own validation runs first (required, type=email).
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    keyRef.current ??= crypto.randomUUID();
    data.set("idempotencyKey", keyRef.current);
    setAttempt((n) => n + 1);
    startTransition(() => action(data));
  };
  const fe = state && !state.ok ? (state.fields ?? {}) : {};
  const err = (name: string) =>
    fe[name] ? (
      <span id={`contact-${name}-err`} className="mt-1.5 block text-[13px] font-medium text-signal">
        {fe[name]}
      </span>
    ) : null;
  const aria = (name: string) => (fe[name] ? { "aria-invalid": true, "aria-describedby": `contact-${name}-err` } : {});

  return (
    <div className="tex-grain bg-navy-950 p-8 text-white md:p-12">
      <p className="text-center font-mono text-[13px] font-medium uppercase tracking-[0.14em] text-navy-200">{f.eyebrow}</p>
      <h3 className="mx-auto mt-3 max-w-[18ch] text-center text-h3 font-black leading-tight">{f.title}</h3>
      <span aria-hidden className="mx-auto mt-5 block h-[3px] w-16 bg-signal" />

      {sent ? (
        <div role="status" className="mt-10 border-l-[3px] border-signal bg-white/5 p-6">
          <p className="text-[18px] font-bold">Thanks, {sent}. Your message is with our team.</p>
          <p className="mt-2 text-[15px] leading-relaxed text-navy-100">
            We&apos;ll get back to you soon. For anything urgent, call{" "}
            <a href={site.phoneHref} className="font-semibold text-white underline underline-offset-4">{site.phone}</a> or{" "}
            <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline underline-offset-4">
              message us on WhatsApp
            </a>
            .
          </p>
          <button type="button" onClick={() => {
              keyRef.current = null;
              setDismissed(state);
            }} className="mt-4 text-[14px] font-semibold text-navy-200 underline underline-offset-4 hover:text-white">
            Write another message
          </button>
        </div>
      ) : (
        <form key={dismissed ? "again" : "first"} onSubmit={onSubmit} className="mt-10 space-y-7">
          {/* Honeypot: hidden from people and screen readers; bots fill it. */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Website <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <label className="block">
            <span className="sr-only">{f.fields.name}</span>
            <input name="name" placeholder={f.fields.name} required maxLength={200} autoComplete="name" className={field} {...aria("name")} />
            {err("name")}
          </label>
          <label className="block">
            <span className="sr-only">{f.fields.email}</span>
            <input name="email" placeholder={f.fields.email} type="email" required maxLength={320} autoComplete="email" className={field} {...aria("email")} />
            {err("email")}
          </label>
          <label className="block">
            <span className="sr-only">{f.fields.phone}</span>
            <input name="phone" placeholder={f.fields.phone} type="tel" required maxLength={60} autoComplete="tel" inputMode="tel" className={field} {...aria("phone")} />
            {err("phone")}
          </label>
          <label className="block">
            <span className="sr-only">{f.fields.message}</span>
            <textarea name="message" placeholder={f.fields.message} required maxLength={5000} rows={4} className={`${field} resize-y`} {...aria("message")} />
            {err("message")}
          </label>

          <Turnstile key={attempt} action="contact" />

          {state && !state.ok && state.error && (
            <p role="alert" className="border-l-[3px] border-signal bg-white/5 px-4 py-3 text-[15px] text-white">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-3 rounded-xs bg-signal px-6 py-4 text-[19px] font-bold leading-none text-white transition-colors hover:bg-signal-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:opacity-70"
          >
            {pending ? "Sending…" : f.submit}
          </button>
          <p className="text-[13px] text-navy-200">
            We use these details to reply to you. See our{" "}
            <Link href="/privacy" className="font-semibold text-white underline underline-offset-4 hover:text-signal">Privacy Policy</Link>.
          </p>
        </form>
      )}
    </div>
  );
}
