# Airbnb-style rent inputs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the start page quick form and the `/vergleich` form with Airbnb-style inputs: a segmented search bar,
and a card stack with one card open at a time. The fields stay the same.

**Architecture:**
- Pure helpers for the room stepper and the closed-card summaries live in `rent-form.ts`.
- One client component, `SearchCards`, owns the card stack and its bottom bar. `RentForm` uses it with all four
  steps; the phone sheet of the start page uses it with two steps.
- `SearchBar` is the desktop bar on the start page. `QuickRentForm` switches between the bar (sm and up) and the
  pill plus sheet (phone).

**Tech Stack:** Next 16, React 19, Tailwind v4, motion/react, vitest with Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-04-airbnb-style-rent-inputs-design.md`

## Global Constraints

- Fields: Zimmer, Nettomiete, Wohnfläche (optional), Mietbeginn (optional), Erstbezug Neubau. No others.
- Validation stays `validateRentForm`. The dispatched `setRent` payload must equal today's, including the kept
  canton, plz and place, and `newBuild` only when it is true.
- FairRent tokens only: green, yellow, ink, paper, surface, line, `rounded-card`, `shadow-float`.
- Touch targets are at least 44 px. Under reduced motion, transitions are instant.
- German copy as in the spec, for example «Hinzufügen», «Weiter», «Überspringen», «Alles löschen»,
  «Miete vergleichen».

## Review Focus

- **Start page prefill:** rooms and rent arrive through the hash. The first empty card should open, not Zimmer.
- **Back from the result:** with a saved flow (`state.rent`), all values are shown in the closed cards, and
  «Miete vergleichen» works at once.
- **Typing a room count into the start bar:** the bar uses chips only, but the hash may carry «3,5». That value is
  shown as «3.5» and still validates.
- **Keyboard only:** Tab reaches every card header. Enter opens it, and focus moves to the control. Esc closes
  the bar panel.
- **Phone sticky bar:** it must not hide the last card's content behind the TabBar. The stack needs bottom padding
  equal to the bar.

---

### Task 1: Stepper and summary helpers

**Files:** modify `src/components/rent/rent-form.ts`; test `src/components/rent/rent-form.test.ts`.

**Produces:**
- `stepRooms(current: string, dir: 1 | -1): string`. Empty input gives «3.5» for + and «3» for −. It steps
  through `ROOM_OPTIONS` and clamps at «1» and «5+». «3,5» is read as «3.5».
- `summarise(key: "rooms" | "netRent" | "area" | "handover", v: RentFormValues, newBuild?: boolean): string | null`
  returns:
  - rooms: «3.5 Zimmer», or «1 Zimmer».
  - netRent: «CHF 2'150» (through `formatChf(parseChf(..))`; the raw text when unparseable).
  - area: «85 m²».
  - handover: «1.11.2026», with «· Neubau» added when `newBuild` is set.
  - null when the field is empty.

- [ ] Tests:
  - `stepRooms("", 1) === "3.5"`, `stepRooms("", -1) === "3"`.
  - `stepRooms("5+", 1) === "5+"`, `stepRooms("1", -1) === "1"`.
  - `stepRooms("3,5", 1) === "4"`.
  - `summarise("netRent", {…netRent:"2150"}) === "CHF 2'150"`.
  - `summarise("handover", {…handover:"2026-11-01"}, true) === "1.11.2026 · Neubau"`.
  - `summarise("area", {…area:""}) === null`.
- [ ] Implement, run `npx vitest run src/components/rent/rent-form.test.ts`, then commit.

### Task 2: `SearchCards`

**Files:** create `src/components/rent/SearchCards.tsx`; test `src/components/rent/search-cards.test.tsx`.

**Consumes:** Task 1.

**Produces:**
```ts
type StepKey = "rooms" | "netRent" | "area" | "handover";
type Props = {
  steps: StepKey[];
  values: RentFormValues; onChange: (k: StepKey, value: string) => void;
  newBuild: boolean; onNewBuild: (b: boolean) => void;
  errors: RentFormErrors;
  open: StepKey | null; onOpen: (k: StepKey | null) => void;
  onClear: () => void;
  submitLabel?: string;   // default «Miete vergleichen»
  sticky?: boolean;       // phone bottom bar sticky above the TabBar
};
export function SearchCards(props: Props): JSX.Element; // renders inside the caller's <form>; the submit button is type=submit
export function firstOpen(steps: StepKey[], v: RentFormValues): StepKey;  // first required empty step, else first step
```
- The card header is a `button` with `aria-expanded` and `aria-controls`. The open body is a `section` labelled by
  its heading. Headings:
  - rooms: «Wie viele Zimmer?»
  - netRent: «Wie hoch ist deine Nettomiete?»
  - area: «Wie gross ist die Wohnung?»
  - handover: «Wann bist du eingezogen?»
- Closed labels are «Zimmer», «Nettomiete», «Wohnfläche», «Mietbeginn». The value comes from `summarise`, or
  «Hinzufügen». A closed card with an error shows it in red.
- Stepper buttons are labelled «Weniger Zimmer» and «Mehr Zimmer», with the value in an `aria-live="polite"`
  output.
- «Weiter» opens the next step, or closes the last one. The optional steps (area, handover) also show
  «Überspringen».

- [ ] Tests:
  - Clicking «Wohnfläche» opens the area card: its header has `aria-expanded=true`, and Zimmer's has false.
  - «Mehr Zimmer» on an empty value calls `onChange("rooms","3.5")`.
  - The closed Nettomiete card shows «CHF 2'150».
  - «Alles löschen» calls `onClear`.
  - An error on netRent is shown in its card.
- [ ] Implement, run the tests, then commit.

### Task 3: `/vergleich` uses `SearchCards`

**Files:** modify `src/components/rent/RentForm.tsx` (`FullForm`); test `src/components/rent/rent-form-ui.test.tsx`.

- Holds `open` in state, initially `firstOpen`. On an invalid submit it opens the first key with an error, and the
  error's control gets focus. «Alles löschen» resets the values to `EMPTY`, `newBuild` to false, and opens rooms.
- The NettomieteDialog link sits inside the netRent card.

- [ ] Tests (render inside `FlowProvider`, with `next/navigation` mocked):
  - With a saved rent `{rooms:3.5, netRent:2150}`, «Miete vergleichen» pushes «/vergleich/ergebnis», and
    sessionStorage holds rent rooms 3.5 and netRent 2150.
  - With an empty form, submit shows «Bitte gib die Anzahl Zimmer an, z. B. 3.5.» and does not push.
- [ ] Implement, run the tests, then commit.

### Task 4: Start page bar and phone sheet

**Files:** create `src/components/rent/SearchBar.tsx`; modify `QuickRentForm` in `RentForm.tsx` and the hero
wrapper in `src/app/page.tsx` (drop the white card around it); test `src/components/rent/search-bar.test.tsx`.

**Produces:** `SearchBar({ values, onChange, onSubmit })`. `QuickRentForm` keeps its submit logic.
- **Bar:** two segment buttons («Zimmer» / «Nettomiete»), a panel below the active one, and a round submit
  button that widens to show «Vergleichen» while a segment is active.
  - Picking a room chip moves on to Nettomiete.
  - Esc or a pointer-down outside closes the panel.
- **Phone (`sm:hidden`):** a pill button «Miete vergleichen» with the subline «Zimmer · Nettomiete». It opens a
  full-screen native `<dialog>` with ✕ and `SearchCards` (`["rooms","netRent"]`).

- [ ] Tests:
  - Choosing chip «3.5», typing «2150» and submitting pushes «/vergleich/ergebnis».
  - Only «3.5» and submit pushes «/vergleich#zimmer=3.5».
  - Esc closes the panel.
- [ ] Implement, run the tests, then commit.

### Task 5: Verify and ship

- [ ] Run `npm test`, `npx tsc --noEmit` and `npx eslint src`, all clean.
- [ ] Use Playwright at iPhone 13 and 1440×900 to check: the start bar and panel, the phone sheet, and the
  `/vergleich` cards (open, closed with values, error, sticky bar, last card not hidden), with and without
  reduced motion.
- [ ] Commit, push the branch, fast-forward `main` (the user authorised this), and check the Pages deploy.
