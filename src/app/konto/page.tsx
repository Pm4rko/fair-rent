import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { frame } from "@/components/layout";
import { PageTransition } from "@/components/motion/PageTransition";
import { DeleteAccount, SignOutButton } from "@/components/account/AccountActions";
import { accountCard as card, accountLink as link, ProgressCards } from "@/components/account/ProgressCards";
import { auth, mailer } from "@/server/auth";
import { getReminder, loadSnapshot } from "@/server/account";
import { hasSharedThisYear } from "@/server/community";
import { PreviewUnavailable } from "@/components/account/PreviewUnavailable";
import { IS_PREVIEW } from "@/lib/preview";

export const metadata: Metadata = { title: "Mein FairRent" };

export default async function Konto() {
  // The static preview has no server and no sessions.
  if (IS_PREVIEW)
    return (
      <div className={frame}>
        <h1 className="t-h1">Mein FairRent</h1>
        <div className="mt-6 max-w-[640px]">
          <PreviewUnavailable />
        </div>
      </div>
    );
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/anmelden?zurueck=/konto");
  const [snapshot, reminder, shared] = await Promise.all([
    loadSnapshot(session.user.id),
    getReminder(session.user.id),
    hasSharedThisYear(session.user.id),
  ]);

  return (
    <PageTransition>
      <div className={frame}>
        <h1 className="t-h1">Mein FairRent</h1>
        <p className="t-body mt-2 text-ink-2">Angemeldet als {session.user.email}</p>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <ProgressCards saved={snapshot?.rent ?? null} reminder={reminder} reminderSimulated={mailer.isSimulated} />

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
