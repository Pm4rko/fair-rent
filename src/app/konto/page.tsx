import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { frame } from "@/components/layout";
import { PageTransition } from "@/components/motion/PageTransition";
import { DeleteAccount, SignOutButton } from "@/components/account/AccountActions";
import { Notice } from "@/components/ui/Notice";
import { auth, mailer } from "@/server/auth";
import { getReminder, loadSnapshot } from "@/server/account";
import { hasSharedThisYear } from "@/server/community";
import { computeChallengeDeadline } from "@/domain/deadline/deadline";
import { formatDateCh } from "@/domain/date";
import { formatChf } from "@/domain/money";
import { cantonName } from "@/domain/rent/cantons";
import { services } from "@/services";

export const metadata: Metadata = { title: "Mein FairRent" };

const card = "rounded-card border border-line bg-paper p-5 lg:p-7";
const link = "link-draw mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-green-ink";

export default async function Konto() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/anmelden?zurueck=/konto");
  const [snapshot, reminder, shared] = await Promise.all([
    loadSnapshot(session.user.id),
    getReminder(session.user.id),
    hasSharedThisYear(session.user.id),
  ]);
  const rent = snapshot?.rent ?? null;
  const deadline = rent?.handover ? computeChallengeDeadline(rent.handover, services.clock.today()) : null;
  const rooms = rent ? (rent.rooms === 5.5 ? "5+" : String(rent.rooms)) : "";

  return (
    <PageTransition>
      <div className={frame}>
        <h1 className="t-h1">Mein FairRent</h1>
        <p className="t-body mt-2 text-ink-2">Angemeldet als {session.user.email}</p>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <section className={card} aria-labelledby="k-vergleich">
            <h2 id="k-vergleich" className="t-h3">Dein Vergleich</h2>
            {rent ? (
              <>
                <p className="t-body mt-2 text-ink-2">
                  {rooms} Zimmer · Nettomiete {formatChf(rent.netRent)}
                  {rent.canton && ` · Kanton ${cantonName(rent.canton)}`}
                </p>
                <Link href="/vergleich/ergebnis" className={link}>
                  <span className="ld">Ergebnis ansehen</span>
                  <ArrowRight size={18} aria-hidden />
                </Link>
              </>
            ) : (
              <>
                <p className="t-body mt-2 text-ink-2">Noch kein Vergleich gespeichert.</p>
                <Link href="/vergleich" className={link}>
                  <span className="ld">Miete vergleichen</span>
                  <ArrowRight size={18} aria-hidden />
                </Link>
              </>
            )}
          </section>

          <section className={card} aria-labelledby="k-anfechtung">
            <h2 id="k-anfechtung" className="t-h3">Anfechtung</h2>
            {deadline ? (
              <p className="t-body mt-2 text-ink-2">
                {deadline.status === "expired" ? "Die Frist ist abgelaufen" : `Frist bis ${formatDateCh(deadline.deadline)}`}
                {reminder && ` · Erinnerung für den ${formatDateCh(reminder)} gewünscht`}
              </p>
            ) : (
              <p className="t-body mt-2 text-ink-2">Mit dem Mietbeginn berechnen wir deine Frist.</p>
            )}
            <Link href="/anfechtung" className={link}>
              <span className="ld">Zur Anfechtung</span>
              <ArrowRight size={18} aria-hidden />
            </Link>
            {reminder && mailer.isSimulated && (
              <div className="mt-4">
                <Notice tone="demo">Testmodus – es wird keine E-Mail verschickt.</Notice>
              </div>
            )}
          </section>

          <section className={`${card} lg:col-span-2`} aria-labelledby="k-teilen">
            <h2 id="k-teilen" className="t-h3">Miete teilen</h2>
            <p className="t-body mt-2 text-ink-2">
              {shared ? "Du hast deine Miete dieses Jahr anonym geteilt – danke." : "Teile deine Miete anonym, damit Vergleiche ehrlicher werden."}
            </p>
            {!shared && (
              <Link href="/miete-teilen" className={link}>
                <span className="ld">Miete teilen</span>
                <ArrowRight size={18} aria-hidden />
              </Link>
            )}
          </section>

          <section className={`${card} lg:col-span-2`} aria-labelledby="k-konto">
            <h2 id="k-konto" className="t-h3">Konto</h2>
            <p className="t-body-s mt-2 text-ink-2">
              Wir speichern nur deine E-Mail-Adresse, deinen Fortschritt und gewünschte Erinnerungen – nie deinen Mietvertrag.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <SignOutButton />
              <DeleteAccount />
            </div>
          </section>
        </div>
      </div>
    </PageTransition>
  );
}
