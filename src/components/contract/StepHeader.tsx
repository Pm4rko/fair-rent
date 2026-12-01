import { BackLink } from "@/components/BackLink";
import { Stepper } from "@/components/ui/Stepper";

export function StepHeader({ back, step, label }: { back: string; step: number; label: string }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <BackLink href={back}>Zurück</BackLink>
      <div className="lg:w-80">
        <Stepper step={step} total={3} label={label} />
      </div>
    </div>
  );
}
