"use client";
import Link from "next/link";
import { useState } from "react";
import { Home, Users } from "lucide-react";
import { DemoDateHint } from "@/components/DemoDateHint";
import { EmptyState } from "@/components/EmptyState";
import { Page, PageTop } from "@/components/challenge/PageTop";
import { Skeleton } from "@/components/Skeleton";
import { columns } from "@/components/layout";
import { PetitionPreview } from "@/components/challenge/PetitionPreview";
import { HearingChecklist } from "@/components/challenge/HearingChecklist";
import { useChallenge } from "@/components/challenge/useChallenge";
import { hasAddress } from "@/state/flow";
import { useSignedIn } from "@/lib/use-signed-in";
import { setReminderAction } from "@/app/konto/actions";
import { EXPERT_PRICE, useExpertDialog } from "@/components/shell/ExpertDialog";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ListRow } from "@/components/ui/ListRow";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/components/ui/cn";
import { addDays, formatDateCh, type IsoDate } from "@/domain/date";
import { MOVED_HINT } from "@/domain/deadline/deadline";
import { services } from "@/services";
import { PageTransition } from "@/components/motion/PageTransition";

const top = { back: "/anfechtung/gesuch", step: 3, title: "Dein Gesuch ist bereit" };
type Reminder = { status: "idle" | "busy" | "error" } | { status: "done"; dates: IsoDate[] };

