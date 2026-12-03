import { CalendarDays } from "lucide-react";
import { daysLeftText, type DeadlineInfo } from "@/domain/deadline/deadline";
import { Button } from "./Button";
import { IconTile } from "./IconTile";

type Props = { deadline: DeadlineInfo; text: string; href: string };

export function FristBanner({ deadline, text, href }: Props) {
  if (deadline.status !== "running") return null;
  const left = daysLeftText(deadline.daysLeft);

  return (
    <section
      aria-label="Frist"
      className="flex flex-col gap-4 rounded-card border-[1.5px] border-yellow-deep bg-yellow-soft p-5 lg:flex-row lg:items-center lg:gap-6 lg:py-4 lg:pr-4 lg:pl-6"
    >
      <div className="flex flex-1 items-start gap-4 lg:items-center">
        <IconTile icon={CalendarDays} tone="yellow" />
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
