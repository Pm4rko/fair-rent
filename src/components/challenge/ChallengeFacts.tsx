"use client";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Clock, Mail } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Field, SelectField } from "@/components/ui/Field";
import { ListRow } from "@/components/ui/ListRow";
import { Notice } from "@/components/ui/Notice";
import { LetterDialog } from "@/components/contract/LetterDialog";
import type { Assessment } from "@/domain/challenge/assess";
import { computeChallengeDeadline, daysLeftText, MOVED_HINT, type DeadlineInfo } from "@/domain/deadline/deadline";
import { services } from "@/services";
import { DemoDateHint } from "@/components/DemoDateHint";
import { formatDateCh, isIsoDate, type IsoDate } from "@/domain/date";
import { formatChf, formatChfDash, parseChf } from "@/domain/money";
import { hasAddress, isZurich, MAX_RENT, type RentInput } from "@/state/flow";
import { CANTONS, cantonName } from "@/domain/rent/cantons";
import { handoverRange, validateRentForm, type RentFormErrors, type RentFormValues } from "@/components/rent/rent-form";
import { useChallenge } from "./useChallenge";

/** Deadline card (Art. 270 Abs. 1 OR) with the three states from the spec. */
export function DeadlineCard({ deadline, handover, onAdvice }: { deadline: DeadlineInfo; handover: IsoDate; onAdvice: () => void }) {
  const end = formatDateCh(deadline.deadline);
  if (deadline.status === "running")
    return (
      <section aria-label="Frist" className="rounded-card bg-yellow p-5 lg:p-6">
        <p className="t-body-s inline-flex items-center gap-1.5 text-ink">
          <Clock size={16} strokeWidth={2} aria-hidden />
          {daysLeftText(deadline.daysLeft)}
        </p>
        <p className="t-h3 mt-2">Frist: bis {end}</p>
        <p className="t-body-s mt-2 text-ink-2">
          Das Gesuch an die Schlichtungsbehörde muss bis dann bei der Post aufgegeben sein.
        </p>
        {deadline.movedFrom && <p className="mt-2 text-sm/5 text-ink">{MOVED_HINT}</p>}
        <DemoDateHint className="mt-3" />
      </section>
    );
  if (deadline.status === "not-started")
    return (
      <Card as="section">
        <Badge tone="info">Frist noch nicht gestartet</Badge>
        <p className="t-h3 mt-3">Frist: bis {end}</p>
        <p className="t-body-s mt-2 text-ink-2">
          Die Frist beginnt mit der Übergabe am {formatDateCh(handover)}. Danach hast du 30 Tage Zeit, das Gesuch
          einzureichen.
        </p>
        <DemoDateHint className="mt-3" />
      </Card>
    );
  return (
    <Card as="section">
      <Badge tone="bad">Frist abgelaufen</Badge>
      <p className="t-h3 mt-3">Frist war bis {end}</p>
      <p className="t-body-s mt-2 text-ink-2">
        Die Frist von 30 Tagen nach dem Einzug ist vorbei. Eine Anfechtung der Anfangsmiete ist in der Regel nicht mehr
        möglich. Lass dich beraten, welche Wege dir noch offenstehen.
      </p>
      <DemoDateHint className="mt-3" />
      <Button variant="secondary" size="m" onClick={onAdvice} className="mt-4 w-full">
        Beratung anfragen
      </Button>
    </Card>
  );
}

