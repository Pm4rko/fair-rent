import { notFound } from "next/navigation";
import map from "@/data/cantons-map.json";
import { BackLink } from "@/components/BackLink";
import { frame } from "@/components/layout";
import { PageTransition } from "@/components/motion/PageTransition";
import { prefillHash } from "@/components/rent/rent-form";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { formatChf } from "@/domain/money";
import { BFS_SOURCE } from "@/domain/rent/bfs";
import { tenureLabel } from "@/domain/rent/bfs";
import { cantonProfile, perM2Overall, roomsLabel, tenureProfile, type ClassRow, type TenureRow } from "@/domain/rent/canton-profile";
import { CANTONS, cantonName, isCantonCode, type CantonCode } from "@/domain/rent/cantons";

type Props = { params: Promise<{ kanton: string }> };

const codeOf = (slug: string): CantonCode | null => (isCantonCode(slug.toUpperCase()) ? (slug.toUpperCase() as CantonCode) : null);

export const generateStaticParams = () => CANTONS.map((c) => ({ kanton: c.code.toLowerCase() }));

export async function generateMetadata({ params }: Props) {
  const code = codeOf((await params).kanton);
  return code
    ? { title: `Mieten im Kanton ${cantonName(code)} – FairRent`, description: `Durchschnittliche Nettomieten im Kanton ${cantonName(code)} nach Zimmerzahl, verglichen mit der ganzen Schweiz (BFS 2024).` }
    : { title: "FairRent" };
}

/** One canton in detail: what flats cost by number of rooms, against Switzerland, and the step to compare your own rent. */
export default async function KantonPage({ params }: Props) {
  const code = codeOf((await params).kanton);
  if (!code) notFound();
  const name = cantonName(code);
  const rows = cantonProfile(code);
  const lead = rows.find((r) => r.klass === "3" && r.canton) ?? rows.find((r) => r.canton)!;
  const tenure = tenureProfile(code);
  const m2 = perM2Overall(code);

  return (
    <PageTransition>
      <div className={frame}>
        <BackLink href="/#mieten">Alle Kantone</BackLink>

        <div className="mt-6 grid gap-8 lg:mt-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div>
            <p className="t-meta">Mieten 2024</p>
            <h1 className="mt-1 text-[40px]/[44px] font-bold tracking-[-0.03em] lg:text-[64px]/[64px]">Kanton {name}</h1>
            <p className="mt-6 text-lg/7 text-ink-2">{lead.klass === "6+" ? "Eine Wohnung mit 6 oder mehr Zimmern" : `Eine ${lead.klass}-Zimmer-Wohnung`} kostet hier im Schnitt</p>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-2">
              <span className="t-num text-[56px]/[60px] font-bold tracking-[-0.03em] lg:text-[72px]/[76px]">{formatChf(lead.canton!.avg)}</span>
              <span className="text-lg/7 text-ink-2">pro Monat, netto</span>
            </p>
            <p className="mt-4 flex flex-wrap gap-2">
              <Pill pct={lead.diffPct!} />
              <span className="inline-flex h-8 items-center rounded-full bg-surface px-3 text-[15px]/5 font-semibold">
                Platz {lead.rank} von {lead.ranked}
              </span>
              {m2.canton !== null && (
                <span className="t-num inline-flex h-8 items-center rounded-full bg-surface px-3 text-[15px]/5 font-semibold">
                  CHF {m2.canton.toFixed(2)} pro m² · Schweiz {m2.swiss.toFixed(2)}
                </span>
              )}
            </p>
          </div>
          <Locator code={code} />
        </div>

        <section aria-labelledby="zimmer" className="mt-12 lg:mt-20">
          <h2 id="zimmer" className="t-h2">
            Nach Zimmerzahl
          </h2>
          <p className="t-body-s mt-2 flex items-center gap-4 text-ink-2">
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-6 rounded-[3px] bg-green" aria-hidden /> Kanton {name}
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-0.5 bg-ink" aria-hidden /> Schweiz
            </span>
          </p>
          <ul className="mt-6 flex flex-col divide-y divide-line border-y border-line">
            {rows.map((r) => (
              <Row key={r.klass} r={r} top={Math.max(...rows.map((x) => Math.max(x.canton?.avg ?? 0, x.swiss)))} />
            ))}
          </ul>
          <p className="t-caption mt-3 text-muted">
            Durchschnittliche Nettomiete (ohne Nebenkosten) aller bewohnten Mietwohnungen, inkl. Genossenschaften. Neue Mietverträge liegen meist darüber.
            Quelle: {BFS_SOURCE}.
          </p>
        </section>

        {tenure.total && (
          <section aria-labelledby="dauer" className="mt-12 lg:mt-20">
            <h2 id="dauer" className="t-h2">
              Nach Mietdauer
            </h2>
            <p className="mt-2 max-w-[60ch] text-lg/7 text-ink-2">
              Wer neu einzieht, zahlt meist mehr als jemand, der schon lange da wohnt. Durchschnitt aller Wohnungen im Kanton:{" "}
              <span className="t-num font-bold text-ink">{formatChf(tenure.total.avg)}</span>.
            </p>
            <ul className="mt-6 flex flex-col divide-y divide-line border-y border-line">
              {tenure.rows.map((r) => (
                <TenureLine key={r.tenure} r={r} top={Math.max(...tenure.rows.map((x) => x.value?.avg ?? 0))} />
              ))}
            </ul>
            <p className="t-caption mt-3 text-muted">Alle Zimmerzahlen zusammen, Nettomiete pro Monat. Quelle: BFS, Strukturerhebung 2024 (T 09.03.03.64).</p>
          </section>
        )}

        <section aria-labelledby="vergleichen" className="mt-12 flex flex-col gap-6 rounded-card bg-yellow p-6 lg:mt-20 lg:flex-row lg:items-center lg:justify-between lg:p-10">
          <div>
            <h2 id="vergleichen" className="t-h2">
              Zahlst du mehr als {formatChf(lead.canton!.avg)}?
            </h2>
            <p className="mt-2 text-lg/7">Vergleiche deine Miete mit dem Kanton {name}. Gratis und ohne Anmeldung.</p>
          </div>
          <Button variant="primary" arrow href={`/vergleich${prefillHash({ canton: code })}`} className="shrink-0">
            Meine Miete vergleichen
          </Button>
        </section>
      </div>
    </PageTransition>
  );
}

