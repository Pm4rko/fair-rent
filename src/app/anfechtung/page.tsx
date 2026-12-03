"use client";
import { useState } from "react";
import { CircleCheck, Info, ShieldCheck, Users } from "lucide-react";
import { AssessmentNotice, ChallengeFacts, DeadlineCard } from "@/components/challenge/ChallengeFacts";
import { Page, PageTop } from "@/components/challenge/PageTop";
import { Skeleton } from "@/components/Skeleton";
import { columns } from "@/components/layout";
import { useChallenge } from "@/components/challenge/useChallenge";
import { useExpertDialog } from "@/components/shell/ExpertDialog";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Notice";
import { Option } from "@/components/ui/Option";
import { PageTransition } from "@/components/motion/PageTransition";

const facts = [
  { Icon: CircleCheck, cls: "text-ok", title: "Für dich kostenlos", text: "Das Schlichtungsverfahren kostet nichts (Art. 113 ZPO)." },
  {
    Icon: ShieldCheck,
    cls: "text-green-ink",
    title: "Schutz vor Kündigung",
    text: "Eine Kündigung wegen der Anfechtung ist während des Verfahrens anfechtbar – und bis 3 Jahre danach, wenn du weitgehend recht bekommen hast oder ihr euch geeinigt habt (Art. 271a OR).",
  },
  { Icon: Info, cls: "text-green-ink", title: "Miete weiter bezahlen", text: "Bis zum Entscheid zahlst du die vereinbarte Miete." },
];

function AnfechtungPage() {
  const { ready, rent, deadline, assessment, canPrepare } = useChallenge();
  const { open } = useExpertDialog();
  const [kind, setKind] = useState<"anfangsmiete" | "erhoehung">("anfangsmiete");
  if (!ready)
    return (
      <Skeleton />
    );

  const canGo = kind === "anfangsmiete" && canPrepare;
  const reason =
    kind === "erhoehung"
      ? "Für Mietzinserhöhungen gibt es diesen Ablauf noch nicht."
      : !deadline
        ? "Erfasse zuerst deine Angaben."
        : deadline.status === "expired"
          ? "Die Frist ist abgelaufen."
          : deadline.status === "not-started"
            ? "Das Gesuch kannst du nach der Übergabe einreichen."
            : assessment?.verdict === "eher-nicht"
              ? "Aus deinen Angaben ergibt sich eher kein Grund."
              : null;

  return (
    <Page>
      <PageTop
        back="/naechste-schritte"
        step={1}
        title="Anfangsmiete anfechten"
        lead="Wir prüfen mit dir in 2 Minuten, ob sich eine Anfechtung lohnt, und bereiten das Gesuch vor. Ob du einreichst, entscheidest du."
      />
      {/* Mobile order follows the Handy design (deadline first); `contents` lets `order` act on the grandparent. */}
      <div className={columns}>
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <Card as="section" className="order-2">
            <fieldset className="flex flex-col gap-3">
              <legend className="t-h3 mb-4">Was möchtest du anfechten?</legend>
              <Option
                name="art"
                value="anfangsmiete"
                checked={kind === "anfangsmiete"}
                onChange={() => setKind("anfangsmiete")}
                title="Anfangsmiete"
                description="Du bist neu eingezogen und findest die Miete zu hoch. Frist: 30 Tage nach Einzug."
              />
              <Option
                name="art"
                value="erhoehung"
                checked={kind === "erhoehung"}
                onChange={() => setKind("erhoehung")}
                title="Mietzinserhöhung"
                description="Du hast eine Erhöhung auf dem amtlichen Formular erhalten. Frist: 30 Tage nach Erhalt."
              />
            </fieldset>
          </Card>
          {kind === "erhoehung" ? (
            <div className="order-3">
              <Notice tone="info" title="Folgt bald">
                Für eine Mietzinserhöhung gelten eigene Regeln (Art. 270b OR). Diesen Ablauf bietet FairRent noch nicht an –
                lass dich beraten und beachte die Frist von 30 Tagen nach Erhalt.
              </Notice>
            </div>
          ) : (
            <>
              <div className="order-3">
                <ChallengeFacts />
              </div>
              {/* After the deadline a verdict like «Anfechtung möglich» would mislead; the deadline card explains instead. */}
              {assessment && rent?.handover && deadline?.status !== "expired" && (
                <div className="order-4" aria-live="polite">
                  <AssessmentNotice assessment={assessment} />
                </div>
              )}
            </>
          )}
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-6">
          {deadline && rent?.handover && (
            <div className="order-1">
              <DeadlineCard deadline={deadline} handover={rent.handover} onAdvice={() => open("anfechtung")} />
            </div>
          )}
          <Card as="section" className="order-5">
            <h2 className="t-h3">Gut zu wissen</h2>
            <ul className="mt-4 flex flex-col gap-4">
              {facts.map(({ Icon, cls, title, text }) => (
                <li key={title} className="flex gap-3">
                  <Icon size={20} className={`mt-0.5 shrink-0 ${cls}`} aria-hidden />
                  <span className="t-body-s text-ink-2">
                    <span className="block font-semibold text-ink">{title}</span>
                    {text}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
          <div className="order-6 flex flex-col items-start gap-3">
            {canGo ? (
              <Button variant="primary" arrow href="/anfechtung/gesuch" transitionTypes={["nav-forward"]} className="w-full">
                Weiter: Gesuch vorbereiten
              </Button>
            ) : (
              <>
                <Button variant="primary" arrow disabled aria-describedby="weiter-grund" className="w-full">
                  Weiter: Gesuch vorbereiten
                </Button>
                {reason && (
                  <p id="weiter-grund" className="t-body-s text-muted">
                    {reason}
                  </p>
                )}
              </>
            )}
            <button
              type="button"
              onClick={() => open("anfechtung")}
              className="inline-flex min-h-11 items-center gap-2 text-sm/5 font-semibold text-green-ink link-draw"
            >
              <Users size={18} aria-hidden />
              <span className="ld">Lieber zuerst beraten lassen</span>
            </button>
          </div>
        </div>
      </div>
    </Page>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <AnfechtungPage />
    </PageTransition>
  );
}
