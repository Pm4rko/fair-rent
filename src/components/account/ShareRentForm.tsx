"use client";

import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, SelectField } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { CANTONS } from "@/domain/rent/cantons";
import { parseChf } from "@/domain/money";
import { useFlow } from "@/state/FlowProvider";
import type { FlowState } from "@/state/flow";
import { ROOM_OPTIONS } from "@/components/rent/rent-form";
import { shareRentAction } from "@/app/miete-teilen/actions";

/** Prefilled from the comparison; sends only canton, rooms, net rent and the year the lease started. */
export function ShareRentForm({ alreadyShared }: { alreadyShared: boolean }) {
  const { state, ready } = useFlow();
  // The flow loads from sessionStorage after the first render: wait for it so the prefill is not lost.
  if (!ready) return <div className="h-[260px] motion-safe:animate-pulse rounded-[16px] bg-line/40" aria-hidden />;
  return <Form rent={state.rent} alreadyShared={alreadyShared} />;
}

function Form({ rent: r, alreadyShared }: { rent: FlowState["rent"]; alreadyShared: boolean }) {
  const [v, setV] = useState({
    canton: r?.canton ?? "",
    rooms: r ? (r.rooms === 5.5 ? "5+" : String(r.rooms)) : "",
    netRent: r ? String(r.netRent) : "",
    year: r?.handover?.slice(0, 4) ?? "",
  });
  const [status, setStatus] = useState<"idle" | "busy" | "done" | "already" | "error">(alreadyShared ? "already" : "idle");
  const [errors, setErrors] = useState<Partial<Record<keyof typeof v, string>>>({});

  async function submit(e: FormEvent) {
    e.preventDefault();
    const rooms = v.rooms === "5+" ? 5.5 : Number(v.rooms);
    const netRent = parseChf(v.netRent);
    const year = Number(v.year);
    const errs: typeof errors = {};
    if (!v.canton) errs.canton = "Bitte wähle den Kanton.";
    if (!ROOM_OPTIONS.includes(v.rooms)) errs.rooms = "Bitte wähle die Zimmerzahl.";
    if (netRent === null) errs.netRent = "Bitte gib die Nettomiete in Franken an.";
    if (!/^\d{4}$/.test(v.year)) errs.year = "Bitte gib das Jahr an, z. B. 2024.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStatus("busy");
    const res = await shareRentAction({ canton: v.canton, rooms, netRent: netRent!, leaseStartYear: year });
    setStatus("ok" in res ? "done" : res.error === "already-shared" ? "already" : "error");
  }

  if (status === "done" || status === "already")
    return (
      <Notice tone="erfolg" title={status === "done" ? "Danke – deine Miete ist geteilt" : "Du hast dieses Jahr schon geteilt"}>
        {status === "done"
          ? "Sie zählt anonym zu den Werten deines Kantons. Sichtbar wird ein Wert erst ab zehn Mieten pro Kanton und Zimmerzahl."
          : "Pro Person zählt eine Miete pro Jahr. Nächstes Jahr kannst du wieder teilen."}
      </Notice>
    );

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label="Kanton" value={v.canton} onChange={(e) => setV({ ...v, canton: e.target.value })} error={errors.canton}>
          <option value="">Bitte wählen</option>
          {CANTONS.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </SelectField>
        <SelectField label="Zimmer" value={v.rooms} onChange={(e) => setV({ ...v, rooms: e.target.value })} error={errors.rooms}>
          <option value="">Bitte wählen</option>
          {ROOM_OPTIONS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </SelectField>
        <Field label="Nettomiete pro Monat" inputMode="decimal" placeholder="z. B. 2'150" value={v.netRent} onChange={(e) => setV({ ...v, netRent: e.target.value })} error={errors.netRent} />
        <Field label="Jahr des Mietbeginns" inputMode="numeric" placeholder="z. B. 2024" value={v.year} onChange={(e) => setV({ ...v, year: e.target.value })} error={errors.year} />
      </div>
      {status === "error" && (
        <p role="alert" className="t-body-s text-bad">
          Das hat nicht geklappt. Bitte prüfe die Angaben.
        </p>
      )}
      <Button type="submit" variant="primary" disabled={status === "busy"} className="w-full sm:w-auto sm:self-start">
        <Check size={18} aria-hidden />
        Miete anonym teilen
      </Button>
    </form>
  );
}
