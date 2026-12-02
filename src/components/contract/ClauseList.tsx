"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronRight, XCircle } from "lucide-react";
import { IconTile } from "@/components/ui/IconTile";
import { Badge } from "@/components/ui/Badge";
import { cn, lift, press } from "@/components/ui/cn";
import type { Clause, ClauseStatus } from "@/domain/contract/types";

export const statusBadge: Record<ClauseStatus, { tone: "ok" | "warn" | "bad"; label: string }> = {
  ok: { tone: "ok", label: "Unauffällig" },
  pruefen: { tone: "warn", label: "Prüfen" },
  auffaellig: { tone: "bad", label: "Auffällig" },
};
const statusIcon = {
  ok: { icon: CheckCircle2, tone: "green" },
  pruefen: { icon: AlertTriangle, tone: "warn" },
  auffaellig: { icon: XCircle, tone: "bad" },
} as const;

type Props = { clauses: Clause[]; selectedId: string | null; onSelect: (id: string) => void };

/** Flagged clauses always visible; unremarkable ones fold behind a toggle. Only flagged clauses have a detail. */
export function ClauseList({ clauses, selectedId, onSelect }: Props) {
  const [all, setAll] = useState(false);
  const hidden = clauses.filter((c) => c.status === "ok").length;
  const shown = all ? clauses : clauses.filter((c) => c.status !== "ok");

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {shown.map((c) => {
          const selected = c.id === selectedId;
          const selectable = c.status !== "ok";
          const body = (
            <>
              <IconTile icon={statusIcon[c.status].icon} tone={statusIcon[c.status].tone} size={36} />
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="t-meta">
                    {c.paragraph} · {c.title}
                  </span>
                  <Badge tone={statusBadge[c.status].tone}>{statusBadge[c.status].label}</Badge>
                </span>
                <span className="t-body text-ink">{c.text}</span>
              </span>
              {selectable && !selected && (
                <ChevronRight size={20} className="mt-2 shrink-0 text-ink-2 transition-transform duration-200 motion-safe:group-hover:translate-x-0.5" aria-hidden />
              )}
            </>
          );
          const cls = cn(
            "flex w-full gap-4 rounded-[16px] border px-4 py-4 text-left lg:px-5",
            selected ? "border-forest bg-green-soft ring-1 ring-forest" : "border-line bg-paper",
          );
          return (
            <li key={c.id}>
              {selectable ? (
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelect(c.id)}
                  className={cn(cls, press, selected ? "transition-[scale] duration-100" : cn("group hover:border-line-strong", lift))}
                >
                  {body}
                </button>
              ) : (
                <div className={cls}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          aria-expanded={all}
          onClick={() => setAll(!all)}
          className="t-body-s -my-1 min-h-11 self-start text-ink-2 underline-offset-2 hover:underline"
        >
          {all ? "Nur auffällige Klauseln zeigen" : `… ${hidden} weitere unauffällige Klauseln`}
        </button>
      )}
    </div>
  );
}
