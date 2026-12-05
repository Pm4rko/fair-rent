import { ExternalLink } from "lucide-react";
import { lawHref } from "@/domain/law";

/** A law article as a link to its text on fedlex (new tab); plain text when there is no verified link. */
export function LawLink({ article, className }: { article: string; className?: string }) {
  const href = lawHref(article);
  if (!href) return <span className={className}>{article}</span>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 underline decoration-1 underline-offset-4 hover:decoration-2 ${className ?? ""}`}>
      {article}
      <ExternalLink size={14} strokeWidth={2} aria-hidden />
      <span className="sr-only">(Gesetzestext auf fedlex.admin.ch, neues Fenster)</span>
    </a>
  );
}
