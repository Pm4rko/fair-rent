import type { ReactNode } from "react";
import { frame } from "@/components/layout";
import { PageTransition } from "@/components/motion/PageTransition";

/** Frame of the legal pages: one reading column. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <PageTransition>
      <div className={frame}>
        <article className="mx-auto max-w-[68ch]">
          <h1 className="t-h1">{title}</h1>
          <p className="t-body-s mt-2 text-muted">Stand: {updated}</p>
          <div className="legal mt-8 flex flex-col gap-6 text-ink-2">{children}</div>
        </article>
      </div>
    </PageTransition>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="t-h3 text-ink">{title}</h2>
      {children}
    </section>
  );
}
