import "server-only";

export type Upload = { kind: "pdf"; data: Uint8Array } | { kind: "images"; data: { bytes: Uint8Array; mime: "image/jpeg" | "image/png" }[] };

const startsWith = (b: Uint8Array, sig: number[]) => sig.every((v, i) => b[i] === v);

/** Checks the bytes, not the name or the browser's type: one PDF, or 1–10 JPEG/PNG photos, 4 MB in all. */
export function readUpload(files: { bytes: Uint8Array }[]): Upload | { error: string } {
  if (!files.length) return { error: "Keine Datei erhalten." };
  if (files.reduce((n, f) => n + f.bytes.length, 0) > 4.4 * 1024 * 1024) return { error: "Die Dateien sind zusammen grösser als 4 MB." };
  if (files.length === 1 && startsWith(files[0].bytes, [0x25, 0x50, 0x44, 0x46])) return { kind: "pdf", data: files[0].bytes }; // %PDF
  if (files.length > 10) return { error: "Höchstens 10 Fotos." };
  const data: { bytes: Uint8Array; mime: "image/jpeg" | "image/png" }[] = [];
  for (const f of files) {
    if (startsWith(f.bytes, [0xff, 0xd8, 0xff])) data.push({ bytes: f.bytes, mime: "image/jpeg" });
    else if (startsWith(f.bytes, [0x89, 0x50, 0x4e, 0x47])) data.push({ bytes: f.bytes, mime: "image/png" });
    else return { error: "Bitte lade ein PDF oder Fotos (JPG, PNG) hoch." };
  }
  return { kind: "images", data };
}

// shortcut: per server instance and in memory; a shared store (KV, database) is needed once several instances run.
const hits = new Map<string, number[]>();
const WINDOW = 60 * 60 * 1000;
export const MAX_PER_HOUR = 10;

/** 10 checks per hour and address: protects the free AI allowance (10,000 neurons a day). */
export function allow(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= MAX_PER_HOUR) return false;
  hits.set(ip, [...recent, now]);
  return true;
}
