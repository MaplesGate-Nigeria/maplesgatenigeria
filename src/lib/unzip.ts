// Minimal ZIP reader for the browser (the bulk photo importer), using the built-in DecompressionStream, so no
// dependency. Handles stored and deflated entries, which is what every common zip tool writes. Encrypted entries,
// ZIP64 archives and other compression methods are skipped and reported back.

export type ZipEntry = { path: string; data: Blob };
export type ZipResult = { entries: ZipEntry[]; skipped: string[] };

const EOCD = 0x06054b50;
const CENTRAL = 0x02014b50;
const LOCAL = 0x04034b50;
const MAX_ENTRY = 60 * 1024 * 1024; // a single photo or datasheet; anything bigger isn't for the shop

export class ZipError extends Error {}

export async function unzip(file: Blob): Promise<ZipResult> {
  const buf = new Uint8Array(await file.arrayBuffer());
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (dv.getUint32(i, true) === EOCD) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new ZipError("That file isn't a ZIP archive, or it's damaged.");
  const count = dv.getUint16(eocd + 10, true);
  let off = dv.getUint32(eocd + 16, true);
  if (off === 0xffffffff || count === 0xffff) throw new ZipError("This ZIP is too large to open here (ZIP64). Split it into smaller archives.");

  const utf8 = new TextDecoder("utf-8");
  const entries: ZipEntry[] = [];
  const skipped: string[] = [];
  for (let n = 0; n < count; n++) {
    if (off + 46 > buf.length || dv.getUint32(off, true) !== CENTRAL) throw new ZipError("This ZIP's file list is damaged.");
    const flags = dv.getUint16(off + 8, true);
    const method = dv.getUint16(off + 10, true);
    const compSize = dv.getUint32(off + 20, true);
    const size = dv.getUint32(off + 24, true);
    const nameLen = dv.getUint16(off + 28, true);
    const extraLen = dv.getUint16(off + 30, true);
    const commentLen = dv.getUint16(off + 32, true);
    const local = dv.getUint32(off + 42, true);
    const path = utf8.decode(buf.subarray(off + 46, off + 46 + nameLen));
    off += 46 + nameLen + extraLen + commentLen;

    const name = path.split("/").pop() ?? "";
    if (path.endsWith("/") || path.startsWith("__MACOSX/") || name.startsWith(".") || !name) continue;
    if (flags & 1) {
      skipped.push(`${path} (password-protected)`);
      continue;
    }
    if (size > MAX_ENTRY) {
      skipped.push(`${path} (too large)`);
      continue;
    }
    if (dv.getUint32(local, true) !== LOCAL) {
      skipped.push(`${path} (damaged)`);
      continue;
    }
    const start = local + 30 + dv.getUint16(local + 26, true) + dv.getUint16(local + 28, true);
    const raw = buf.slice(start, start + compSize);
    if (method === 0) entries.push({ path, data: new Blob([raw]) });
    else if (method === 8) {
      try {
        const data = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob();
        entries.push({ path, data });
      } catch {
        skipped.push(`${path} (couldn't be unpacked)`);
      }
    } else skipped.push(`${path} (unsupported compression)`);
  }
  return { entries, skipped };
}
