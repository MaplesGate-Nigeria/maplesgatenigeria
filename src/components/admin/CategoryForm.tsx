"use client";

import { useActionState, useId, useState, useTransition, type FormEvent } from "react";
import { saveCategory, type ActionState } from "@/app/admin/actions";
import { slugify, type Category } from "@/lib/shop/schema";
import { FieldError, hint, inkButton, input, label, select } from "./ui";

/**
 * Add or edit a category. `parents` are the top-level categories it can sit under (one level of nesting only);
 * a category that already has subcategories must stay top-level, so its parent picker is locked.
 */
export function CategoryForm({ category, parents, hasChildren = false }: { category?: Category; parents: Category[]; hasChildren?: boolean }) {
  const [state, action] = useActionState<ActionState, FormData>(saveCategory, null);
  const [pending, start] = useTransition();
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [touched, setTouched] = useState(Boolean(category));
  const id = useId();
  const fe = state?.fieldErrors ?? {};

  // After a successful "add", clear the form (render-time state sync; remounting the form resets its fields).
  const [seen, setSeen] = useState(state);
  const [formKey, setFormKey] = useState(0);
  if (state !== seen) {
    setSeen(state);
    if (state?.message && !category) {
      setName("");
      setSlug("");
      setTouched(false);
      setFormKey((k) => k + 1);
    }
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    start(() => action(fd));
  };

  return (
    <form key={formKey} onSubmit={onSubmit} className="space-y-4">
      {category && <input type="hidden" name="id" value={category.id} />}
      {state?.message && <p role="status" className="text-[14px] font-medium text-navy-900">{state.message}</p>}
      {state?.error && !Object.keys(fe).length && <p role="alert" className="text-[14px] font-medium text-signal-ink">{state.error}</p>}
      <div>
        <label htmlFor={`${id}-name`} className={label}>Name</label>
        <input
          id={`${id}-name`}
          name="name"
          required
          maxLength={80}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!touched) setSlug(slugify(e.target.value));
          }}
          placeholder="(the group's name, e.g. Diesel generators)"
          className={input}
        />
        <FieldError id={`${id}-name-err`} message={fe.name} />
      </div>
      <div>
        <label htmlFor={`${id}-slug`} className={label}>Web address</label>
        <input
          id={`${id}-slug`}
          name="slug"
          required
          maxLength={80}
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          value={slug}
          onChange={(e) => {
            setTouched(true);
            setSlug(e.target.value.toLowerCase());
          }}
          placeholder="(filled in from the name, e.g. diesel-generators)"
          className={`${input} font-mono text-[14px]`}
        />
        <p className={hint}>(Lowercase words joined by hyphens; used in shop links.)</p>
        <FieldError id={`${id}-slug-err`} message={fe.slug} />
      </div>
      <div>
        <label htmlFor={`${id}-parent`} className={label}>Parent category</label>
        <select
          id={`${id}-parent`}
          name="parentId"
          defaultValue={category?.parentId ?? ""}
          disabled={hasChildren}
          className={`${select} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <option value="">(none: top-level)</option>
          {parents
            .filter((p) => p.id !== category?.id)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
        </select>
        <p className={hint}>
          {hasChildren
            ? "(This category has subcategories, so it stays top-level.)"
            : "(Put it under a main category, e.g. Lifting Equipment under Equipment & Machinery.)"}
        </p>
        <FieldError id={`${id}-parent-err`} message={fe.parentId} />
      </div>
      <div>
        <label htmlFor={`${id}-order`} className={label}>Position</label>
        <input
          id={`${id}-order`}
          name="sortOrder"
          type="number"
          inputMode="numeric"
          min={0}
          max={9999}
          step={1}
          defaultValue={category?.sortOrder ?? ""}
          placeholder="(lower shows first, e.g. 10)"
          className={`${input} tabular-nums`}
        />
        <p className={hint}>(Order on the shop page, among its siblings. Leave blank for 0.)</p>
        <FieldError id={`${id}-order-err`} message={fe.sortOrder} />
      </div>
      <div>
        <label htmlFor={`${id}-desc`} className={label}>Description</label>
        <textarea id={`${id}-desc`} name="description" rows={2} maxLength={500} defaultValue={category?.description ?? ""} placeholder="(optional: one line about what's in this group)" className={input} />
      </div>
      <button type="submit" disabled={pending} className={`${inkButton} w-full`}>
        {pending ? "Saving…" : category ? "Save category" : "Add category"}
      </button>
    </form>
  );
}
