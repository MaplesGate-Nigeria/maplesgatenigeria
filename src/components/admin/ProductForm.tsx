"use client";

// Product editor. Designed blocks only: text fields, a spec table, a photo gallery, a PDF for the product page's
// Technical documentation section and, for generators, a kVA power rating. No colour pickers, custom CSS or raw HTML
// (CLAUDE.md → CMS).
// Submitted with startTransition rather than <form action>, so React doesn't reset the fields when the server sends
// back validation errors.
import Image from "next/image";
import { useActionState, useId, useState, useTransition, type FormEvent } from "react";
import { saveProduct, type ActionState } from "@/app/admin/actions";
import { ArtImage, IllustrationTag } from "@/components/shop/art/image";
import { productArtKey } from "@/components/shop/art/rules";
import { mediaUrl, PDF_UPLOAD_MAX } from "@/lib/media";
import { takesKva } from "@/lib/shop/kva";
import {
  categoryRef,
  categoryTree,
  slugify,
  STATUSES,
  STOCK,
  type Category,
  type Datasheet,
  type Product,
  type ProductImage,
  type Spec,
} from "@/lib/shop/schema";
import { MediaUploadError, uploadFile, uploadImage } from "./upload";
import { errorText, FieldError, Flash, hint, inkButton, input, label, Panel, select, smallButton } from "./ui";

// categoryArt: each category id's fallback drawing, worked out on the server (see categoryArtKeys).
type Props = { product?: Product; categories: Category[]; categoryArt: Record<string, string> };

