"use client";

// Submit button that asks for confirmation first, in the admin's own modal (owner, 2026-12-03: never the browser's
// generic confirm box). Used for deletes, suspensions and two-step resets. The button opens a native <dialog>
// (focus trap, Esc closes, page inert behind it); "Cancel" closes it, the confirm button submits the surrounding
// form. Destructive actions (danger-styled triggers) get a red confirm button; others get the ink button.
import { useId, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { IconAlert } from "./icons";
import { dangerButton, inkButton, smallButton } from "./ui";

export function ConfirmSubmit({
  message,
  className,
  children,
  title,
  danger,
}: {
  message: string;
  className?: string;
  children: ReactNode;
  /** Heading in the modal; defaults to the button's label as a question. */
  title?: string;
  /** Red confirm button. Defaults to true when the trigger is styled as a destructive action. */
  danger?: boolean;
}) {
  const { pending } = useFormStatus();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const destructive = danger ?? /signal-ink/.test(className ?? "");
  const heading = title ?? (typeof children === "string" ? `${children}?` : "Are you sure?");

  const close = () => dialogRef.current?.close();
  const confirm = () => {
    close();
    triggerRef.current?.form?.requestSubmit();
  };

  return (
    <>
      <button ref={triggerRef} type="button" disabled={pending} className={className} onClick={() => dialogRef.current?.showModal()}>
        {pending ? "Working…" : children}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-desc`}
        onClick={(e) => {
          if (e.target === e.currentTarget) close(); // click on the backdrop
        }}
        className="m-auto w-[min(440px,calc(100vw-2rem))] rounded-xl bg-white p-0 text-left text-navy-900 shadow-[0_24px_60px_-20px_rgb(6_24_56/0.55),inset_0_0_0_1px_rgb(9_35_87/0.08)] backdrop:bg-navy-950/45"
      >
        <div className="flex gap-3.5 p-5">
          <span
            aria-hidden
            className={`flex size-9 shrink-0 items-center justify-center rounded-full ${destructive ? "bg-signal-ink/10 text-signal-ink" : "bg-navy-100 text-navy-900"}`}
          >
            <IconAlert className="size-[18px]" />
          </span>
          <div className="min-w-0 pt-0.5">
            <h2 id={`${id}-title`} className="text-[16px] font-bold leading-snug text-navy-900">
              {heading}
            </h2>
            <p id={`${id}-desc`} className="mt-1.5 text-[14px] leading-relaxed text-navy-700">
              {message}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-2 rounded-b-xl border-t border-navy-100 bg-navy-50/60 px-5 py-3">
          <button type="button" onClick={close} autoFocus className={smallButton}>
            Cancel
          </button>
          <button type="button" onClick={confirm} className={destructive ? dangerButton : inkButton}>
            {children}
          </button>
        </div>
      </dialog>
    </>
  );
}
