"use client";
import { IS_PREVIEW } from "@/lib/preview";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, ChevronDown, FileText, HeartHandshake, Info } from "lucide-react";
import { SelectField } from "@/components/ui/Field";
import { AnimatePresence, m } from "motion/react";
import { TrafficScale } from "@/components/rent/TrafficScale";
import { CantonMap, type Community } from "@/components/rent/CantonMap";
import { CantonList } from "@/components/rent/CantonList";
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
import { Notice } from "@/components/ui/Notice";
import { Stepper } from "@/components/ui/Stepper";
import { RENT_STEPS } from "@/components/flow-steps";
import { MitteDialog } from "@/components/rent/MitteDialog";
import { computeChallengeDeadline } from "@/domain/deadline/deadline";
import { formatDateCh } from "@/domain/date";
import { formatChf } from "@/domain/money";
import { ratingLabel, type Rating, type Step } from "@/domain/rent/compare";
import { tenureLabel, tenureOf } from "@/domain/rent/bfs";
import { CANTONS, cantonName, isCantonCode } from "@/domain/rent/cantons";
import { services } from "@/services";
import { useFlow } from "@/state/FlowProvider";
import { DemoDateHint } from "@/components/DemoDateHint";
import { hasRentInput, type RentInput } from "@/state/flow";
import { PageTransition } from "@/components/motion/PageTransition";
import { ShareRentForm } from "@/components/account/ShareRentForm";

const SHARE_LATER = "fairrent-share-later";

