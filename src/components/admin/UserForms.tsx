"use client";

// Users module forms: invite, change role, re-send a set-password link. When email can't be delivered, the action
// returns a one-time link, shown once here with a copy button.
import { useActionState, useId, useState, useTransition } from "react";
import { changeRole, inviteStaff, resendLink, type UserActionState } from "@/app/admin/users/actions";
import type { StaffRole } from "@/lib/auth/roles";
import { FieldError, Flash, hint, inkButton, input, label, smallButton } from "./ui";

const ROLE_OPTIONS: { value: StaffRole; label: string; body: string }[] = [
  { value: "editor", label: "Editor", body: "Adds and edits products and categories." },
  { value: "admin", label: "Admin", body: "Everything an editor does, plus shop settings and managing users." },
];

function Result({ state }: { state: UserActionState }) {
  if (!state) return null;
  return (
    <>
      {state.error && <Flash tone="error">{state.error}</Flash>}
      {state.message && <Flash>{state.message}</Flash>}
      {state.link && <OneTimeLink link={state.link} />}
    </>
  );
}

function OneTimeLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  const id = useId();
  return (
    <div className="mb-5 rounded-xl bg-paper p-3 shadow-bevel">
      <label htmlFor={id} className={label}>One-time link (send it privately, e.g. by WhatsApp; don&apos;t post it anywhere public)</label>
      <div className="mt-1.5 flex gap-2">
        <input id={id} readOnly value={link} onFocus={(e) => e.currentTarget.select()} className={`${input} mt-0 font-mono text-[12px]`} />
        <button
          type="button"
          className={smallButton}
          onClick={async () => {
            await navigator.clipboard.writeText(link).catch(() => {});
            setCopied(true);
          }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}

function RoleRadios({ name, defaultValue, disabled }: { name: string; defaultValue: StaffRole; disabled?: boolean }) {
  return (
    <div className="mt-1.5 space-y-2">
      {ROLE_OPTIONS.map((o) => (
        <label
          key={o.value}
          className="flex cursor-pointer items-start gap-3 rounded-lg bg-white px-3 py-2.5 shadow-bevel has-checked:bg-navy-50 has-checked:shadow-[inset_0_0_0_2px_var(--color-navy-900)] has-disabled:cursor-not-allowed has-disabled:opacity-60"
        >
          <input type="radio" name={name} value={o.value} defaultChecked={defaultValue === o.value} disabled={disabled} required className="mt-1 accent-navy-900" />
          <span>
            <span className="block text-[14px] font-semibold text-navy-900">{o.label}</span>
            <span className="block text-[13px] leading-snug text-navy-600">({o.body})</span>
          </span>
        </label>
      ))}
    </div>
  );
}

export function InviteForm() {
  const [state, action] = useActionState<UserActionState, FormData>(inviteStaff, null);
  const [pending, start] = useTransition();
  const id = useId();
  const fe = state?.fieldErrors ?? {};
  // A successful invite remounts the fields empty (keyed on the result object).
  const formKey = state?.message ? `ok-${state.message}` : "form";
  return (
    <div>
      <Result state={state} />
      {/* Submitted through a transition (not <form action>) so a validation error doesn't clear what was typed. */}
      <form
        key={formKey}
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          start(() => action(fd));
        }}
      >
        <div>
          <label htmlFor={`${id}-email`} className={label}>Email</label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            required
            autoComplete="off"
            placeholder="(e.g. ada@maplesgatenigeria.com)"
            className={input}
            aria-invalid={fe.email ? true : undefined}
            aria-describedby={fe.email ? `${id}-email-err` : undefined}
          />
          <p className={hint}>(Their work email. The invite goes here.)</p>
          <FieldError id={`${id}-email-err`} message={fe.email} />
        </div>
        <div>
          <label htmlFor={`${id}-name`} className={label}>Name</label>
          <input id={`${id}-name`} name="name" maxLength={80} autoComplete="off" placeholder="(optional, e.g. Ada Okafor)" className={input} />
          <p className={hint}>(How they appear in the admin. Defaults to the start of their email.)</p>
          <FieldError id={`${id}-name-err`} message={fe.name} />
        </div>
        <fieldset>
          <legend className={label}>Role</legend>
          <RoleRadios name="role" defaultValue="editor" />
          <FieldError id={`${id}-role-err`} message={fe.role} />
        </fieldset>
        <p className={hint}>(They get an email with a one-time link: choose a password, then set up two-step sign-in. The link expires in one hour.)</p>
        <button type="submit" disabled={pending} className={`${inkButton} w-full`}>
          {pending ? "Sending invite…" : "Send invite"}
        </button>
      </form>
    </div>
  );
}

export function RoleForm({ userId, role, locked }: { userId: string; role: StaffRole; locked?: string }) {
  const [state, action, pending] = useActionState<UserActionState, FormData>(changeRole, null);
  return (
    <form action={action}>
      <Result state={state} />
      <input type="hidden" name="id" value={userId} />
      <fieldset disabled={Boolean(locked)}>
        <legend className="sr-only">Role</legend>
        <RoleRadios name="role" defaultValue={role} disabled={Boolean(locked)} />
      </fieldset>
      {locked ? (
        <p className={hint}>({locked})</p>
      ) : (
        <button type="submit" disabled={pending} className={`${inkButton} mt-4`}>
          {pending ? "Saving…" : "Save role"}
        </button>
      )}
    </form>
  );
}

export function ResendLinkForm({ userId, fresh }: { userId: string; fresh: boolean }) {
  const [state, action, pending] = useActionState<UserActionState, FormData>(resendLink, null);
  return (
    <form action={action}>
      <Result state={state} />
      <input type="hidden" name="id" value={userId} />
      <button type="submit" disabled={pending} className={smallButton}>
        {pending ? "Sending…" : fresh ? "Re-send invite" : "Send a set-password link"}
      </button>
    </form>
  );
}