function Pill({ pct }: { pct: number }) {
  const text = pct === 0 ? "wie der Schweizer Schnitt" : `${Math.abs(pct)} % ${pct > 0 ? "über" : "unter"} dem Schweizer Schnitt`;
  return <span className={cn("inline-flex h-8 items-center rounded-full px-3 text-[15px]/5 font-semibold", pct > 0 ? "bg-yellow" : "bg-green")}>{text}</span>;
}

/** One room class: the canton's bar in green, Switzerland as an ink tick on the same scale. */
function Row({ r, top }: { r: ClassRow; top: number }) {
  return (
    <li className="grid grid-cols-[92px_minmax(0,1fr)] items-center gap-x-4 gap-y-1 py-4 sm:grid-cols-[120px_minmax(0,1fr)_280px]">
      <span className="font-semibold">{r.klass === "6+" ? "6+ Zimmer" : roomsLabel(r.klass)}</span>
      <span className="relative h-7" aria-hidden>
        {r.canton && <span className="absolute inset-y-0 left-0 rounded-[4px] bg-green" style={{ width: `${(r.canton.avg / top) * 100}%` }} />}
        <span className="absolute -inset-y-1 w-0.5 bg-ink" style={{ left: `${(r.swiss / top) * 100}%` }} />
      </span>
      <span className="col-start-2 t-body-s whitespace-nowrap text-ink-2 sm:col-start-3 sm:text-right">
        {r.canton ? (
          <>
            <span className="t-num text-base/6 font-bold text-ink">{formatChf(r.canton.avg)}</span>
            {r.canton.uncertain && " (wenige Daten)"} · Schweiz {formatChf(r.swiss)}
          </>
        ) : (
          <>Keine verlässliche Angabe · Schweiz {formatChf(r.swiss)}</>
        )}
      </span>
    </li>
  );
}

/** One tenancy length: bar on the same scale for all, the difference to all tenancies as a pill. */
function TenureLine({ r, top }: { r: TenureRow; top: number }) {
  const label = tenureLabel(r.tenure).replace(/^./, (c) => c.toUpperCase());
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-4 sm:grid-cols-[290px_minmax(0,1fr)_200px]">
      <span className="font-semibold">{label}</span>
      <span className="relative col-span-2 row-start-2 h-7 sm:col-span-1 sm:row-start-auto" aria-hidden>
        {r.value && <span className={cn("absolute inset-y-0 left-0 rounded-[4px]", r.diffPct! > 0 ? "bg-yellow" : "bg-green")} style={{ width: `${(r.value.avg / top) * 100}%` }} />}
      </span>
      <span className="t-body-s col-start-2 row-start-1 whitespace-nowrap text-right text-ink-2 sm:col-start-3">
        {r.value ? (
          <>
            <span className="t-num text-base/6 font-bold text-ink">{formatChf(r.value.avg)}</span>
            {r.diffPct !== 0 && ` · ${r.diffPct! > 0 ? "+" : "−"}${Math.abs(r.diffPct!)} %`}
            {r.value.uncertain && " (wenige Daten)"}
          </>
        ) : (
          "Keine verlässliche Angabe"
        )}
      </span>
    </li>
  );
}

/** Switzerland with this canton in brand green: where you are, at a glance. */
function Locator({ code }: { code: CantonCode }) {
  return (
    <svg viewBox={map.viewBox} className="h-auto w-full self-center" role="img" aria-label={`Lage des Kantons ${cantonName(code)} in der Schweiz`}>
      {map.cantons.map((c) => (
        <path key={c.code} d={c.d} fill={c.code === code ? "var(--green)" : "var(--line)"} stroke="var(--paper)" strokeWidth={1.2} strokeLinejoin="round" />
      ))}
      {/* drawn again on top so its outline is never covered by a neighbour */}
      <path d={map.cantons.find((c) => c.code === code)!.d} fill="none" stroke="var(--ink)" strokeWidth={2} strokeLinejoin="round" />
    </svg>
  );
}
