"use client";
import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Field } from "@/components/ui/Field";
import { formatChf } from "@/domain/money";
import { useFlow } from "@/state/FlowProvider";
import type { RentInput } from "@/state/flow";
import { NettomieteDialog } from "./NettomieteDialog";
import { prefillHash, readPrefill, ROOM_OPTIONS, validateRentForm, type RentFormErrors, type RentFormValues } from "./rent-form";

const EMPTY: RentFormValues = { location: "", rooms: "", netRent: "", handover: "" };
const KEYS = ["location", "rooms", "netRent", "handover"] as const;

// The fragment exists only in the browser: null on the server, the live hash on the client.
const onHashChange = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

const fromRent = (r: RentInput): RentFormValues => ({
  location: `${r.plz} ${r.place}`.trim(),
  rooms: r.rooms === 5.5 ? "5+" : String(r.rooms),
  netRent: formatChf(r.netRent),
  handover: r.handover ?? "",
});

/** Full form (screen 02). Values come from the start page (URL fragment), else from the session, else empty. */
export function RentForm() {
  const { state, ready } = useFlow();
  const hash = useSyncExternalStore(onHashChange, () => window.location.hash, () => null);
  if (!ready || hash === null) return <div className="h-[640px] motion-safe:animate-pulse rounded-card bg-paper shadow-card" aria-hidden />;
  const query: Partial<RentFormValues> = readPrefill(hash);
  const fromQuery = KEYS.some((k) => query[k]);
  const initial = fromQuery
    ? { ...EMPTY, ...query, rooms: (query.rooms ?? "").replace(",", ".") }
    : state.rent ? fromRent(state.rent) : EMPTY;
  const check = validateRentForm(initial);
  // Only complain about what was actually typed on the start page, not about fields it does not have.
  const errors: RentFormErrors = {};
  if (fromQuery && !check.ok) for (const k of KEYS) if (initial[k] && check.errors[k]) errors[k] = check.errors[k];
  return <FullForm key={hash} initial={initial} initialErrors={errors} />;
}

function FullForm({ initial, initialErrors }: { initial: RentFormValues; initialErrors: RentFormErrors }) {
  const { dispatch } = useFlow();
  const router = useRouter();
  const id = useId();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState(initialErrors);
  const [helpOpen, setHelpOpen] = useState(false);
  const live = validateRentForm(v);
  const ok = (k: keyof RentFormValues) => v[k].trim() !== "" && (live.ok || !live.errors[k]);
  const set = (k: keyof RentFormValues) => (value: string) => {
    setV((old) => ({ ...old, [k]: value }));
    setErrors((old) => ({ ...old, [k]: undefined }));
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!live.ok) {
      setErrors(live.errors);
      const first = KEYS.find((k) => live.errors[k]);
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    dispatch({ type: "setRent", rent: live.rent });
    router.push("/vergleich/ergebnis", { transitionTypes: ["nav-forward"] });
  }

  return (
    <Card>
      <form onSubmit={submit} noValidate className="flex flex-col gap-7">
        <Field
          id={`${id}-location`}
          label="PLZ oder Ort"
          placeholder="z. B. 8004 Zürich"
          hint="Bleibt in deinem Browser – wird nicht an uns übertragen."
          value={v.location}
          onChange={(e) => set("location")(e.target.value)}
          error={errors.location}
          ok={ok("location")}
        />

        <div role="group" aria-labelledby={`${id}-rooms-label`} aria-describedby={errors.rooms ? `${id}-rooms-error` : undefined} className="flex flex-col gap-2">
          <p id={`${id}-rooms-label`} className="text-sm/5 font-semibold text-ink">Anzahl Zimmer</p>
          <div className="flex flex-wrap gap-2">
            {ROOM_OPTIONS.map((o, i) => (
              <Chip key={o} id={i === 0 ? `${id}-rooms` : undefined} selected={v.rooms === o} onClick={() => set("rooms")(o)}>
                {o}
              </Chip>
            ))}
          </div>
          {errors.rooms && (
            <p id={`${id}-rooms-error`} className="t-body-s flex items-start gap-1.5 text-bad">
              <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />
              {errors.rooms}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <Field
            id={`${id}-netRent`}
            label="Nettomiete pro Monat"
            placeholder="z. B. CHF 2'150"
            inputMode="decimal"
            autoComplete="off"
            hint="Ohne Nebenkosten. Im Vertrag steht meist «Nettomietzins»."
            value={v.netRent}
            onChange={(e) => set("netRent")(e.target.value)}
            error={errors.netRent}
            ok={ok("netRent")}
          />
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="inline-flex h-11 items-center gap-2 self-start text-[15px]/5 font-medium text-green-ink underline underline-offset-4 hover:decoration-2"
          >
            <CircleHelp size={18} strokeWidth={2} aria-hidden />
            Wo finde ich die Nettomiete?
          </button>
        </div>

        <Field
          id={`${id}-handover`}
          type="date"
          label="Mietbeginn (optional)"
          hint="Damit wir dir zeigen können, ob du die Anfangsmiete noch anfechten kannst."
          value={v.handover}
          onChange={(e) => set("handover")(e.target.value)}
          error={errors.handover}
          ok={ok("handover")}
        />

        <Button type="submit" variant="primary" arrow className="w-full lg:w-auto lg:self-start">
          Miete vergleichen
        </Button>
      </form>
      <NettomieteDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </Card>
  );
}

/** Short form on the start page: complete input goes straight to the result, anything else to /vergleich prefilled. */
export function QuickRentForm() {
  const { dispatch, ready } = useFlow();
  const router = useRouter();
  const [v, setV] = useState({ location: "", rooms: "", netRent: "" });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return; // actions before hydration would be overwritten
    const r = validateRentForm({ ...v, handover: "" });
    if (r.ok) {
      dispatch({ type: "setRent", rent: r.rent });
      router.push("/vergleich/ergebnis", { transitionTypes: ["nav-forward"] });
      return;
    }
    router.push(`/vergleich${prefillHash(v)}`, { transitionTypes: ["nav-forward"] });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <Field
        label="PLZ oder Ort"
        placeholder="z. B. 8004 Zürich"
        value={v.location}
        onChange={(e) => setV({ ...v, location: e.target.value })}
      />
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Zimmer"
          placeholder="z. B. 3.5"
          inputMode="decimal"
          value={v.rooms}
          onChange={(e) => setV({ ...v, rooms: e.target.value })}
        />
        <Field
          label="Nettomiete"
          placeholder="CHF pro Monat"
          inputMode="decimal"
          autoComplete="off"
          value={v.netRent}
          onChange={(e) => setV({ ...v, netRent: e.target.value })}
        />
      </div>
      <Button type="submit" variant="primary" arrow className="mt-1 w-full">
        Miete vergleichen
      </Button>
    </form>
  );
}
