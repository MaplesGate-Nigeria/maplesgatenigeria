"use client";

// "Request a quote" on a product page: opens a modal form that collects what the team needs to follow up (owner,
// 2026-12-03): quantity, delivery location, timeline, contact details and the preferred way to be contacted. Sends to
// the submitQuote server action (src/app/(site)/actions.ts): stored as an enquiry in the admin, every admin emailed.
// Built on the native <dialog> (focus trap, Esc to close, inert page behind). Paper surface with navy ink; the
// backdrop is a dim layer, not a navy surface. Honeypot + Turnstile + rate limiting on the server.
// openOnHash: the shop cards' "Enquire" button links to /shop/<slug>#enquire; the instance with this flag opens itself
// on arrival and drops the hash, so a reload or the back button doesn't reopen it.
import { useActionState, useEffect, useId, useRef, useState, useTransition, type FormEvent } from "react";
import { submitQuote } from "@/app/(site)/actions";
import { Turnstile } from "@/components/site/Turnstile";
import { IconArrow } from "@/components/ui/icons";
import { site } from "@/content/site";
import { CONTACT_METHODS, TIMELINES, type EnquiryState } from "@/lib/enquiries/schema";

const label = "block text-[14px] font-semibold text-navy-900";
const input =
  "mt-1.5 block w-full rounded-[10px] bg-paper px-3.5 py-2.5 text-[16px] text-ink shadow-[inset_0_0_0_1.5px_var(--color-navy-300)] placeholder:text-navy-400 focus:shadow-[inset_0_0_0_2px_var(--color-navy-900)] focus:outline-none aria-invalid:shadow-[inset_0_0_0_2px_var(--color-signal-ink)]";
const optional = <span className="font-normal text-navy-600"> (optional)</span>;

