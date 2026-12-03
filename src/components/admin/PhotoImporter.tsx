"use client";

// Bulk photo import (owner, 2026-12-02, option 2). Staff drop a manufacturer's media kit (a folder, a ZIP or loose
// files); each file is matched to a product by its name in the browser, shown in a review table to confirm or fix,
// then resized and uploaded four at a time (/admin/api/upload) and attached in one server action. PDFs become
// datasheets. Nothing is uploaded until staff press the button.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from "react";
import { attachMedia, type AttachResult } from "@/app/admin/actions";
import { fileKind, indexProducts, matchFile, mimeFor, type Confidence } from "@/lib/shop/match-files";
import type { Datasheet, ProductImage } from "@/lib/shop/schema";
import { unzip, ZipError } from "@/lib/unzip";
import { MediaUploadError, uploadFile, uploadImage } from "./upload";
import { Badge, errorText, Flash, hint, inkButton, input, label, Panel, select, smallButton, textLink } from "./ui";

export type ImportProduct = { id: string; name: string; slug: string; photos: number; hasDatasheet: boolean; category: string | null };

type Item = {
  id: string;
  file: File;
  path: string;
  kind: "image" | "pdf";
  url: string | null;
  productId: string;
  confidence: Confidence;
  index: number;
  alt: string;
  skip: boolean;
  status: "ready" | "uploading" | "done" | "error";
  error?: string;
};

const CONF: Record<Confidence, { tone: "live" | "neutral" | "attention" | "critical"; label: string }> = {
  exact: { tone: "live", label: "Exact" },
  high: { tone: "neutral", label: "Likely" },
  low: { tone: "attention", label: "Check" },
  none: { tone: "critical", label: "No match" },
};
const RANK: Record<Confidence, number> = { none: 0, low: 1, high: 2, exact: 3 };
const MAX_FILES = 600;
const BATCH = 4;

type DirEntry = { isFile: boolean; isDirectory: boolean; name: string; fullPath: string; file?: (cb: (f: File) => void, err: (e: unknown) => void) => void; createReader?: () => { readEntries: (cb: (e: DirEntry[]) => void, err: (e: unknown) => void) => void } };

