"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Check, EyeOff, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, SelectField } from "@/components/ui/Field";
import { IconTile } from "@/components/ui/IconTile";
import { Notice } from "@/components/ui/Notice";
import { CANTONS, cantonName, isCantonCode, type CantonCode } from "@/domain/rent/cantons";
import { formatChf, parseChf } from "@/domain/money";
import { useFlow } from "@/state/FlowProvider";
import type { FlowState } from "@/state/flow";
import { ROOM_OPTIONS } from "@/components/rent/rent-form";
import { useSignedIn } from "@/lib/use-signed-in";
import { shareRentAction } from "@/app/miete-teilen/actions";

type Variant = "card" | "page";
type YesNo = "" | "ja" | "nein";

/**
 * «Miete teilen»: prefilled from the comparison. The four facts that make a comparison are required, the details that
 * make it sharper later (Nebenkosten, Fläche, gemeinnützig, möbliert) are optional. `card` sits beside the result and
 * can be put aside; `page` is the full form on /miete-teilen.
 */
export function ShareRentForm({ variant = "page", alreadyShared = false, onLater }: { variant?: Variant; alreadyShared?: boolean; onLater?: () => void }) {
  const { state, ready } = useFlow();
  // The flow loads from sessionStorage after the first render: wait for it so the prefill is not lost.
  if (!ready) return <div className="h-[260px] motion-safe:animate-pulse rounded-[16px] bg-line/40" aria-hidden />;
  return <Form rent={state.rent} variant={variant} alreadyShared={alreadyShared} onLater={onLater} />;
}

const yesNo = (v: YesNo) => (v === "" ? null : v === "ja");
// What was typed into the card survives the detour through sign-up: kept for this visit only, cleared once shared.
const DRAFT = "fairrent-share-draft";
const readDraft = () => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
};

