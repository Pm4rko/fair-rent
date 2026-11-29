import { CalendarDays } from "lucide-react";
import type { DeadlineInfo } from "@/domain/deadline/deadline";
import { Button } from "./Button";

type Props = { deadline: DeadlineInfo; text: string; href: string };

export function FristBanner({ deadline, text, href }: Props) {
  if (deadline.status !== "running") return null;
  const n = deadline.daysLeft;
  const left = n === 0 ? "heute letzter Tag" : `noch ${n} ${n === 1 ? "Tag" : "Tage"}`;

  return (
    <section
      aria-label="Frist"
      className="flex flex-col gap-4 rounded-card border border-warn/50 bg-warn-soft p-5 lg:flex-row lg:items-center lg:gap-6 lg:py-4 lg:pr-4 lg:pl-6"
    >
      <div className="flex flex-1 items-start gap-4 lg:items-center">
        <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-paper text-warn" aria-hidden>
          <CalendarDays size={22} strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <p className="text-base/6 font-semibold text-ink">Frist läuft: {left} zum Anfechten</p>
          <p className="t-body-s mt-0.5 text-ink-2">{text}</p>
        </div>
      </div>
      <Button variant="primary" size="m" arrow href={href} className="w-full lg:w-auto">
        Anfechtung prüfen
      </Button>
    </section>
  );
}
