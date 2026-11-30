import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Stepper } from "@/components/ui/Stepper";

/** Page frame of the contract flow: 1280 px content, 776/440 columns with 64 px gap from 1024 px. */
export const frame = "mx-auto w-full max-w-[1344px] px-4 pt-4 pb-12 lg:px-8 lg:pt-10 lg:pb-20";
export const columns = "flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,776fr)_minmax(0,440fr)] lg:items-start lg:gap-16";

export function StepHeader({ back, step, label }: { back: string; step: number; label: string }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <Link href={back} className="group -ml-1 inline-flex h-11 items-center gap-2.5 self-start pr-2 text-base/6 font-semibold text-ink">
        <span className="grid size-10 place-items-center rounded-full border border-line bg-paper transition-colors group-hover:border-ink">
          <ChevronLeft size={20} strokeWidth={2} aria-hidden />
        </span>
        Zurück
      </Link>
      <div className="lg:w-80">
        <Stepper step={step} total={3} label={label} />
      </div>
    </div>
  );
}

/** Shown until the flow state is hydrated or a simulated service has answered. */
export function PageSkeleton() {
  const bar = "rounded-card bg-surface motion-safe:animate-pulse";
  return (
    <div className={frame} aria-busy="true">
      <span className="sr-only" role="status">Wird geladen …</span>
      <div className={`${bar} h-11 w-40`} />
      <div className={`${bar} mt-8 h-12 max-w-[640px]`} />
      <div className={`${columns} mt-8`}>
        <div className={`${bar} h-80`} />
        <div className={`${bar} h-64`} />
      </div>
    </div>
  );
}

export function ContractEmpty({ title, text }: { title: string; text: string }) {
  return (
    <div className={frame}>
      <Card className="mx-auto mt-6 flex max-w-[560px] flex-col items-start gap-4">
        <h1 className="t-h2">{title}</h1>
        <p className="t-body text-ink-2">{text}</p>
        <Button variant="primary" arrow href="/vertrag">
          Vertrag hochladen
        </Button>
      </Card>
    </div>
  );
}
