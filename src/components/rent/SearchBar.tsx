"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { Chip } from "@/components/ui/Chip";
import { cn } from "@/components/ui/cn";
import { usePrefersReducedMotion } from "@/components/motion/useFinePointer";
import { SearchCards, type StepKey } from "./SearchCards";
import { ROOM_OPTIONS, summarise, type RentFormValues } from "./rent-form";

type Quick = Pick<RentFormValues, "rooms" | "netRent">;
type Props = { id: string; values: Quick; onChange: (k: "rooms" | "netRent", value: string) => void; onSubmit: (e: FormEvent) => void };

const full = (q: Quick): RentFormValues => ({ location: "", handover: "", canton: "", area: "", ...q });

/**
 * Start page, sm and up: Airbnb's segmented search bar. The active segment rises as a white pill on a greyed bar and
 * opens its panel below; picking a room moves on to the rent. The round button widens to «Vergleichen» while active.
 */
export function SearchBar({ id, values, onChange, onSubmit }: Props) {
  const [active, setActive] = useState<StepKey | null>(null);
  const root = useRef<HTMLFormElement>(null);
  const rent = useRef<HTMLInputElement>(null);
  const instant = usePrefersReducedMotion();

  useEffect(() => {
    if (!active) return;
    const out = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setActive(null);
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setActive(null);
      document.getElementById(`${id}-${active}-seg`)?.focus();
    };
    document.addEventListener("pointerdown", out);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", out);
      document.removeEventListener("keydown", esc);
    };
  }, [active, id]);

  const segment = (k: "rooms" | "netRent", on: boolean) =>
    cn(
      "flex h-16 min-w-0 flex-1 flex-col justify-center rounded-full px-6 text-left transition-[background-color,box-shadow] duration-200",
      on ? "bg-paper shadow-[0_6px_20px_rgb(21_38_25/0.14)]" : active ? "hover:bg-line/60" : "hover:bg-surface",
      k === "netRent" && "cursor-text",
    );

  return (
    <form ref={root} onSubmit={onSubmit} noValidate className="relative">
      <div className={cn("flex items-center rounded-full border border-line p-1.5 shadow-float transition-colors duration-200", active ? "bg-surface" : "bg-paper")}>
        <button
          type="button"
          id={`${id}-rooms-seg`}
          aria-expanded={active === "rooms"}
          aria-controls={`${id}-rooms-panel`}
          onClick={() => setActive(active === "rooms" ? null : "rooms")}
          className={segment("rooms", active === "rooms")}
        >
          <span className="text-xs/4 font-bold text-ink">Zimmer</span>
          <span className={cn("truncate text-[15px]/6", values.rooms ? "font-semibold text-ink" : "text-muted")}>{summarise("rooms", full(values)) ?? "Wie viele?"}</span>
        </button>

        <span className={cn("h-8 w-px shrink-0 bg-line-strong", active && "opacity-0")} aria-hidden />

        <div className={segment("netRent", active === "netRent")} onClick={() => rent.current?.focus()}>
          <label htmlFor={`${id}-netRent`} className="text-xs/4 font-bold text-ink">
            Nettomiete
          </label>
          <input
            ref={rent}
            id={`${id}-netRent`}
            inputMode="decimal"
            autoComplete="off"
            placeholder="CHF pro Monat"
            value={values.netRent}
            onFocus={() => setActive("netRent")}
            onChange={(e) => onChange("netRent", e.target.value)}
            className="w-full truncate bg-transparent text-[15px]/6 font-semibold text-ink outline-none placeholder:font-normal placeholder:text-muted"
          />
        </div>

        <button
          type="submit"
          aria-label="Miete vergleichen"
          className={cn(
            "ml-1 flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-green text-ink transition-[width,padding] duration-300 hover:bg-[color-mix(in_srgb,var(--green)_85%,black)] tap",
            active ? "px-5" : "w-12",
          )}
        >
          <Search size={20} strokeWidth={2.5} aria-hidden />
          {active && <span className="t-button">Vergleichen</span>}
        </button>
      </div>

      <AnimatePresence>
        {active && (
          <m.div
            key={active}
            id={`${id}-${active}-panel`}
            role="group"
            aria-label={active === "rooms" ? "Anzahl Zimmer wählen" : "Hinweis zur Nettomiete"}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={instant ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.3 }}
            className={cn("absolute top-full z-20 mt-3 rounded-[28px] border border-line bg-paper p-6 shadow-float", active === "rooms" ? "left-0 w-full max-w-[380px]" : "right-0 w-full max-w-[360px]")}
          >
            {active === "rooms" ? (
              <>
                <p className="text-[17px]/6 font-bold text-ink">Wie viele Zimmer?</p>
                <div className="mt-4 grid grid-cols-5 gap-2">
                  {ROOM_OPTIONS.map((o) => (
                    <Chip
                      key={o}
                      selected={values.rooms.replace(",", ".") === o}
                      onClick={() => {
                        onChange("rooms", o);
                        setActive("netRent");
                        rent.current?.focus();
                      }}
                      className="px-0"
                    >
                      {o}
                    </Chip>
                  ))}
                </div>
                <p className="t-body-s mt-4 text-ink-2">Küche und Bad zählen nicht als Zimmer.</p>
              </>
            ) : (
              <>
                <p className="text-[17px]/6 font-bold text-ink">Nettomiete pro Monat</p>
                <p className="t-body-s mt-2 text-ink-2">Ohne Nebenkosten. Im Vertrag steht meist «Nettomietzins».</p>
              </>
            )}
          </m.div>
        )}
      </AnimatePresence>
    </form>
  );
}

