"use client";
import { CircleCheck, Info, Scale, ShieldCheck, Users } from "lucide-react";
import { AssessmentNotice, ChallengeFacts, DeadlineCard } from "@/components/challenge/ChallengeFacts";
import { ComparablesCard } from "@/components/challenge/Comparables";
import { Page, PageTop } from "@/components/challenge/PageTop";
import { Skeleton } from "@/components/Skeleton";
import { columns } from "@/components/layout";
import { useChallenge } from "@/components/challenge/useChallenge";
import { useExpertDialog } from "@/components/shell/ExpertDialog";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { KindPicker } from "@/components/challenge/KindPicker";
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
  {
    // Case law (BGE 123 III 317, 141 III 569, 147 III 431): five comparable flats or a matching official statistic.
    Icon: Scale,
    cls: "text-green-ink",
    title: "Vergleichswohnungen",
    text: "Ist die Miete deutlich höher als die Vormiete (mehr als 10 %), gilt sie als missbräuchlich, bis die Vermieterin das Gegenteil zeigt. Sonst musst du es zeigen: mit mindestens fünf vergleichbaren Wohnungen im selben Ort oder Quartier (Lage, Grösse, Ausstattung, Zustand, Baujahr) oder einer passenden amtlichen Statistik (Art. 11 VMWG, Bundesgericht). Unser Vergleich ist dafür ein Hinweis, kein Beweis.",
  },
];

function AnfechtungPage() {
  const { ready, rent, deadline, assessment, canPrepare } = useChallenge();
  const { open } = useExpertDialog();
  if (!ready)
    return (
      <Skeleton />
    );

  const canGo = canPrepare;
  const reason = !deadline
    ? "Erfasse zuerst deine Angaben."
    : deadline.status === "expired"
      ? "Der Mietbeginn liegt mehr als 30 Tage zurück. Gib den Mietbeginn deiner neuen Wohnung ein."
      : !canPrepare
        ? "Ergänze PLZ und Ort der Wohnung: Das Gesuch geht an die Schlichtungsbehörde dort."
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
          <KindPicker current="anfangsmiete" className="order-2" />
          <div className="order-3">
            <ChallengeFacts />
          </div>
          {/* After the deadline a verdict like «Gute Gründe» would mislead; the deadline card explains instead. */}
          {assessment && rent?.handover && deadline?.status !== "expired" && (
            <div className="order-4" aria-live="polite">
              <AssessmentNotice assessment={assessment} />
            </div>
          )}
          {deadline && deadline.status !== "expired" && (
            <div className="order-4">
              <ComparablesCard />
            </div>
          )}
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-6">
          {/* An expired handover is not accepted (ChallengeFacts says why), so no card counts down from it. */}
          {deadline && deadline.status !== "expired" && rent?.handover && (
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