export function ProductForm({ product, categories, categoryArt }: Props) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveProduct, null);
  const [pending, startTransition] = useTransition();
  const id = useId();
  const fe = state?.fieldErrors ?? {};

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [categoryId, setCategoryId] = useState(product?.categoryId ?? "");
  const [priceOnRequest, setPriceOnRequest] = useState(product?.priceOnRequest ?? true);
  const [specs, setSpecs] = useState<Spec[]>(product?.specs ?? []);
  const [images, setImages] = useState<ProductImage[]>(product?.images ?? []);
  const [datasheet, setDatasheet] = useState<Datasheet | null>(product?.datasheet ?? null);
  const [seoTitle, setSeoTitle] = useState(product?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(product?.seoDescription ?? "");
  const [summary, setSummary] = useState(product?.summary ?? "");
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const tree = categoryTree(categories);
  const rated = takesKva(categoryRef(categoryId, categories));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const fd = new FormData(form);
    fd.set("specs", JSON.stringify(specs.filter((s) => s.key.trim() || s.value.trim())));
    fd.set("images", JSON.stringify(images));
    fd.set("datasheet", JSON.stringify(datasheet));
    startTransition(() => formAction(fd));
  };

  const addImages = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploadError(null);
    const list = Array.from(files).slice(0, 12 - images.length);
    for (const [i, file] of list.entries()) {
      setUploading(`Uploading photo ${i + 1} of ${list.length}…`);
      try {
        const img = await uploadImage(file);
        setImages((prev) => [...prev, { ...img, alt: "" }]);
      } catch (err) {
        setUploadError(err instanceof MediaUploadError ? err.message : `Couldn't upload ${file.name}.`);
        break;
      }
    }
    setUploading(null);
  };

  const addDatasheet = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    setUploading(file.size > 4 * 1024 * 1024 ? "Uploading PDF (large files take a little longer)…" : "Uploading PDF…");
    try {
      const up = await uploadFile(file, "datasheet");
      setDatasheet({ key: up.key, name: file.name.replace(/\.pdf$/i, "").slice(0, 120) || "Datasheet", size: up.size });
    } catch (err) {
      setUploadError(err instanceof MediaUploadError ? err.message : "Couldn't upload the PDF.");
    }
    setUploading(null);
  };

  const move = <T,>(arr: T[], from: number, to: number) => {
    const next = [...arr];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    return next;
  };

  const err = (k: string) => (fe[k] ? { "aria-invalid": true as const, "aria-describedby": `${id}-${k}-err` } : {});

  return (
    <form onSubmit={onSubmit} noValidate={false} className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      {product && <input type="hidden" name="id" value={product.id} />}

      <div className="min-w-0 space-y-5">
        {state?.error && <Flash tone="error">{state.error}</Flash>}

        <Panel title="Basics">
          <div className="space-y-5">
            <div>
              <label htmlFor={`${id}-name`} className={label}>Product name</label>
              <input
                id={`${id}-name`}
                name="name"
                required
                maxLength={160}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
                placeholder="(what customers call it, e.g. 60 kVA soundproof diesel generator)"
                className={input}
                {...err("name")}
              />
              <FieldError id={`${id}-name-err`} message={fe.name} />
            </div>
            <div>
              <label htmlFor={`${id}-slug`} className={label}>Web address</label>
              <div className="mt-1.5 flex items-stretch">
                <span className="flex items-center rounded-l-lg border border-r-0 border-navy-300 bg-navy-50 px-3 font-mono text-[13px] text-navy-600">/shop/</span>
                <input
                  id={`${id}-slug`}
                  name="slug"
                  required
                  maxLength={100}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value.toLowerCase());
                  }}
                  onBlur={() => setSlug((s) => slugify(s))}
                  placeholder="(filled in from the name, e.g. 60kva-diesel-generator)"
                  className={`${input} mt-0 rounded-l-none font-mono text-[14px]`}
                  {...err("slug")}
                />
              </div>
              <p className={hint}>(Lowercase words joined by hyphens. Changing it later breaks links people have saved.)</p>
              <FieldError id={`${id}-slug-err`} message={fe.slug} />
            </div>
            <div>
              <label htmlFor={`${id}-summary`} className={label}>Short summary</label>
              <textarea
                id={`${id}-summary`}
                name="summary"
                rows={2}
                maxLength={300}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="(one or two sentences for the shop list, e.g. Quiet 60 kVA standby generator for offices and clinics, with ATS.)"
                className={input}
                {...err("summary")}
              />
              <p className={hint}>(Shown under the name in the shop list.) {summary.length}/300</p>
              <FieldError id={`${id}-summary-err`} message={fe.summary} />
            </div>
            <div>
              <label htmlFor={`${id}-description`} className={label}>Description</label>
              <textarea id={`${id}-description`} name="description" rows={8} maxLength={10000} defaultValue={product?.description ?? ""} placeholder="(the full product write-up: what it is, who it suits, what comes in the box, warranty and installation notes)" className={input} {...err("description")} />
              <p className={hint}>(Plain text. Leave a blank line between paragraphs.)</p>
              <FieldError id={`${id}-description-err`} message={fe.description} />
            </div>
          </div>
        </Panel>

        <Panel title="Photos" description="(Optional. JPEG, PNG, WebP or AVIF, up to 12. Large photos are resized before upload. The first photo is the cover. Without photos, the shop shows a drawing of this type of product, labelled as an illustration.)">
          {images.length === 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-4 rounded-lg bg-navy-50 p-3">
              <div className="relative aspect-4/3 w-40 shrink-0 overflow-hidden rounded-md bg-paper shadow-[inset_0_0_0_1px_var(--color-navy-100)]">
                <ArtImage artKey={productArtKey({ name, slug }) ?? categoryArt[categoryId] ?? "generic"} eager className="absolute inset-0 size-full p-2" />
                <IllustrationTag className="bottom-1 left-1" />
              </div>
              <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-navy-700">
                {categoryId ? "Shown on the shop until you add photos." : "Choose a category to see the illustration the shop will show until you add photos."}
                <span className="block text-navy-600">(Many photos at once for many products? Use Products → Import photos.)</span>
              </p>
            </div>
          )}
          {images.length > 0 && (
            <ul className="mb-5 divide-y divide-navy-100 border-y border-navy-100">
              {images.map((img, i) => (
                <li key={img.key} className="grid gap-4 py-4 sm:grid-cols-[112px_1fr_auto] sm:items-start">
                  <div className="relative aspect-4/3 w-28 overflow-hidden rounded-lg bg-navy-50">
                    <Image src={mediaUrl(img.key)} alt="" fill sizes="112px" className="object-cover" />
                    {i === 0 && <span className="absolute left-1 top-1 rounded bg-navy-900 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-white">Cover</span>}
                  </div>
                  <div>
                    <label htmlFor={`${id}-alt-${i}`} className={label}>Alt text</label>
                    <input
                      id={`${id}-alt-${i}`}
                      value={img.alt}
                      maxLength={160}
                      required
                      onChange={(e) => setImages((prev) => prev.map((p, j) => (j === i ? { ...p, alt: e.target.value } : p)))}
                      placeholder="(what the photo shows, for screen readers, e.g. Generator with its canopy open)"
                      className={input}
                    />
                    <p className={hint}>({img.width} × {img.height}px{img.credit ? ` · Source: ${img.credit}` : ""})</p>
                  </div>
                  <div className="flex gap-2 sm:flex-col">
                    <button type="button" disabled={i === 0} onClick={() => setImages((p) => move(p, i, i - 1))} className={smallButton} aria-label={`Move photo ${i + 1} up`}>Up</button>
                    <button type="button" disabled={i === images.length - 1} onClick={() => setImages((p) => move(p, i, i + 1))} className={smallButton} aria-label={`Move photo ${i + 1} down`}>Down</button>
                    <button type="button" onClick={() => setImages((p) => p.filter((_, j) => j !== i))} className={smallButton} aria-label={`Remove photo ${i + 1}`}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <FileButton
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            disabled={Boolean(uploading) || images.length >= 12}
            onFiles={(f) => addImages(f)}
          >
            {images.length ? "Add more photos" : "Upload photos"}
          </FileButton>
          {fe.images && <p className={errorText}>{fe.images}</p>}
        </Panel>

        <Panel title="Specifications" description="(Shown as a table on the product page: name · value · unit, e.g. Prime power · 60 · kVA.)">
          {specs.length > 0 && (
            <div className="mb-4 space-y-2">
              <div className="hidden grid-cols-[1fr_1fr_120px_auto] gap-2 font-mono text-[12px] uppercase tracking-[0.1em] text-navy-600 sm:grid">
                <span>Name</span>
                <span>Value</span>
                <span>Unit</span>
                <span className="w-[136px]" />
              </div>
              {specs.map((s, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 border-b border-navy-100 pb-3 sm:grid-cols-[1fr_1fr_120px_auto] sm:border-0 sm:pb-0">
                  <input aria-label={`Spec ${i + 1} name`} value={s.key} maxLength={60} placeholder="(name, e.g. Prime power)" onChange={(e) => setSpecs((p) => p.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)))} className={`${input} mt-0`} />
                  <input aria-label={`Spec ${i + 1} value`} value={s.value} maxLength={120} placeholder="(value, e.g. 60)" onChange={(e) => setSpecs((p) => p.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} className={`${input} mt-0`} />
                  <input aria-label={`Spec ${i + 1} unit`} value={s.unit} maxLength={20} placeholder="(unit, e.g. kVA)" onChange={(e) => setSpecs((p) => p.map((x, j) => (j === i ? { ...x, unit: e.target.value } : x)))} className={`${input} mt-0`} />
                  <div className="flex gap-1">
                    <button type="button" disabled={i === 0} onClick={() => setSpecs((p) => move(p, i, i - 1))} className={smallButton} aria-label={`Move spec ${i + 1} up`}>↑</button>
                    <button type="button" disabled={i === specs.length - 1} onClick={() => setSpecs((p) => move(p, i, i + 1))} className={smallButton} aria-label={`Move spec ${i + 1} down`}>↓</button>
                    <button type="button" onClick={() => setSpecs((p) => p.filter((_, j) => j !== i))} className={smallButton} aria-label={`Remove spec ${i + 1}`}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <button type="button" disabled={specs.length >= 60} onClick={() => setSpecs((p) => [...p, { key: "", value: "", unit: "" }])} className={smallButton}>
            Add a spec
          </button>
          {fe.specs && <p className={errorText}>{fe.specs}</p>}
        </Panel>

        <Panel
          title="Technical documentation"
          description={`(Optional PDF datasheet, up to ${PDF_UPLOAD_MAX / 1024 / 1024}MB. Shown under “Technical documentation” on the product page, with a quote button below it. Without a PDF, that section offers the quote button alone.)`}
        >
          {datasheet ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-navy-50 px-4 py-3 shadow-[inset_0_0_0_1px_var(--color-navy-100)]">
              <div className="min-w-0">
                <input
                  aria-label="Download label"
                  value={datasheet.name}
                  maxLength={120}
                  onChange={(e) => setDatasheet({ ...datasheet, name: e.target.value })}
                  placeholder="(download label, e.g. 60 kVA generator datasheet)"
                  className={`${input} mt-0 bg-white`}
                />
                <p className={hint}>
                  PDF · {(datasheet.size / 1024 / 1024).toFixed(1)}MB ·{" "}
                  <a href={mediaUrl(datasheet.key)} target="_blank" rel="noopener" className="text-signal-ink underline-offset-4 hover:underline">Open</a>
                </p>
              </div>
              <button type="button" onClick={() => setDatasheet(null)} className={smallButton}>Remove</button>
            </div>
          ) : (
            <FileButton accept="application/pdf" disabled={Boolean(uploading)} onFiles={(f) => addDatasheet(f?.[0])}>
              Upload a PDF
            </FileButton>
          )}
        </Panel>

        <Panel title="Search engines" description="(Optional. Leave blank to use the product name and summary.)">
          <div className="space-y-5">
            <div>
              <label htmlFor={`${id}-seoTitle`} className={label}>Page title</label>
              <input id={`${id}-seoTitle`} name="seoTitle" maxLength={70} value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} placeholder="(optional: the blue link in Google results; blank uses the product name)" className={input} />
              <p className={hint}>(Up to 70 characters.) {seoTitle.length}/70</p>
            </div>
            <div>
              <label htmlFor={`${id}-seoDescription`} className={label}>Description</label>
              <textarea id={`${id}-seoDescription`} name="seoDescription" rows={2} maxLength={160} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} placeholder="(optional: the grey text under the link; blank uses the short summary)" className={input} />
              <p className={hint}>(Up to 160 characters.) {seoDescription.length}/160</p>
            </div>
            <div className="rounded-lg bg-navy-50 p-3">
              <p className="mb-1 font-mono text-[11px] uppercase tracking-[0.12em] text-navy-600">Google preview</p>
              <p className="font-mono text-[12px] text-navy-600">maplesgatenigeria.com › shop › {slug || "…"}</p>
              <p className="mt-1 text-[17px] font-semibold text-navy-800">{seoTitle || name || "Product name"} | Maplesgate Nigeria</p>
              <p className="mt-1 line-clamp-2 text-[14px] text-navy-700">{seoDescription || summary || "The summary appears here."}</p>
            </div>
          </div>
        </Panel>
      </div>

      {/* Side column: publishing, organisation, price */}
      <div className="space-y-5 xl:sticky xl:top-20">
        <Panel title="Publish">
          <fieldset>
            <legend className="sr-only">Status</legend>
            <div className="space-y-2">
              {STATUSES.map((s) => (
                <label key={s.value} className="flex cursor-pointer items-start gap-3 rounded-lg bg-white px-3 py-2.5 shadow-bevel has-checked:bg-navy-50 has-checked:shadow-[inset_0_0_0_2px_var(--color-navy-900)]">
                  <input type="radio" name="status" value={s.value} defaultChecked={(product?.status ?? "draft") === s.value} className="mt-1 accent-navy-900" />
                  <span>
                    <span className="block text-[15px] font-semibold text-navy-900">{s.label}</span>
                    <span className="block text-[13px] text-navy-600">({s.hint})</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="mt-4 flex items-start gap-3 text-[14px] text-navy-900">
            <input type="checkbox" name="featured" defaultChecked={product?.featured} className="mt-0.5 size-4 accent-navy-900" />
            <span>
              Feature at the top of the shop
              <span className="block text-[13px] text-navy-600">(pinned above the rest of its category)</span>
            </span>
          </label>
          <button type="submit" disabled={pending || Boolean(uploading)} className={`${inkButton} mt-5 w-full`}>
            {pending ? "Saving…" : product ? "Save changes" : "Save product"}
          </button>
          {uploading && <p role="status" className={`${hint} mt-3`}>{uploading}</p>}
          {uploadError && <p role="alert" className={errorText}>{uploadError}</p>}
        </Panel>

        <Panel title="Organise">
          <div className="space-y-5">
            <div>
              <label htmlFor={`${id}-category`} className={label}>Category</label>
              <select
                id={`${id}-category`}
                name="categoryId"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={select}
                {...err("categoryId")}
              >
                <option value="" disabled>(choose where it sits in the shop)</option>
                {tree.map((t) =>
                  t.children.length ? (
                    <optgroup key={t.id} label={t.name}>
                      <option value={t.id}>{t.name} (general)</option>
                      {t.children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </optgroup>
                  ) : (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ),
                )}
              </select>
              <p className={hint}>
                {categories.length ? "(Pick the most specific group, e.g. Lifting Equipment rather than Equipment & Machinery. Manage the list under Categories.)" : "(No categories yet. Add one under Categories first.)"}
              </p>
              <FieldError id={`${id}-categoryId-err`} message={fe.categoryId} />
            </div>
            {rated && (
              <fieldset>
                <legend className={label}>Power rating (kVA)</legend>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor={`${id}-kvaMin`} className="text-[13px] text-navy-700">From</label>
                    <input
                      id={`${id}-kvaMin`}
                      name="kvaMin"
                      inputMode="decimal"
                      pattern="[0-9.,\s]*"
                      defaultValue={product?.kvaMin ?? ""}
                      placeholder="(e.g. 10)"
                      className={`${input} mt-1 tabular-nums`}
                      {...err("kvaMin")}
                    />
                  </div>
                  <div>
                    <label htmlFor={`${id}-kvaMax`} className="text-[13px] text-navy-700">To</label>
                    <input
                      id={`${id}-kvaMax`}
                      name="kvaMax"
                      inputMode="decimal"
                      pattern="[0-9.,\s]*"
                      defaultValue={product?.kvaMax != null && product.kvaMax !== product.kvaMin ? product.kvaMax : ""}
                      placeholder="(e.g. 2000)"
                      className={`${input} mt-1 tabular-nums`}
                      {...err("kvaMax")}
                    />
                  </div>
                </div>
                <p className={hint}>(Filters this product on the shop&apos;s kVA slider. One model: fill in From only, e.g. 200. A range of sizes: From and To, e.g. 10 to 2000. Leave both blank if it isn&apos;t rated yet.)</p>
                <FieldError id={`${id}-kvaMin-err`} message={fe.kvaMin} />
                <FieldError id={`${id}-kvaMax-err`} message={fe.kvaMax} />
              </fieldset>
            )}
            <div>
              <label htmlFor={`${id}-brand`} className={label}>Brand</label>
              <input id={`${id}-brand`} name="brand" maxLength={80} defaultValue={product?.brand ?? ""} placeholder="(optional: manufacturer, e.g. Perkins, Jinko, Mikano)" className={input} />
            </div>
          </div>
        </Panel>

        <Panel title="Price & stock">
          <div className="space-y-5">
            <label className="flex items-start gap-3 text-[14px] text-navy-900">
              <input type="checkbox" name="priceOnRequest" checked={priceOnRequest} onChange={(e) => setPriceOnRequest(e.target.checked)} className="mt-0.5 size-4 accent-navy-900" />
              <span>
                Price on request
                <span className="block text-[13px] text-navy-600">(no price shown; customers get a “Request a quote” button)</span>
              </span>
            </label>
            {!priceOnRequest && (
              <div>
                <label htmlFor={`${id}-price`} className={label}>Price (₦)</label>
                <input
                  id={`${id}-price`}
                  name="priceNgn"
                  inputMode="numeric"
                  required
                  pattern="[0-9,\s]+"
                  defaultValue={product?.priceNgn != null ? product.priceNgn.toLocaleString("en-NG") : ""}
                  placeholder="(whole naira, e.g. 4,500,000)"
                  className={`${input} tabular-nums`}
                  {...err("priceNgn")}
                />
                <p className={hint}>(Including VAT where it applies.)</p>
                <FieldError id={`${id}-priceNgn-err`} message={fe.priceNgn} />
              </div>
            )}
            <div>
              <label htmlFor={`${id}-stock`} className={label}>Availability</label>
              <select id={`${id}-stock`} name="stockStatus" defaultValue={product?.stockStatus ?? "in_stock"} className={select}>
                {STOCK.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <p className={hint}>(Shown on the product page. Low or out of stock flags it on the dashboard.)</p>
            </div>
          </div>
        </Panel>
      </div>
    </form>
  );
}

function FileButton({ accept, multiple, disabled, onFiles, children }: { accept: string; multiple?: boolean; disabled?: boolean; onFiles: (f: FileList | null) => void; children: React.ReactNode }) {
  return (
    <label className={`${smallButton} cursor-pointer has-disabled:cursor-not-allowed has-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-signal`}>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          onFiles(e.target.files);
          e.target.value = "";
        }}
      />
      {children}
    </label>
  );
}
