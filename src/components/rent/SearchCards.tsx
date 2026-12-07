"use client";

import type { ReactNode } from "react";
import { AnimatePresence, m } from "motion/react";
import { AlertCircle, CircleHelp, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn, press } from "@/components/ui/cn";
import { EmptyDate } from "@/components/ui/EmptyDate";
import { usePrefersReducedMotion } from "@/components/motion/useFinePointer";
import { ROOM_OPTIONS, stepRooms, summarise, type RentFormErrors, type RentFormValues, type StepKey } from "./rent-form";

export type { StepKey };

const COPY: Record<StepKey, { label: string; question: string; optional?: boolean }> = {
  rooms: { label: "Zimmer", question: "Wie viele Zimmer?" },
  netRent: { label: "Nettomiete", question: "Wie hoch ist deine Nettomiete?" },
  area: { label: "Wohnfläche", question: "Wie gross ist die Wohnung?", optional: true },
  handover: { label: "Mietbeginn", question: "Wann bist du eingezogen?", optional: true },
};

/** The card that opens first: the first empty one, or none when everything is filled in. */
export function firstOpen(steps: StepKey[], v: RentFormValues): StepKey | null {
  return steps.find((k) => !(v[k] ?? "").trim()) ?? null;
}

type Props = {
  /** Prefix for element ids: `${id}-${key}` is each card's control, so a caller can focus it. */
  id: string;
  steps: StepKey[];
  values: RentFormValues;
  onChange: (k: StepKey, value: string) => void;
  newBuild: boolean;
  onNewBuild: (b: boolean) => void;
  errors: RentFormErrors;
  open: StepKey | null;
  onOpen: (k: StepKey | null) => void;
  onClear: () => void;
  onHelp?: () => void;
  submitLabel?: string;
  /** Bottom bar inside a full-screen sheet: sticks to the very bottom. */
  inSheet?: boolean;
};

/**
 * Airbnb-style expanded search: one card open with a big question and its control, the others folded to one line
 * (label left, value or «Hinzufügen» right). Renders inside the caller's <form>; «Miete vergleichen» submits it.
 */
export function SearchCards(p: Props) {
  const instant = usePrefersReducedMotion();
  const optionalFrom = p.steps.findIndex((k) => COPY[k].optional);

  return (
    <div className={cn("flex flex-col", p.inSheet && "flex-1")}>
      <div className="flex flex-col gap-3">
        {p.steps.map((key, i) => (
          <div key={key} className="contents">
            {i === optionalFrom && (
              <p className="t-meta mt-3 px-1 text-ink-2">Optional · für einen genaueren Vergleich</p>
            )}
            <Card {...p} k={key} next={p.steps[i + 1] ?? null} instant={instant} />
          </div>
        ))}
      </div>

      <div
        className={cn(
          "z-20 flex items-center justify-between gap-4",
          p.inSheet ? "mt-auto" : "mt-6",
          p.inSheet && "sticky bottom-0 -mx-5 mt-6 border-t border-line bg-paper px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]",
        )}
      >
        <button type="button" onClick={p.onClear} className="h-11 text-[15px]/5 font-semibold text-ink underline underline-offset-4 hover:text-ink-2">
          Alles löschen
        </button>
        <Button type="submit" variant="primary" arrow magnetic>
          {p.submitLabel ?? "Miete vergleichen"}
        </Button>
      </div>
    </div>
  );
}

