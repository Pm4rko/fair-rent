"use client";
import { useId, useState, useSyncExternalStore, type ChangeEvent, type FormEvent } from "react";
import { AlertCircle, CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/components/ui/cn";
import { InsetField, InsetGroup } from "@/components/ui/InsetField";
import { useRouter } from "next/navigation";
import { formatChf } from "@/domain/money";
import { useFlow } from "@/state/FlowProvider";
import type { RentInput } from "@/state/flow";
import { NettomieteDialog } from "./NettomieteDialog";
import { PhoneSearch, SearchBar } from "./SearchBar";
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
  if (!ready || hash === null) return <div className="h-[720px] motion-safe:animate-pulse rounded-card bg-paper" aria-hidden />;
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
  const set = (k: keyof RentFormValues) => (value: string) => {
    setV((old) => ({ ...old, [k]: value }));
    setErrors((old) => ({ ...old, [k]: undefined }));
  };
  const input = (k: "netRent" | "area" | "handover") => ({
    id: `${id}-${k}`,
    value: v[k] ?? "",
    onChange: (e: ChangeEvent<HTMLInputElement>) => set(k)(e.target.value),
    error: !!errors[k],
    "aria-describedby": errors[k] ? `${id}-${k}-error` : undefined,
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    const live = validateRentForm(v);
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
      <form onSubmit={submit} noValidate className="flex flex-col gap-8">
        <fieldset aria-describedby={errors.rooms ? `${id}-rooms-error` : undefined} className="flex flex-col gap-3">
          <legend className="mb-3 text-[17px]/6 font-bold text-ink">Anzahl Zimmer</legend>
          <div className="flex flex-wrap gap-2">
            {ROOM_OPTIONS.map((o, i) => {
              const on = v.rooms.replace(",", ".") === o;
              return (
                <button
                  key={o}
                  type="button"
                  id={i === 0 ? `${id}-rooms` : undefined}
                  aria-pressed={on}
                  onClick={() => set("rooms")(o)}
                  className={cn(
                    "t-num h-11 min-w-[52px] rounded-full border px-4 text-[15px]/5 font-semibold transition-colors duration-150 tap",
                    on ? "border-ink bg-ink text-paper" : "border-line-strong bg-paper text-ink hover:border-ink",
                  )}
                >
                  {o}
                </button>
              );
            })}
          </div>
          <p className="t-body-s text-ink-2">Küche und Bad zählen nicht als Zimmer.</p>
          <ErrorLine id={`${id}-rooms-error`} text={errors.rooms} />
        </fieldset>

        <div className="flex flex-col gap-3">
          <InsetGroup>
            <InsetField {...input("netRent")} label="Nettomiete pro Monat" placeholder="z. B. 2'150" inputMode="decimal" autoComplete="off" suffix="CHF" />
          </InsetGroup>
          <ErrorLine id={`${id}-netRent-error`} text={errors.netRent} />
          <p className="t-body-s text-ink-2">Ohne Nebenkosten. Im Vertrag steht meist «Nettomietzins».</p>
          <button type="button" onClick={() => setHelpOpen(true)} className="-mt-1 inline-flex h-11 items-center gap-2 self-start text-[15px]/5 font-medium text-green-ink link-draw">
            <CircleHelp size={18} strokeWidth={2} aria-hidden />
            <span className="ld">Wo finde ich die Nettomiete?</span>
          </button>
        </div>

        {/* Optional facts that sharpen the reference: the result shows how each one changed it. */}
        <fieldset className="flex flex-col gap-3 border-t border-line pt-7">
          <legend className="float-left mb-3 w-full">
            <span className="block text-[17px]/6 font-bold text-ink">Genauer vergleichen <span className="font-medium text-ink-2">(optional)</span></span>
            <span className="t-body-s mt-1 block text-ink-2">Mit Fläche und Mietbeginn vergleichen wir mit Wohnungen, die deiner ähnlicher sind.</span>
          </legend>
          <InsetGroup stack>
            <InsetField {...input("area")} label="Wohnfläche" placeholder="z. B. 78" inputMode="decimal" autoComplete="off" suffix="m²" />
            <InsetField {...input("handover")} label="Mietbeginn" type="date" />
          </InsetGroup>
          <ErrorLine id={`${id}-area-error`} text={errors.area} />
          <ErrorLine id={`${id}-handover-error`} text={errors.handover} />
          <p className="t-body-s text-ink-2">Neue Mietverträge sind meist teurer als alte. Mit dem Mietbeginn zeigen wir dir auch, ob du die Anfangsmiete noch anfechten kannst.</p>
          <Switch id={`${id}-newBuild`} checked={newBuild} onChange={setNewBuild} label="Erstbezug eines Neubaus" description="Das Haus ist höchstens zwei Jahre alt und du wohnst als Erste oder Erster in der Wohnung." />
        </fieldset>

        <div className="flex flex-col gap-3">
          <Button type="submit" variant="primary" arrow magnetic className="w-full">
            Miete vergleichen
          </Button>
          <p className="t-body-s text-center text-ink-2">Gratis und ohne Anmeldung. Das Ergebnis siehst du sofort.</p>
        </div>
      </form>
      <NettomieteDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </Card>
  );
}

function ErrorLine({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="t-body-s flex items-start gap-1.5 text-bad">
      <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />
      {text}
    </p>
  );
}

/** Airbnb-style on/off switch: the whole row toggles it. */
function Switch({ id, checked, onChange, label, description }: { id: string; checked: boolean; onChange: (b: boolean) => void; label: string; description: string }) {
  return (
    <div className="mt-2 flex items-center justify-between gap-5 rounded-input border border-line px-4 py-3.5">
      <div>
        <p id={`${id}-label`} className="text-[15px]/5 font-semibold text-ink">{label}</p>
        <p id={`${id}-desc`} className="t-body-s mt-0.5 text-ink-2">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        id={id}
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-desc`}
        onClick={() => onChange(!checked)}
        className={cn("relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-200", checked ? "bg-ink" : "bg-line-strong")}
      >
        <span className={cn("absolute top-1 left-1 size-6 rounded-full bg-paper shadow-[0_1px_3px_rgb(0_0_0/0.25)] transition-transform duration-200", checked && "translate-x-5")} aria-hidden />
      </button>
    </div>
  );
}

/** Start page: Airbnb's search bar from sm up, a pill with a full-screen sheet on phones. Complete input goes straight
 *  to the result, anything else to /vergleich prefilled. */
export function QuickRentForm() {
  const { dispatch, ready } = useFlow();
  const router = useRouter();
  const id = useId();
  const [v, setV] = useState({ rooms: "", netRent: "" });
  const onChange = (k: "rooms" | "netRent", value: string) => setV((o) => ({ ...o, [k]: value }));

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
    <>
      <div className="hidden sm:block">
        <SearchBar id={`${id}-bar`} values={v} onChange={onChange} onSubmit={submit} />
      </div>
      <div className="sm:hidden">
        <PhoneSearch id={`${id}-phone`} values={v} onChange={onChange} onSubmit={submit} />
      </div>
    </>
  );
}
