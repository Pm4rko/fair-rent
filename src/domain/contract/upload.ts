const TYPES = ["application/pdf", "image/jpeg", "image/png", "image/heic"];
const EXTS = ["pdf", "jpg", "jpeg", "png", "heic"];
const MAX = 20 * 1024 * 1024;

/** Browsers report HEIC/PDF inconsistently (image/heif, application/octet-stream, ""), so type OR extension may match. */
export function validateUpload(file: { name: string; type: string; size: number }): { ok: true } | { ok: false; error: string } {
  const dot = file.name.lastIndexOf(".");
  const ext = dot >= 0 ? file.name.slice(dot + 1).toLowerCase() : "";
  const typeOk = dot >= 0 && (TYPES.includes(file.type) || EXTS.includes(ext));
  if (!typeOk) return { ok: false, error: "Bitte lade ein PDF oder ein Foto hoch (PDF, JPG, PNG, HEIC)." };
  if (file.size > MAX) return { ok: false, error: "Die Datei ist grösser als 20 MB." };
  return { ok: true };
}
