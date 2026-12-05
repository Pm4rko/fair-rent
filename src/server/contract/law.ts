import "server-only";
import data from "@/data/mietrecht.json";

type Article = { law: "OR" | "VMWG"; art: string; title: string; text: string };
const articles = data.articles as Article[];

/** «Art. 257e Abs. 2 OR» -> the article, or undefined when the law text does not have it (an invented citation). */
export function findArticle(ref: string): Article | undefined {
  const m = /^Art\.\s*(\d+[a-z]?)\b.*\b(OR|VMWG)$/.exec(ref.trim());
  return m ? articles.find((a) => a.law === m[2] && a.art === m[1]) : undefined;
}

/** The whole Mietrecht as the AI's reference: one block per article, headed the way citations must be written. */
export const lawText = articles.map((a) => `Art. ${a.art} ${a.law} (${a.title})\n${a.text}`).join("\n\n");
export const lawSource = data.source.consolidation;