/** Live result of assessChallenge. Never promises success: the Schlichtungsbehörde decides. */
export function AssessmentNotice({ assessment }: { assessment: Assessment }) {
  if (assessment.verdict === "moeglich")
    return (
      <Notice tone="erfolg" title="Gute Gründe für eine Anfechtung">
        {assessment.reasons.includes("erhoehung") &&
          "Deine Miete ist mindestens 10 % höher als die Vormiete. Das ist ein Grund für eine Anfechtung (Art. 270 OR). "}
        {assessment.reasons.includes("zwangslage") &&
          "Du hast die Wohnung aus einer Zwangslage gemietet. Auch das ist ein Grund (Art. 270 OR). "}
        Ob die Miete sinkt, entscheidet die Schlichtungsbehörde.
      </Notice>
    );
  if (assessment.verdict === "eher-nicht")
    return (
      <Notice tone="hinweis" title="Eher wenig Gründe für eine Anfechtung">
        Deine Miete ist weniger als 10 % höher als die Vormiete, und eine Zwangslage hast du nicht angegeben. Das Gesuch
        kannst du trotzdem vorbereiten. Dann musst du aber zeigen, dass deine Miete über dem Üblichen liegt, in der Regel
        mit mindestens fünf vergleichbaren Wohnungen. Lass dich im Zweifel vorher beraten.
      </Notice>
    );
  return (
    <Notice tone="info" title="Für die Einschätzung fehlt die Vormiete">
      Die Vormiete ist die Miete, die die Person vor dir bezahlt hat. In Kantonen mit Formularpflicht, zum Beispiel
      Zürich, steht sie auf dem amtlichen Formular zum Mietvertrag. Sonst kannst du sie bei der Vermieterin verlangen
      (Art. 256a Abs. 2 OR). Antwortet sie nicht, hilft dir eine Beratungsstelle weiter.
    </Notice>
  );
}

const rowCls = "flex items-center justify-between gap-4 px-4 py-3.5";

