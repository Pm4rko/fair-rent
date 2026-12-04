"use client";
import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { formatChf } from "@/domain/money";
import { useFlow } from "@/state/FlowProvider";
import type { RentInput } from "@/state/flow";
import { NettomieteDialog } from "./NettomieteDialog";
import { firstOpen, SearchCards, type StepKey } from "./SearchCards";
import { PhoneSearch, SearchBar } from "./SearchBar";
import { prefillHash, readPrefill, validateRentForm, type RentFormErrors, type RentFormValues } from "./rent-form";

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
  if (!ready || hash === null) return <div className="h-[420px] motion-safe:animate-pulse rounded-card bg-surface" aria-hidden />;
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
  // A field with an error from the start page opens first; else the first empty one.
  const [open, setOpen] = useState<StepKey | null>(() => KEYS.find((k) => initialErrors[k]) ?? firstOpen([...KEYS], initial));
  const set = (k: StepKey, value: string) => {
    setV((old) => ({ ...old, [k]: value }));
    setErrors((old) => ({ ...old, [k]: undefined }));
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    const live = validateRentForm(v);
    if (!live.ok) {
      setErrors(live.errors);
      const first = KEYS.find((k) => live.errors[k]) ?? null;
      setOpen(first);
      // After the card has opened and rendered its control.
      requestAnimationFrame(() => document.getElementById(`${id}-${first}`)?.focus());
      return;
    }
    // Keep the canton and an address already given for the petition: the same flat, new numbers.
    const prev = state.rent;
    dispatch({ type: "setRent", rent: { ...live.rent, ...(newBuild ? { newBuild } : {}), canton: live.rent.canton ?? prev?.canton ?? null, plz: prev?.plz ?? null, place: prev?.place ?? null } });
    router.push("/vergleich/ergebnis", { transitionTypes: ["nav-forward"] });
  }

  function clear() {
    setV({ ...EMPTY, canton: v.canton });
    setNewBuild(false);
    setErrors({});
    setOpen("rooms");
  }

  return (
    <form onSubmit={submit} noValidate>
      <SearchCards
        id={id}
        steps={[...KEYS]}
        values={v}
        onChange={set}
        newBuild={newBuild}
        onNewBuild={setNewBuild}
        errors={errors}
        open={open}
        onOpen={setOpen}
        onClear={clear}
        onHelp={() => setHelpOpen(true)}
        sticky
      />
      <NettomieteDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </form>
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