/** Start page on a phone: one big pill that opens a full-screen sheet with the two cards. */
export function PhoneSearch({ id, values, onChange, onSubmit }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const [open, setOpen] = useState<StepKey | null>("rooms");
  const v = full(values);
  const summary = [summarise("rooms", v), summarise("netRent", v)].filter(Boolean).join(" · ");

  function show() {
    setOpened(true);
    setOpen(values.rooms ? (values.netRent ? null : "netRent") : "rooms");
    ref.current?.showModal?.();
  }

  return (
    <>
      <button type="button" onClick={show} className="flex h-16 w-full items-center gap-4 rounded-full border border-line bg-paper pr-6 pl-2 text-left shadow-float tap">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-green text-ink" aria-hidden>
          <Search size={20} strokeWidth={2.5} />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="text-[16px]/5 font-bold text-ink">Miete vergleichen</span>
          <span className="truncate text-sm/5 text-ink-2">{summary || "Zimmer · Nettomiete"}</span>
        </span>
        <ArrowRight size={20} strokeWidth={2.25} className="ml-auto shrink-0 text-ink" aria-hidden />
      </button>

      <dialog
        ref={ref}
        aria-label="Miete vergleichen"
        className="sheet m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-surface p-0 text-ink"
      >
        {opened && (
          <form onSubmit={onSubmit} noValidate className="flex min-h-full flex-col px-5 pt-[max(16px,env(safe-area-inset-top))]">
            <div className="flex items-center justify-between pb-5">
              <button type="button" aria-label="Schliessen" onClick={() => ref.current?.close()} className="grid size-11 place-items-center rounded-full border border-line bg-paper text-ink tap">
                <X size={20} strokeWidth={2} aria-hidden />
              </button>
              <span className="text-[17px]/6 font-bold">Miete vergleichen</span>
              <span className="size-11" aria-hidden />
            </div>
            <div className="flex flex-1 flex-col">
              <SearchCards
                id={`${id}-sheet`}
                steps={["rooms", "netRent"]}
                values={v}
                onChange={(k, value) => onChange(k as "rooms" | "netRent", value)}
                newBuild={false}
                onNewBuild={() => {}}
                errors={{}}
                open={open}
                onOpen={setOpen}
                onClear={() => {
                  onChange("rooms", "");
                  onChange("netRent", "");
                  setOpen("rooms");
                }}
                inSheet
              />
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
