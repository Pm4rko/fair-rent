"use client";
import { useEffect, useState } from "react";
import { Check, FileText, Info } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { HouseCompare } from "@/components/rent/HouseCompare";
import { BackLink } from "@/components/BackLink";
import { columnsGrid, frame } from "@/components/layout";
import { Skeleton } from "@/components/Skeleton";
import { cn } from "@/components/ui/cn";
import { EmptyState } from "@/components/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FristBanner } from "@/components/ui/FristBanner";
import { ListRow } from "@/components/ui/ListRow";
import { Stepper } from "@/components/ui/Stepper";
import { RENT_STEPS } from "@/components/flow-steps";
import { MitteDialog } from "@/components/rent/MitteDialog";
import { RentChart } from "@/components/rent/RentChart";
import { computeChallengeDeadline } from "@/domain/deadline/deadline";
import { formatDateCh } from "@/domain/date";
import { formatChf } from "@/domain/money";
import { compareRent, ratingLabel, type Comparison, type Rating } from "@/domain/rent/compare";
import { services } from "@/services";
import { useFlow } from "@/state/FlowProvider";
import { DemoDateHint } from "@/components/DemoDateHint";
import { hasRentInput, type RentInput } from "@/state/flow";
import { PageTransition } from "@/components/motion/PageTransition";

type Outcome = ReturnType<typeof compareRent> | "error";

