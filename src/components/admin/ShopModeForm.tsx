"use client";

import { useActionState } from "react";
import { setShopMode, type ActionState } from "@/app/admin/actions";
import { inkButton } from "./ui";

const OPTIONS = [
  { value: "catalog", label: "Catalogue", body: "Lists every published product with its price or a quote button. Shows “Coming soon” while nothing is published." },
  { value: "comingSoon", label: "Coming soon", body: "Hides all products and shows the “coming soon” page with the product lines." },
] as const;

export function ShopModeForm({ mode }: { mode: "catalog" | "comingSoon" }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(setShopMode, null);
  return (
    <form action={action}>
      <fieldset>
        <legend className="text-[15px] font-bold text-navy-900">What the Shop page shows</legend>
        <div className="mt-4 space-y-3">
          {OPTIONS.map((o) => (
            <label key={o.value} className="flex cursor-pointer items-start gap-3 rounded-lg bg-white p-4 shadow-bevel has-checked:bg-navy-50 has-checked:shadow-[inset_0_0_0_2px_var(--color-navy-900)]">
              <input type="radio" name="shopMode" value={o.value} defaultChecked={mode === o.value} className="mt-1 accent-navy-900" />
              <span>
                <span className="block text-[15px] font-semibold text-navy-900">{o.label}</span>
                <span className="block text-[13px] leading-relaxed text-navy-600">({o.body})</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={inkButton}>{pending ? "Saving…" : "Save setting"}</button>
        {state?.message && <p role="status" className="text-[14px] font-medium text-navy-900">{state.message}</p>}
        {state?.error && <p role="alert" className="text-[14px] font-medium text-signal-ink">{state.error}</p>}
      </div>
    </form>
  );
}
