import type { ReactNode } from "react";
import { frame } from "@/components/layout";
import { PageTransition } from "@/components/motion/PageTransition";
import { BrandMark } from "@/components/shell/BrandMark";

/** Narrow, centred frame for the account pages. */
export function AuthShell({ title, lead, children, footer }: { title: string; lead?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <PageTransition>
      <div className={frame}>
        <div className="mx-auto flex w-full max-w-[440px] flex-col gap-6 lg:pt-6">
          <BrandMark size={48} tile />
          <div>
            <h1 className="t-h1">{title}</h1>
            {lead && <p className="t-body mt-2 text-ink-2">{lead}</p>}
          </div>
          <div className="rounded-card border border-line bg-paper p-5 lg:p-7">{children}</div>
          {footer && <div className="t-body-s text-ink-2">{footer}</div>}
        </div>
      </div>
    </PageTransition>
  );
}
