import { BackLink } from "@/components/BackLink";
import { Stepper } from "@/components/ui/Stepper";
import { CONTRACT_STEPS } from "@/components/flow-steps";

export function StepHeader({ back, step }: { back: string; step: number }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <BackLink href={back}>Zurück</BackLink>
      <div className="lg:w-[360px]">
        <Stepper steps={CONTRACT_STEPS} current={step} />
      </div>
    </div>
  );
}
