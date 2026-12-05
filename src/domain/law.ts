// Fedlex, German consolidated texts; one article anchor per article (`art_257_e` for Art. 257e).
const BASE = {
  OR: "https://www.fedlex.admin.ch/eli/cc/27/317_321_377/de",
  VMWG: "https://www.fedlex.admin.ch/eli/cc/1990/835_835_835/de",
} as const;

/** «Art. 257e Abs. 2 OR» -> the article on fedlex; null for a law without a verified link (e.g. ZPO). */
export function lawHref(ref: string): string | null {
  const m = /^Art\.\s*(\d+)([a-z]?)\b.*\b(OR|VMWG)$/.exec(ref.trim());
  if (!m) return null;
  return `${BASE[m[3] as keyof typeof BASE]}#art_${m[1]}${m[2] ? `_${m[2]}` : ""}`;
}
