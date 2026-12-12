import "server-only";
import { checkDeposit, depositPoint } from "@/domain/contract/rules";
import type { Clause, ClauseStatus } from "@/domain/contract/types";
import { formatChf } from "@/domain/money";
import { findArticle } from "./law";

const DOCUMENTS = ["mietvertrag", "mietzinserhoehung", "anderes"] as const;
export type DocumentKind = (typeof DOCUMENTS)[number];

/** What the model says it read. Missing or unknown counts as a lease: a schema slip must not block a real contract. */
export const documentKind = (raw: unknown): DocumentKind => {
  const d = (raw as { document?: unknown } | null)?.document;
  return DOCUMENTS.includes(d as DocumentKind) ? (d as DocumentKind) : "mietvertrag";
};

/** What the model must return (JSON schema, strict). */
export const REVIEW_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["document", "facts", "clauses"],
  properties: {
    // First, so the model decides what it is reading before it judges clauses.
    document: { type: "string", enum: DOCUMENTS },
    facts: {
      type: "object",
      additionalProperties: false,
      required: ["netRent", "extraCosts", "deposit"],
      properties: { netRent: { type: ["number", "null"] }, extraCosts: { type: ["number", "null"] }, deposit: { type: ["number", "null"] } },
    },
    clauses: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["paragraph", "title", "quote", "status", "headline", "explanation", "article", "articleSummary", "action"],
        properties: {
          paragraph: { type: "string" },
          title: { type: "string" },
          quote: { type: "string" },
          status: { type: "string", enum: ["ok", "pruefen", "auffaellig"] },
          headline: { type: "string" },
          explanation: { type: "string" },
          article: { type: ["string", "null"] },
          articleSummary: { type: ["string", "null"] },
          action: { type: ["string", "null"] },
        },
      },
    },
  },
} as const;

type Raw = {
  facts?: { netRent?: number | null; extraCosts?: number | null; deposit?: number | null };
  clauses?: { paragraph?: string; title?: string; quote?: string; status?: string; headline?: string; explanation?: string; article?: string | null; articleSummary?: string | null; action?: string | null }[];
};

const STATUSES: ClauseStatus[] = ["ok", "pruefen", "auffaellig"];
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
/** Letters and digits only, lower case: a quote still matches across line breaks, hyphens and punctuation. */
const letters = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const DISAGREE = " Unsere Kontrolle kommt hier zu einem anderen Ergebnis als die KI. Lass die Klausel von einer Beratungsstelle anschauen.";

/**
 * The model's answer is untrusted: shape and lengths are checked, every cited article must exist in the law text
 * (otherwise it is dropped and the clause is downgraded to «prüfen»), and the deposit is recomputed in code.
 */
export function toClauses(raw: unknown, source?: string): Clause[] {
  const r = (raw ?? {}) as Raw;
  const contract = source === undefined ? undefined : letters(source);
  const clauses: Clause[] = (Array.isArray(r.clauses) ? r.clauses : []).slice(0, 60).map((c, i) => {
    let status = STATUSES.includes(c.status as ClauseStatus) ? (c.status as ClauseStatus) : "pruefen";
    let explanation = str(c.explanation, 900);
    const cited = str(c.article, 40);
    const art = cited ? findArticle(cited) : undefined;
    if (cited && !art) {
      status = status === "ok" ? "ok" : "pruefen";
      explanation += " Den genannten Gesetzesartikel konnten wir nicht bestätigen.";
    } else if (status === "auffaellig" && !art) status = "pruefen"; // «auffällig» goes into the letter: only with a law it breaks
    // A quote that is not in the contract means the model judged something it made up: never «auffällig» then.
    const quote = letters(str(c.quote, 400));
    if (status === "auffaellig" && contract !== undefined && quote && !contract.includes(quote)) {
      status = "pruefen";
      explanation += " Den zitierten Text haben wir im Vertrag nicht wörtlich gefunden.";
    }
    return {
      id: `k${i + 1}`,
      paragraph: str(c.paragraph, 20) || `${i + 1}.`,
      title: str(c.title, 80) || "Klausel",
      text: str(c.quote, 400),
      status,
      headline: str(c.headline, 120) || undefined,
      explanation: explanation || undefined,
      law: art ? { article: cited.replace(/\s+/g, " "), text: str(c.articleSummary, 300) || art.text.slice(0, 280) } : undefined,
      action: str(c.action, 400) || undefined,
    };
  });

  // Control in code: deposit at most three monthly rents (Art. 257e Abs. 2 OR), counted with the gross rent.
  const f = r.facts ?? {};
  if (typeof f.deposit === "number" && typeof f.netRent === "number" && f.deposit > 0 && f.netRent > 0) {
    const gross = f.netRent + (typeof f.extraCosts === "number" ? f.extraCosts : 0);
    const { ok, max } = checkDeposit(f.deposit, gross);
    const clause = clauses.find((c) => c.law?.article.startsWith("Art. 257e")) ?? clauses.find((c) => /depot|kaution|sicherheit/i.test(c.title + c.text));
    const note = `Unsere Kontrolle: Das Depot von ${formatChf(f.deposit)} ist ${ok ? "nicht höher" : "höher"} als drei Monatsmieten (${formatChf(max)}).`;
    const law = { article: "Art. 257e Abs. 2 OR", text: "Bei Wohnungen darf das Depot höchstens drei Monatsmieten betragen." };
    const letterPoint = ok ? undefined : depositPoint(f.deposit, max);
    if (!clause && !ok)
      clauses.push({ id: `k${clauses.length + 1}`, paragraph: "–", title: "Depot", text: "", status: "auffaellig", headline: "Das Depot ist zu hoch", explanation: note, law, action: "Bitte die Vermieterin schriftlich, das Depot auf höchstens drei Monatsmieten zu senken.", letterPoint });
    else if (clause && !ok && clause.status !== "auffaellig") Object.assign(clause, { status: "auffaellig", explanation: `${clause.explanation ?? ""} ${note}`.trim(), law, letterPoint });
    else if (clause && !ok) clause.letterPoint = letterPoint;
    else if (clause && ok && clause.status === "auffaellig" && clause.law?.article.startsWith("Art. 257e"))
      Object.assign(clause, { status: "pruefen", explanation: `${clause.explanation ?? ""} ${note}${DISAGREE}`.trim() });
  }
  return clauses;
}
