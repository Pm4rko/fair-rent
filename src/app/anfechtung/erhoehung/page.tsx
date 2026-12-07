"use client";
import { useEffect, useState } from "react";
import { CircleCheck, CircleHelp, Clock, Printer, TriangleAlert, Users } from "lucide-react";
import { KindPicker } from "@/components/challenge/KindPicker";
import { Page, PageTop } from "@/components/challenge/PageTop";
import { LawLink } from "@/components/LawLink";
import { columns } from "@/components/layout";
import { PageTransition } from "@/components/motion/PageTransition";
import { useExpertDialog } from "@/components/shell/ExpertDialog";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Field, SelectField } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { formatDateCh, isIsoDate } from "@/domain/date";
import { checkIncrease, REFERENCE_RATE, type Finding, type IncreaseInput, type IncreaseReason, type YesNo } from "@/domain/increase/check";
import { buildIncreaseLetter } from "@/domain/increase/letter";
import { daysLeftText, MOVED_HINT } from "@/domain/deadline/deadline";
import { parseChf } from "@/domain/money";
import { services } from "@/services";

// shortcut: kept in sessionStorage apart from the flow state; move into FlowProvider if accounts should sync it.
const KEY = "fairrent-erhoehung";
type Values = { received: string; effective: string; oldRent: string; newRent: string; officialForm: YesNo | ""; reason: IncreaseReason | ""; contractRate: string };
const EMPTY: Values = { received: "", effective: "", oldRent: "", newRent: "", officialForm: "", reason: "", contractRate: "" };

const reasons: { value: IncreaseReason; label: string }[] = [
  { value: "referenzzins", label: "Gestiegener Referenzzinssatz" },
  { value: "teuerung", label: "Teuerung" },
  { value: "kosten", label: "Höhere Kosten (Unterhalt, Gebühren)" },
  { value: "investition", label: "Renovation oder neue Einrichtungen" },
  { value: "andere", label: "Anderer Grund" },
  { value: "keine", label: "Keine Begründung angegeben" },
];

/** Complete input, or null while something is missing or invalid. */
function toInput(v: Values): IncreaseInput | null {
  const oldRent = parseChf(v.oldRent);
  const newRent = parseChf(v.newRent);
  const rate = v.contractRate.trim() ? Number(v.contractRate.replace(",", ".")) : null;
  if (!isIsoDate(v.received) || !isIsoDate(v.effective) || !oldRent || !newRent || newRent <= oldRent || !v.officialForm || !v.reason) return null;
  if (rate !== null && !(rate > 0 && rate < 10)) return null;
  return { received: v.received, effective: v.effective, oldRent, newRent, officialForm: v.officialForm, reason: v.reason, contractRate: rate };
}

const tone = { ok: "ok", problem: "bad", unklar: "info" } as const;
const label = { ok: "In Ordnung", problem: "Spricht dagegen", unklar: "Prüfen" } as const;

function FindingRow({ f }: { f: Finding }) {
  return (
    <li className="flex flex-col gap-1.5 border-t border-line py-4 first:border-t-0 first:pt-0">
      <span className="flex flex-wrap items-center gap-2">
        <Badge tone={tone[f.status]}>{label[f.status]}</Badge>
        <span className="font-semibold">{f.title}</span>
      </span>
      <span className="t-body-s text-ink-2">{f.text}</span>
      <span className="t-body-s flex flex-wrap gap-x-3 text-ink">
        {f.law.map((a) => (
          <LawLink key={a} article={a} />
        ))}
      </span>
    </li>
  );
}