/** Files inside a dropped folder, with their paths (drag and drop gives entries, not a flat list). */
async function walk(entry: DirEntry, out: { file: File; path: string }[]) {
  if (entry.isFile && entry.file) {
    const file = await new Promise<File>((res, rej) => entry.file!(res, rej));
    out.push({ file, path: entry.fullPath.replace(/^\//, "") });
  } else if (entry.isDirectory && entry.createReader) {
    const reader = entry.createReader();
    for (;;) {
      const batch = await new Promise<DirEntry[]>((res, rej) => reader.readEntries(res, rej));
      if (!batch.length) break;
      for (const e of batch) await walk(e, out);
    }
  }
}

export function PhotoImporter({ products }: { products: ImportProduct[] }) {
  const [items, setItems] = useState<Item[]>([]);
  const [credit, setCredit] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [result, setResult] = useState<AttachResult | null>(null);
  const [dragging, setDragging] = useState(false);
  const urls = useRef<string[]>([]);
  const index = useMemo(() => indexProducts(products), [products]);
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const sorted = useMemo(() => [...products].sort((a, b) => a.name.localeCompare(b.name)), [products]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const add = async (incoming: { file: File | Blob; path: string }[]) => {
    setResult(null);
    const skipped: string[] = [];
    const expanded: { file: File; path: string }[] = [];
    setBusy("Reading files…");
    for (const { file, path } of incoming) {
      if (/\.zip$/i.test(path)) {
        try {
          const z = await unzip(file);
          skipped.push(...z.skipped);
          const prefix = path.replace(/\.zip$/i, "");
          for (const e of z.entries) expanded.push({ file: new File([e.data], e.path.split("/").pop()!, { type: mimeFor(e.path) }), path: `${prefix}/${e.path}` });
        } catch (err) {
          skipped.push(`${path} (${err instanceof ZipError ? err.message : "couldn't be opened"})`);
        }
      } else {
        const name = path.split("/").pop() ?? path;
        const f = file instanceof File && file.type ? file : new File([file], name, { type: mimeFor(name) });
        expanded.push({ file: f, path });
      }
    }
    const next: Item[] = [];
    for (const { file, path } of expanded) {
      const kind = fileKind(path);
      if (!kind) {
        if (!/(^|\/)(thumbs\.db|\.ds_store|desktop\.ini)$/i.test(path)) skipped.push(`${path} (not a photo or PDF)`);
        continue;
      }
      const m = matchFile(path, index);
      const url = kind === "image" ? URL.createObjectURL(file) : null;
      if (url) urls.current.push(url);
      const p = m.productId ? byId.get(m.productId) : undefined;
      next.push({
        id: `${path}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        path,
        kind,
        url,
        productId: m.productId ?? "",
        confidence: m.confidence,
        index: m.index,
        alt: p?.name ?? "",
        skip: false,
        status: "ready",
      });
    }
    setItems((prev) => {
      const all = [...prev, ...next];
      if (all.length > MAX_FILES) skipped.push(`${all.length - MAX_FILES} file(s) over the ${MAX_FILES}-file limit for one import`);
      return all.slice(0, MAX_FILES);
    });
    setNotes(skipped);
    setBusy(null);
  };

  const onPick = (list: FileList | null) => {
    if (!list?.length) return;
    void add(Array.from(list).map((f) => ({ file: f, path: f.webkitRelativePath || f.name })));
  };

  const onDrop = async (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const entries = Array.from(e.dataTransfer.items)
      .map((it) => (it as DataTransferItem & { webkitGetAsEntry?: () => DirEntry | null }).webkitGetAsEntry?.() ?? null)
      .filter(Boolean) as DirEntry[];
    if (entries.length) {
      const out: { file: File; path: string }[] = [];
      setBusy("Reading folders…");
      for (const en of entries) await walk(en, out);
      void add(out);
    } else onPick(e.dataTransfer.files);
  };

  const update = (id: string, patch: Partial<Item>) => setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));

  // Position of each photo in its product: after the product's existing photos, by number in the name, then name.
  // Only the first PDF per product is used as its datasheet.
  const { positions, extraPdf } = useMemo(() => {
    const positions = new Map<string, number>();
    const extraPdf = new Set<string>();
    const groups = new Map<string, Item[]>();
    for (const it of items) {
      if (it.skip || !it.productId) continue;
      const g = groups.get(it.productId) ?? [];
      g.push(it);
      groups.set(it.productId, g);
    }
    for (const [pid, g] of groups) {
      const imgs = g.filter((i) => i.kind === "image").sort((a, b) => a.index - b.index || a.path.localeCompare(b.path));
      const base = byId.get(pid)?.photos ?? 0;
      imgs.forEach((it, i) => positions.set(it.id, base + i + 1));
      g.filter((i) => i.kind === "pdf").slice(1).forEach((i) => extraPdf.add(i.id));
    }
    return { positions, extraPdf };
  }, [items, byId]);

  const rows = useMemo(() => [...items].sort((a, b) => RANK[a.confidence] - RANK[b.confidence] || (byId.get(a.productId)?.name ?? "").localeCompare(byId.get(b.productId)?.name ?? "") || (positions.get(a.id) ?? 0) - (positions.get(b.id) ?? 0)), [items, byId, positions]);
  const ready = items.filter((i) => !i.skip && i.productId && i.status !== "done" && !extraPdf.has(i.id) && (i.kind === "pdf" || (positions.get(i.id) ?? 99) <= 12));
  const counts = {
    exact: items.filter((i) => i.confidence === "exact").length,
    check: items.filter((i) => i.confidence === "high" || i.confidence === "low").length,
    none: items.filter((i) => !i.productId).length,
  };
  const productCount = new Set(ready.map((i) => i.productId)).size;

  const run = async () => {
    if (!ready.length) return;
    setResult(null);
    setBusy("Uploading…");
    setProgress({ done: 0, total: ready.length });
    const uploaded = new Map<string, ProductImage | Datasheet>();
    const queue = [...ready];
    let done = 0;
    const worker = async () => {
      for (let it = queue.shift(); it; it = queue.shift()) {
        const item = it;
        update(item.id, { status: "uploading", error: undefined });
        try {
          if (item.kind === "image") {
            const img = await uploadImage(item.file);
            const alt = item.alt.trim() || byId.get(item.productId)?.name || "Product photo";
            uploaded.set(item.id, { ...img, alt: alt.slice(0, 160), ...(credit.trim() ? { credit: credit.trim().slice(0, 80) } : {}) });
          } else {
            const up = await uploadFile(item.file, "datasheet", item.file.name);
            uploaded.set(item.id, { key: up.key, name: item.file.name.replace(/\.pdf$/i, "").slice(0, 120) || "Datasheet", size: up.size });
          }
          update(item.id, { status: "done" });
        } catch (err) {
          update(item.id, { status: "error", error: err instanceof MediaUploadError ? err.message : "Upload failed." });
        }
        done++;
        setProgress({ done, total: ready.length });
      }
    };
    await Promise.all(Array.from({ length: BATCH }, worker));

    const payload = new Map<string, { productId: string; images: ProductImage[]; datasheet: Datasheet | null }>();
    for (const it of [...ready].sort((a, b) => (positions.get(a.id) ?? 0) - (positions.get(b.id) ?? 0))) {
      const up = uploaded.get(it.id);
      if (!up) continue;
      const entry = payload.get(it.productId) ?? { productId: it.productId, images: [], datasheet: null };
      if (it.kind === "image") entry.images.push(up as ProductImage);
      else entry.datasheet = up as Datasheet;
      payload.set(it.productId, entry);
    }
    if (payload.size) {
      setBusy("Attaching to products…");
      setResult(await attachMedia([...payload.values()]));
    } else setResult({ error: "Nothing was uploaded. Check the errors in the table and try again." });
    setBusy(null);
  };

  const clear = () => {
    urls.current.forEach((u) => URL.revokeObjectURL(u));
    urls.current = [];
    setItems([]);
    setNotes([]);
    setResult(null);
    setProgress(null);
  };

  const downloadList = () => {
    const q = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = ["Product name,Web address,Category,Photos now", ...sorted.map((p) => [q(p.name), q(p.slug), q(p.category ?? ""), p.photos].join(","))].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "maplesgate-products.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-5">
        <Panel title="1. Add files" description="(A folder, a ZIP, or loose photos and PDFs from a manufacturer's media kit. Nothing uploads until you press the button in step 3.)">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-4 py-10 text-center ${dragging ? "border-navy-900 bg-navy-50" : "border-navy-300 bg-white"}`}
          >
            <p className="text-[15px] font-semibold text-navy-900">Drop a folder, a ZIP or photos here</p>
            <p className={hint}>(JPEG, PNG, WebP or AVIF photos, and PDF datasheets. Up to {MAX_FILES} files at a time.)</p>
            <div className="flex flex-wrap justify-center gap-2">
              <Picker accept="image/jpeg,image/png,image/webp,image/avif,application/pdf,.zip,application/zip" multiple onFiles={onPick} disabled={Boolean(busy)}>
                Choose files or a ZIP
              </Picker>
              <Picker folder onFiles={onPick} disabled={Boolean(busy)}>
                Choose a folder
              </Picker>
            </div>
          </div>
          <div className="mt-5">
            <label htmlFor="import-credit" className={label}>Source</label>
            <input id="import-credit" value={credit} maxLength={80} onChange={(e) => setCredit(e.target.value)} placeholder="(optional: where these came from, e.g. Manufacturer media kit, 2026)" className={input} />
            <p className={hint}>(Saved with each photo and shown in the admin only. Use photos you have permission to publish.)</p>
          </div>
          {busy && !progress && <p role="status" className={`${hint} mt-3`}>{busy}</p>}
          {notes.length > 0 && (
            <details className="mt-4 rounded-lg bg-navy-50 px-3 py-2 text-[13px] text-navy-700">
              <summary className="cursor-pointer font-semibold text-navy-900">{notes.length} item{notes.length === 1 ? "" : "s"} left out</summary>
              <ul className="mt-2 list-disc space-y-0.5 pl-5">
                {notes.slice(0, 50).map((n) => <li key={n}>{n}</li>)}
              </ul>
            </details>
          )}
        </Panel>

        {items.length > 0 && (
          <Panel
            flush
            title="2. Check the matches"
            description={`${counts.exact} exact, ${counts.check} to check, ${counts.none} with no match. Fix any match from the product list, or tick Skip.`}
            action={<button type="button" onClick={clear} disabled={Boolean(busy)} className={smallButton}>Clear all</button>}
          >
            <div className="overflow-x-auto border-t border-navy-100">
              <table className="w-full min-w-[860px] text-left text-[13px]">
                <thead className="bg-navy-50/60 text-navy-600">
                  <tr>
                    <th scope="col" className="w-14 px-3 py-2 font-medium">Skip</th>
                    <th scope="col" className="px-3 py-2 font-medium">File</th>
                    <th scope="col" className="px-3 py-2 font-medium">Product</th>
                    <th scope="col" className="px-3 py-2 font-medium">Match</th>
                    <th scope="col" className="px-3 py-2 font-medium">Goes in as</th>
                    <th scope="col" className="px-3 py-2 font-medium">Alt text</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-100">
                  {rows.map((it) => {
                    const pos = positions.get(it.id);
                    const over = it.kind === "image" && pos != null && pos > 12;
                    return (
                      <tr key={it.id} className={it.skip ? "bg-navy-50/50 text-navy-500" : ""}>
                        <td className="px-3 py-2">
                          <input type="checkbox" checked={it.skip} onChange={(e) => update(it.id, { skip: e.target.checked })} disabled={it.status === "done" || Boolean(busy)} aria-label={`Skip ${it.path}`} className="size-4 accent-navy-900" />
                        </td>
                        <td className="px-3 py-2">
                          <span className="flex items-center gap-3">
                            <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-md bg-navy-50 shadow-[inset_0_0_0_1px_var(--color-navy-100)]">
                              {it.url ? (
                                // eslint-disable-next-line @next/next/no-img-element -- local preview of a file that isn't uploaded yet
                                <img src={it.url} alt="" className="size-full object-cover" />
                              ) : (
                                <span className="font-mono text-[10px] font-bold text-navy-700">PDF</span>
                              )}
                            </span>
                            <span className="min-w-0">
                              <span className="block max-w-[220px] truncate font-medium text-navy-900" title={it.path}>{it.path.split("/").pop()}</span>
                              {it.path.includes("/") && <span className="block max-w-[220px] truncate font-mono text-[11px] text-navy-500">{it.path.split("/").slice(0, -1).join("/")}/</span>}
                              {it.status === "uploading" && <span className="block text-[12px] text-navy-700">Uploading…</span>}
                              {it.status === "done" && <span className="block text-[12px] font-semibold text-navy-900">Uploaded</span>}
                              {it.error && <span className="block text-[12px] text-signal-ink">{it.error}</span>}
                            </span>
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <select
                            aria-label={`Product for ${it.path}`}
                            value={it.productId}
                            disabled={it.status === "done" || Boolean(busy)}
                            onChange={(e) => {
                              const p = byId.get(e.target.value);
                              update(it.id, { productId: e.target.value, confidence: e.target.value ? "exact" : "none", alt: it.alt && it.alt !== byId.get(it.productId)?.name ? it.alt : (p?.name ?? "") });
                            }}
                            className={`${select} mt-0 max-w-[260px] py-1.5 text-[13px]`}
                          >
                            <option value="">(choose a product)</option>
                            {sorted.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                          </select>
                        </td>
                        <td className="px-3 py-2"><Badge tone={CONF[it.confidence].tone}>{CONF[it.confidence].label}</Badge></td>
                        <td className="whitespace-nowrap px-3 py-2 text-navy-700">
                          {it.skip || !it.productId
                            ? "—"
                            : it.kind === "pdf"
                              ? extraPdf.has(it.id)
                                ? <span className="text-signal-ink">(one datasheet per product)</span>
                                : byId.get(it.productId)?.hasDatasheet ? "Datasheet (replaces)" : "Datasheet"
                              : over
                                ? <span className="text-signal-ink">(over 12 photos)</span>
                                : pos === 1 ? "Photo 1 (cover)" : `Photo ${pos}`}
                        </td>
                        <td className="px-3 py-2">
                          {it.kind === "image" ? (
                            <input
                              aria-label={`Alt text for ${it.path}`}
                              value={it.alt}
                              maxLength={160}
                              disabled={it.status === "done" || Boolean(busy)}
                              onChange={(e) => update(it.id, { alt: e.target.value })}
                              placeholder="(what the photo shows)"
                              className={`${input} mt-0 min-w-[180px] py-1.5 text-[13px]`}
                            />
                          ) : (
                            <span className="text-navy-500">(not needed)</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        )}

        {items.length > 0 && (
          <Panel title="3. Upload and attach">
            {result?.error && <Flash tone="error">{result.error}</Flash>}
            {result?.results && <Summary results={result.results} />}
            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={run} disabled={!ready.length || Boolean(busy)} className={inkButton}>
                {busy && progress ? busy : `Upload ${ready.length} file${ready.length === 1 ? "" : "s"} to ${productCount} product${productCount === 1 ? "" : "s"}`}
              </button>
              {progress && (
                <div className="min-w-[200px] flex-1">
                  <div className="h-2 overflow-hidden rounded-full bg-navy-50" role="progressbar" aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.done} aria-label="Upload progress">
                    <div className="h-full rounded-full bg-navy-900 transition-[width]" style={{ width: `${(progress.done / Math.max(progress.total, 1)) * 100}%` }} />
                  </div>
                  <p className={hint}>{progress.done} of {progress.total} files</p>
                </div>
              )}
            </div>
            <p className={hint}>(Photos are resized to at most 2400px and added after each product&apos;s existing photos. Published products update on the shop straight away.)</p>
            {items.some((i) => i.status === "error") && <p className={errorText}>Some files didn&apos;t upload. Fix or skip them, then press the button again: finished files won&apos;t upload twice.</p>}
          </Panel>
        )}
      </div>

      <div className="space-y-5 xl:sticky xl:top-20">
        <Panel title="Naming guide" description="Files match products by name. A quick rename makes every match exact.">
          <ul className="space-y-2 text-[13px] leading-relaxed text-navy-700">
            <li>Name each file after the product&apos;s web address, e.g. <code className="font-mono text-navy-900">truck-cranes.jpg</code>.</li>
            <li>Number extra photos: <code className="font-mono text-navy-900">truck-cranes-1.jpg</code>, <code className="font-mono text-navy-900">truck-cranes-2.jpg</code>. The lowest number becomes the cover.</li>
            <li>Or put a product&apos;s photos in a folder named after it: <code className="font-mono text-navy-900">truck-cranes/front.jpg</code>.</li>
            <li>The product&apos;s name works too, e.g. <code className="font-mono text-navy-900">Truck Cranes 2.jpg</code>. Anything else is matched by its closest name and marked to check.</li>
            <li>A PDF named the same way becomes the product&apos;s datasheet.</li>
          </ul>
          <button type="button" onClick={downloadList} className={`${smallButton} mt-4`}>Download product list (CSV)</button>
          <p className={hint}>(Every product&apos;s name and web address, to rename files against.)</p>
        </Panel>
        <Panel title="Without photos">
          <p className="text-[13px] leading-relaxed text-navy-700">
            Products without photos show their category&apos;s illustration on the shop, labelled as one, so they can go live now. <Link href="/admin/products?photos=none" className={textLink}>See products that need photos</Link>
          </p>
        </Panel>
      </div>
    </div>
  );
}

function Summary({ results }: { results: NonNullable<AttachResult["results"]> }) {
  const added = results.reduce((n, r) => n + r.added, 0);
  const sheets = results.filter((r) => r.datasheet).length;
  const failed = results.filter((r) => r.error);
  const dropped = results.reduce((n, r) => n + r.dropped, 0);
  return (
    <div className="mb-5 space-y-3">
      <Flash>
        Added {added} photo{added === 1 ? "" : "s"}
        {sheets ? ` and ${sheets} datasheet${sheets === 1 ? "" : "s"}` : ""} to {results.length - failed.length} product{results.length - failed.length === 1 ? "" : "s"}.
        {dropped > 0 && ` ${dropped} photo${dropped === 1 ? " was" : "s were"} left out (a product holds 12 at most, or saving failed).`}
      </Flash>
      <ul className="divide-y divide-navy-100 rounded-lg border border-navy-100 text-[13px]">
        {results.map((r) => (
          <li key={r.productId} className="flex items-center justify-between gap-3 px-3 py-2">
            <Link href={`/admin/products/${r.productId}`} className="truncate font-semibold text-navy-900 underline-offset-4 hover:underline">{r.name}</Link>
            <span className={r.error ? "text-signal-ink" : "text-navy-600"}>{r.error ?? `+${r.added} photo${r.added === 1 ? "" : "s"}${r.datasheet ? ", datasheet" : ""}`}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Picker({ accept, multiple, folder, disabled, onFiles, children }: { accept?: string; multiple?: boolean; folder?: boolean; disabled?: boolean; onFiles: (f: FileList | null) => void; children: ReactNode }) {
  return (
    <label className={`${smallButton} cursor-pointer has-disabled:cursor-not-allowed has-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-signal`}>
      <input
        type="file"
        accept={accept}
        multiple={multiple || folder}
        disabled={disabled}
        className="sr-only"
        {...(folder ? { webkitdirectory: "", directory: "" } : {})}
        onChange={(e) => {
          onFiles(e.target.files);
          e.target.value = "";
        }}
      />
      {children}
    </label>
  );
}