/** «Deine Angaben»: shows the facts or, without Mietbeginn/Nettomiete, the inline mini-form. */
export function ChallengeFacts() {
  const { state, dispatch, rent, assessment, deadline, today } = useChallenge();
  const [letterOpen, setLetterOpen] = useState(false);
  // A handover more than 30 days back (e.g. an older flat from the comparison) cannot be challenged: not accepted here.
  const stale = deadline?.status === "expired" ? rent!.handover! : null;
  // The petition needs a usable Mietbeginn and the flat's address; open the form while either is missing.
  const complete = !!rent?.handover && !stale && hasAddress(rent);
  const [editing, setEditing] = useState(!complete);
  const [prevText, setPrevText] = useState(state.previousRent ? formatChf(state.previousRent) : "");
  // Same limit as the flow loader, so a stored value never invalidates the session on reload.
  const parsePrev = (t: string) => {
    const n = parseChf(t);
    return n !== null && n <= MAX_RENT ? n : null;
  };
  const prevInvalid = prevText.trim() !== "" && parsePrev(prevText) === null;
  const hardshipId = useId();
  // The mini-form unmounts on save/cancel; move focus to «Ändern» so keyboard users are not dropped to <body>.
  const editRef = useRef<HTMLButtonElement>(null);
  const focusEdit = useRef(false);
  useEffect(() => {
    if (!editing && focusEdit.current) {
      focusEdit.current = false;
      editRef.current?.focus();
    }
  }, [editing]);
  const closeForm = () => {
    focusEdit.current = true;
    setEditing(false);
  };

  function changePrev(text: string) {
    setPrevText(text);
    dispatch({ type: "setChallengeFacts", previousRent: text.trim() ? parsePrev(text) : null, hardship: state.hardship });
  }
  const setHardship = (hardship: boolean) =>
    dispatch({ type: "setChallengeFacts", previousRent: state.previousRent, hardship });

  return (
    <section aria-labelledby="angaben-title">
      <Card>
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="angaben-title" className="t-h3">
            Deine Angaben
          </h2>
          {!editing && (
            <button
              ref={editRef}
              type="button"
              onClick={() => setEditing(true)}
              className="-my-3 min-h-11 px-1 text-sm/5 font-semibold text-green-ink link-draw"
            >
              <span className="ld">Ändern</span>
            </button>
          )}
        </div>
  
        {editing || stale || !rent?.handover || !hasAddress(rent) ? (
          <RentMiniForm
            initial={rent}
            stale={stale}
            today={today}
            onSave={(r) => {
              // The mini form has no area or new-build field: keep what the comparison form gave.
              dispatch({ type: "setRent", rent: { ...r, ...(rent?.area ? { area: rent.area } : {}), ...(rent?.newBuild ? { newBuild: true } : {}) } });
              closeForm();
            }}
            onCancel={complete ? closeForm : undefined}
          />
        ) : (
          <div className="mt-4 flex flex-col gap-5">
            <dl className="divide-y divide-line rounded-[16px] border border-line">
              <div className={rowCls}>
                <dt className="t-body-s text-ink-2">Mietbeginn (Einzug)</dt>
                <dd className="t-num-m">{formatDateCh(rent.handover)}</dd>
              </div>
              <div className={rowCls}>
                <dt className="t-body-s text-ink-2">Nettomiete heute</dt>
                <dd className="t-num-m">{formatChfDash(rent.netRent)}</dd>
              </div>
              <div className={rowCls}>
                <dt className="t-body-s text-ink-2">Wohnung</dt>
                <dd className="t-num-m text-right">
                  {rent.plz} {rent.place}
                  {rent.canton && ` (${cantonName(rent.canton)})`}
                </dd>
              </div>
            </dl>
  
            <Field
              label="Vormiete pro Monat"
              hint="Die Miete der Person vor dir. In Kantonen mit Formularpflicht, zum Beispiel Zürich, steht sie auf dem amtlichen Formular zum Mietvertrag. Sonst kannst du sie bei der Vermieterin verlangen (Art. 256a Abs. 2 OR)."
              inputMode="decimal"
              autoComplete="off"
              placeholder="z. B. 1'890"
              value={prevText}
              onChange={(e) => changePrev(e.target.value)}
              error={prevInvalid ? "Bitte gib einen Betrag in CHF ein, z. B. 1'890." : undefined}
            />
            {!state.previousRent && (
              <>
                <ListRow icon={Mail} title="Vormiete anfragen" subtitle="Musterbrief an die Vermieterin" onClick={() => setLetterOpen(true)} />
                <LetterDialog text={previousRentLetter(rent)} open={letterOpen} onClose={() => setLetterOpen(false)} />
              </>
            )}
  
            {assessment?.increaseChf != null && assessment.increasePct != null && (
              <div className={`${rowCls} rounded-[16px] border border-line`}>
                <span className="text-base/6 font-semibold">Erhöhung gegenüber Vormiete</span>
                <span className="text-base/6 font-semibold whitespace-nowrap">
                  {assessment.increaseChf < 0 ? "−" : "+"} {formatChfDash(Math.abs(assessment.increaseChf))} (
                  {assessment.increasePct < 0 ? "−" : "+"}
                  {Math.abs(assessment.increasePct)} %)
                </span>
              </div>
            )}
  
            <fieldset aria-describedby={hardshipId} className="flex flex-col gap-3">
              <legend className="text-sm/5 font-semibold text-ink">Hast du die Wohnung aus einer Zwangslage gemietet?</legend>
              <p id={hardshipId} className="t-body-s -mt-1 text-muted">
                Zum Beispiel wegen einer persönlichen Notlage oder weil es am Ort kaum freie Wohnungen gibt.
                {isZurich(rent) && " Im Kanton Zürich herrscht Wohnungsmangel, deshalb gilt dort die Formularpflicht."}
              </p>
              <div className="flex gap-2">
                <Chip selected={state.hardship === true} onClick={() => setHardship(true)}>
                  Ja
                </Chip>
                <Chip selected={state.hardship === false} onClick={() => setHardship(false)}>
                  Nein
                </Chip>
              </div>
            </fieldset>
          </div>
        )}
      </Card>
    </section>
  );
}

/** Art. 256a Abs. 2 OR: every tenant may ask for the previous rent, form duty or not. [ ] marks what we do not know. */
function previousRentLetter(rent: RentInput): string {
  const where = `an der [Strasse und Hausnummer] in ${rent.plz ?? ""} ${rent.place ?? ""}`.replace(/\s+/g, " ").trim();
  const since = rent.handover ? ` per ${formatDateCh(rent.handover)}` : "";
  return [
    "Sehr geehrte Damen und Herren",
    `Ich habe die Wohnung ${where}${since} gemietet. Gestützt auf Art. 256a Abs. 2 OR bitte ich Sie, mir die Höhe des Mietzinses des vorangegangenen Mietverhältnisses mitzuteilen.`,
    "Für eine allfällige Anfechtung des Anfangsmietzinses habe ich nur 30 Tage Zeit. Ich bitte Sie deshalb um eine rasche Antwort.",
    "Freundliche Grüsse\n[Name]",
  ].join("\n\n");
}

