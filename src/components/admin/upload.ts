// Browser side of product uploads: shrink photos to ≤2400px WebP (JPEG where the browser can't encode WebP), then
// post them to /admin/api/upload, which checks the real file type and stores it in R2.
const MAX_EDGE = 2400;
const MAX_BYTES = 4 * 1024 * 1024;

export class MediaUploadError extends Error {}

type Uploaded = { key: string; url: string; size: number };

export async function uploadFile(file: Blob, purpose: "image" | "datasheet", filename = "upload"): Promise<Uploaded> {
  if (file.size > MAX_BYTES) throw new MediaUploadError("That file is over 4MB. Use a smaller one.");
  const body = new FormData();
  body.set("file", file, filename);
  body.set("purpose", purpose);
  let res: Response;
  try {
    res = await fetch("/admin/api/upload", { method: "POST", body });
  } catch {
    throw new MediaUploadError("The upload didn't reach the server. Check your connection and try again.");
  }
  const json = (await res.json().catch(() => ({}))) as Partial<Uploaded> & { error?: string };
  if (!res.ok || !json.key) throw new MediaUploadError(json.error ?? "The upload failed. Try again.");
  return json as Uploaded;
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function uploadImage(file: File) {
  if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) throw new MediaUploadError(`${file.name}: use a JPEG, PNG, WebP or AVIF image.`);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new MediaUploadError(`${file.name} couldn't be read as an image.`);
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let blob: Blob | null = null;
  for (const q of [0.86, 0.75, 0.62]) {
    blob = await toBlob(canvas, "image/webp", q);
    if (!blob || blob.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg", q);
    if (blob && blob.size <= MAX_BYTES) break;
  }
  if (!blob) throw new MediaUploadError(`${file.name} couldn't be prepared for upload.`);

  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  const up = await uploadFile(blob, "image", `photo.${ext}`);
  return { key: up.key, width, height };
}
