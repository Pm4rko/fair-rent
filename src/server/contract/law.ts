import "server-only";
import data from "@/data/mietrecht.json";

type Article = { law: "OR" | "VMWG"; art: string; title: string; text: string };
const articles = data.articles as Article[];

/** «Art. 257e Abs. 2 OR» -> the article, or undefined when the law text does not have it (an invented citation). */
export function findArticle(ref: string): Article | undefined {
  const m = /^Art\.\s*(\d+[a-z]?)\b.*\b(OR|VMWG)$/.exec(ref.trim());
  return m ? articles.find((a) => a.law === m[2] && a.art === m[1]) : undefined;
}

export const lawSource = data.source.consolidation;

const key = (a: Article) => `${a.law} ${a.art}`;
const ids = (law: "OR" | "VMWG", list: string) => list.split(" ").map((art) => `${law} ${art}`);

/**
 * Articles a lease may not undercut to the tenant's disadvantage. Only a clause worse than one of these is «auffällig»;
 * worse than any other article is a permitted deviation. The model never decides this.
 * TEXT: the article's own wording says so (quoted). Checked against src/data/mietrecht.json.
 */
const MANDATORY_TEXT: Record<string, string> = {
  "OR 254": "Koppelungsgeschäft «ist nichtig»",
  "OR 256": "Abs. 2: «Abweichende Vereinbarungen zum Nachteil des Mieters sind nichtig»",
  "OR 257e": "Abs. 2: «darf der Vermieter höchstens drei Monatszinse als Sicherheit verlangen»",
  "OR 265": "«können nicht im Voraus auf das Recht verzichten, … zu verrechnen»",
  "OR 266a": "Abs. 1: gesetzliche Fristen und Termine, «sofern sie keine längere Frist oder keinen anderen Termin vereinbart haben»",
  "OR 266c": "Frist von drei Monaten (mit Art. 266a Abs. 1: nur längere Fristen vereinbar)",
  ...Object.fromEntries(ids("OR", "266l 266m 266n 266o").map((k) => [k, "Art. 266o: Kündigung «ist nichtig», wenn sie den Artikeln 266l–266n nicht entspricht"])),
  "OR 267": "Abs. 2: Entschädigung über den Schaden hinaus «sind nichtig»",
  "OR 269b": "Indexmiete «nur gültig, wenn» mindestens fünf Jahre und Landesindex",
  "OR 269c": "Staffelmiete «nur gültig, wenn» …",
  "OR 269d": "Abs. 2: Mietzinserhöhung «ist nichtig», wenn ohne Formular, ohne Begründung oder mit Kündigungsandrohung",
  ...Object.fromEntries(ids("OR", "271 271a 272 272a 272b 272c 272d 273 273a 273b 273c").map((k) => [k, "Art. 273c: auf Rechte nach diesem Abschnitt nur verzichten, wenn ausdrücklich vorgesehen; «Abweichende Vereinbarungen sind nichtig»"])),
};

/**
 * LEHRE: zwingend nach herrschender Lehre und Rechtsprechung, nicht aus dem Wortlaut allein.
 * shortcut: not yet backed by a source in this repo, have it confirmed (e.g. Mieterverband) before relying on it in public.
 */
const MANDATORY_LEHRE = [
  ...ids("OR", "257a 257b 257d 257f 259 259a 259b 259c 259d 259e 259f 259g 259h 259i 262 264 269 269a 270 270a 270b 270c 270d 270e"),
  ...ids("VMWG", "4 5 6 8 19 20"),
];

export const isMandatory = (a: Article) => key(a) in MANDATORY_TEXT || MANDATORY_LEHRE.includes(key(a));

// Which articles a clause needs, by its words. Only routing: the model may still cite any article, the code checks it.
const TOPICS: [RegExp, string[]][] = [
  [/depot|kaution|sicherheit|garantie/i, ids("OR", "257e")],
  [/nebenkosten|akonto|pauschal|heiz|warmwasser|hauswart|betriebskosten|abrechnung/i, [...ids("OR", "257a 257b"), ...ids("VMWG", "4 5 6 7 8")]],
  [/kündig|termin|frist|mietdauer|befrist|vertragsdauer/i, [...ids("OR", "255 266 266a 266c 266l 266m 266n 266o 271 271a 272 273c"), ...ids("VMWG", "9")]],
  [/mietzins|nettomiete|bruttomiete|erhöh|index|staffel|teuerung|referenzzins/i, [...ids("OR", "257 257c 257d 269 269a 269b 269c 269d 270 270a 270b"), ...ids("VMWG", "11 12 12a 13 16 17 19 20")]],
  [/untermiet|untervermiet/i, ids("OR", "262 273b")],
  [/mangel|mängel|reparatur|unterhalt|ausbesser|instand|schaden|herabsetz/i, ids("OR", "256 259 259a 259b 259d 259e 259g")],
  [/rückgabe|auszug|abnahme|reinigung|streich|wiederherstell|ende des miet/i, ids("OR", "267 267a")],
  [/umbau|renovation|erneuer|veränder|änderung/i, ids("OR", "260 260a")],
  [/übertrag|nachmiet|ersatzmiet|vorzeitig/i, ids("OR", "263 264")],
  [/verrechn/i, ids("OR", "265")],
  [/versicher|kauf|koppel|verpflichtet.*abzuschliessen/i, [...ids("OR", "254"), ...ids("VMWG", "3")]],
  [/sorgfalt|hausordnung|rücksicht|lärm|tier|meld|besichtig|zutritt|duld/i, ids("OR", "257f 257g 257h")],
];
const BASE = ids("OR", "253a 256 273c");

/** Law text for a batch of clauses: only the articles their topics need, headed the way citations must be written. */
export function lawFor(texts: string[]): string {
  const all = texts.join("\n");
  const want = new Set([...BASE, ...TOPICS.flatMap(([re, list]) => (re.test(all) ? list : []))]);
  return articles.filter((a) => want.has(key(a))).map((a) => `Art. ${a.art} ${a.law} (${a.title})\n${a.text}`).join("\n\n");
}