function ErhoehungPage() {
  const { open } = useExpertDialog();
  const [v, setV] = useState<Values>(EMPTY);
  // After mount only: the server has no sessionStorage.
  useEffect(() => {
    const saved = sessionStorage.getItem(KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one read after hydration; the server render stays empty
    if (saved) setV({ ...EMPTY, ...JSON.parse(saved) });
  }, []);
  const update = (patch: Partial<Values>) => {
    const next = { ...v, ...patch };
    setV(next);
    sessionStorage.setItem(KEY, JSON.stringify(next));
  };
  const field = (k: "received" | "effective" | "oldRent" | "newRent" | "contractRate") => ({ value: v[k], onChange: (e: { target: { value: string } }) => update({ [k]: e.target.value }) });

  const today = services.clock.today();
  const input = toInput(v);
  const check = input ? checkIncrease(input, today) : null;
  const letter = input && check ? buildIncreaseLetter(input, check, today) : null;
  const rentsWrong = !!parseChf(v.oldRent) && !!parseChf(v.newRent) && parseChf(v.newRent)! <= parseChf(v.oldRent)!;

  return (
    <Page>
      <PageTop
        back="/anfechtung"
        title="Mietzinserhöhung prüfen"
        lead="Trag ein, was in der Mitteilung steht. Wir prüfen Form, Frist und Begründung und schreiben dir den passenden Brief."
      />
      <div className={columns}>
        <div className="flex flex-col gap-6">
          <KindPicker current="erhoehung" />

          <Card as="section" aria-labelledby="mitteilung-title">
            <h2 id="mitteilung-title" className="t-h3">
              Die Mitteilung
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Erhalten am" type="date" {...field("received")} hint="Der Tag, an dem du den Brief bekommen hast. Hast du ihn auf der Post abgeholt: der Tag der Abholung, spätestens der letzte Tag der Abholfrist." />
              <Field label="Neue Miete gilt ab" type="date" {...field("effective")} />
              <Field label="Bisherige Nettomiete" inputMode="decimal" placeholder="z. B. 2'000" {...field("oldRent")} />
              <Field
                label="Neue Nettomiete"
                inputMode="decimal"
                placeholder="z. B. 2'060"
                {...field("newRent")}
                error={rentsWrong ? "Die neue Miete muss höher sein als die bisherige." : undefined}
              />
            </div>

            <fieldset className="mt-6 flex flex-col gap-3">
              <legend className="text-sm/5 font-semibold text-ink">Kam die Erhöhung auf dem amtlichen Formular?</legend>
              <p className="t-body-s -mt-1 text-muted">Ein Formular des Kantons, oft mit dem Titel «Mitteilung von Mietzinserhöhungen».</p>
              <div className="flex flex-wrap gap-2">
                {(["ja", "nein", "unklar"] as const).map((o) => (
                  <Chip key={o} selected={v.officialForm === o} onClick={() => update({ officialForm: o })}>
                    {o === "unklar" ? "Weiss nicht" : o === "ja" ? "Ja" : "Nein"}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <SelectField label="Begründung in der Mitteilung" value={v.reason} onChange={(e) => update({ reason: e.target.value as IncreaseReason })}>
                <option value="">Bitte wählen</option>
                {reasons.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </SelectField>
              {v.reason === "referenzzins" && (
                <Field
                  label="Referenzzinssatz deiner Miete (%)"
                  inputMode="decimal"
                  placeholder="z. B. 1.00"
                  hint="Steht im Mietvertrag oder in der letzten Anpassung."
                  {...field("contractRate")}
                />
              )}
            </div>
          </Card>

          {check ? (
            <section aria-labelledby="ergebnis-title" aria-live="polite" className="flex flex-col gap-4">
              <h2 id="ergebnis-title" className="sr-only">
                Ergebnis
              </h2>
              {check.verdict === "nichtig" && (
                <Notice tone="erfolg" title="Die Erhöhung ist nichtig">
                  Du musst sie nicht bezahlen und auch nicht anfechten. Schreib der Vermieterin trotzdem, dass du bei der bisherigen Miete bleibst.
                </Notice>
              )}
              {check.verdict === "anfechtbar" && (
                <Notice tone="erfolg" title="Gute Gründe für eine Anfechtung">
                  Mindestens ein Punkt spricht gegen die Erhöhung. Fechte sie innert 30 Tagen bei der Schlichtungsbehörde an. Das Verfahren ist kostenlos.
                </Notice>
              )}
              {check.verdict === "unklar" && (
                <Notice tone="info" title="Noch nicht alles klar">
                  Kläre die markierten Punkte. Eine Beratungsstelle hilft dir dabei, auch innerhalb der 30 Tage.
                </Notice>
              )}
              {check.verdict === "unauffaellig" && (
                <Notice tone="hinweis" title="Die Erhöhung sieht korrekt aus">
                  Wir finden nichts, was dagegen spricht. Anfechten kannst du trotzdem, wenn du sie für zu hoch hältst.
                </Notice>
              )}
              <Card>
                <ul>
                  {check.findings.map((f) => (
                    <FindingRow key={f.title} f={f} />
                  ))}
                </ul>
                <p className="t-caption mt-4 text-muted">
                  Referenzzinssatz heute: {REFERENCE_RATE.rate.toFixed(2)} %, gültig seit {formatDateCh(REFERENCE_RATE.since)} (Bundesamt für Wohnungswesen). Teuerung, Kosten und Renovationen rechnen wir nicht nach.
                </p>
              </Card>
            </section>
          ) : (
            <Notice tone="info" title="Das Ergebnis erscheint hier">
              Sobald alle Angaben oben ausgefüllt sind.
            </Notice>
          )}
        </div>

        <div className="flex flex-col gap-6">
          {check && (
            <section aria-label="Frist" className={check.expired ? "rounded-card border border-line bg-paper p-5 lg:p-6" : "rounded-card bg-yellow p-5 lg:p-6"}>
              <p className="t-body-s inline-flex items-center gap-1.5 text-ink">
                <Clock size={16} strokeWidth={2} aria-hidden />
                {check.expired ? "Frist abgelaufen" : daysLeftText(check.daysLeft)}
              </p>
              <p className="t-h3 mt-2">Anfechten bis {formatDateCh(check.deadline)}</p>
              <p className="t-body-s mt-2 text-ink-2">
                Bis dann muss die Anfechtung an die Schlichtungsbehörde bei der Post aufgegeben sein (<LawLink article="Art. 270b OR" />).
                {check.movedFrom && ` ${MOVED_HINT}`}
                {check.verdict === "nichtig" && " Eine nichtige Erhöhung gilt auch nach Ablauf der Frist nicht."}
              </p>
            </section>
          )}

          {letter && (
            <section aria-labelledby="brief-title" className="flex flex-col gap-3">
              <h2 id="brief-title" className="t-h3">
                {check?.verdict === "nichtig" ? "Dein Brief an die Vermieterin" : "Deine Anfechtung"}
              </h2>
              <article data-print aria-label="Brief" className="rounded-card border border-line bg-paper p-6">
                <p className="t-body-s text-ink-2">
                  <span className="t-meta block">Einschreiben</span>
                  {letter.to}
                </p>
                <p className="t-body-s mt-6 text-muted">{letter.dateLine}</p>
                <h3 className="mt-4 text-base/6 font-semibold">{letter.subject}</h3>
                <div className="mt-3 flex flex-col gap-3 whitespace-pre-line text-[15px]/6">
                  {letter.body.split("\n\n").map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </article>
              <Button variant="primary" onClick={() => window.print()} className="w-full">
                <Printer size={18} aria-hidden /> Brief drucken oder als PDF sichern
              </Button>
              <p className="t-body-s text-muted">Ergänze die Angaben in [Klammern], unterschreibe und schicke den Brief eingeschrieben.</p>
            </section>
          )}

          <Card as="section">
            <h2 className="t-h3">Gut zu wissen</h2>
            <ul className="mt-4 flex flex-col gap-4">
              <li className="flex gap-3">
                <CircleCheck size={20} className="mt-0.5 shrink-0 text-ok" aria-hidden />
                <span className="t-body-s text-ink-2">
                  <span className="block font-semibold text-ink">Für dich kostenlos</span>
                  Das Schlichtungsverfahren kostet nichts.
                </span>
              </li>
              <li className="flex gap-3">
                <TriangleAlert size={20} className="mt-0.5 shrink-0 text-ink" aria-hidden />
                <span className="t-body-s text-ink-2">
                  <span className="block font-semibold text-ink">Nichtig ohne Formular oder Begründung</span>
                  Fehlt eines davon, gilt die Erhöhung nicht (<LawLink article="Art. 269d OR" />).
                </span>
              </li>
              <li className="flex gap-3">
                <CircleHelp size={20} className="mt-0.5 shrink-0 text-green-ink" aria-hidden />
                <span className="t-body-s text-ink-2">
                  <span className="block font-semibold text-ink">Zahlen verlangen</span>
                  Bei höheren Kosten oder Renovationen darfst du die Berechnung verlangen. Die 30 Tage laufen trotzdem (<LawLink article="Art. 20 VMWG" />).
                </span>
              </li>
            </ul>
          </Card>

          <button type="button" onClick={() => open("anfechtung")} className="inline-flex min-h-11 items-center gap-2 self-start text-sm/5 font-semibold text-green-ink link-draw">
            <Users size={18} aria-hidden />
            <span className="ld">Lieber zuerst beraten lassen</span>
          </button>
        </div>
      </div>
    </Page>
  );
}

export default function Route() {
  return (
    <PageTransition>
      <ErhoehungPage />
    </PageTransition>
  );
}