const tone: Record<Rating, "ok" | "warn" | "bad"> = { ueblich: "ok", "eher-hoch": "warn", "deutlich-hoeher": "bad" };
const headline: Record<Rating, string> = {
  ueblich: "Deine Miete ist üblich",
  "eher-hoch": "Deine Miete ist eher hoch",
  "deutlich-hoeher": "Deine Miete ist deutlich höher",
};
const signed = (n: number, unit: string) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)}${unit}`;
const signedChf = (n: number) => `${n > 0 ? "+ " : n < 0 ? "− " : ""}${formatChf(Math.abs(n))}`;
const HONEST =
  "Vergleich mit dem Durchschnitt aller bestehenden Mietverhältnisse inkl. Genossenschaften (BFS 2024). Neue Mietverträge liegen meist darüber.";
// With a move-in date the reference already accounts for the tenancy, so the caveat about new contracts no longer applies.
const HONEST_TENURE = "Vergleich mit Mietverhältnissen gleicher Dauer im Kanton, inkl. Genossenschaften (BFS 2024). Eine Orientierung, kein rechtlicher Beweis.";

function ErgebnisPage() {
  const { state, ready } = useFlow();
  if (!ready) return <Skeleton />;
  if (!hasRentInput(state))
    return (
      <Page>
        <EmptyState
          title="Noch keine Angaben"
          text="Gib zuerst Zimmer und Nettomiete ein – dann zeigen wir dir auf der Karte, wie deine Miete in jedem Kanton liegt."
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
  const { dispatch } = useFlow();
  const [mitteOpen, setMitteOpen] = useState(false);
  const [community, setCommunity] = useState<Community | undefined>();
  // «Nicht jetzt» puts the share card aside for this visit; a quiet row stays, so it is never gone.
  // Result renders only after the flow is ready (client side), so reading sessionStorage here cannot mismatch hydration.
  const [shareLater, setShareLater] = useState(() => typeof window !== "undefined" && sessionStorage.getItem(SHARE_LATER) === "1");
  const later = () => {
    sessionStorage.setItem(SHARE_LATER, "1");
    setShareLater(true);
  };
  // Community medians (n ≥ 10) add to the tooltip when available; the page never waits for them.
  useEffect(() => {
    if (IS_PREVIEW) return; // the static preview has no server
    let live = true;
    fetch(`/api/community?rooms=${rent.rooms}`)
      .then((r) => (r.ok ? r.json() : undefined))
      .then((c) => live && setCommunity(c))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [rent.rooms]);
  const tenure = tenureOf(rent.handover, services.clock.today(), rent.newBuild);
  const comparisons = services.rentData.compare(rent.netRent, rent.rooms, { area: rent.area, tenure });
  const mine = rent.canton ? comparisons.find((c) => c.canton === rent.canton)! : null;
  const rated = mine && mine.rating !== null && mine.avg !== null && mine.diffChf !== null && mine.diffPct !== null ? mine : null;

  const deadline = rent.handover ? computeChallengeDeadline(rent.handover, services.clock.today()) : null;
  const running = deadline?.status === "running";
  const rooms = rent.rooms === 5.5 ? "5+" : String(rent.rooms);
  const refined = rated ? rated.steps.length > 1 : false;
  const honest = tenure ? HONEST_TENURE : HONEST;
  const title = rated ? headline[rated.rating!] : mine ? `Für ${cantonName(mine.canton)} fehlen verlässliche Daten` : "So liegt deine Miete in der Schweiz";

  return (
    <Page>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <BackLink href="/vergleich">Angaben ändern</BackLink>
        <div className="lg:shrink-0">
          <Stepper steps={RENT_STEPS} current={2} />
        </div>
      </div>
      <div className="mt-5 flex flex-col items-start gap-x-4 gap-y-2 lg:mt-8 lg:flex-row lg:items-center">
        <h1 className="t-h1">{title}</h1>
        {rated && (
          <Badge tone={tone[rated.rating!]}>
            {ratingLabel(rated.rating!)} · {signed(Math.round(rated.diffPct!), " %")}
          </Badge>
        )}
      </div>
      <p className="mt-2 text-[15px]/5 font-medium text-ink-2 lg:mt-3">
        {rooms} Zimmer{rent.area ? ` · ${rent.area} m²` : ""} · Nettomiete {formatChf(rent.netRent)}
        {rent.handover && ` · Mietbeginn ${formatDateCh(rent.handover)}`}
        {mine && ` · Kanton ${cantonName(mine.canton)}`}
      </p>

      {deadline && running && (
        <div className="mt-6 flex flex-col gap-2 lg:mt-8">
          <FristBanner
            deadline={deadline}
            href="/anfechtung"
            text={`Du bist am ${formatDateCh(rent.handover!)} eingezogen. Ist die Miete zu hoch, kannst du sie bis ${formatDateCh(deadline.deadline)} anfechten (Art. 270 OR) – das Schlichtungsverfahren ist kostenlos.`}
          />
          <DemoDateHint />
        </div>
      )}

      <Card as="section" aria-label="Dein Ergebnis" className="mt-6 lg:mt-8">
        {rated ? (
          <>
            <h2 className="t-h3">So liegt deine Miete im Vergleich</h2>
            <TrafficScale rent={rent.netRent} avg={rated.avg!} avgLabel={refined ? "Vergleichswert" : "Durchschnitt"} className="mt-6 lg:mt-8" />
            <dl className="mt-8 grid overflow-hidden rounded-[16px] border border-line sm:grid-cols-3">
              <Stat label={refined ? "Vergleichswert im Kanton" : "Durchschnitt im Kanton"} value={formatChf(rated.avg!)} />
              <Stat label="Unterschied pro Monat" value={signedChf(rated.diffChf!)} />
              <Stat label="Unterschied pro Jahr" value={signedChf(rated.diffChf! * 12)} strong />
            </dl>
            {refined ? <Working steps={rated.steps} rooms={rooms} canton={cantonName(rated.canton)} /> : <Sharpen />}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="t-body-s text-ink-2">{honest}</p>
              <Button variant="primary" arrow magnetic href="/naechste-schritte" className="shrink-0">
                Nächste Schritte ansehen
              </Button>
            </div>
          </>
        ) : mine ? (
          <Notice tone="hinweis" title="Kein verlässlicher Wert">
            Für {rooms} Zimmer im Kanton {cantonName(mine.canton)} veröffentlicht das BFS keinen verlässlichen Wert. Die Karte zeigt
            dir die Nachbarkantone; eine Fachperson kann deine Miete trotzdem einschätzen.
          </Notice>
        ) : (
          <div className="flex flex-col gap-2">
            <h2 className="t-h3">Dein Ergebnis</h2>
            <p className="t-body text-ink-2">
              Wähle unten auf der Karte deinen Kanton. Dann siehst du hier auf einer Ampel, wie deine Miete zum Durchschnitt steht – und wie viel du pro Monat und pro Jahr mehr oder weniger zahlst.
            </p>
          </div>
        )}
      </Card>

      <div className={cn("mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:gap-x-16", columnsGrid)}>
        <Card as="section" aria-labelledby="karte-title" className="lg:self-start">
          <div className="flex flex-col gap-1">
            <h2 id="karte-title" className="t-h3">
              {mine ? "Deine Miete in allen Kantonen" : "Wähle deinen Kanton"}
            </h2>
            <p className="t-body-s text-ink-2">
              Jeder Kanton zeigt, wie deine Miete {rent.area || tenure ? "zum Vergleichswert für eine solche Wohnung" : `zum Durchschnitt für ${rooms} Zimmer`} dort steht.{" "}
              {!mine && "Klicke oder tippe auf deinen Kanton."}
            </p>
          </div>
          {/* On a phone small cantons are hard to hit on the map: the select is the precise way to pick. */}
          <SelectField
            label="Mein Kanton"
            className="mt-4 lg:hidden"
            value={rent.canton ?? ""}
            onChange={(e) => isCantonCode(e.target.value) && dispatch({ type: "setCanton", canton: e.target.value })}
          >
            <option value="">Bitte wählen</option>
            {CANTONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </SelectField>
          <div className="mt-5">
            <CantonMap comparisons={comparisons} selected={rent.canton} community={community} onSelect={(c) => dispatch({ type: "setCanton", canton: c })} />
          </div>
          {/* The caveat sits with the verdict once there is one; until then the map is the comparison. */}
          {!rated && <p className="t-body-s mt-5 text-ink-2">{honest}</p>}
          <p className="t-caption mt-2 text-muted">Quelle: {services.rentData.describe()} · Kantonsgrenzen: © swisstopo</p>
          <details className="group mt-4 border-t border-line pt-3">
            <summary className="tap flex min-h-11 cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden gap-2 text-[15px]/5 font-semibold text-ink">
              <ChevronDown size={18} className="transition-transform duration-150 group-open:rotate-180" aria-hidden />
              <span className="word-draw">Alle Kantone als Liste</span>
            </summary>
            <div className="mt-2">
              <CantonList comparisons={comparisons} selected={rent.canton} onSelect={(c) => dispatch({ type: "setCanton", canton: c })} />
            </div>
          </details>
          <button
            type="button"
            onClick={() => setMitteOpen(true)}
            className="mt-3 inline-flex h-11 items-center gap-2 text-[15px]/5 font-medium text-green-ink link-draw"
          >
            <Info size={18} strokeWidth={2} aria-hidden />
            <span className="ld">So berechnen wir das</span>
          </button>
        </Card>

        {/* One column of its own: rows of a shared grid would stretch to the map's height. */}
        <div className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
          {mine && !shareLater && !IS_PREVIEW ? (
            <ShareRentForm variant="card" onLater={later} />
          ) : (
            <ListRow icon={HeartHandshake} title="Hilf anderen: Teile deine Miete" subtitle="Anonym, ohne Bezug zu deinem Konto" href="/miete-teilen" />
          )}
          <ListRow icon={FileText} title="Mietvertrag prüfen lassen" subtitle="Auffällige Klauseln finden · Vorabcheck gratis" href="/vertrag" />
          <Feedback />
        </div>
      </div>
      <MitteDialog open={mitteOpen} onClose={() => setMitteOpen(false)} />
    </Page>
  );
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-1 border-b border-line px-5 py-4 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0", strong && "bg-yellow")}>
      <dt className="t-body-s text-ink-2">{label}</dt>
      <dd className="t-num text-[22px]/7 font-bold whitespace-nowrap text-ink">{value}</dd>
    </div>
  );
}


/** A change in francs with its sign: «− CHF 448», «+ CHF 90». */
const delta = (n: number) => `${n < 0 ? "−" : "+"} ${formatChf(Math.abs(n))}`;
const percent = (f: number) => {
  const p = Math.round((f - 1) * 100);
  return p === 0 ? "±0 %" : `${p > 0 ? "+" : "−"}${Math.abs(p)} %`;
};

/**
 * How the reference came about, as one calculation read top to bottom: the average for your number of rooms, then your
 * area against the typical area for those rooms, then your tenancy; each as a change in francs, the total below a rule.
 */
function Working({ steps, rooms, canton }: { steps: Step[]; rooms: string; canton: string }) {
  const flats = rooms.endsWith("+") ? `Wohnungen ab ${rooms.slice(0, -1)} Zimmern` : `${rooms}-Zimmer-Wohnungen`;
  const rows: { label: string; value: string }[] = [];
  let before = 0;
  for (const s of steps) {
    if (s.kind === "rooms") rows.push({ label: `Durchschnitt für ${flats} im Kanton ${canton}`, value: formatChf(s.value) });
    if (s.kind === "area")
      rows.push({
        label: `Deine Fläche: ${s.area} m² statt typisch ${s.typical} m², Miete ${percent(s.factor)}`,
        value: delta(s.value - before),
      });
    if (s.kind === "tenure") {
      const p = Math.round((s.factor - 1) * 100);
      const how = p === 0 ? "gleich hoch" : `${Math.abs(p)} % ${p > 0 ? "höher" : "tiefer"}`;
      rows.push({
        label: `${tenureLabel(s.tenure).replace(/^./, (c) => c.toUpperCase())}: solche Mieten liegen im Kanton ${how}`,
        value: delta(s.value - before),
      });
    }
    before = s.value;
  }
  const area = steps.some((s) => s.kind === "area");

  return (
    <section aria-labelledby="rechnung" className="mt-6">
      <h3 id="rechnung" className="font-bold">
        So haben wir gerechnet
      </h3>
      <ol className="mt-2 flex flex-col">
        {rows.map((r, i) => (
          <li key={i} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
            <span className="t-body-s flex gap-2.5 text-ink-2">
              <span className="t-num w-4 shrink-0 text-muted" aria-hidden>
                {i + 1}
              </span>
              {r.label}
            </span>
            <span className="t-num whitespace-nowrap">{r.value}</span>
          </li>
        ))}
      </ol>
      <p className="flex items-baseline justify-between gap-4 border-t-2 border-ink pt-2.5 font-bold">
        <span>Vergleichswert für deine Wohnung</span>
        <span className="t-num whitespace-nowrap">{formatChf(before)}</span>
      </p>
      {area && (
        <p className="t-body-s mt-3 text-ink-2">
          Mehr Fläche kostet mehr, aber pro m² weniger: 10 % mehr Fläche bei gleicher Zimmerzahl macht rund 6 % mehr Miete
          (hedonische Mietpreismodelle der Schweiz).
        </p>
      )}
    </section>
  );
}

/** No area and no move-in date: the comparison is by rooms only, and one tap away from being sharper. */
function Sharpen() {
  return (
    <p className="t-body-s mt-6 rounded-[16px] bg-green-soft px-5 py-4 text-ink">
      <span className="font-bold">Genauer vergleichen:</span> Mit Wohnfläche und Mietbeginn vergleichen wir mit Wohnungen, die deiner ähnlicher sind.{" "}
      <Link href="/vergleich" className="font-bold text-green-ink underline underline-offset-2">
        Angaben ergänzen
      </Link>
    </p>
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
          <span className="grid size-6 place-items-center rounded-full bg-green-soft text-ink" aria-hidden>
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
