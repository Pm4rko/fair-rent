/** One clause as it stands in the contract: the quote shown to the user is this text, never the model's. */
export type Piece = { paragraph: string; title: string; text: string };

// «§ 6», «Ziff. 5», «Art. 3», «5.», «6.2», «6.2.1». A bare top-level number needs its dot, so «3 Haus» (key count) is no heading.
const HEAD = /^[ \t]*(?:(§|Ziff(?:er|\.)?|Art(?:ikel|\.)?)[ \t]*(\d{1,2}(?:\.\d{1,2})*)\.?|(\d{1,2}(?:\.\d{1,2})+)\.?|(\d{1,2})\.)(?=[ \t]|$)[ \t]*(.*)$/;

/** `next` may follow `prev`: next sibling, first child, or the next number of a parent level. One skipped number is
 *  tolerated (a line the photo reader missed). */
const step = (n: number | undefined, base: number) => n !== undefined && n > base && n <= base + 2;
function follows(prev: number[] | null, next: number[]): boolean {
  if (!prev) return next.every((n, i) => step(n, 0) || (i === 0 && n === 3)); // first heading: 1, 1.1, or a little later after a preamble
  const same = (len: number) => next.slice(0, len).every((n, i) => n === prev[i]);
  if (next.length === prev.length + 1) return same(prev.length) && step(next.at(-1), 0);
  return next.length <= prev.length && same(next.length - 1) && step(next.at(-1), prev[next.length - 1]);
}

/**
 * Splits contract text at its numbered headings. Only numbers that continue the sequence count, so dates («1. Oktober»),
 * floors («2. Obergeschoss») and amounts are not taken for headings. null when fewer than 3 clauses come out:
 * then the AI splits (photos read badly, unusual layouts).
 */
export function splitClauses(text: string): Piece[] | null {
  const lines = text.split(/\r?\n/);
  const found = lines.map((l) => HEAD.exec(l));
  // With «§ 6» or «Ziff. 5» headings, bare numbers are list items or dates, not clauses.
  const prefixed = found.filter((m) => m?.[1]).length >= 3;
  const heads: { line: number; nums: number[]; label: string; rest: string }[] = [];
  found.forEach((m, line) => {
    if (!m || (prefixed && !m[1])) return;
    const num = m[2] ?? m[3] ?? m[4];
    const nums = num.split(".").map(Number);
    if (!follows(heads.at(-1)?.nums ?? null, nums)) return;
    const prefix = m[1] ? (m[1].startsWith("§") ? "§" : m[1].startsWith("Z") ? "Ziff." : "Art.") : "Ziff.";
    heads.push({ line, nums, label: `${prefix} ${num}`, rest: m[5].trim() });
  });
  const pieces = heads.flatMap((h, i) => {
    const next = heads[i + 1];
    let body = lines.slice(h.line + 1, next?.line ?? lines.length).join("\n").trim();
    if (!body && next && next.nums.length > h.nums.length) return []; // a section heading whose text sits in its subclauses
    let rest = h.rest;
    if (!rest && body.includes("\n") && body.indexOf("\n") <= 60) [rest, body] = [body.slice(0, body.indexOf("\n")).trim(), body.slice(body.indexOf("\n") + 1).trim()];
    const short = rest.length <= 60 && body;
    const clause = (short ? body : [rest, body].filter(Boolean).join("\n")).replace(/[ \t]+/g, " ");
    const title = short ? rest : rest.split(/\s+/).slice(0, 6).join(" ");
    return clause ? [{ paragraph: h.label, title: title || "Klausel", text: clause }] : [];
  });
  return pieces.length >= 3 ? pieces : null;
}
