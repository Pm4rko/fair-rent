import "server-only";
import { checkDeposit, depositPoint } from "@/domain/contract/rules";
import type { Clause } from "@/domain/contract/types";
import { formatChf } from "@/domain/money";
import { findArticle, isMandatory } from "./law";
import type { Piece } from "./split";

const DOCUMENTS = ["mietvertrag", "mietzinserhoehung", "anderes"] as const;
export type DocumentKind = (typeof DOCUMENTS)[number];

/** What the model says it read. Missing or unknown counts as a lease: a schema slip must not block a real contract. */
export const documentKind = (raw: unknown): DocumentKind => {
  const d = (raw as { document?: unknown } | null)?.document;
  return DOCUMENTS.includes(d as DocumentKind) ? (d as DocumentKind) : "mietvertrag";
};

const nullable = (type: string) => ({ type: [type, "null"] });

/** First call, on the whole text: what it is, the amounts, and the clauses only when the code could not split them. */
export const metaSchema = (split: boolean) => ({
  type: "object",
  additionalProperties: false,
  required: ["document", "facts", ...(split ? ["clauses"] : [])],
  properties: {
    document: { type: "string", enum: DOCUMENTS },
    facts: {
      type: "object",
      additionalProperties: false,
      required: ["netRent", "extraCosts", "deposit"],
      properties: { netRent: nullable("number"), extraCosts: nullable("number"), deposit: nullable("number") },
    },
    ...(split && {
      clauses: {
        type: "array",
        items: { type: "object", additionalProperties: false, required: ["paragraph", "title", "text"], properties: { paragraph: { type: "string" }, title: { type: "string" }, text: { type: "string" } } },
      },
    }),
  },
});

const COMPARISONS = ["schlechter", "gleich", "besser", "nicht_geregelt"] as const;

/** Per clause the model answers questions of fact; the status is computed from them in `decide`. */
export const JUDGE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["clauses"],
  properties: {
    clauses: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "article", "vergleich", "fehlendeTatsache", "headline", "explanation", "articleSummary", "action"],
        properties: {
          id: { type: "string" },
          article: nullable("string"),
          vergleich: { type: "string", enum: COMPARISONS },
          fehlendeTatsache: nullable("string"),
          headline: { type: "string" },
          explanation: nullable("string"),
          articleSummary: nullable("string"),
          action: nullable("string"),
        },
      },
    },
  },
} as const;

export type Judgment = { id?: unknown; article?: unknown; vergleich?: unknown; fehlendeTatsache?: unknown; headline?: unknown; explanation?: unknown; articleSummary?: unknown; action?: unknown };
type Facts = { netRent?: unknown; extraCosts?: unknown; deposit?: unknown };
/** `verified`: the text is the contract's own (split by code, or found in it). */
export type CheckedPiece = Piece & { id: string; verified: boolean };

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
/** Letters and digits only, lower case: a quote still matches across line breaks, hyphens and punctuation. */
const letters = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const DISAGREE = " Unsere Kontrolle kommt hier zu einem anderen Ergebnis als die KI. Lass die Klausel von einer Beratungsstelle anschauen.";

/** The quote stands in the contract; a quote shortened with «…» or «...» is looked up piece by piece, in order. */
export function inSource(source: string, quote: string): boolean {
  const src = letters(source);
  let from = 0;
  for (const part of quote.split(/…|\.{3}/).map(letters).filter(Boolean)) {
    const at = src.indexOf(part, from);
    if (at < 0) return false;
    from = at + part.length;
  }
  return from > 0;
}

/**
 * The status, computed from the model's answers (the model never sets it):
 * auffällig = worse than the law, article confirmed and mandatory, no fact missing;
 * prüfen = worse, but a named fact decides it (or the cited article does not exist);
 * ok = otherwise. A worse but permitted deviation (non-mandatory article) is ok.
 */
