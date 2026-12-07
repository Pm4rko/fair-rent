import { buildPetition } from "@/domain/challenge/petition";
import type { IsoDate } from "@/domain/date";
import type { Comparable } from "@/domain/challenge/comparables";
import type { RentInput } from "@/state/flow";
import { cn } from "@/components/ui/cn";

type Props = { rent: RentInput & { handover: IsoDate; plz: string; place: string }; previousRent: number | null; hardship: boolean | null; today: IsoDate; comparables?: Comparable[]; builtYear?: number | null; className?: string };

/** The petition letter; `data-print` makes it the only thing print.css lets through. */
export function PetitionPreview({ rent, previousRent, hardship, today, comparables, builtYear, className }: Props) {
  const p = buildPetition({ ...rent, previousRent, hardship, today, comparables, builtYear });
  return (
    <article data-print aria-label="Gesuch" className={cn("rounded-card border border-line bg-paper p-6 lg:px-10 lg:py-12", className)}>
      <div className="t-body-s flex flex-col gap-5 text-ink-2 sm:flex-row sm:justify-between sm:gap-10">
        <p>
          [Dein Name]
          <br />
          [Deine Adresse], {rent.plz} {rent.place}
        </p>
        <p className="sm:max-w-[240px]">
          <span className="t-meta block">Einschreiben</span>
          {p.authority}
        </p>
      </div>
      <p className="t-body-s mt-8 text-muted">{p.dateLine}</p>
      <h2 className="mt-5 text-base/6 font-semibold text-ink">{p.subject}</h2>
      <div className="t-body mt-4 flex flex-col gap-4 whitespace-pre-line text-ink">
        {p.body.split("\n\n").map((para) => (
          <p key={para}>{para}</p>
        ))}
      </div>
    </article>
  );
}
