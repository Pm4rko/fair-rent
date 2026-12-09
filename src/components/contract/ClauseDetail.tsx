import { Scale } from "lucide-react";
import { LawLink } from "@/components/LawLink";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { Clause } from "@/domain/contract/types";
import type { Analysis } from "@/services/types";
import { statusBadge } from "./ClauseList";

/** `letterPoints`: how many clauses the letter to the landlord covers; the button shows only on a clause that is one of them. */
type Props = { clause: Clause; source: Analysis["source"]; letterPoints?: number; onLetter?: () => void };

export function ClauseDetail({ clause, source, letterPoints, onLetter }: Props) {
  const badge = statusBadge[clause.status];
  return (
    <article aria-labelledby={`clause-${clause.id}`} className="flex flex-col">
      <div className="flex items-center justify-between gap-3">
        <p className="t-meta">
          {clause.paragraph} · {clause.title}
        </p>
        <Badge tone={badge.tone}>{badge.label}</Badge>
      </div>
      <h2 id={`clause-${clause.id}`} className="t-h2 mt-3 lg:mt-4">
        {clause.headline ?? clause.title}
      </h2>

      {clause.explanation && (
        <>
          <h3 className="mt-4 text-sm/5 font-semibold text-ink max-lg:sr-only">Was heisst das?</h3>
          <p className="t-body mt-1 text-ink-2">{clause.explanation}</p>
        </>
      )}

      {clause.law && (
        <div className="mt-4 rounded-[14px] bg-green-soft px-4 py-3.5">
          <p className="flex items-center gap-2 text-[15px]/5 font-semibold text-ink">
            <Scale size={18} aria-hidden />
            <LawLink article={clause.law.article} />
          </p>
          <p className="t-body-s mt-1 text-ink-2">{clause.law.text}</p>
        </div>
      )}

      {clause.action && (
        <>
          <h3 className="mt-5 text-sm/5 font-semibold text-ink">Was du tun kannst</h3>
          <p className="t-body mt-1 text-ink-2">{clause.action}</p>
        </>
      )}
      {onLetter && (
        <Button variant="primary" arrow onClick={onLetter} className="mt-4 w-full">
          {letterPoints && letterPoints > 1 ? `Musterbrief ansehen (alle ${letterPoints} Punkte)` : "Musterbrief ansehen"}
        </Button>
      )}

      <div className="mt-4">
        <Notice tone="info">
          {source === "analyzed"
            ? "KI-Einschätzung, mit fester Gesetzesregel abgeglichen. Keine Rechtsberatung."
            : "Beispiel-Einschätzung – keine Rechtsberatung."}
        </Notice>
      </div>
    </article>
  );
}
