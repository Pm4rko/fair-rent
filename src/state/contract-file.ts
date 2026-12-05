import type { ContractInput } from "@/services/types";
import type { ContractRef } from "./flow";

// The Files cannot go into sessionStorage, so they live here; flow state keeps only the serialisable ContractRef.
// shortcut: the files are lost on reload; upgrade when the analyzer stores uploads (precheck returns an id)
let held: File[] = [];
let cached: ContractInput | null = null;
const SAMPLE: ContractInput = { kind: "sample" };

/** What the flow state remembers of an upload: the first name (or «3 Fotos») and the total size. */
export const refOf = (files: File[]): { name: string; size: number } => ({
  name: files.length > 1 ? `${files.length} Fotos` : files[0].name,
  size: files.reduce((n, f) => n + f.size, 0),
});

export function setContractFiles(files: File[]): void {
  held = files;
  cached = files.length ? { kind: "file", files } : null;
}

/** Stable object per held upload (pages use it as effect dependency); null when the ref's files are not held (e.g. after reload). */
export function contractInput(ref: ContractRef | null): ContractInput | null {
  if (!ref) return null;
  if (ref.kind === "sample") return SAMPLE;
  if (!held.length) return null;
  const r = refOf(held);
  return r.name === ref.name && r.size === ref.size ? cached : null;
}
