"use client";

import { useState, type FormEvent } from "react";
import { Check, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, SelectField } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { CANTONS, isCantonCode } from "@/domain/rent/cantons";
import { parseChf } from "@/domain/money";
import { useFlow } from "@/state/FlowProvider";
import type { FlowState } from "@/state/flow";
import { ROOM_OPTIONS } from "@/components/rent/rent-form";
import { shareRentAction } from "@/app/miete-teilen/actions";

type YesNo = "" | "ja" | "nein";

/**
 * «Miete teilen», on /miete-teilen and in the dialog on /vergleich: prefilled from the comparison when there is one.
 * The four facts of a comparison are required; the details that sharpen it later (Nebenkosten, Fläche, gemeinnützig,
 * möbliert) are optional.
 */
export function ShareRentForm({ alreadyShared = false }: { alreadyShared?: boolean }) {
  const { state, ready } = useFlow();
  // The flow loads from sessionStorage after the first render: wait for it so the prefill is not lost.
  if (!ready) return <div className="h-[260px] motion-safe:animate-pulse rounded-[16px] bg-line/40" aria-hidden />;
  return <Form rent={state.rent} alreadyShared={alreadyShared} />;
}

const yesNo = (v: YesNo) => (v === "" ? null : v === "ja");

function Form({ rent: r, alreadyShared }: { rent: FlowState["rent"]; alreadyShared: boolean }) {
  const [v, setV] = useState(() => ({
    canton: r?.canton ?? "",
    rooms: r ? (r.rooms === 5.5 ? "5+" : String(r.rooms)) : "",
    netRent: r ? String(r.netRent) : "",
    year: r?.handover?.slice(0, 4) ?? "",
    extraCosts: "",
    area: r?.area ? String(r.area) : "",
    nonProfit: "" as YesNo,
    furnished: "" as YesNo,
  }));
  const [status, setStatus] = useState<"idle" | "busy" | "done" | "already" | "error">(alreadyShared ? "already" : "idle");
  const [errors, setErrors] = useState<Partial<Record<keyof typeof v, string>>>({});
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  const known = { canton: isCantonCode(v.canton), rooms: ROOM_OPTIONS.includes(v.rooms), year: /^\d{4}$/.test(v.year) };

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
    setStatus("ok" in res ? "done" : res.error === "already-shared" ? "already" : "error");
  }

  if (status === "done" || status === "already")
    return (
      <Notice tone="erfolg" title={status === "done" ? "Danke, deine Miete ist geteilt" : "Du hast dieses Jahr schon geteilt"}>
          {status === "done"
            ? "Sie zählt anonym zu den Werten deines Kantons. Sichtbar wird ein Wert erst ab zehn Mieten pro Kanton und Zimmerzahl."
            : "Pro Person zählt eine Miete pro Jahr. Nächstes Jahr kannst du wieder teilen."}
      </Notice>
    );

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Kanton" value={v.canton} onChange={set("canton")} error={errors.canton}>
          <option value="">Bitte wählen</option>
          {CANTONS.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </SelectField>
        <SelectField label="Zimmer" value={v.rooms} onChange={set("rooms")} error={errors.rooms}>
          <option value="">Bitte wählen</option>
          {ROOM_OPTIONS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </SelectField>
        <Field label="Nettomiete pro Monat" inputMode="decimal" placeholder="z. B. 2'150" value={v.netRent} onChange={set("netRent")} error={errors.netRent} />
        <Field label="Jahr des Mietbeginns" inputMode="numeric" placeholder="z. B. 2024" value={v.year} onChange={set("year")} error={errors.year} />
      </div>

      <fieldset className="flex flex-col gap-4 border-t border-line pt-5">
        <legend className="float-left mb-1 w-full">
          <span className="block font-semibold text-ink">
            Genauer teilen <span className="font-normal text-ink-2">(optional)</span>
          </span>
          <span className="t-body-s block text-ink-2">Damit wir später Gleiches mit Gleichem vergleichen können.</span>
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nebenkosten pro Monat" hint="Akonto oder Pauschale" inputMode="decimal" placeholder="z. B. 220" value={v.extraCosts} onChange={set("extraCosts")} error={errors.extraCosts} />
          <Field label="Wohnfläche (m²)" inputMode="decimal" placeholder="z. B. 78" value={v.area} onChange={set("area")} error={errors.area} />
          <YesNoField label="Gemeinnützig vermietet?" hint="Genossenschaft, Stiftung oder Gemeinde" value={v.nonProfit} onChange={(x) => setV({ ...v, nonProfit: x })} />
          <YesNoField label="Möbliert?" value={v.furnished} onChange={(x) => setV({ ...v, furnished: x })} />
        </div>
      </fieldset>

      {status === "error" && (
        <p role="alert" className="t-body-s text-bad">
          Das hat nicht geklappt. Bitte prüfe die Angaben.
        </p>
      )}
      <Button type="submit" variant="primary" disabled={status === "busy"} className="w-full sm:w-auto sm:self-start">
        <Check size={18} aria-hidden />
        Anonym teilen
      </Button>
      <p className="t-body-s flex gap-2 text-ink-2">
        <EyeOff size={16} className="mt-0.5 shrink-0" aria-hidden />
        Ohne Name und Adresse, nicht mit deinem Konto verknüpft. Sichtbar erst ab zehn Mieten pro Kanton und Zimmerzahl.
      </p>
    </form>
  );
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
