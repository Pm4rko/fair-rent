"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck, CircleAlert, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { cn } from "@/components/ui/cn";
import { parseArea, parseRooms } from "@/components/rent/rent-form";
import { comparableIssues, MAX_COMPARABLES, NEEDED, summariseComparables, type Comparable, type OwnFlat } from "@/domain/challenge/comparables";
import { formatChfDash, parseChf } from "@/domain/money";
import { MAX_ADDRESS, MAX_AREA, MAX_RENT, MIN_AREA, yearRange } from "@/state/flow";
import { useChallenge } from "./useChallenge";

const roomsText = (r: number) => (r === 5.5 ? "5+" : String(r));

/**
 * Optional proof for the challenge: flats like the tenant's, checked against Art. 11 VMWG. Usable ones go into the
 * petition. Stays in this browser like the rest of the flow.
 */
export function ComparablesCard() {
  const { state, dispatch, rent, assessment, today } = useChallenge();
  const [open, setOpen] = useState(false);
  const [yearText, setYearText] = useState(state.challenge.builtYear ? String(state.challenge.builtYear) : "");
  if (!rent?.plz || !rent.place) return null;

  const years = yearRange(today);
  const own: OwnFlat = { plz: rent.plz, rooms: rent.rooms, netRent: rent.netRent, area: rent.area ?? null, builtYear: state.challenge.builtYear };
  const list = state.challenge.comparables;
  const sum = summariseComparables(list, own);
  const presumed = assessment?.reasons.includes("erhoehung");
  const yearInvalid = yearText.trim() !== "" && !validYear(yearText, years);
  const setList = (comparables: Comparable[]) => dispatch({ type: "setComparables", comparables });

  function changeYear(t: string) {
    setYearText(t);
    dispatch({ type: "setBuiltYear", builtYear: t.trim() && validYear(t, years) ? Number(t) : null });
  }

  return (
    <Card as="section" aria-labelledby="vergleich-title" className="flex flex-col gap-5">
      <div>
        <h2 id="vergleich-title" className="t-h3">
          Vergleichswohnungen <span className="font-normal text-ink-2">(optional)</span>
        </h2>
        <p className="t-body-s mt-2 text-ink-2">
          {presumed
            ? "Nicht nötig: Weil deine Miete deutlich höher ist als die Vormiete, muss die Vermieterin zeigen, dass sie üblich ist. Ähnliche Wohnungen stärken dein Gesuch trotzdem."
            : `Nicht nötig, um anzufechten, aber oft der wichtigste Beweis: Mit mindestens ${NEEDED} ähnlichen Wohnungen im selben Ort zeigst du, dass deine Miete über dem Üblichen liegt (Art. 11 VMWG).`}
        </p>
        <p className="t-body-s mt-2 text-ink-2">
          Frag Nachbarn, Bekannte oder Leute im Quartier nach ihrem Mietvertrag. Inserate zeigen nur Angebote, die Behörde
          verlangt bestehende Mietverhältnisse.
        </p>
      </div>

      <div className="flex items-center gap-3" aria-label={`${sum.usable.length} von ${NEEDED} vergleichbaren Wohnungen`}>
        <div className="flex gap-1.5" aria-hidden>
          {Array.from({ length: NEEDED }, (_, i) => (
            <span key={i} className={cn("h-2 w-8 rounded-full", i < sum.usable.length ? "bg-green" : "bg-line")} />
          ))}
        </div>
        <span className="t-body-s font-semibold text-ink">
          {sum.usable.length} von {NEEDED} vergleichbar
        </span>
      </div>

      {list.length > 0 && (
        <ul className="flex flex-col gap-2">
          {list.map((c, i) => {
            const issues = comparableIssues(c, own);
            return (
              <li key={i} className="flex items-start gap-3 rounded-[14px] border border-line px-4 py-3">
                {issues.length ? (
                  <CircleAlert size={20} className="mt-0.5 shrink-0 text-ink-2" aria-label="Nicht vergleichbar" />
                ) : (
                  <CircleCheck size={20} className="mt-0.5 shrink-0 text-ok" aria-label="Vergleichbar" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words text-ink">{c.address}, {c.plz}</p>
                  <p className="t-body-s text-ink-2">
                    {[`${roomsText(c.rooms)} Zimmer`, c.area && `${c.area} m²`, c.builtYear && `Baujahr ${c.builtYear}`, formatChfDash(c.netRent)].filter(Boolean).join(" · ")}
                  </p>
                  {issues.length > 0 && <p className="t-body-s mt-1 text-ink">Zählt nicht: {issues.join(", ")}.</p>}
                </div>
                <button
                  type="button"
                  onClick={() => setList(list.filter((_, j) => j !== i))}
                  aria-label={`${c.address} entfernen`}
                  className="tap -m-2 grid size-11 shrink-0 place-items-center rounded-full text-ink-2 hover:bg-surface hover:text-ink"
                >
                  <Trash2 size={18} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {sum.avg !== null && sum.diffPct !== null && (
        <p className="t-body-s text-ink">
          Durchschnitt der vergleichbaren Wohnungen: <span className="font-semibold">{formatChfDash(sum.avg)}</span>. Deine Miete liegt{" "}
          {sum.diffPct > 0 ? `${sum.diffPct} % darüber` : sum.diffPct < 0 ? `${Math.abs(sum.diffPct)} % darunter` : "gleich hoch"}.
        </p>
      )}
      {sum.enough ? (
        <Notice tone={sum.diffPct! > 0 ? "erfolg" : "hinweis"} title={`${sum.usable.length} vergleichbare Wohnungen`}>
          {sum.diffPct! > 0
            ? "Sie kommen als Beilage ins Gesuch. Ob sie wirklich vergleichbar sind, entscheidet die Schlichtungsbehörde."
            : "Deine Miete liegt nicht über diesen Wohnungen. Als Beweis gegen die Miete taugen sie darum nicht."}
        </Notice>
      ) : (
        sum.usable.length > 0 && sum.diffPct! > 0 && (
          <p className="t-body-s text-ink-2">Auch weniger als {NEEDED} kommen ins Gesuch, als Hinweis. Als Beweis zählen in der Regel erst {NEEDED}.</p>
        )
      )}

      {list.length > 0 && (
        <Field
          label="Baujahr deines Hauses (optional)"
          hint="Damit prüfen wir, ob die Wohnungen aus derselben Bauperiode sind."
          inputMode="numeric"
          placeholder="z. B. 1985"
          value={yearText}
          onChange={(e) => changeYear(e.target.value)}
          error={yearInvalid ? `Bitte gib ein Jahr zwischen ${years.min} und ${years.max} an.` : undefined}
        />
      )}

      {list.length < MAX_COMPARABLES && (
        <Button variant="secondary" size="m" onClick={() => setOpen(true)} className="self-start">
          <Plus size={18} aria-hidden />
          Wohnung hinzufügen
        </Button>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} title="Vergleichswohnung hinzufügen">
        {open && (
          <ComparableForm
            own={own}
            years={years}
            onSave={(c) => {
              setList([...list, c]);
              setOpen(false);
            }}
          />
        )}
      </Dialog>
    </Card>
  );
}

const validYear = (t: string, r: { min: number; max: number }) => /^\d{4}$/.test(t.trim()) && Number(t) >= r.min && Number(t) <= r.max;

type FormErrors = Partial<Record<"address" | "plz" | "rooms" | "area" | "builtYear" | "netRent", string>>;

/** Prefilled with the tenant's PLZ and rooms: most comparables share them. */
function ComparableForm({ own, years, onSave }: { own: OwnFlat; years: { min: number; max: number }; onSave: (c: Comparable) => void }) {
  const [v, setV] = useState({ address: "", plz: own.plz, rooms: roomsText(own.rooms), area: "", builtYear: "", netRent: "", similar: false });
  const [errors, setErrors] = useState<FormErrors>({});
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });

  function submit(e: FormEvent) {
    e.preventDefault();
    const rooms = parseRooms(v.rooms);
    const area = v.area.trim() ? parseArea(v.area) : null;
    const netRent = parseChf(v.netRent);
    const errs: FormErrors = {};
    if (!v.address.trim()) errs.address = "Bitte gib Strasse und Hausnummer an.";
    else if (v.address.trim().length > MAX_ADDRESS) errs.address = "Bitte kürze die Adresse.";
    if (!/^[1-9]\d{3}$/.test(v.plz.trim())) errs.plz = "Bitte gib eine Schweizer PLZ an, z. B. 8004.";
    if (rooms === null) errs.rooms = "Bitte gib die Anzahl Zimmer an, z. B. 3.5.";
    if (v.area.trim() && !(area !== null && area >= MIN_AREA && area <= MAX_AREA)) errs.area = "Bitte gib die Fläche in m² an, z. B. 78.";
    if (v.builtYear.trim() && !validYear(v.builtYear, years)) errs.builtYear = `Bitte gib ein Jahr zwischen ${years.min} und ${years.max} an.`;
    if (netRent === null || netRent > MAX_RENT) errs.netRent = "Bitte gib die Nettomiete in Franken an, z. B. 1'950.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({ address: v.address.trim(), plz: v.plz.trim(), rooms: rooms!, area, builtYear: v.builtYear.trim() ? Number(v.builtYear) : null, netRent: netRent!, similar: v.similar });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field label="Strasse und Hausnummer" autoComplete="off" value={v.address} onChange={set("address")} error={errors.address} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="PLZ" inputMode="numeric" value={v.plz} onChange={set("plz")} error={errors.plz} />
        <Field label="Zimmer" inputMode="decimal" value={v.rooms} onChange={set("rooms")} error={errors.rooms} />
        <Field label="Wohnfläche in m² (optional)" inputMode="decimal" placeholder="z. B. 78" value={v.area} onChange={set("area")} error={errors.area} />
        <Field label="Baujahr (optional)" inputMode="numeric" placeholder="z. B. 1985" value={v.builtYear} onChange={set("builtYear")} error={errors.builtYear} />
      </div>
      <Field label="Nettomiete pro Monat" inputMode="decimal" placeholder="z. B. 1'950" value={v.netRent} onChange={set("netRent")} error={errors.netRent} />
      <label className="flex min-h-11 items-start gap-3">
        <input type="checkbox" checked={v.similar} onChange={(e) => setV({ ...v, similar: e.target.checked })} className="mt-0.5 size-5 shrink-0 accent-[var(--ink)]" />
        <span className="t-body-s text-ink-2">
          <span className="block font-semibold text-ink">Ausstattung und Zustand sind ähnlich wie bei mir</span>
          Zum Beispiel Küche, Bad, Balkon, Lift und wie gut die Wohnung unterhalten ist.
        </span>
      </label>
      <Button type="submit" variant="primary" className="w-full">
        Wohnung hinzufügen
      </Button>
    </form>
  );
}
