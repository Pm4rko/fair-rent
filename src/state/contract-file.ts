import type { ContractInput } from "@/services/types";
import type { ContractRef } from "./flow";

// The File cannot go into sessionStorage, so it lives here; flow state keeps only the serialisable ContractRef.
// shortcut: File is lost on reload; upgrade when the analyzer stores uploads (precheck returns an id)
let held: File | null = null;
let cached: ContractInput | null = null;
const SAMPLE: ContractInput = { kind: "sample" };

export function setContractFile(file: File | null): void {
  held = file;
  cached = file && { kind: "file", file };
}

/** Stable object per held File (pages use it as effect dependency); null when the ref's file is not held (e.g. after reload). */
export function contractInput(ref: ContractRef | null): ContractInput | null {
  if (!ref) return null;
  if (ref.kind === "sample") return SAMPLE;
  return held && held.name === ref.name && held.size === ref.size ? cached : null;
}