export function QuoteRequest({ product, openOnHash = false }: { product: { slug: string; name: string }; openOnHash?: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitQuote, null);
  const [, startTransition] = useTransition();
  const [attempt, setAttempt] = useState(0); // remounts Turnstile: each token works once
  const [session, setSession] = useState(0); // a fresh form each time the modal is reopened after a success
  const [done, setDone] = useState<EnquiryState>(null);
  // Idempotency key for this request: made on the first submit, reused by retries; a new request gets a new key.
  const keyRef = useRef<string | null>(null);
  const sent = state?.ok && state !== done ? state.name : null;
  const fe = state && !state.ok ? (state.fields ?? {}) : {};

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    if (!openOnHash || window.location.hash !== "#enquire") return;
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    document.documentElement.style.overflow = "hidden";
    dialogRef.current?.showModal();
  }, [openOnHash]);

  // Keep the page from scrolling behind the open modal.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const onClose = () => {
      document.documentElement.style.overflow = "";
      // After a successful request, the next open starts a new, empty form.
      if (state?.ok && state !== done) {
        keyRef.current = null;
        setDone(state);
        setSession((n) => n + 1);
      }
    };
    d.addEventListener("close", onClose);
    return () => d.removeEventListener("close", onClose);
  }, [state, done]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    keyRef.current ??= crypto.randomUUID();
    data.set("idempotencyKey", keyRef.current);
    setAttempt((n) => n + 1);
    startTransition(() => action(data));
  };

  const err = (name: string) =>
    fe[name] ? (
      <span id={`${id}-${name}-err`} className="mt-1 block text-[13px] font-medium text-signal-ink">
        {fe[name]}
      </span>
    ) : null;
  const aria = (name: string) => (fe[name] ? { "aria-invalid": true as const, "aria-describedby": `${id}-${name}-err` } : {});

  return (
    <>
      <button
        type="button"
        onClick={() => {
          document.documentElement.style.overflow = "hidden";
          open();
        }}
        className="group inline-flex items-center gap-3 rounded-xs bg-signal px-6 py-4 text-[19px] font-bold leading-none text-white transition-[background-color,transform] duration-150 ease-(--ease-current) hover:bg-signal-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal active:translate-y-px"
      >
        <span>Request a quote</span>
        <IconArrow className="size-5 transition-transform duration-200 ease-(--ease-current) group-hover:translate-x-1 motion-reduce:transition-none" />
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-title`}
        onClick={(e) => {
          if (e.target === e.currentTarget) close(); // click on the backdrop
        }}
        className="m-auto max-h-[calc(100svh-2rem)] w-[min(640px,calc(100vw-2rem))] overflow-y-auto rounded-[22px] bg-paper p-0 text-ink shadow-[0_30px_80px_-30px_rgb(6_24_56/0.6),inset_0_0_0_1.5px_var(--color-navy-900)] backdrop:bg-navy-950/60"
      >
        <div className="relative p-6 md:p-8">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full text-navy-800 transition-colors hover:bg-navy-50 hover:text-navy-950"
          >
            <svg viewBox="0 0 16 16" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="square" className="size-4">
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
            </svg>
          </button>

          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-navy-600">Request a quote</p>
          <h2 id={`${id}-title`} className="mt-2 pr-10 text-[26px] font-black leading-tight text-ink">
            {product.name}
            <span className="text-signal">.</span>
          </h2>

          {sent ? (
            <div role="status" className="mt-6">
              <p className="text-[18px] font-bold text-navy-900">Thanks, {sent}. Your request is with our team.</p>
              <p className="mt-2 text-[15px] leading-relaxed text-navy-700">
                An engineer will look at what you need and get back to you with a quote. For anything urgent, call{" "}
                <a href={site.phoneHref} className="font-semibold text-signal-ink underline underline-offset-4">{site.phone}</a>.
              </p>
              <button type="button" onClick={close} className="mt-6 rounded-xs bg-navy-900 px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-navy-800">
                Close
              </button>
            </div>
          ) : (
            <form key={session} onSubmit={onSubmit} className="mt-6 space-y-5">
              <p className="text-[15px] leading-relaxed text-navy-700">Tell us a little about what you need and we&apos;ll come back with a price.</p>
              <input type="hidden" name="productSlug" value={product.slug} />
              <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>
                  Website <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              <div className="grid gap-5 sm:grid-cols-[120px_1fr]">
                <label className={label}>
                  Quantity
                  <input name="quantity" type="number" inputMode="numeric" min={1} max={100000} step={1} defaultValue={1} required className={input} {...aria("quantity")} />
                  {err("quantity")}
                </label>
                <label className={label}>
                  Delivery location
                  <input name="location" required maxLength={200} placeholder="City and state, e.g. Ikeja, Lagos" autoComplete="address-level2" className={input} {...aria("location")} />
                  {err("location")}
                </label>
              </div>

              <label className={`${label} block`}>
                When do you need it?
                <select name="timeline" required defaultValue="" className={`${input} appearance-none`} {...aria("timeline")}>
                  <option value="" disabled>
                    Choose a timeline
                  </option>
                  {TIMELINES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                {err("timeline")}
              </label>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className={label}>
                  Your name
                  <input name="name" required maxLength={200} autoComplete="name" className={input} {...aria("name")} />
                  {err("name")}
                </label>
                <label className={label}>
                  Company{optional}
                  <input name="company" maxLength={200} autoComplete="organization" className={input} {...aria("company")} />
                  {err("company")}
                </label>
                <label className={label}>
                  Email
                  <input name="email" type="email" required maxLength={320} autoComplete="email" className={input} {...aria("email")} />
                  {err("email")}
                </label>
                <label className={label}>
                  Phone
                  <input name="phone" type="tel" required maxLength={60} autoComplete="tel" inputMode="tel" className={input} {...aria("phone")} />
                  {err("phone")}
                </label>
              </div>

              <fieldset aria-describedby={fe.contactMethod ? `${id}-contactMethod-err` : undefined}>
                <legend className={label}>How should we contact you?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CONTACT_METHODS.map((m, i) => (
                    <label key={m.value} className="cursor-pointer">
                      <input type="radio" name="contactMethod" value={m.value} defaultChecked={i === 0} required className="peer sr-only" />
                      <span className="inline-flex rounded-full px-4 py-2 text-[14px] font-semibold text-navy-800 shadow-[inset_0_0_0_1.5px_var(--color-navy-300)] transition-colors peer-checked:bg-navy-900 peer-checked:text-white peer-checked:shadow-none peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-signal">
                        {m.label}
                      </span>
                    </label>
                  ))}
                </div>
                {err("contactMethod")}
              </fieldset>

              <label className={`${label} block`}>
                Anything else we should know?{optional}
                <textarea name="message" rows={3} maxLength={5000} placeholder="Site conditions, model or capacity you have in mind, budget…" className={`${input} resize-y`} {...aria("message")} />
                {err("message")}
              </label>

              <Turnstile key={attempt} action="quote" />

              {state && !state.ok && state.error && (
                <p role="alert" className="rounded-[10px] px-4 py-3 text-[15px] font-medium text-signal-ink shadow-[inset_0_0_0_1.5px_var(--color-signal-ink)]">
                  {state.error}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
                <button
                  type="submit"
                  disabled={pending}
                  className="group inline-flex items-center gap-3 rounded-xs bg-signal px-6 py-4 text-[19px] font-bold leading-none text-white transition-colors hover:bg-signal-hover disabled:opacity-70"
                >
                  {pending ? "Sending…" : "Send quote request"}
                  {!pending && <IconArrow className="size-5" />}
                </button>
                <p className="text-[13px] text-navy-600">
                  We only use these details to reply to you. See our{" "}
                  <a href="/privacy" target="_blank" className="font-semibold text-signal-ink underline underline-offset-4">Privacy Policy</a>.
                </p>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