const tone: Record<Rating, "ok" | "warn" | "bad"> = { ueblich: "ok", "eher-hoch": "warn", "deutlich-hoeher": "bad" };
const headline: Record<Rating, string> = {
  ueblich: "Deine Miete ist üblich",
  "eher-hoch": "Deine Miete ist eher hoch",
  "deutlich-hoeher": "Deine Miete ist deutlich höher",
};
const signed = (n: number, unit: string) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)}${unit}`;
const signedChf = (n: number) => `${n > 0 ? "+ " : n < 0 ? "− " : ""}${formatChf(Math.abs(n))}`;

function ErgebnisPage() {
  const { state, ready } = useFlow();
  if (!ready) return <Skeleton />;
  if (!hasRentInput(state))
    return (
      <Page>
        <EmptyState
          title="Noch keine Angaben"
          text="Gib zuerst PLZ, Zimmer und Nettomiete ein – dann zeigen wir dir, wie deine Miete im Vergleich liegt."
          href="/vergleich"
          cta="Miete vergleichen"
        />
      </Page>
    );
  return <Result rent={state.rent} />;
}

function Page({ children }: { children: React.ReactNode }) {
  return <div className={frame}>{children}</div>;
}

function Result({ rent }: { rent: RentInput }) {
  const [result, setResult] = useState<{ for: RentInput; value: Outcome } | null>(null);
  const [mitteOpen, setMitteOpen] = useState(false);

  useEffect(() => {
    let live = true;
    services.rentData
      .comparables({ plz: rent.plz ?? "", rooms: rent.rooms })
      .then((list) => compareRent(rent.netRent, list))
      .catch((): "error" => "error")
      .then((value) => live && setResult({ for: rent, value }));
    return () => {
      live = false;
    };
  }, [rent]);

  const deadline = rent.handover ? computeChallengeDeadline(rent.handover, services.clock.today()) : null;
  const running = deadline?.status === "running";
  const banner = deadline && running && (
    <div className="flex flex-col gap-2">
      <FristBanner
        deadline={deadline}
        href="/anfechtung"
        text={`Du bist am ${formatDateCh(rent.handover!)} eingezogen. Ist die Miete zu hoch, kannst du sie bis ${formatDateCh(deadline.deadline)} anfechten (Art. 270 OR) – das Schlichtungsverfahren ist kostenlos.`}
      />
      <DemoDateHint />
    </div>
  );
  const rooms = rent.rooms === 5.5 ? "5+" : String(rent.rooms);
  const where = `${rent.plz ?? ""} ${rent.place ?? ""}`.trim();
  const value = result?.for === rent ? result.value : null;

  const top = (title: React.ReactNode, badge?: React.ReactNode) => (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <BackLink href="/vergleich">Angaben ändern</BackLink>
        <div className="lg:shrink-0">
          <Stepper steps={RENT_STEPS} current={2} />
        </div>
      </div>
      <div className="mt-5 flex flex-col items-start gap-x-4 gap-y-2 lg:mt-8 lg:flex-row lg:items-center">
        <h1 className="t-h1">{title}</h1>
        {badge}
      </div>
      <p className="mt-2 text-[15px]/5 font-medium text-ink-2 lg:mt-3">
        <span className="lg:hidden">
          {rooms} Zi. · {where} · {formatChf(rent.netRent)} netto
        </span>
        <span className="hidden lg:inline">
          {rooms} Zimmer · {where} · Nettomiete {formatChf(rent.netRent)}
          {rent.handover && ` · Mietbeginn ${formatDateCh(rent.handover)}`}
        </span>
      </p>
    </>
  );

  if (value === null) return <Skeleton />;

  if (value === "error" || "insufficient" in value)
    return (
      <Page>
        {top("Kein Vergleich möglich")}
        <div className="mt-6 flex flex-col gap-5 lg:mt-8 lg:max-w-[776px]">
          {banner}
          <Card className="flex flex-col items-start gap-4">
            <p className="t-body text-ink-2">
              {value === "error"
                ? "Die Vergleichsdaten konnten nicht geladen werden. Bitte versuche es nochmals."
                : `Für ${where} mit ${rooms} Zimmern haben wir zu wenig Daten für diese Region (${value.count} ähnliche Wohnungen, mindestens 20 nötig). Ein Vergleich wäre nicht aussagekräftig.`}
            </p>
            <Button variant="primary" arrow href="/vergleich" className="w-full lg:w-auto">
              Angaben ändern
            </Button>
          </Card>
        </div>
      </Page>
    );

  const c: Comparison = value;
  const pct = Math.round(c.diffPct);
  const n = c.cheaperOutOf10;
  const cheaper = `Von 10 ähnlichen Wohnungen ${n === 0 ? "ist keine" : n === 1 ? "ist eine" : `sind ${n}`} günstiger als deine.`;
  const meaning =
    c.diffChf < 0
      ? `Deine Miete ist günstiger als die Mitte. ${cheaper}`
      : c.diffChf === 0
        ? `Deine Miete liegt genau in der Mitte. ${cheaper}`
        : c.rating === "ueblich"
          ? `${cheaper} Deine Miete liegt im üblichen Rahmen.`
          : `${cheaper} Das ist nicht automatisch verboten – nach einer Renovation kann eine höhere Miete erlaubt sein.${
              running ? " Weil du erst vor Kurzem eingezogen bist, kannst du die Anfangsmiete aber noch anfechten." : ""
            }`;

  return (
    <Page>
      {top(
        headline[c.rating],
        <Badge tone={tone[c.rating]}>
          {ratingLabel(c.rating)} · {signed(pct, " %")}
        </Badge>,
      )}

      <div className={cn("mt-6 grid grid-cols-[minmax(0,1fr)] gap-5 lg:mt-8 lg:grid-rows-[auto_auto_auto_auto_1fr] lg:gap-x-16", columnsGrid)}>
        {/* DOM order is the phone order; desktop places the items explicitly. */}
        <Card className="lg:col-start-2 lg:row-start-2">
          <HouseCompare rent={rent.netRent} median={c.median} />
          <p className="mt-5 flex flex-wrap items-baseline gap-x-2 border-t border-line pt-5">
            <span className="text-[38px]/[44px] font-bold tracking-[-0.02em] whitespace-nowrap lg:text-[40px]/[48px]">{formatChf(rent.netRent)}</span>
            <span className="t-body-s whitespace-nowrap text-muted">/ Monat netto</span>
          </p>
          <dl className="mt-4 overflow-hidden rounded-[16px] border border-line">
            <Row label="Mitte ähnlicher Wohnungen" value={formatChf(c.median)} />
            <Row label="Unterschied pro Monat" value={signedChf(c.diffChf)} />
            <Row label="Unterschied pro Jahr" value={signedChf(c.diffChf * 12).replace("+ ", "")} strong />
          </dl>
          <Button variant="primary" arrow magnetic href="/naechste-schritte" className="mt-4 w-full">
            Nächste Schritte ansehen
          </Button>
          <p className="t-body-s mt-4 hidden text-ink-2 lg:block">Der Vergleich ist kostenlos – du zahlst nichts.</p>
        </Card>

        {banner && <div className="lg:col-span-2 lg:row-start-1 lg:mb-3">{banner}</div>}

        <Card as="section" className="lg:col-start-1 lg:row-[2/6] lg:self-start">
          <div className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:justify-between lg:gap-4">
            <h2 className="t-h3">So liegt deine Miete im Vergleich</h2>
            <p className="t-body-s text-ink-2">
              {c.count} ähnliche Wohnungen · {services.rentData.describe()}
            </p>
          </div>
          <div className="mt-5 lg:mt-6">
            <RentChart c={c} rent={rent.netRent} />
          </div>
          <div className="mt-5 rounded-[16px] bg-surface p-4 lg:px-5">
            <h3 className="text-[17px]/6 font-semibold text-ink">Was heisst das für dich?</h3>
            <p className="t-body mt-1.5 text-ink-2">{meaning}</p>
          </div>
          <button
            type="button"
            onClick={() => setMitteOpen(true)}
            className="mt-4 inline-flex h-11 items-center gap-2 text-[15px]/5 font-medium text-green-ink link-draw"
          >
            <Info size={18} strokeWidth={2} aria-hidden />
            <span className="ld">So berechnen wir das</span>
          </button>
        </Card>

        <div className="lg:col-start-2 lg:row-start-3">
          <ListRow icon={FileText} title="Mietvertrag prüfen lassen" subtitle="Auffällige Klauseln finden · Vorabcheck gratis" href="/vertrag" />
        </div>

        <div className="lg:col-start-2 lg:row-start-4">
          <Feedback />
        </div>
      </div>
      <MitteDialog open={mitteOpen} onClose={() => setMitteOpen(false)} />
    </Page>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3.5 last:border-b-0">
      <dt className={strong ? "text-base/6 font-semibold text-ink" : "text-sm/5 text-ink-2"}>{label}</dt>
      <dd className={strong ? "text-base/6 font-semibold whitespace-nowrap text-ink" : "t-num-m whitespace-nowrap text-ink"}>{value}</dd>
    </div>
  );
}

function Feedback() {
  const [answered, setAnswered] = useState(false);
  return (
    <div aria-live="polite" className="flex min-h-12 items-center">
      <AnimatePresence mode="wait" initial={false}>
      {answered ? (
        // Focus moves here because the pressed button disappears; -1: focusable by script only.
        <m.p
          key="thanks"
          ref={(el: HTMLParagraphElement | null) => el?.focus()}
          tabIndex={-1}
          className="t-body-s inline-flex items-center gap-2 text-ink-2 outline-none"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="grid size-6 place-items-center rounded-full bg-green-soft text-forest" aria-hidden>
            <Check size={14} strokeWidth={3} />
          </span>
          Danke für deine Rückmeldung!
        </m.p>
      ) : (
        <m.div key="ask" exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }} className="flex w-full items-center justify-between gap-3 lg:justify-start">
          <p className="t-body-s text-ink-2">War das verständlich?</p>
          <div className="flex gap-2.5">
            <Button variant="secondary" size="m" onClick={() => setAnswered(true)}>Ja</Button>
            <Button variant="secondary" size="m" onClick={() => setAnswered(true)}>Nein</Button>
          </div>
        </m.div>
      )}
      </AnimatePresence>
    </div>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <ErgebnisPage />
    </PageTransition>
  );
}
