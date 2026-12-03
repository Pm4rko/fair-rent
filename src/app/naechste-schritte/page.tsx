"use client";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Info, Scale, Users } from "lucide-react";
import { Page, PageTop } from "@/components/challenge/PageTop";
import { Skeleton } from "@/components/Skeleton";
import { columns } from "@/components/layout";
import { useChallenge } from "@/components/challenge/useChallenge";
import { isZurich } from "@/state/flow";
import { cantonName } from "@/domain/rent/cantons";
import { EXPERT_ANSWER_TIME, useExpertDialog } from "@/components/shell/ExpertDialog";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FristBanner } from "@/components/ui/FristBanner";
import { ListRow } from "@/components/ui/ListRow";
import { cn } from "@/components/ui/cn";
import { formatDateCh } from "@/domain/date";
import { formatChfDash } from "@/domain/money";
import { daysLeftText, WEEKEND_HINT } from "@/domain/deadline/deadline";
import { DemoDateHint } from "@/components/DemoDateHint";
import { prices } from "@/services/types";
import { PageTransition } from "@/components/motion/PageTransition";

type Step = {
  key: string;
  title: string;
  text: string;
  meta: string;
  cta: string;
  href?: string;
  onClick?: () => void;
  highlight?: boolean;
  extra?: ReactNode;
};

function NaechsteSchrittePage() {
  const { ready, deadline, rent, dispatch } = useChallenge();
  const { open } = useExpertDialog();
  const router = useRouter();
  if (!ready)
    return (
      <Skeleton />
    );

  const running = deadline?.status === "running";
  const expired = deadline?.status === "expired";
  const end = deadline ? formatDateCh(deadline.deadline) : null;

  const challenge: Step = {
    key: "anfechten",
    title: "Anfangsmiete anfechten",
    text: "Wir prüfen die Voraussetzungen und bereiten das Gesuch an die Schlichtungsbehörde vor.",
    meta: ["Aufwand mittel", "Kosten keine", end && !expired && `Frist ${end}`].filter(Boolean).join(" · "),
    cta: "Anfechtung prüfen",
    href: "/anfechtung",
    highlight: running,
    extra: running ? (
      <div className="mt-2 flex flex-col items-start gap-1.5">
        <span className="lg:hidden">
          <Badge tone="frist">{daysLeftText(deadline.daysLeft)}</Badge>
        </span>
        {deadline.endsOnWeekend && <p className="text-sm/5 font-semibold text-warn">{WEEKEND_HINT}</p>}
        <DemoDateHint />
      </div>
    ) : expired ? (
      <div className="mt-2">
        <Badge tone="bad">Frist abgelaufen</Badge>
      </div>
    ) : null,
  };
  const others: Step[] = [
    {
      key: "reden",
      title: "Mit der Vermieterin reden",
      text: "Ein freundliches Gespräch oder ein Brief klärt vieles. Vorlagen zu einzelnen Klauseln bekommst du in der Vertragsprüfung.",
      meta: "Aufwand gering · Vorabcheck gratis",
      cta: "Vertrag prüfen",
      href: "/vertrag",
    },
    {
      key: "beraten",
      title: "Persönlich beraten lassen",
      text: "Mieterverband und Beratungsstellen helfen dir weiter, wenn du unsicher bist.",
      meta: "Aufwand mittel · Kosten je nach Stelle",
      cta: "Stellen anzeigen",
      href: "#beratung",
    },
    {
      key: "begleitung",
      title: "Begleitung durch FairRent",
      text: "Wir reichen ein, versenden per Einschreiben und behalten alle Fristen im Blick.",
      meta: `Aufwand gering · ${formatChfDash(prices.begleitung)} einmalig`,
      cta: "Begleitung wählen",
      onClick: () => {
        dispatch({ type: "setFiling", filing: "begleitung" });
        router.push("/anfechtung", { transitionTypes: ["nav-forward"] });
      },
    },
  ];
  // Expired deadline: the challenge is no longer the most urgent step, so it moves to the end.
  const steps = expired ? [...others, challenge] : [challenge, ...others];
  const zh = rent ? isZurich(rent) : false;

  return (
    <Page>
      <PageTop
        back="/"
        historyBack
        title="Was du jetzt tun kannst"
        lead={
          running
            ? "Sortiert nach Dringlichkeit – die Frist für die Anfechtung läuft zuerst ab. Du entscheidest."
            : "Sortiert nach Dringlichkeit. Du entscheidest."
        }
      />
      {deadline && running && (
        <div className="mb-8 hidden lg:block">
          <FristBanner
            deadline={deadline}
            href="/anfechtung"
            text={`Anfangsmiete anfechten bis ${end} (Art. 270 OR) – das Schlichtungsverfahren ist für dich kostenlos.${deadline.endsOnWeekend ? ` ${WEEKEND_HINT}` : ""}`}
          />
        </div>
      )}

      <div className={columns}>
        <ol className="flex flex-col gap-4 lg:gap-6">
          {steps.map((s, i) => (
            <li key={s.key}>
              <Card highlight={s.highlight ? "warn" : undefined} className="lg:flex lg:items-center lg:gap-6">
                <div className="flex items-start gap-4 lg:flex-1">
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-full text-[15px]/5 font-semibold",
                      s.highlight ? "bg-yellow-deep" : "bg-surface",
                    )}
                    aria-hidden
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1 pt-1 lg:pt-0">
                    <h2 className="t-h3">{s.title}</h2>
                    {s.extra}
                    <p className="t-body-s mt-1.5 text-ink-2">{s.text}</p>
                    <p className="mt-2 text-xs/4 text-muted">{s.meta}</p>
                  </div>
                </div>
                <Button
                  variant={s.highlight ? "primary" : "secondary"}
                  size="m"
                  arrow
                  href={s.href}
                  onClick={s.onClick}
                  className="mt-4 w-full lg:mt-0 lg:w-auto"
                >
                  {s.cta}
                </Button>
              </Card>
            </li>
          ))}
        </ol>

        <aside className="flex flex-col gap-6">
          <section id="beratung" aria-labelledby="beratung-title" className="scroll-mt-24 rounded-card bg-surface p-5 lg:p-7">
            <h2 id="beratung-title" className="t-h3">
              Beratung in deiner Nähe
            </h2>
            <p className="t-meta mt-2">
              {rent?.canton ? `Kanton ${cantonName(rent.canton)} · ` : rent?.plz ? `Region ${rent.plz} ${rent.place ?? ""} · ` : ""}Beispiele
            </p>
            <ul className="mt-5 flex flex-col gap-3">
              <li>
                <ListRow icon={Users} title="Mieterinnen- und Mieterverband" subtitle="Beratung für Mitglieder, Erstberatung möglich" />
              </li>
              <li>
                <ListRow
                  icon={Scale}
                  title="Schlichtungsbehörde für Mietsachen"
                  subtitle={zh ? "Offizielle Stelle des Bezirks, kostenlos" : "Offizielle Stelle am Ort der Wohnung, kostenlos"}
                />
              </li>
              <li>
                <ListRow icon={Info} title="Unentgeltliche Rechtsauskunft" subtitle="Kurze Auskunft, je nach Gemeinde" />
              </li>
            </ul>
          </section>
          <ListRow
            icon={Users}
            title="Lieber mit einem Menschen sprechen?"
            subtitle={`Fachperson fragen · ${EXPERT_ANSWER_TIME}`}
            onClick={() => open("anfechtung")}
          />
        </aside>
      </div>
    </Page>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <NaechsteSchrittePage />
    </PageTransition>
  );
}
