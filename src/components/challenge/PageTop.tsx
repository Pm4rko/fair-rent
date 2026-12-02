import type { ReactNode } from "react";
import { BackLink } from "@/components/BackLink";
import { frame } from "@/components/layout";
import { Stepper } from "@/components/ui/Stepper";
import { CHALLENGE_STEPS } from "@/components/flow-steps";

/** Page frame of screens 07–10. */
export function Page({ children }: { children: ReactNode }) {
  return <div className={frame}>{children}</div>;
}

type TopProps = { back: string; historyBack?: boolean; step?: number; title: ReactNode; lead?: ReactNode; badge?: ReactNode };
export function PageTop({ back, historyBack, step, title, lead, badge }: TopProps) {
  return (
    <div className="mb-6 flex flex-col gap-5 lg:mb-10 lg:gap-10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <BackLink href={back} historyBack={historyBack}>
          Zurück
        </BackLink>
        {step && (
          <div className="lg:w-[360px]">
            <Stepper steps={CHALLENGE_STEPS} current={step} />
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