function Form({ rent: r, variant, alreadyShared, onLater }: { rent: FlowState["rent"]; variant: Variant; alreadyShared: boolean; onLater?: () => void }) {
  const { signedIn } = useSignedIn();
  // Rendered only once the flow is ready (client side), so sessionStorage is there.
  const [v, setV] = useState(() => ({
    canton: r?.canton ?? "",
    rooms: r ? (r.rooms === 5.5 ? "5+" : String(r.rooms)) : "",
    netRent: r ? String(r.netRent) : "",
    year: r?.handover?.slice(0, 4) ?? "",
    extraCosts: "",
    area: r?.area ? String(r.area) : "",
    nonProfit: "" as YesNo,
    furnished: "" as YesNo,
    ...readDraft(),
  }));
  const [status, setStatus] = useState<"idle" | "busy" | "done" | "already" | "error">(alreadyShared ? "already" : "idle");
  const [errors, setErrors] = useState<Partial<Record<keyof typeof v, string>>>({});
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  // On the card the comparison already gave the required facts: only a missing one gets its field.
  const card = variant === "card";
  const known = { canton: isCantonCode(v.canton), rooms: ROOM_OPTIONS.includes(v.rooms), netRent: parseChf(v.netRent) !== null, year: /^\d{4}$/.test(v.year) };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const netRent = parseChf(v.netRent);
    const extraCosts = v.extraCosts.trim() ? parseChf(v.extraCosts) : null;
    const area = v.area.trim() ? Number(v.area.replace(",", ".")) : null;
    const errs: typeof errors = {};
    if (!known.canton) errs.canton = "Bitte wähle den Kanton.";
    if (!known.rooms) errs.rooms = "Bitte wähle die Zimmerzahl.";
    if (netRent === null) errs.netRent = "Bitte gib die Nettomiete in Franken an.";
    if (!known.year) errs.year = "Bitte gib das Jahr an, z. B. 2024.";
    if (v.extraCosts.trim() && extraCosts === null) errs.extraCosts = "Bitte gib einen Betrag in Franken an.";
    if (area !== null && !(area >= 10 && area <= 500)) errs.area = "Bitte gib die Fläche in m² an, z. B. 78.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStatus("busy");
    const res = await shareRentAction({
      canton: v.canton,
      rooms: v.rooms === "5+" ? 5.5 : Number(v.rooms),
      netRent: netRent!,
      leaseStartYear: Number(v.year),
      extraCosts,
      area,
      nonProfit: yesNo(v.nonProfit),
      furnished: yesNo(v.furnished),
    });
    if ("ok" in res) sessionStorage.removeItem(DRAFT);
    setStatus("ok" in res ? "done" : res.error === "already-shared" ? "already" : "error");
  }

  if (status === "done" || status === "already")
    return (
      <Shell variant={variant}>
        <Notice tone="erfolg" title={status === "done" ? "Danke, deine Miete ist geteilt" : "Du hast dieses Jahr schon geteilt"}>
          {status === "done"
            ? "Sie zählt anonym zu den Werten deines Kantons. Sichtbar wird ein Wert erst ab zehn Mieten pro Kanton und Zimmerzahl."
            : "Pro Person zählt eine Miete pro Jahr. Nächstes Jahr kannst du wieder teilen."}
        </Notice>
      </Shell>
    );

  const details = (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Nebenkosten pro Monat" hint="Akonto oder Pauschale" inputMode="decimal" placeholder="z. B. 220" value={v.extraCosts} onChange={set("extraCosts")} error={errors.extraCosts} />
      <Field label="Wohnfläche (m²)" inputMode="decimal" placeholder="z. B. 78" value={v.area} onChange={set("area")} error={errors.area} />
      <YesNoField label="Gemeinnützig vermietet?" hint="Genossenschaft, Stiftung oder Gemeinde" value={v.nonProfit} onChange={(x) => setV({ ...v, nonProfit: x })} />
      <YesNoField label="Möbliert?" value={v.furnished} onChange={(x) => setV({ ...v, furnished: x })} />
    </div>
  );

  return (
    <Shell variant={variant}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        {card && (
          <p className="flex flex-wrap gap-2" aria-label="Das teilst du">
            {known.rooms && <Fact>{v.rooms} Zimmer</Fact>}
            {known.netRent && <Fact>{formatChf(parseChf(v.netRent)!)}</Fact>}
            {known.canton && <Fact>{cantonName(v.canton as CantonCode)}</Fact>}
            {known.year && <Fact>seit {v.year}</Fact>}
          </p>
        )}
        {(!card || !known.canton || !known.rooms || !known.netRent || !known.year) && (
          <div className="grid gap-4 sm:grid-cols-2">
            {(!card || !known.canton) && (
              <SelectField label="Kanton" value={v.canton} onChange={set("canton")} error={errors.canton}>
                <option value="">Bitte wählen</option>
                {CANTONS.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </SelectField>
            )}
            {(!card || !known.rooms) && (
              <SelectField label="Zimmer" value={v.rooms} onChange={set("rooms")} error={errors.rooms}>
                <option value="">Bitte wählen</option>
                {ROOM_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </SelectField>
            )}
            {(!card || !known.netRent) && <Field label="Nettomiete pro Monat" inputMode="decimal" placeholder="z. B. 2'150" value={v.netRent} onChange={set("netRent")} error={errors.netRent} />}
            {(!card || !known.year) && <Field label="Jahr des Mietbeginns" inputMode="numeric" placeholder="z. B. 2024" value={v.year} onChange={set("year")} error={errors.year} />}
          </div>
        )}

        {card ? (
          <details className="group rounded-[14px] bg-surface px-4 py-1 open:pb-4">
            <summary className="tap flex min-h-11 cursor-pointer list-none items-center justify-between text-[15px]/5 font-semibold [&::-webkit-details-marker]:hidden">
              Genauer teilen <span className="font-normal text-ink-2">optional</span>
            </summary>
            <div className="mt-2">{details}</div>
          </details>
        ) : (
          <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
            <legend className="float-left mb-1 w-full">
              <span className="block font-semibold">Genauer teilen <span className="font-normal text-ink-2">(optional)</span></span>
              <span className="t-body-s block text-ink-2">Damit wir später Gleiches mit Gleichem vergleichen können.</span>
            </legend>
            {details}
          </fieldset>
        )}

        {status === "error" && (
          <p role="alert" className="t-body-s text-bad">
            Das hat nicht geklappt. Bitte prüfe die Angaben.
          </p>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {signedIn || !card ? (
            <Button type="submit" variant="primary" disabled={status === "busy"} className="w-full sm:w-auto">
              <Check size={18} aria-hidden />
              Anonym teilen
            </Button>
          ) : (
            // The card does not hold a session: it sends to sign-up and the page keeps the prefill from the comparison.
            <Button variant="primary" href="/registrieren?zurueck=/miete-teilen" onClick={() => sessionStorage.setItem(DRAFT, JSON.stringify(v))} className="w-full sm:w-auto">
              Mit Konto anonym teilen
            </Button>
          )}
          {onLater && (
            <Button variant="ghost" onClick={onLater} className="w-full sm:w-auto">
              Nicht jetzt
            </Button>
          )}
        </div>
        <p className="t-body-s flex gap-2 text-ink-2">
          <EyeOff size={16} className="mt-0.5 shrink-0" aria-hidden />
          {signedIn || !card
            ? "Ohne Name und Adresse, nicht mit deinem Konto verknüpft. Sichtbar erst ab zehn Mieten pro Kanton und Zimmerzahl."
            : "Ein Konto braucht es nur, damit jede Miete einmal zählt. Gespeichert wird sie ohne Bezug zu dir."}
        </p>
      </form>
    </Shell>
  );
}

/** The card variant brings its own heading; the page has the heading in the page. */
function Shell({ variant, children }: { variant: Variant; children: ReactNode }) {
  if (variant === "page") return <>{children}</>;
  return (
    <section aria-labelledby="teilen-title" className="rounded-card border border-line bg-paper p-5 lg:p-6">
      <div className="flex items-start gap-3">
        <IconTile icon={HeartHandshake} tone="yellow" />
        <div>
          <h2 id="teilen-title" className="t-h3">
            Hilf anderen Mietenden
          </h2>
          <p className="t-body-s mt-1 text-ink-2">Teile deine Miete anonym. So zeigen Vergleiche bald, was heute bezahlt wird, nicht nur die Zahlen von 2024.</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Fact({ children }: { children: ReactNode }) {
  return <span className="t-num inline-flex h-8 items-center rounded-full bg-green-soft px-3 text-[15px]/5 font-semibold">{children}</span>;
}

function YesNoField({ label, hint, value, onChange }: { label: string; hint?: string; value: YesNo; onChange: (v: YesNo) => void }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm/5 font-semibold text-ink">{label}</legend>
      {hint && <p className="t-body-s -mt-1 text-muted">{hint}</p>}
      <div className="flex gap-2">
        {(["ja", "nein"] as const).map((o) => (
          <Chip key={o} selected={value === o} onClick={() => onChange(value === o ? "" : o)}>
            {o === "ja" ? "Ja" : "Nein"}
          </Chip>
        ))}
      </div>
    </fieldset>
  );
}
