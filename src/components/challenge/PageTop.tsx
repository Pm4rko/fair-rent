import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Stepper } from "@/components/ui/Stepper";

/** Page frame of screens 07–10: content width 1280 px, back link, optional stepper, title and lead. */
export function Page({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[1344px] px-4 pt-4 pb-10 lg:px-8 lg:pt-10 lg:pb-16">{children}</div>;
}

type TopProps = { back: string; step?: number; stepLabel?: string; title: ReactNode; lead?: ReactNode; badge?: ReactNode };
export function PageTop({ back, step, stepLabel, title, lead, badge }: TopProps) {
  return (
    <div className="mb-6 flex flex-col gap-5 lg:mb-10 lg:gap-10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Link href={back} className="inline-flex min-h-11 items-center gap-3 self-start rounded-full pr-2 text-base/6 font-medium text-ink">
          <span className="grid size-11 place-items-center rounded-full border border-line bg-paper" aria-hidden>
            <ChevronLeft size={20} strokeWidth={2} />
          </span>
          Zurück
        </Link>
        {step && stepLabel && (
          <div className="lg:w-80">
            <Stepper step={step} total={3} label={stepLabel} />
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex flex-col-reverse items-start gap-3 lg:flex-row lg:items-center lg:gap-5">
          <h1 className="t-h1">{title}</h1>
          {badge}
        </div>
        {lead && <p className="t-body-l max-w-[820px] text-ink-2">{lead}</p>}
      </div>
    </div>
  );
}

/** Two columns from 1024 px (main 776, side 440, gap 64); one column below. */
export const twoCols = "flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,776fr)_minmax(0,440fr)] lg:items-start lg:gap-16";

export function Skeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <span className="sr-only">Wird geladen …</span>
      <div className="h-10 w-2/3 animate-pulse rounded-input bg-surface" />
      <div className="h-6 w-1/2 animate-pulse rounded-input bg-surface" />
      <div className="mt-4 h-64 animate-pulse rounded-card bg-surface" />
    </div>
  );
}

export function EmptyState({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <Card className="flex max-w-[776px] flex-col items-start gap-4">
      <h2 className="t-h2">{title}</h2>
      <p className="t-body text-ink-2">{text}</p>
      <Button variant="primary" arrow href={href}>
        {cta}
      </Button>
    </Card>
  );
}