/** Shown while typing, so a past move-in date tells at once whether the 30 days are already over. */
function handoverHint(value: string): string | undefined {
  if (!isIsoDate(value)) return undefined;
  const d = computeChallengeDeadline(value, services.clock.today());
  if (d.status === "expired") return `Die Frist für die Anfechtung ist am ${formatDateCh(d.deadline)} abgelaufen.`;
  if (d.status === "not-started") return `Die 30 Tage beginnen mit der Übergabe. Frist: bis ${formatDateCh(d.deadline)}.`;
  return `Frist: bis ${formatDateCh(d.deadline)}.`;
}

type FormProps = { initial: RentInput | null; stale: IsoDate | null; today: IsoDate; onSave: (r: RentInput) => void; onCancel?: () => void };
function RentMiniForm({ initial, stale, today, onSave, onCancel }: FormProps) {
  const id = useId();
  const range = handoverRange(today);
  const [values, setValues] = useState<RentFormValues>({
    handover: stale ? "" : (initial?.handover ?? ""),
    netRent: initial ? String(initial.netRent) : "",
    location: initial?.plz ? `${initial.plz} ${initial.place ?? ""}`.trim() : "",
    rooms: initial ? String(initial.rooms) : "",
    canton: initial?.canton ?? "",
  });
  const [errors, setErrors] = useState<RentFormErrors>({});
  const set = (k: keyof RentFormValues) => (e: { target: { value: string } }) => setValues({ ...values, [k]: e.target.value });

  function submit(e: FormEvent) {
    e.preventDefault();
    const r = validateRentForm(values, { petition: true, today });
    if (r.ok) return onSave(r.rent);
    setErrors(r.errors);
    // Fields in visual order; focus the first invalid one so keyboard and screen-reader users land on the error.
    const first = (["handover", "netRent", "rooms", "canton", "location"] as const).find((k) => r.errors[k]);
    document.getElementById(`${id}-${first}`)?.focus();
  }

  return (
    <form onSubmit={submit} noValidate className="mt-2 flex flex-col gap-5">
      <p className="t-body-s text-muted">
        Für Frist und Gesuch brauchen wir diese Angaben, auch die Adresse der Wohnung: Das Gesuch geht an die
        Schlichtungsbehörde dort. Die Angaben bleiben nur in diesem Browser.
      </p>
      {stale && (
        <Notice tone="hinweis" title={`Mietbeginn ${formatDateCh(stale)}: zu lange her`}>
          Anfechten kannst du die Anfangsmiete nur innert 30 Tagen nach der Übergabe (Art. 270 OR). Ist das eine andere
          Wohnung, gib ihren Mietbeginn ein. Sonst sagt dir eine Beratungsstelle, was du noch tun kannst.
        </Notice>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`${id}-handover`} label="Mietbeginn / Übergabe" type="date" min={range.min} max={range.max} value={values.handover} onChange={set("handover")} hint={handoverHint(values.handover)} error={errors.handover} />
        <Field
          id={`${id}-netRent`}
          label="Nettomiete pro Monat"
          hint="Ohne Nebenkosten."
          inputMode="decimal"
          placeholder="z. B. 2'150"
          value={values.netRent}
          onChange={set("netRent")}
          error={errors.netRent}
        />
        <Field
          id={`${id}-rooms`}
          label="Zimmer"
          inputMode="decimal"
          placeholder="z. B. 3.5"
          value={values.rooms}
          onChange={set("rooms")}
          error={errors.rooms}
        />
        <SelectField id={`${id}-canton`} label="Kanton" value={values.canton} onChange={set("canton")} error={errors.canton}>
          <option value="">Bitte wählen</option>
          {CANTONS.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </SelectField>
        <Field
          className="sm:col-span-2"
          id={`${id}-location`}
          label="PLZ und Ort der Wohnung"
          placeholder="z. B. 8004 Zürich"
          autoComplete="off"
          value={values.location}
          onChange={set("location")}
          error={errors.location}
        />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="submit" variant="primary" size="m">
          Angaben übernehmen
        </Button>
        {onCancel && (
          <Button variant="ghost" size="m" onClick={onCancel}>
            Abbrechen
          </Button>
        )}
      </div>
    </form>
  );
}