function Card({ k, next, instant, ...p }: Props & { k: StepKey; next: StepKey | null; instant: boolean }) {
  const open = p.open === k;
  const c = COPY[k];
  const headerId = `${p.id}-${k}-header`;
  const panelId = `${p.id}-${k}-panel`;
  const error = p.errors[k];
  const value = summarise(k, p.values, k === "handover" && p.newBuild);

  return (
    <div
      className={cn(
        "rounded-card bg-paper transition-shadow duration-200",
        open ? "border border-transparent shadow-float" : "border border-line hover:border-line-strong",
        error && !open && "border-bad",
      )}
    >
      <h3>
        <button
          type="button"
          id={headerId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => p.onOpen(open ? null : k)}
          className={cn("flex w-full items-center justify-between gap-4 rounded-card text-left", open ? "px-5 pt-5 lg:px-7 lg:pt-6" : "min-h-14 px-5 py-4")}
        >
          {open ? (
            <span className="text-[22px]/7 font-bold tracking-[-0.01em] text-ink lg:text-[26px]/8">{c.question}</span>
          ) : (
            <>
              <span className="flex flex-col">
                <span className="text-[15px]/5 font-medium text-ink-2">{c.label}</span>
                {error && <span className="t-body-s mt-1 text-bad">{error}</span>}
              </span>
              <span className={cn("text-right text-[15px]/5", value ? "font-semibold text-ink" : "font-medium text-muted")}>{value ?? "Hinzufügen"}</span>
            </>
          )}
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {open && (
          <m.section
            key="panel"
            id={panelId}
            aria-labelledby={headerId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={instant ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.35 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-4 px-5 pt-5 pb-5 lg:px-7 lg:pb-6">
              <Control {...p} k={k} />
              {error && (
                <p id={`${p.id}-${k}-error`} className="t-body-s flex items-start gap-1.5 text-bad">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />
                  {error}
                </p>
              )}
              <div className="mt-1 flex items-center justify-end gap-3">
                {c.optional && (
                  <button type="button" onClick={() => p.onOpen(next)} className="mr-auto h-11 text-[15px]/5 font-medium text-ink-2 underline underline-offset-4 hover:text-ink">
                    Überspringen
                  </button>
                )}
                <Button variant="secondary" size="m" onClick={() => p.onOpen(next)}>
                  {next ? "Weiter" : "Fertig"}
                </Button>
              </div>
            </div>
          </m.section>
        )}
      </AnimatePresence>
    </div>
  );
}

function Control({ k, ...p }: Props & { k: StepKey }) {
  const id = `${p.id}-${k}`;
  const error = p.errors[k];
  const describedBy = error ? `${id}-error` : undefined;
  const v = p.values[k] ?? "";

  if (k === "rooms") {
    const shown = v.trim().replace(",", ".");
    const i = ROOM_OPTIONS.indexOf(shown);
    return (
      <div className="flex items-center justify-center gap-8 py-2">
        <RoundButton label="Weniger Zimmer" disabled={i === 0} onClick={() => p.onChange("rooms", stepRooms(v, -1))}>
          <Minus size={20} strokeWidth={2.25} aria-hidden />
        </RoundButton>
        <output role="status" aria-live="polite" aria-label="Anzahl Zimmer" className={cn("min-w-24 text-center text-[44px]/none font-bold tracking-[-0.03em]", !shown && "text-muted")}>
          {shown || "–"}
        </output>
        <RoundButton id={id} describedBy={describedBy} label="Mehr Zimmer" disabled={i === ROOM_OPTIONS.length - 1} onClick={() => p.onChange("rooms", stepRooms(v, 1))}>
          <Plus size={20} strokeWidth={2.25} aria-hidden />
        </RoundButton>
      </div>
    );
  }

  if (k === "handover")
    return (
      <>
        <label htmlFor={id} className="sr-only">
          Mietbeginn
        </label>
        <span className="relative block">
          <input
            id={id}
            type="date"
            value={v}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            data-empty={v ? undefined : ""}
            onChange={(e) => p.onChange("handover", e.target.value)}
            className={cn(big, "peer px-4 text-[20px]/7", error ? "border-bad" : "border-edge")}
          />
          {!v && <EmptyDate className="top-1/2 left-4 -translate-y-1/2 text-[20px]/7" />}
        </span>
        <p className="t-body-s text-ink-2">Neue Mietverträge sind meist teurer als alte. Ausserdem zeigen wir dir, ob du die Anfangsmiete noch anfechten kannst.</p>
        <label className="flex min-h-11 cursor-pointer items-start gap-3">
          <input type="checkbox" checked={p.newBuild} onChange={(e) => p.onNewBuild(e.target.checked)} className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[var(--ink)]" />
          <span>
            <span className="block text-[15px]/5 font-semibold text-ink">Erstbezug eines Neubaus</span>
            <span className="t-body-s block text-ink-2">Das Haus ist höchstens zwei Jahre alt und du wohnst als Erste oder Erster darin. Solche Wohnungen kosten im Schnitt mehr, darum vergleichen wir sie mit anderen Neubauten.</span>
          </span>
        </label>
      </>
    );

  const money = k === "netRent";
  return (
    <>
      <label htmlFor={id} className="sr-only">
        {money ? "Nettomiete pro Monat" : "Wohnfläche"}
      </label>
      <div className="relative">
        {money && <span className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-[20px]/7 font-semibold text-ink-2" aria-hidden>CHF</span>}
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          placeholder={money ? "2'150" : "78"}
          value={v}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => p.onChange(k, e.target.value)}
          className={cn(big, money ? "pr-5 pl-[76px]" : "pr-16 pl-5", "text-[28px]/9 font-bold tracking-[-0.02em]", error ? "border-bad" : "border-edge")}
        />
        {!money && <span className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2 text-[20px]/7 font-semibold text-ink-2" aria-hidden>m²</span>}
      </div>
      <p className="t-body-s text-ink-2">{money ? "Pro Monat, ohne Nebenkosten. Im Vertrag steht meist «Nettomietzins»." : "Steht im Mietvertrag oder im Inserat."}</p>
      {money && p.onHelp && (
        <button type="button" onClick={p.onHelp} className="inline-flex h-11 items-center gap-2 self-start text-[15px]/5 font-medium text-green-ink link-draw">
          <CircleHelp size={18} strokeWidth={2} aria-hidden />
          <span className="ld">Wo finde ich die Nettomiete?</span>
        </button>
      )}
    </>
  );
}

const big = "h-16 w-full rounded-input border bg-paper text-ink placeholder:font-semibold placeholder:text-muted/70 transition-[border-color] duration-150 hover:border-ink focus:border-green-ink";

function RoundButton({ label, describedBy, children, ...rest }: { label: string; describedBy?: string; children: ReactNode; id?: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-describedby={describedBy}
      {...rest}
      className={cn("grid size-12 shrink-0 place-items-center rounded-full border border-edge bg-paper text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-30", press)}
    >
      {children}
    </button>
  );
}
