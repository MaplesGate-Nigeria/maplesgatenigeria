"use client";

// Contact form: front-end DUMMY (owner decision, 2026-11-20). It mirrors the live form's four required fields
// (name, email, telephone, comment) shown as placeholders like the concept (labels kept for screen readers),
// validates in the browser, and on submit shows an honest "preview" notice with
// the real phone/WhatsApp route. NOTHING IS SENT OR STORED.
// TODO(backend): replace onSubmit with a POST to a Payload form-builder submission (Forms / FormSubmissions), a
// Resend notification to the team, Cloudflare Turnstile and Upstash rate limiting. See docs/DECISIONS.md and the
// project memory note "contact-form-dummy".
import { useState, type FormEvent } from "react";
import { contactPage } from "@/content/contact";
import { site } from "@/content/site";

const field =
  "peer block w-full border-0 border-b-[1.5px] border-white/40 bg-transparent px-0 pb-2.5 pt-1 text-[16px] text-white placeholder:text-navy-200 focus:border-signal focus:outline-none user-invalid:border-signal";

export function ContactForm() {
  const f = contactPage.form;
  const [sent, setSent] = useState<string | null>(null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const name = String(new FormData(form).get("name") ?? "").trim();
    setSent(name || "there");
    form.reset();
  };

  return (
    <div className="tex-grain bg-navy-950 p-8 text-white md:p-12">
      <p className="text-center font-mono text-[13px] font-medium uppercase tracking-[0.14em] text-navy-200">{f.eyebrow}</p>
      <h3 className="mx-auto mt-3 max-w-[18ch] text-center text-h3 font-black leading-tight">{f.title}</h3>
      <span aria-hidden className="mx-auto mt-5 block h-[3px] w-16 bg-signal" />

      {sent ? (
        <div role="status" className="mt-10 border-l-[3px] border-signal bg-white/5 p-6">
          <p className="text-[18px] font-bold">Thanks, {sent}.</p>
          <p className="mt-2 text-[15px] leading-relaxed text-navy-100">
            This form is a preview and doesn&apos;t send messages yet. Please call{" "}
            <a href={site.phoneHref} className="font-semibold text-white underline underline-offset-4">{site.phone}</a> or{" "}
            <a href={site.whatsappHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-white underline underline-offset-4">
              message us on WhatsApp
            </a>
            .
          </p>
          <button type="button" onClick={() => setSent(null)} className="mt-4 text-[14px] font-semibold text-navy-200 underline underline-offset-4 hover:text-white">
            Write another message
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={onSubmit} className="mt-10 space-y-7">
          <label className="block">
            <span className="sr-only">{f.fields.name}</span>
            <input name="name" placeholder={f.fields.name} required maxLength={400} autoComplete="name" className={field} />
          </label>
          <label className="block">
            <span className="sr-only">{f.fields.email}</span>
            <input name="email" placeholder={f.fields.email} type="email" required maxLength={400} autoComplete="email" className={field} />
          </label>
          <label className="block">
            <span className="sr-only">{f.fields.phone}</span>
            <input name="phone" placeholder={f.fields.phone} type="tel" required maxLength={400} autoComplete="tel" inputMode="tel" className={field} />
          </label>
          <label className="block">
            <span className="sr-only">{f.fields.message}</span>
            <textarea name="message" placeholder={f.fields.message} required maxLength={2000} rows={4} className={`${field} resize-y`} />
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-3 rounded-xs bg-signal px-6 py-4 text-[19px] font-bold leading-none text-white transition-colors hover:bg-signal-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {f.submit}
          </button>
        </form>
      )}
    </div>
  );
}
