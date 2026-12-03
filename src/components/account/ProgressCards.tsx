"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Notice } from "@/components/ui/Notice";
import { computeChallengeDeadline } from "@/domain/deadline/deadline";
import { formatDateCh, type IsoDate } from "@/domain/date";
import { formatChf } from "@/domain/money";
import { cantonName } from "@/domain/rent/cantons";
import { services } from "@/services";
import { useFlow } from "@/state/FlowProvider";
import type { FlowState } from "@/state/flow";

export const accountCard = "rounded-card border border-line bg-paper p-5 lg:p-7";
export const accountLink = "link-draw mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-green-ink";

/**
 * «Dein Vergleich» and «Anfechtung». They read this browser's progress first: right after sign-up the account has not
 * saved it yet (AccountSync saves a moment later), and once synced both are the same. The saved progress fills in when
 * this browser has none.
 */
export function ProgressCards({ saved, reminder, reminderSimulated }: { saved: FlowState["rent"]; reminder: IsoDate | null; reminderSimulated: boolean }) {
  const { state, ready } = useFlow();
  const rent = (ready ? state.rent : null) ?? saved;
  const deadline = rent?.handover ? computeChallengeDeadline(rent.handover, services.clock.today()) : null;
  const rooms = rent ? (rent.rooms === 5.5 ? "5+" : String(rent.rooms)) : "";

  return (
    <>
      <section className={accountCard} aria-labelledby="k-vergleich">
        <h2 id="k-vergleich" className="t-h3">Dein Vergleich</h2>
        {rent ? (
          <>
            <p className="t-body mt-2 text-ink-2">
              {rooms} Zimmer · Nettomiete {formatChf(rent.netRent)}
              {rent.canton && ` · Kanton ${cantonName(rent.canton)}`}
            </p>
            <Link href="/vergleich/ergebnis" className={accountLink}>
              <span className="ld">Ergebnis ansehen</span>
              <ArrowRight size={18} aria-hidden />
            </Link>
          </>
        ) : (
          <>
            <p className="t-body mt-2 text-ink-2">Noch kein Vergleich gespeichert.</p>
            <Link href="/vergleich" className={accountLink}>
              <span className="ld">Miete vergleichen</span>
              <ArrowRight size={18} aria-hidden />
            </Link>
          </>
        )}
      </section>

      <section className={accountCard} aria-labelledby="k-anfechtung">
        <h2 id="k-anfechtung" className="t-h3">Anfechtung</h2>
        {deadline ? (
          <p className="t-body mt-2 text-ink-2">
            {deadline.status === "expired" ? "Die Frist ist abgelaufen" : `Frist bis ${formatDateCh(deadline.deadline)}`}
            {reminder && ` · Erinnerung für den ${formatDateCh(reminder)} gewünscht`}
          </p>
        ) : (
          <p className="t-body mt-2 text-ink-2">Mit dem Mietbeginn berechnen wir deine Frist.</p>
        )}
        <Link href="/anfechtung" className={accountLink}>
          <span className="ld">Zur Anfechtung</span>
          <ArrowRight size={18} aria-hidden />
        </Link>
        {reminder && reminderSimulated && (
          <div className="mt-4">
            <Notice tone="demo">Testmodus – es wird keine E-Mail verschickt.</Notice>
          </div>
        )}
      </section>
    </>
  );
}
