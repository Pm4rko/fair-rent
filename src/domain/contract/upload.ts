const TYPES = ["application/pdf", "image/jpeg", "image/png", "image/heic"];
const EXTS = ["pdf", "jpg", "jpeg", "png", "heic"];
const MAX = 20 * 1024 * 1024;
/** Request body limit of the hosting (Vercel: 4.5 MB), with room for the form fields. */
export const MAX_UPLOAD = 4 * 1024 * 1024;
export const MAX_PHOTOS = 10;

const isPdf = (f: { name: string; type: string }) => f.type === "application/pdf" || /\.pdf$/i.test(f.name);

/** One PDF alone, or up to 10 photos. */
export function checkSelection(files: { name: string; type: string }[]): { ok: true; pdf: boolean } | { ok: false; error: string } {
  const pdfs = files.filter(isPdf).length;
  if (pdfs && files.length > 1) return { ok: false, error: "Lade entweder ein PDF oder Fotos hoch, nicht beides zusammen." };
  if (files.length > MAX_PHOTOS) return { ok: false, error: `Höchstens ${MAX_PHOTOS} Fotos, eines pro Seite.` };
  return { ok: true, pdf: pdfs === 1 };
}

/** Browsers report HEIC/PDF inconsistently (image/heif, application/octet-stream, ""), so type OR extension may match. */
export function validateUpload(file: { name: string; type: string; size: number }): { ok: true } | { ok: false; error: string } {
  const dot = file.name.lastIndexOf(".");
  const ext = dot >= 0 ? file.name.slice(dot + 1).toLowerCase() : "";
  const typeOk = dot >= 0 && (TYPES.includes(file.type) || EXTS.includes(ext));
  if (!typeOk) return { ok: false, error: "Bitte lade ein PDF oder ein Foto hoch (PDF, JPG, PNG, HEIC)." };
  if (file.size > MAX) return { ok: false, error: "Die Datei ist grösser als 20 MB." };
  return { ok: true };
}