function BereitPage() {
  const { ready, state, dispatch, rent, today, deadline, canPrepare } = useChallenge();
  const { open } = useExpertDialog();
  const [reminder, setReminder] = useState<Reminder>({ status: "idle" });
  const { signedIn } = useSignedIn();
  if (!ready)
    return (
      <Skeleton />
    );
  if (!rent?.handover || !hasAddress(rent) || !deadline || !canPrepare)
    return (
      <Page>
        <PageTop {...top} />
        <EmptyState
          level="h2"
          title="Zuerst das Gesuch vorbereiten"
          text="Für das Gesuch brauchen wir Mietbeginn, Nettomiete und die Adresse der Wohnung, und die Frist darf noch nicht abgelaufen sein."
          href="/anfechtung"
          cta="Zur Prüfung"
        />
      </Page>
    );

  const end = deadline.deadline;
  // One week of margin for registered mail; with less time left, send as soon as possible.
  const sendBy = addDays(end, -7);
  // Only a paid Begleitung changes who sends the petition; otherwise the self-filing steps apply.
  const begleitung = state.challenge.filing === "begleitung" && state.challenge.begleitungPaid;
  const steps = [
    begleitung
      ? {
          title: "Wir senden dein Gesuch per Einschreiben an die Schlichtungsbehörde",
          text: `Wir achten darauf, dass es vor dem Fristende am ${formatDateCh(end)} ankommt.`,
        }
      : {
          title: "Unterschreiben und per Einschreiben senden",
          text:
            (deadline.status === "not-started" ? `Abschicken kannst du es ab der Übergabe am ${formatDateCh(rent.handover)}. ` : "") +
            (sendBy >= today
              ? `Am besten bis ${formatDateCh(sendBy)} abschicken, dann kommt es rechtzeitig vor dem ${formatDateCh(end)} an.`
              : `Schicke es so bald wie möglich ab. Die Frist endet am ${formatDateCh(end)}.`) +
            (deadline.movedFrom ? ` ${MOVED_HINT}` : ""),
        },
    {
      title: "Einladung zur Schlichtungsverhandlung",
      text: "Die Behörde lädt dich und die Vermieterin zu einem Gespräch ein.",
    },
    {
      title: "Einigung oder Entscheid",
      text: "Viele Verfahren enden mit einer Einigung. Bis dahin zahlst du die vereinbarte Miete.",
    },
  ];

  async function remind() {
    setReminder({ status: "busy" });
    try {
      const r = await services.reminders.schedule({ deadline: end });
      // Signed in: the deadline is kept in the account so the reminder can go out by email.
      if (signedIn) await setReminderAction(end);
      dispatch({ type: "reminderSet" });
      setReminder({ status: "done", dates: r.remindOn.filter((d) => d >= today) });
    } catch {
      setReminder({ status: "error" });
    }
  }

  return (
    <Page>
      <PageTop
        {...top}
        badge={begleitung ? undefined : <Badge tone="ok">Gesuch bereit</Badge>}
        lead={begleitung ? "Wir übernehmen den Versand. So geht es weiter:" : "Jetzt fehlt nur noch deine Unterschrift. So geht es weiter:"}
      />
      <div className={columns}>
        <div className="flex flex-col gap-6">
          <Card>
            <ol className="flex flex-col gap-6">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-full text-[15px]/5 font-semibold",
                      i === 0 ? "bg-ink text-paper" : "bg-surface text-ink",
                    )}
                    aria-hidden
                  >
                    {i + 1}
                  </span>
                  <div className="pt-1 lg:pt-0.5">
                    <h2 className="t-h3">{s.title}</h2>
                    <p className="t-body mt-1 text-ink-2">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <DemoDateHint className="mt-6" />
            {begleitung && services.payment.isSimulated && (
              <div className="mt-6">
                <Notice tone="demo">Testmodus – es wird nichts versendet und nichts belastet.</Notice>
              </div>
            )}
          </Card>

          <div aria-live="polite" className="flex flex-col gap-3">
            {reminder.status === "done" || state.challenge.reminderSet ? (
              <>
                <Notice tone="erfolg" title="Erinnerung ist gesetzt">
                  {reminder.status !== "done"
                    ? `Wir erinnern dich vor dem Fristende am ${formatDateCh(end)}.`
                    : reminder.dates.length
                      ? `Wir erinnern dich am ${reminder.dates.map(formatDateCh).join(" und am ")}.`
                      : `Die Frist endet am ${formatDateCh(end)} – reiche so bald wie möglich ein.`}
                </Notice>
                {services.reminders.isSimulated && <Notice tone="demo">Testmodus – es wird keine Erinnerung verschickt.</Notice>}
                {!signedIn && (
                  <Link href="/anmelden?zurueck=/anfechtung/bereit" className="link-draw inline-flex min-h-11 items-center self-start text-sm/5 font-semibold text-green-ink">
                    <span className="ld">Mit einem Konto erinnern wir dich per E-Mail</span>
                  </Link>
                )}
              </>
            ) : (
              reminder.status === "error" && (
                <p role="alert" className="t-body-s text-bad">
                  Die Erinnerung konnte nicht gesetzt werden. Bitte versuche es nochmals.
                </p>
              )
            )}
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-3">
            {/* reminderSet is persisted, so a reload does not offer a second reminder. */}
            {reminder.status !== "done" && !state.challenge.reminderSet && (
              <Button variant="primary" arrow={reminder.status !== "busy"} disabled={reminder.status === "busy"} onClick={remind}>
                {reminder.status === "busy" ? "Wird gesetzt …" : "Erinnerung für die Frist setzen"}
              </Button>
            )}
            <Button variant="secondary" onClick={() => window.print()}>
              {begleitung ? "Gesuch als PDF herunterladen" : "PDF erneut herunterladen"}
            </Button>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 self-start text-sm/5 font-semibold text-green-ink link-draw lg:ml-2 lg:self-center"
            >
              <Home size={18} aria-hidden />
              <span className="ld">Zur Startseite</span>
            </Link>
          </div>
        </div>

        <aside className="flex flex-col gap-4 lg:gap-5">
          <Notice tone="vertrauen" title="Schutz vor Kündigung">
            Eine Kündigung wegen der Anfechtung ist während des Verfahrens anfechtbar – und bis 3 Jahre danach, wenn du
            weitgehend recht bekommen hast oder ihr euch geeinigt habt (Art. 271a OR).
          </Notice>
          <HearingChecklist netRent={rent.netRent} previousRent={state.previousRent} hardship={state.hardship} />
          <ListRow icon={Users} title="Fragen? Fachperson fragen" subtitle={EXPERT_PRICE} onClick={() => open("anfechtung")} />
        </aside>
      </div>
      {/* Only visible in print: «PDF erneut herunterladen» prints the same petition as screen 09. */}
      <PetitionPreview
        rent={{ ...rent, handover: rent.handover }}
        previousRent={state.previousRent}
        hardship={state.hardship}
        today={today}
        comparables={state.challenge.comparables}
        builtYear={state.challenge.builtYear}
        className="hidden print:block"
      />
    </Page>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <BereitPage />
    </PageTransition>
  );
}
