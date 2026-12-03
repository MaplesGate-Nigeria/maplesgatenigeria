// Matches dropped photo and datasheet files to products by name, for the bulk photo importer (owner, 2026-12-02,
// option 2). Pure functions, shared by the browser importer and its tests.
//
// A file matches on, in order: the product's web address (slug), then the product's name, then the folder it sits
// in (a folder named after a product claims every file inside it), then a fuzzy match on the words (shown with a
// confidence level so staff check it). A trailing number such as "-1", "_02" or " (3)" is read as the photo's
// position, but only after an exact match on the whole name fails, because some product names end in numbers
// (e.g. "MF 425").
import { slugify } from "./schema";

export type MatchProduct = { id: string; name: string; slug: string };
export type Confidence = "exact" | "high" | "low" | "none";
export type Match = { productId: string | null; confidence: Confidence; index: number; via: "slug" | "name" | "folder" | "fuzzy" | null };

const IMAGE_EXT = /\.(jpe?g|png|webp|avif)$/i;
const PDF_EXT = /\.pdf$/i;

export function fileKind(name: string): "image" | "pdf" | null {
  if (IMAGE_EXT.test(name)) return "image";
  if (PDF_EXT.test(name)) return "pdf";
  return null;
}

export function mimeFor(name: string) {
  const ext = name.toLowerCase().split(".").pop();
  return ext === "jpg" || ext === "jpeg" ? "image/jpeg" : ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : ext === "avif" ? "image/avif" : ext === "pdf" ? "application/pdf" : "";
}

/** "Truck Cranes_02.JPG" → { full: "truck-cranes-02", stem: "truck-cranes", index: 2 }. */
export function parseName(filename: string) {
  const full = slugify(filename.replace(/\.[^.]+$/, ""));
  const m = full.match(/^(.+?)-(\d{1,3})$/);
  return m ? { full, stem: m[1], index: Number(m[2]) } : { full, stem: full, index: 0 };
}

const singular = (w: string) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
const tokens = (s: string) => s.split("-").filter(Boolean).map(singular);

function levenshtein(a: string, b: string) {
  if (a === b) return 0;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const up = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = up;
    }
  }
  return prev[b.length];
}

/** 0..1 similarity of two slugs: the better of word overlap (Dice) and character edit distance. */
export function similarity(a: string, b: string) {
  const ta = tokens(a);
  const tb = tokens(b);
  const setB = new Set(tb);
  const common = ta.filter((t) => setB.has(t)).length;
  const dice = ta.length + tb.length ? (2 * common) / (ta.length + tb.length) : 0;
  const ja = ta.join("");
  const jb = tb.join("");
  const lev = 1 - levenshtein(ja, jb) / Math.max(ja.length, jb.length, 1);
  return Math.max(dice, lev);
}

/** Lookup tables built once per product list. */
export function indexProducts(products: MatchProduct[]) {
  const bySlug = new Map<string, MatchProduct>();
  const byName = new Map<string, MatchProduct>();
  for (const p of products) {
    bySlug.set(p.slug, p);
    byName.set(slugify(p.name), p);
  }
  return { products, bySlug, byName };
}
export type ProductIndex = ReturnType<typeof indexProducts>;

function exact(index: ProductIndex, key: string): { p: MatchProduct; via: "slug" | "name" } | null {
  const s = index.bySlug.get(key);
  if (s) return { p: s, via: "slug" };
  const n = index.byName.get(key);
  return n ? { p: n, via: "name" } : null;
}

/** Match one file, given its path inside the drop (folders first, file name last). */
export function matchFile(path: string, index: ProductIndex): Match {
  const parts = path.split("/").filter(Boolean);
  const filename = parts.pop() ?? path;
  const { full, stem, index: n } = parseName(filename);

  const whole = exact(index, full);
  if (whole) return { productId: whole.p.id, confidence: "exact", index: 0, via: whole.via };
  if (stem !== full) {
    const part = exact(index, stem);
    if (part) return { productId: part.p.id, confidence: "exact", index: n, via: part.via };
  }
  // Nearest folder named after a product: every file inside belongs to it, in file-name order.
  for (let i = parts.length - 1; i >= 0; i--) {
    const folder = exact(index, slugify(parts[i]));
    if (folder) return { productId: folder.p.id, confidence: "exact", index: n, via: "folder" };
  }

  let best: MatchProduct | null = null;
  let score = 0;
  for (const p of index.products) {
    const s = Math.max(similarity(stem, p.slug), similarity(stem, slugify(p.name)));
    if (s > score) {
      score = s;
      best = p;
    }
  }
  if (best && score >= 0.75) return { productId: best.id, confidence: "high", index: n, via: "fuzzy" };
  if (best && score >= 0.5) return { productId: best.id, confidence: "low", index: n, via: "fuzzy" };
  return { productId: null, confidence: "none", index: n, via: null };
}
