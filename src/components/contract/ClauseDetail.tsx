import { Scale } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import type { Clause } from "@/domain/contract/types";
import type { Analysis } from "@/services/types";
import { statusBadge } from "./ClauseList";

type Props = { clause: Clause; source: Analysis["source"]; onLetter: () => void };

export function ClauseDetail({ clause, source, onLetter }: Props) {
  const badge = statusBadge[clause.status];
  return (
    <article aria-labelledby={`clause-${clause.id}`} className="flex flex-col">
      <div className="flex items-center justify-between gap-3">
        <p className="t-label-mono text-ink-2">
          {clause.paragraph}&nbsp;&nbsp;{clause.title}
        </p>
        <Badge tone={badge.tone}>{badge.label}</Badge>
      </div>
      <h2 id={`clause-${clause.id}`} className="t-h2 mt-3 lg:mt-4">
        {clause.headline ?? clause.title}
      </h2>

      {clause.explanation && (
        <>
          <h3 className="mt-4 text-sm/5 font-semibold text-ink max-lg:sr-only">Was heisst das?</h3>
          <p className="t-body mt-1 text-ink-2 lg:text-[17px]/6">{clause.explanation}</p>
        </>
      )}

      {clause.law && (
        <div className="mt-4 rounded-[14px] bg-petrol-soft px-4 py-3.5">
          <p className="flex items-center gap-2 font-mono text-[15px]/5 font-medium text-petrol">
            <Scale size={18} aria-hidden />
            {clause.law.article}
          </p>
          <p className="t-body-s mt-1 text-ink-2">{clause.law.text}</p>
        </div>
      )}

      {clause.action && (
        <>
          <h3 className="mt-5 text-sm/5 font-semibold text-ink">Was du tun kannst</h3>
          <p className="t-body mt-1 text-ink-2 lg:text-[17px]/6">{clause.action}</p>
        </>
      )}
      {clause.letter && (
        <Button variant="primary" arrow onClick={onLetter} className="mt-4 w-full">
          Musterbrief ansehen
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
