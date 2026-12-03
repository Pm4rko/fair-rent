"use client";

import { useState } from "react";
import { ratingLabel, type CantonComparison } from "@/domain/rent/compare";
import { cantonName, type CantonCode } from "@/domain/rent/cantons";
import { formatChf } from "@/domain/money";
import { cn } from "@/components/ui/cn";
import { signedPct } from "./canton-colors";

type Sort = "kanton" | "abweichung";
type Props = { comparisons: CantonComparison[]; selected: CantonCode | null; onSelect: (c: CantonCode) => void };

/** The map as a table: the same facts without relying on colour or a pointer, sortable by name or difference. */
export function CantonList({ comparisons, selected, onSelect }: Props) {
  const [sort, setSort] = useState<Sort>("kanton");
  const rows =
    sort === "kanton"
      ? comparisons
      : [...comparisons].sort((a, b) => (b.diffPct ?? -Infinity) - (a.diffPct ?? -Infinity));
  const header = (key: Sort, label: string) => (
    <th scope="col" aria-sort={sort === key ? (key === "kanton" ? "ascending" : "descending") : "none"} className="px-3 py-2 text-left font-semibold">
      <button type="button" onClick={() => setSort(key)} className="tap -mx-1 rounded-[8px] px-1 py-1 hover:text-forest">
        {label}
      </button>
    </th>
  );
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-sm/5">
        <thead className="text-ink-2">
          <tr className="border-b border-line">
            {header("kanton", "Kanton")}
            <th scope="col" className="px-3 py-2 text-right font-semibold">Durchschnitt</th>
            {header("abweichung", "Abweichung")}
            <th scope="col" className="px-3 py-2 text-left font-semibold">Bewertung</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.canton} className={cn("border-b border-line", selected === c.canton && "bg-green-soft/50")}>
              <th scope="row" className="px-3 py-1 text-left font-medium">
                <button
                  type="button"
                  aria-pressed={selected === c.canton}
                  onClick={() => onSelect(c.canton)}
                  className="tap min-h-11 text-left text-ink hover:text-forest"
                >
                  {cantonName(c.canton)}
                </button>
              </th>
              <td className="px-3 py-1 text-right t-num">{c.avg === null ? "–" : formatChf(c.avg)}</td>
              <td className="px-3 py-1 t-num">{c.diffPct === null ? "–" : signedPct(c.diffPct)}</td>
              <td className="px-3 py-1 text-ink-2">{c.rating ? ratingLabel(c.rating) : "Zu wenig Daten"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
