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

const EMPTY: RentFormValues = { location: "", rooms: "", netRent: "", handover: "", canton: "", area: "" };
// Fields of the comparison form, in visual order; location and canton belong to the petition mini-form.
const KEYS = ["rooms", "netRent", "area", "handover"] as const;

// The fragment exists only in the browser: null on the server, the live hash on the client.
const onHashChange = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

const fromRent = (r: RentInput): RentFormValues => ({
  location: "",
  canton: r.canton ?? "",
  rooms: r.rooms === 5.5 ? "5+" : String(r.rooms),
  netRent: formatChf(r.netRent),
  handover: r.handover ?? "",
  area: r.area ? String(r.area) : "",
});

/** Full form (screen 02). Values come from the start page (URL fragment), else from the session, else empty. */
export function RentForm() {
  const { state, ready } = useFlow();
  const hash = useSyncExternalStore(onHashChange, () => window.location.hash, () => null);
  if (!ready || hash === null) return <div className="h-[640px] motion-safe:animate-pulse rounded-card bg-paper" aria-hidden />;
  const query: Partial<RentFormValues> = readPrefill(hash);
  const fromQuery = KEYS.some((k) => query[k]);
  const base = fromQuery
    ? { ...EMPTY, ...query, rooms: (query.rooms ?? "").replace(",", ".") }
    : state.rent ? fromRent(state.rent) : EMPTY;
  // A canton page links here with only the canton: it is kept for the result, whatever else is prefilled.
  const initial = query.canton ? { ...base, canton: query.canton } : base;
  const check = validateRentForm(initial);
  // Only complain about what was actually typed on the start page, not about fields it does not have.
  const errors: RentFormErrors = {};
  if (fromQuery && !check.ok) for (const k of KEYS) if (initial[k] && check.errors[k]) errors[k] = check.errors[k];
  return <FullForm key={hash} initial={initial} initialErrors={errors} initialNewBuild={!fromQuery && !!state.rent?.newBuild} />;
}

type FullFormProps = { initial: RentFormValues; initialErrors: RentFormErrors; initialNewBuild: boolean };
function FullForm({ initial, initialErrors, initialNewBuild }: FullFormProps) {
  const { state, dispatch } = useFlow();
  const router = useRouter();
  const id = useId();
  const [v, setV] = useState(initial);
  const [errors, setErrors] = useState(initialErrors);
  const [helpOpen, setHelpOpen] = useState(false);
  const [newBuild, setNewBuild] = useState(initialNewBuild);
  const live = validateRentForm(v);
  const ok = (k: keyof RentFormValues) => (v[k] ?? "").trim() !== "" && (live.ok || !live.errors[k]);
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
    // Keep the canton and an address already given for the petition: the same flat, new numbers.
    const prev = state.rent;
    dispatch({ type: "setRent", rent: { ...live.rent, ...(newBuild ? { newBuild } : {}), canton: live.rent.canton ?? prev?.canton ?? null, plz: prev?.plz ?? null, place: prev?.place ?? null } });
    router.push("/vergleich/ergebnis", { transitionTypes: ["nav-forward"] });
  }

  return (
    <Card>
      <form onSubmit={submit} noValidate className="flex flex-col gap-7">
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
            className="inline-flex h-11 items-center gap-2 self-start text-[15px]/5 font-medium text-green-ink link-draw"
          >
            <CircleHelp size={18} strokeWidth={2} aria-hidden />
            <span className="ld">Wo finde ich die Nettomiete?</span>
          </button>
        </div>

        {/* Optional facts that sharpen the reference: the result shows how each one changed it. */}
        <fieldset className="flex flex-col gap-5 border-t border-line pt-6">
          <legend className="float-left mb-1 w-full">
            <span className="block text-lg/7 font-bold text-ink">Genauer vergleichen</span>
            <span className="t-body-s block text-ink-2">Optional. Mit Fläche und Mietbeginn vergleichen wir mit Wohnungen, die deiner ähnlicher sind.</span>
          </legend>
          <Field
            id={`${id}-area`}
            label="Wohnfläche (optional)"
            placeholder="z. B. 78 m²"
            inputMode="decimal"
            autoComplete="off"
            hint="Steht im Mietvertrag oder im Inserat."
            value={v.area ?? ""}
            onChange={(e) => set("area")(e.target.value)}
            error={errors.area}
            ok={ok("area")}
          />
          <Field
            id={`${id}-handover`}
            type="date"
            label="Mietbeginn (optional)"
            hint="Neue Mietverträge sind meist teurer als alte. Ausserdem zeigen wir dir, ob du die Anfangsmiete noch anfechten kannst."
            value={v.handover}
            onChange={(e) => set("handover")(e.target.value)}
            error={errors.handover}
            ok={ok("handover")}
          />
          <label className="flex min-h-11 cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={newBuild}
              onChange={(e) => setNewBuild(e.target.checked)}
              className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[var(--ink)]"
            />
            <span>
              <span className="block text-[15px]/5 font-semibold text-ink">Erstbezug eines Neubaus</span>
              <span className="t-body-s block text-ink-2">Das Haus ist höchstens zwei Jahre alt und du wohnst als Erste oder Erster in der Wohnung.</span>
            </span>
          </label>
        </fieldset>

        <Button type="submit" variant="primary" arrow magnetic className="w-full lg:w-auto lg:self-start">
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
  const [v, setV] = useState({ rooms: "", netRent: "" });

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return; // actions before hydration would be overwritten
    const r = validateRentForm({ ...v, location: "", handover: "", canton: "" });
    if (r.ok) {
      dispatch({ type: "setRent", rent: r.rent });
      router.push("/vergleich/ergebnis", { transitionTypes: ["nav-forward"] });
      return;
    }
    router.push(`/vergleich${prefillHash(v)}`, { transitionTypes: ["nav-forward"] });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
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
      <Button type="submit" variant="primary" arrow magnetic className="mt-1 w-full">
        Miete vergleichen
      </Button>
    </form>
  );
}