export function decide(p: CheckedPiece, j: Judgment | undefined): Clause {
  const base = { id: p.id, paragraph: p.paragraph.slice(0, 20), title: p.title.slice(0, 80), text: p.text.slice(0, 1200) };
  if (!j) return { ...base, status: "pruefen", explanation: "Diese Klausel konnte die KI nicht beurteilen. Lies sie selbst durch oder frag eine Beratungsstelle." };
  // Small models write "null" as text, or two articles at once («Art. 257b OR und Art. 6 VMWG»): the first that exists counts.
  const parts = str(j.article, 80).split(/\s*(?:,|;|\bund\b|\bsowie\b|\bi\.\s?V\.\s?m\.)\s*/).filter((s) => /^Art\./.test(s));
  const cited = parts.find((s) => findArticle(s)) ?? parts[0] ?? "";
  const art = cited ? findArticle(cited) : undefined;
  const law = art ? { article: cited.replace(/\s+/g, " "), text: str(j.articleSummary, 300) || art.text.slice(0, 280) } : undefined;
  const headline = str(j.headline, 120) || undefined;
  if (j.vergleich !== "schlechter") return { ...base, status: "ok", headline, law };

  const told = { headline, explanation: str(j.explanation, 900), law, action: str(j.action, 400) || undefined };
  const missing = str(j.fehlendeTatsache, 200);
  if (missing) return { ...base, ...told, status: "pruefen", explanation: `${told.explanation} Entscheidend ist, ${missing.replace(/^./, (c) => c.toLowerCase()).replace(/\.?$/, ".")}`.trim() };
  if (cited && !art) return { ...base, ...told, status: "pruefen", explanation: `${told.explanation} Den genannten Gesetzesartikel konnten wir nicht bestätigen.`.trim() };
  if (!art || !isMandatory(art)) return { ...base, status: "ok", headline: "Weicht vom Gesetz ab, das ist hier aber erlaubt.", law };
  if (!p.verified) return { ...base, ...told, status: "pruefen", explanation: `${told.explanation} Den Text dieser Klausel haben wir im Vertrag nicht wörtlich gefunden.`.trim() };
  return { ...base, ...told, status: "auffaellig", explanation: told.explanation || undefined };
}

/** Clauses in contract order, one per piece (none lost), then the deposit recomputed in code. */
export function toClauses(pieces: CheckedPiece[], judgments: Judgment[], rawFacts: unknown): Clause[] {
  const byId = new Map(judgments.map((j) => [str(j.id, 10), j]));
  const clauses = pieces.map((p) => decide(p, byId.get(p.id)));

  // Control in code: deposit at most three monthly rents (Art. 257e Abs. 2 OR), counted with the gross rent.
  const f = (rawFacts ?? {}) as Facts;
  if (typeof f.deposit === "number" && typeof f.netRent === "number" && f.deposit > 0 && f.netRent > 0) {
    const gross = f.netRent + (typeof f.extraCosts === "number" ? f.extraCosts : 0);
    const { ok, max } = checkDeposit(f.deposit, gross);
    const clause = clauses.find((c) => c.law?.article.startsWith("Art. 257e")) ?? clauses.find((c) => /depot|kaution|sicherheit/i.test(c.title + c.text));
    const note = `Unsere Kontrolle: Das Depot von ${formatChf(f.deposit)} ist ${ok ? "nicht höher" : "höher"} als drei Monatsmieten (${formatChf(max)}).`;
    const law = { article: "Art. 257e Abs. 2 OR", text: "Bei Wohnungen darf das Depot höchstens drei Monatsmieten betragen." };
    const letterPoint = ok ? undefined : depositPoint(f.deposit, max);
    if (!clause && !ok)
      clauses.push({ id: `k${clauses.length + 1}`, paragraph: "–", title: "Depot", text: "", status: "auffaellig", headline: "Das Depot ist zu hoch", explanation: note, law, action: "Bitte die Vermieterin schriftlich, das Depot auf höchstens drei Monatsmieten zu senken.", letterPoint });
    else if (clause && !ok && clause.status !== "auffaellig") Object.assign(clause, { status: "auffaellig", headline: "Das Depot ist zu hoch", explanation: `${clause.explanation ?? ""} ${note}`.trim(), law, letterPoint });
    else if (clause && !ok) clause.letterPoint = letterPoint;
    else if (clause && ok && clause.status === "auffaellig" && clause.law?.article.startsWith("Art. 257e"))
      Object.assign(clause, { status: "pruefen", explanation: `${clause.explanation ?? ""} ${note}${DISAGREE}`.trim() });
  }
  return clauses;
}
