# FairRent Web-App Etappe 1 – Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** All 11 FairRent screens as a responsive Next.js web app. Comparison, deadline and challenge flows really compute; contract check, payment, expert review and reminders are simulated behind swappable services.

**Architecture:** Pure domain logic in `src/domain` (no React, unit-tested). Every external capability is an interface in `src/services` with a demo implementation, selected in one place (`src/services/index.ts`). Pages in `src/app` only render and orchestrate. Flow state is a React context persisted to `sessionStorage`.

**Tech Stack:** Next.js 16.4 (App Router, `src/`), React 19, TypeScript, Tailwind CSS 4, lucide-react, Vitest 5 + @testing-library/react + jsdom. No other runtime dependencies.

**Spec:** `docs/superpowers/specs/2026-11-29-fairrent-webapp-etappe1-design.md` (read it first). Visual reference: `docs/design/desktop/*.png`, `docs/design/handy/*.png`, `docs/design/dialoge/*.png` (exports of Figma «FairRent Final»).

## Global Constraints

- UI copy in Swiss German: no «ß» (use «ss»), quotes «…», amounts `CHF 2'150` (apostrophe thousands separator), dates `01.12.2026`.
- No demo banner in header or anywhere global. Footer text exactly: «FairRent ersetzt keine Rechtsberatung.»
- Test-mode hints appear only next to an action whose service has `isSimulated === true`.
- Copy and layout follow the PNGs in `docs/design/`. Desktop layout at ≥ 1024 px (top nav, 2 columns: main 776 px, side 440 px, gap 64 px, content width 1280 px). Below 1024 px: one column, padding 16 px, fixed bottom tab bar.
- Design tokens (CSS custom properties, exposed to Tailwind via `@theme`): `ink #121614, ink-2 #2B312E, muted #525C57, line #DDE2DE, line-strong #B9C2BD, bg #F6F7F5, surface #EEF1EE, paper #FFFFFF, mark #D8F55A, mark-soft #F2FBCB, petrol #0D5C63, petrol-soft #E3EFEF, ok #1B7A3A, ok-soft #E4F2E8, warn #8F4E00, warn-soft #FCEFD9, bad #B0261C, bad-soft #FAE5E2`.
- Radii: input 12, button 14, card 20, sheet 28 (top), chip/badge 999. Shadows: card `0 1px 2px rgb(18 22 20/.04), 0 8px 24px rgb(18 22 20/.06)`; float `0 16px 48px rgb(18 22 20/.14)`. Cards have shadow, no border (except highlighted cards: 1.5 px `warn` at 50 % or `ink`).
- Type scale (Schibsted Grotesk unless noted; size/line-height/weight/tracking): display 64/68/800/-3 % (mobile 38/42/800/-2.5 %), h1 44/50/700/-2 % (mobile 30/36/700/-2 %), h2 30/36/700/-1.5 % (mobile 22/28/700/-1 %), h3 21/28/600/-1 % (mobile 18/24/600/-0.5 %), body-l 18/28/400, body 16/24/400, body-s 14/20/400, caption 13/18/500, button 16/20/600, label-mono Geist Mono 12/16/500/+4 % uppercase, number-mono Geist Mono 15/20/500, number-l 36/40/700/-2 %.
- Fonts via `next/font/google` (self-hosted at build): Schibsted Grotesk, Geist Mono. Icons only from `lucide-react`.
- Every interactive element ≥ 44 × 44 px hit area, visible focus ring (2 px `petrol`, offset 2), `prefers-reduced-motion` disables transforms.
- Demo values must hold: 3.5 Zimmer, PLZ 8004 Zürich, Nettomiete 2150, Mitte 1920, 146 comparables, +12 %, «7 von 10 günstiger», Vormiete 1890 (+13.8 %), handover 2026-11-01, today 2026-11-09, deadline 2026-12-01, 22 days left.
- Prices: Vorabcheck 0, Details 19, Fachperson +20 (Total 39), Begleitung 49.
- Dates in domain code are ISO strings `YYYY-MM-DD` (type `IsoDate`), never `Date` across module boundaries (avoids timezone bugs).
- Run commands from the repo root `C:\gbssg\4\M245\fair-rent`. Tests: `npx vitest run`. Commit after every task with a Conventional Commit message and the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. Swiss money input like `2'150`, `2’150.–`, `CHF 2 150`, `2150.50` must parse; letters or empty must show an error next to the field, not crash or navigate. → Task 2 (`parseChf`) and Task 8 (form).
2. Opening a result or later step directly (new tab, reload after sessionStorage cleared) must show a friendly empty state with a link to the start of that flow, never a crash or `NaN`. → Task 5 (`hasRentInput`) and Tasks 8–10.
3. `sessionStorage` unavailable or containing corrupt JSON must fall back to in-memory state. → Task 5.
4. A PLZ/room combination with fewer than 20 comparables must say «zu wenig Daten für diese Region» instead of showing a chart. → Task 2.
5. Uploading a wrong type (e.g. `.docx`) or a file > 20 MB must show an inline error and stay on the page. → Task 3 (`validateUpload`) and Task 9.

---

### Task 1: Scaffold, tokens, fonts, security headers

**Files:**
- Create via `npx create-next-app@16.4.6 . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --no-turbopack --yes` (repo already has `docs/` and `.git`; keep them).
- Modify: `src/app/globals.css` (tokens, type utilities, focus ring, reduced motion), `src/app/layout.tsx` (fonts, `lang="de-CH"`, metadata title «FairRent – Ist deine Miete fair?»), `next.config.ts` (security headers), `package.json` (scripts `test`, `typecheck`).
- Create: `vitest.config.ts` (environment `jsdom`, `@` alias, setup file), `src/test/setup.ts` (`@testing-library/jest-dom/vitest`), `src/app/page.tsx` (temporary placeholder heading «FairRent»), `src/smoke.test.ts`.
- Delete: create-next-app sample assets in `public/` and sample markup.

**Interfaces:**
- Produces: Tailwind color names `ink, ink-2, muted, line, line-strong, bg, surface, paper, mark, mark-soft, petrol, petrol-soft, ok, ok-soft, warn, warn-soft, bad, bad-soft`; CSS classes `.t-display .t-h1 .t-h2 .t-h3 .t-body-l .t-body .t-body-s .t-caption .t-button .t-label-mono .t-number-mono .t-number-l` (responsive sizes per Global Constraints); CSS vars `--shadow-card`, `--shadow-float`; font CSS vars `--font-sans`, `--font-mono`.

- [ ] **Step 1:** Run create-next-app, install dev deps `vitest @vitest/coverage-v8 jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event` and dep `lucide-react`.
- [ ] **Step 2:** Write `src/smoke.test.ts`: `expect(1 + 1).toBe(2)`. Run `npx vitest run` → PASS.
- [ ] **Step 3:** Add tokens and type classes to `globals.css`. Add `headers()` in `next.config.ts` for all routes: `Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'` (add `'unsafe-eval'` to script-src only when `NODE_ENV === 'development'`), `Referrer-Policy: strict-origin-when-cross-origin`, `X-Content-Type-Options: nosniff`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`. Set `poweredByHeader: false`.
- [ ] **Step 4:** Verify: `npm run lint`, `npx tsc --noEmit`, `npm run build` all succeed.
- [ ] **Step 5:** Commit `chore: scaffold Next.js app with design tokens and security headers`.

### Task 2: Domain – rent comparison and demo dataset

**Files:**
- Create: `src/domain/money.ts`, `src/domain/money.test.ts`, `src/domain/rent/compare.ts`, `src/domain/rent/compare.test.ts`, `src/domain/rent/demo-listings.ts`, `src/domain/rent/demo-listings.test.ts`

**Interfaces:**
- Produces:
  - `parseChf(input: string): number | null` – accepts digits with `'`, `’`, spaces, optional `CHF`, optional `.–`/`.-`/`.50`; returns rounded-to-cent number; `null` for empty/invalid/≤0.
  - `formatChf(value: number): string` → `"CHF 2'150"` (no decimals when integer, else 2).
  - `type Rating = 'ueblich' | 'eher-hoch' | 'deutlich-hoeher'`
  - `type Comparison = { count: number; median: number; diffChf: number; diffPct: number; rating: Rating; cheaperShare: number; cheaperOutOf10: number; bins: { from: number; to: number; count: number }[] }`
  - `compareRent(rent: number, comparables: number[], binWidth = 75): Comparison | { insufficient: true; count: number }` – insufficient when `comparables.length < 20`. `diffPct` = (rent − median)/median × 100, one decimal. `cheaperShare` = share of comparables `< rent`. `cheaperOutOf10 = Math.round(cheaperShare*10)`. Rating thresholds: ≤ 10 → ueblich, ≤ 25 → eher-hoch, else deutlich-hoeher (negative diff → ueblich). Bins start at `floor(min/binWidth)*binWidth`.
  - `ratingLabel(r: Rating): string` → «Üblich» / «Eher hoch» / «Deutlich höher».
  - `demoListings: { plz: string; rooms: number; netRent: number }[]` and `findComparables(plz: string, rooms: number): number[]` (same first two PLZ digits, rooms ±0.5).

- [ ] **Step 1: Failing tests**
  - `parseChf`: `"2'150"→2150`, `"2’150.–"→2150`, `"CHF 2 150"→2150`, `"2150.50"→2150.5`, `""→null`, `"abc"→null`, `"-5"→null`.
  - `formatChf(2150)→"CHF 2'150"`, `formatChf(19.5)→"CHF 19.50"`.
  - `compareRent(2150, findComparables('8004', 3.5))`: `count===146`, `median===1920`, `diffPct===12`, `rating==='eher-hoch'`, `cheaperOutOf10===7`.
  - thresholds: rent 2112 vs median 1920 (10 %) → ueblich; 2400 (25 %) → eher-hoch; 2401 → deutlich-hoeher; 1500 → ueblich.
  - `compareRent(2000, new Array(19).fill(1900))` → `{ insufficient: true, count: 19 }`.
  - `findComparables('9999', 3.5)` → `[]`.
- [ ] **Step 2:** Run `npx vitest run src/domain` → FAIL.
- [ ] **Step 3:** Implement. Demo dataset: deterministic (no `Math.random`), ~146 listings for PLZ group `80` and rooms 3–4 shaped like the Figma histogram (bin counts proportional to `[21,36,57,86,114,136,150,129,100,71,50,36,21,14,14,7]` from CHF 1'500 in steps of 75), tuned so the asserted values hold; plus ≥ 25 listings each for PLZ groups `30` (Bern), `40` (Basel), `10` (Lausanne) at 2.5 and 4.5 rooms. Top-of-file comment: «Beispieldaten – keine echten Mietpreise».
- [ ] **Step 4:** Run tests → PASS.
- [ ] **Step 5:** Commit `feat(domain): rent comparison with demo dataset`.

### Task 3: Domain – deadline, challenge, petition, contract rules

**Files:**
- Create: `src/domain/date.ts`, `src/domain/deadline/deadline.ts`, `src/domain/deadline/deadline.test.ts`, `src/domain/challenge/assess.ts`, `src/domain/challenge/assess.test.ts`, `src/domain/challenge/petition.ts`, `src/domain/challenge/petition.test.ts`, `src/domain/contract/types.ts`, `src/domain/contract/rules.ts`, `src/domain/contract/rules.test.ts`, `src/domain/contract/upload.ts`, `src/domain/contract/upload.test.ts`

**Interfaces:**
- Produces:
  - `type IsoDate = string`; `addDays(d: IsoDate, n: number): IsoDate`; `daysBetween(a: IsoDate, b: IsoDate): number`; `isWeekend(d: IsoDate): boolean`; `formatDateCh(d: IsoDate): string` → `"01.12.2026"`; `isIsoDate(s: string): boolean`. UTC-based arithmetic only.
  - `type DeadlineInfo = { status: 'not-started' | 'running' | 'expired'; deadline: IsoDate; daysLeft: number; endsOnWeekend: boolean }`
  - `computeChallengeDeadline(handover: IsoDate, today: IsoDate): DeadlineInfo` – deadline = handover + 30; `daysLeft = max(0, deadline − today)`; status not-started if today < handover, expired if today > deadline.
  - `type Assessment = { increasePct: number | null; increaseChf: number | null; verdict: 'moeglich' | 'eher-nicht' | 'unklar'; reasons: ('erhoehung' | 'zwangslage')[] }`
  - `assessChallenge(input: { netRent: number; previousRent?: number | null; hardship?: boolean | null }): Assessment` – increase ≥ 10 % → reason `erhoehung`; hardship true → reason `zwangslage`; any reason → moeglich; no previousRent and hardship not true → unklar; else eher-nicht. `increasePct` one decimal.
  - `type PetitionInput = { plz: string; place: string; rooms: number; netRent: number; previousRent: number | null; handover: IsoDate; today: IsoDate; name?: string; address?: string }`
  - `buildPetition(p: PetitionInput): { authority: string; subject: string; dateLine: string; body: string }` – authority «Schlichtungsbehörde in Mietsachen des Bezirks Zürich» for PLZ `80xx`, else «Schlichtungsbehörde in Mietsachen am Ort der Wohnung»; subject «Anfechtung des Anfangsmietzinses (Art. 270 OR)»; dateLine `"${place}, ${long German date}"` e.g. «Zürich, 9. November 2026»; body = Figma 09 text with values filled, `[Dein Name]`/`[Adresse]` placeholders when missing, sentence about Vormiete omitted when `previousRent` is null.
  - `type ClauseStatus = 'ok' | 'pruefen' | 'auffaellig'`; `type Clause = { id: string; paragraph: string; title: string; text: string; status: ClauseStatus; explanation?: string; law?: { article: string; text: string }; action?: string }`
  - `checkDeposit(deposit: number, netRent: number): { ok: boolean; max: number }` (max = 3 × netRent).
  - `validateUpload(file: { name: string; type: string; size: number }): { ok: true } | { ok: false; error: string }` – allowed `application/pdf, image/jpeg, image/png, image/heic` (also by extension when type empty), max 20 MB; errors «Bitte lade ein PDF oder ein Foto hoch (PDF, JPG, PNG, HEIC).» / «Die Datei ist grösser als 20 MB.»

- [ ] **Step 1: Failing tests**
  - deadline: `('2026-11-01','2026-11-09')` → `{status:'running', deadline:'2026-12-01', daysLeft:22, endsOnWeekend:false}`; `('2026-12-15','2026-12-20')` → deadline `'2027-01-14'`; `('2026-11-05','2026-11-09')` → deadline `'2026-12-05'`, `endsOnWeekend:true`; `('2026-10-01','2026-11-09')` → expired, daysLeft 0; `('2026-12-01','2026-11-09')` → not-started.
  - assess: `{netRent:2150, previousRent:1890}` → increasePct 13.8, increaseChf 260, verdict moeglich, reasons `['erhoehung']`; `{2150, 2000}` → eher-nicht; `{2150, null}` → unklar; `{2150, null, hardship:true}` → moeglich `['zwangslage']`.
  - petition: demo input → authority contains «Bezirks Zürich», body contains `CHF 2'150.–`, `CHF 1'890.–`, `13.8 %`, `1. November 2026`; PLZ `3011` → «am Ort der Wohnung»; previousRent null → body does not contain «Vormieter».
  - `checkDeposit(8600, 2150)` → `{ok:false, max:6450}`.
  - upload: pdf 1 MB ok; `.docx` error; 21 MB pdf error; `{name:'a.HEIC', type:'', size:10}` ok.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(domain): deadline, challenge assessment, petition and contract rules`.

### Task 4: Services – swappable interfaces with demo implementations

**Files:**
- Create: `src/services/types.ts`, `src/services/clock.ts`, `src/services/rent-data.ts`, `src/services/contract-analyzer.ts`, `src/services/sample-contract.ts`, `src/services/payment.ts`, `src/services/expert-review.ts`, `src/services/reminders.ts`, `src/services/index.ts`, `src/services/services.test.ts`

**Interfaces:**
- Consumes: Task 2 `findComparables`, Task 3 `Clause`, `IsoDate`.
- Produces (all methods async):
  - `interface Simulatable { readonly isSimulated: boolean }`
  - `interface Clock { today(): IsoDate }` – `FixedClock(date)`, `SystemClock`.
  - `interface RentDataSource extends Simulatable { comparables(q: { plz: string; rooms: number }): Promise<number[]>; describe(): string }` – Demo returns `findComparables`, `describe()` → «Beispieldaten».
  - `type ContractInput = { kind: 'sample' } | { kind: 'file'; name: string; size: number }`
  - `type Precheck = { source: 'sample' | 'analyzed'; fileName: string; totalClauses: number; counts: Record<ClauseStatus, number> }`
  - `type Analysis = Precheck & { clauses: Clause[]; deletesOn: IsoDate }`
  - `interface ContractAnalyzer extends Simulatable { precheck(i: ContractInput): Promise<Precheck>; analyze(i: ContractInput): Promise<Analysis> }` – Demo always uses `sampleContract` (14 clauses: §4 ok, §6 auffaellig Depot, §9 auffaellig Kleiner Unterhalt, §12 ok, §15 pruefen, 9 more ok; texts from `docs/design/desktop/06-vertrag-ergebnis.png` and dialog PNGs); `source` is `'sample'`; `fileName` = file name or «Mietvertrag_Beispiel.pdf»; `deletesOn` = today + 30.
  - `type Plan = 'details' | 'details-expert'`; `type PaymentMethod = 'twint' | 'card' | 'postfinance' | 'invoice'`
  - `interface PaymentProvider extends Simulatable { pay(r: { plan: Plan; method: PaymentMethod; amountChf: number }): Promise<{ status: 'paid' } | { status: 'failed'; error: string }> }`
  - `interface ExpertReviewService extends Simulatable { request(r: { topic: 'vertrag' | 'anfechtung' | 'allgemein'; message?: string }): Promise<{ status: 'requested'; answerBy: IsoDate }> }` – demo answerBy = today + 2 working days.
  - `interface ReminderService extends Simulatable { schedule(r: { deadline: IsoDate; email?: string }): Promise<{ remindOn: IsoDate[] }> }` – demo returns `[deadline − 9 days, deadline − 3 days]`.
  - `prices = { vorabcheck: 0, details: 19, expertAddon: 20, begleitung: 49 }` exported from `types.ts`.
  - `services` object in `index.ts`: `{ clock, rentData, contractAnalyzer, payment, expertReview, reminders }`; clock = `FixedClock(process.env.NEXT_PUBLIC_DEMO_TODAY ?? '2026-11-09')` unless `NEXT_PUBLIC_DEMO_TODAY === 'system'`. Comment at top: the only place to swap in real implementations.
- [ ] **Step 1: Failing tests:** demo analyzer `precheck({kind:'sample'})` → counts `{auffaellig:2, pruefen:1, ok:11}`, totalClauses 14, source 'sample'; `analyze({kind:'file', name:'mein.pdf', size:1})` → fileName 'mein.pdf', source 'sample', `isSimulated` true; reminders for deadline `2026-12-01` → `['2026-11-22','2026-11-28']`; expert answerBy for today `2026-11-09` (Monday) → `'2026-11-11'`; `services.clock.today()` → `'2026-11-09'`; every service `isSimulated === true`.
- [ ] **Step 2–4:** Run FAIL → implement → PASS.
- [ ] **Step 5:** Commit `feat(services): swappable service layer with demo implementations`.

### Task 5: Flow state

**Files:**
- Create: `src/state/flow.ts` (pure reducer + persistence), `src/state/flow.test.ts`, `src/state/FlowProvider.tsx` (`'use client'`)

**Interfaces:**
- Consumes: `IsoDate`, `Plan`, `PaymentMethod`, `ContractInput`.
- Produces:
  - `type RentInput = { plz: string; place: string; rooms: number; netRent: number; handover: IsoDate | null }`
  - `type FlowState = { rent: RentInput | null; previousRent: number | null; hardship: boolean | null; contract: { input: ContractInput | null; plan: Plan; method: PaymentMethod; paid: boolean }; challenge: { filing: 'self' | 'begleitung'; reminderSet: boolean } }`
  - `initialFlowState: FlowState` (plan 'details', method 'twint', filing 'self')
  - `type FlowAction = { type: 'setRent'; rent: RentInput } | { type: 'setChallengeFacts'; previousRent: number | null; hardship: boolean | null } | { type: 'setContractInput'; input: ContractInput } | { type: 'setPlan'; plan: Plan } | { type: 'setMethod'; method: PaymentMethod } | { type: 'paid' } | { type: 'setFiling'; filing: 'self' | 'begleitung' } | { type: 'reminderSet' } | { type: 'reset' }`
  - `flowReducer(s: FlowState, a: FlowAction): FlowState`
  - `loadFlow(storage: Pick<Storage,'getItem'> | null): FlowState` (bad JSON / null storage / wrong shape → `initialFlowState`), `saveFlow(storage, s)` (swallows errors). Key `fairrent.flow.v1`.
  - `hasRentInput(s: FlowState): s is FlowState & { rent: RentInput }`
  - `<FlowProvider>` and `useFlow(): { state: FlowState; dispatch: (a: FlowAction) => void; ready: boolean }` – hydrates from `sessionStorage` after mount (`ready` false before, so pages avoid flashing empty states).
- [ ] **Step 1: Failing tests:** reducer for each action; `loadFlow({getItem:()=>'{bad'})` → initial; `loadFlow(null)` → initial; round-trip save/load; `hasRentInput(initialFlowState)` false.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `feat(state): session-persisted flow state`.

### Task 6: UI components (design system)

**Files:**
- Create in `src/components/ui/`: `Button.tsx`, `Chip.tsx`, `Badge.tsx`, `Card.tsx`, `Field.tsx`, `Option.tsx`, `Notice.tsx`, `Stepper.tsx`, `ListRow.tsx`, `FristBanner.tsx`, `Dialog.tsx`, `IconTile.tsx`, `ui.test.tsx`
- Reference: Figma page «Komponenten» as rendered in all PNGs.

**Interfaces:**
- Produces:
  - `Button({ variant: 'primary'|'secondary'|'ghost'|'lime', size?: 'l'|'m', arrow?: boolean, href?: string, ...buttonProps })` – renders `next/link` when `href`, else `<button>`; L = 56 px, M = 48 px; arrow = lucide `ArrowRight` 18 px; pressed state `scale(.98)` 100 ms.
  - `Chip({ selected, children, ...buttonProps })` – `aria-pressed`, 44 px tall, selected = ink fill + check icon.
  - `Badge({ tone: 'ok'|'warn'|'bad'|'info'|'frist', children })` – icon per tone (CheckCircle2, AlertTriangle, XCircle, Info, Clock).
  - `Card({ as?, highlight?: 'warn'|'ink', className, children })`
  - `Field({ label, hint?, error?, ok?, ...inputProps })` – visible `<label>`, `aria-describedby` for hint/error, error in `bad` below field, `aria-invalid`.
  - `Option({ name, value, checked, onChange, title, description, price? })` – native radio inside a styled label (2 px ink border when checked).
  - `Notice({ tone: 'info'|'vertrauen'|'demo'|'erfolg', title?, children })`
  - `Stepper({ step, total, label })` – mono uppercase label + track; `aria-label="Schritt {step} von {total}"`.
  - `ListRow({ icon, title, subtitle?, href?, onClick? })`
  - `FristBanner({ deadline: DeadlineInfo, text, href })` – renders nothing unless `deadline.status === 'running'`; title «Frist läuft: noch {n} Tage»; horizontal ≥ 1024 px, stacked below.
  - `Dialog({ open, onClose, title, children })` – native `<dialog>` with `showModal()`, Escape and backdrop click close, focus returns to opener; centered card 560 px ≥ 1024 px, bottom sheet with grabber below; close button 44 px with `aria-label="Schliessen"`.
  - `IconTile({ icon, tone?: 'surface'|'mark'|'warn', size?: 44|48 })`
- [ ] **Step 1: Failing tests** (`ui.test.tsx`): Field links label/input and shows error with `aria-invalid="true"`; Chip toggles `aria-pressed`; FristBanner renders null for status expired and shows «noch 22 Tage» for running; Dialog has accessible name from title and close button «Schliessen»; Button with `href` renders a link.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `feat(ui): design system components`.

### Task 7: App shell – navigation, tab bar, footer, expert dialog

**Files:**
- Create: `src/components/shell/DesktopNav.tsx`, `src/components/shell/TabBar.tsx`, `src/components/shell/Footer.tsx`, `src/components/shell/ExpertDialog.tsx`, `src/components/shell/nav-items.ts`, `src/components/shell/shell.test.tsx`
- Modify: `src/app/layout.tsx` (wrap with `FlowProvider`, render nav, `<main>`, footer, tab bar; bottom padding for tab bar + safe area)

**Interfaces:**
- Consumes: `services.expertReview`, `Dialog`, `Notice`.
- Produces: `navItems = [{ key:'start', href:'/', label:'Start', icon: Home }, { key:'vergleich', href:'/vergleich', label:'Miete vergleichen', short:'Vergleich', icon: BarChart3 }, { key:'vertrag', href:'/vertrag', label:'Vertrag prüfen', short:'Vertrag', icon: FileText }, { key:'anfechten', href:'/anfechtung', label:'Anfangsmiete anfechten', short:'Anfechten', icon: Gavel }, { key:'hilfe', href:'/hilfe', label:'Mietrecht-Hilfe', short:'Hilfe', icon: CircleHelp }]`; `activeKey(pathname: string): string` (`/naechste-schritte` → 'hilfe'); `useExpertDialog(): { open(topic) }` (context, one dialog instance in layout).
- Desktop nav (≥ 1024 px): translucent bar (paper 86 % + `backdrop-filter: blur(24px)`), logo left (ink rounded square with lime/white bars + «FairRent»), 4 links with `aria-current="page"`, lime dot before «Anfangsmiete anfechten», right «Fachperson fragen» opens ExpertDialog. Mobile top bar: logo + round Fachperson button. Tab bar (< 1024 px): fixed bottom, 5 items, active pill `mark`, `padding-bottom: env(safe-area-inset-bottom)`.
- ExpertDialog: content of `docs/design/dialoge/fachperson.png`; submit calls `services.expertReview.request`, then shows success with `answerBy`; demo hint only if `isSimulated`; when `prefers-reduced-transparency`, solid backgrounds.
- [ ] **Step 1: Failing tests:** `activeKey('/vergleich/ergebnis')==='vergleich'`, `activeKey('/naechste-schritte')==='hilfe'`, `activeKey('/')==='start'`; TabBar renders 5 links with the short labels.
- [ ] **Step 2–4:** FAIL → implement → PASS. Verify `npm run build`.
- [ ] **Step 5:** Commit `feat(shell): navigation, tab bar, footer and expert dialog`.

### Task 8: Start and comparison flow (screens 01–03)

**Files:**
- Create: `src/app/page.tsx` (replace placeholder), `src/app/vergleich/page.tsx`, `src/app/vergleich/ergebnis/page.tsx`, `src/components/rent/RentForm.tsx`, `src/components/rent/RentChart.tsx`, `src/components/rent/MitteDialog.tsx`, `src/components/rent/NettomieteDialog.tsx` (content of `docs/design/dialoge/nettomiete.png`, opened from «Wo finde ich die Nettomiete?»), `src/components/rent/rent-form.ts` (pure validation), `src/components/rent/rent-form.test.ts`, `src/components/EmptyState.tsx`

**Interfaces:**
- Consumes: `compareRent`, `parseChf`, `formatChf`, `ratingLabel`, `computeChallengeDeadline`, `services.rentData`, `services.clock`, `useFlow`, UI components.
- Produces: `validateRentForm(v: { location: string; rooms: string; netRent: string; handover: string }): { ok: true; rent: RentInput } | { ok: false; errors: Partial<Record<'location'|'rooms'|'netRent'|'handover', string>> }` – location must contain a 4-digit Swiss PLZ (`/\b[1-9]\d{3}\b/`), place = rest trimmed or «Zürich» for 80xx; rooms one of 1–5 in 0.5 steps or «5+» (=5.5); handover optional ISO date.
  - `EmptyState({ title, text, href, cta })`.
- Pages follow `01-start`, `02-vergleich-angaben`, `03-vergleich-ergebnis` PNGs (desktop + handy). Start form fields «PLZ oder Ort», «Zimmer», «Nettomiete»; submitting valid data → `/vergleich/ergebnis`, incomplete → `/vergleich` prefilled. Ergebnis: empty state when `!hasRentInput`; «zu wenig Daten für diese Region» when insufficient; FristBanner when handover set and running; chart = SVG with bars, Mitte line + label «Mitte CHF 1'920 / Die Hälfte zahlt weniger», «Deine Miete» marker, Ampel zones, plus visually hidden table of bins; result card values; «Ja/Nein» feedback shows a small thank-you inline (no dialog).
- [ ] **Step 1: Failing tests** (`rent-form.test.ts`): valid demo input → `{plz:'8004', place:'Zürich', rooms:3.5, netRent:2150, handover:'2026-11-01'}`; `location:'Zürich'` (no PLZ) → error «Bitte gib eine PLZ an, z. B. 8004.»; `netRent:'abc'` → error «Bitte gib die Nettomiete in Franken an, z. B. 2'150.»; empty handover → `handover:null`.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Run dev server, check `/`, `/vergleich`, `/vergleich/ergebnis` at 390 px and 1440 px against PNGs; fix visible differences.
- [ ] **Step 6:** Commit `feat: start page and rent comparison flow`.

### Task 9: Contract flow (screens 04–06)

**Files:**
- Create: `src/app/vertrag/page.tsx`, `src/app/vertrag/vorabcheck/page.tsx`, `src/app/vertrag/ergebnis/page.tsx`, `src/components/contract/UploadZone.tsx`, `src/components/contract/ClauseList.tsx`, `src/components/contract/ClauseDetail.tsx`, `src/components/contract/LetterDialog.tsx`, `src/components/contract/checkout.ts`, `src/components/contract/checkout.test.ts`

**Interfaces:**
- Consumes: `validateUpload`, `checkDeposit`, `services.contractAnalyzer`, `services.payment`, `prices`, `useFlow`, `useExpertDialog`.
- Produces: `checkoutTotal(plan: Plan): number` (details 19, details-expert 39); `paymentMethodLabel(m: PaymentMethod): { title: string; description: string }` (copy from 05 PNG).
- Upload: drag & drop + file input (`accept=".pdf,.jpg,.jpeg,.png,.heic"`) + mobile «Vertrag fotografieren» (`capture="environment"`); invalid → inline error; valid → `setContractInput({kind:'file', name, size})` (never the bytes) → `/vertrag/vorabcheck`. «Mit Beispielvertrag testen» → sample.
- Vorabcheck: loading skeleton while `precheck` runs; counts, locked rows; plan options with prices; payment options; summary; pay button → `payment.pay` → on paid dispatch `paid` → `/vertrag/ergebnis`; on failed show error. Notice «Testmodus – es wird nichts belastet» only when `payment.isSimulated`. When `analysis.source==='sample' && input.kind==='file'` show Notice «Beispielergebnis – deine Datei wurde im Testmodus nicht ausgewertet».
- Ergebnis: guarded (not paid → empty state to `/vertrag`); clause list with status, selecting a clause shows detail (desktop side column, mobile detail first then list); §6 detail per PNG with Musterbrief dialog (copy button uses `navigator.clipboard`, print button `window.print()`), «Von Fachperson bestätigen lassen» opens expert dialog with topic 'vertrag'; deletion row shows `formatDateCh(deletesOn)`; «Jetzt löschen» resets contract state and returns to `/vertrag`.
- [ ] **Step 1: Failing tests:** `checkoutTotal('details')===19`, `checkoutTotal('details-expert')===39`; `paymentMethodLabel('invoice').title==='Rechnung'`.
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Visual check at 390/1440 px against `04–06` PNGs and dialog PNGs; upload a `.docx` and a valid PDF manually.
- [ ] **Step 6:** Commit `feat: contract check flow with simulated analysis and payment`.

### Task 10: Next steps and challenge flow (screens 07–10)

**Files:**
- Create: `src/app/naechste-schritte/page.tsx`, `src/app/anfechtung/page.tsx`, `src/app/anfechtung/gesuch/page.tsx`, `src/app/anfechtung/bereit/page.tsx`, `src/components/challenge/ChallengeFacts.tsx`, `src/components/challenge/PetitionPreview.tsx`, `src/app/print.css` (imported in layout; hides chrome, prints only `[data-print]`)

**Interfaces:**
- Consumes: `computeChallengeDeadline`, `assessChallenge`, `buildPetition`, `services.reminders`, `services.clock`, `useFlow`, `useExpertDialog`, `FristBanner`.
- Nächste Schritte: options ordered by urgency; option «Anfangsmiete anfechten» first and highlighted only while deadline running, otherwise listed last with «Frist abgelaufen».
- Anfechtung (Prüfen): if no handover/netRent in state, show inline mini-form (Mietbeginn, Nettomiete, PLZ) instead of empty state; Vormiete field («steht auf dem amtlichen Formular») and hardship yes/no; live `assessChallenge` result as Notice (erfolg/info/demo tone); deadline card with not-started/running/expired texts from spec; «Weiter: Gesuch vorbereiten» enabled only when verdict ≠ 'eher-nicht' and status running.
- Gesuch: `PetitionPreview` renders `buildPetition` inside `data-print`; filing options (self gratis / begleitung 49); «Gesuch als PDF herunterladen» calls `window.print()` then navigates to `/anfechtung/bereit`; Begleitung shows test-mode notice when payment simulated.
- Bereit: steps timeline; «Erinnerung für die Frist setzen» → `reminders.schedule` → shows dates via `formatDateCh`; test-mode hint only if simulated.
- [ ] **Step 1:** No new pure logic; verify existing domain tests still pass: `npx vitest run`.
- [ ] **Step 2:** Implement pages per `07–10` PNGs.
- [ ] **Step 3:** Manual checks: demo flow shows «noch 22 Tage»; set handover `2026-10-01` → no banner, Anfechtung says Frist abgelaufen; previous rent 2000 → «eher kein Grund»; print preview shows only the petition.
- [ ] **Step 4:** Commit `feat: next steps and challenge flow with petition print`.

### Task 11: Mietrecht-Hilfe (screen 11) and articles

**Files:**
- Create: `src/content/articles.ts`, `src/content/articles.test.ts`, `src/app/hilfe/page.tsx`, `src/app/hilfe/[thema]/page.tsx` (`generateStaticParams`), `src/app/not-found.tsx`

**Interfaces:**
- Produces: `type Article = { slug: string; title: string; teaser: string; icon: LucideIcon; status: 'live' | 'bald'; sections: { heading: string; text: string }[]; law: { article: string; text: string }[]; cta?: { label: string; href: string } }`; `articles: Article[]` with live `anfangsmiete` (cta → `/anfechtung`) and `depot` (Art. 257e OR), `bald` for nebenkosten, maengel, kuendigung, auszug; `getArticle(slug): Article | undefined`.
- Hilfe page per `11` PNG: topic grid (bald → card shows «Folgt bald», not a link), FAQ rows linking to live articles, expert section. No search field (not built in Etappe 1).
- Article page: sections, law boxes, CTA, «Keine Rechtsberatung» notice; unknown slug → `notFound()`.
- [ ] **Step 1: Failing tests:** every slug unique; live articles have ≥ 2 sections and ≥ 1 law entry; `getArticle('anfangsmiete')?.cta?.href==='/anfechtung'`; no text contains «ß».
- [ ] **Step 2–4:** FAIL → implement → PASS.
- [ ] **Step 5:** Commit `feat: Mietrecht-Hilfe with articles`.

### Task 12: Quality pass – accessibility, security, polish

**Files:** fixes across `src/` as found; create `README.md` (German: what it is, `npm install`, `npm run dev`, `npm test`, how to swap a service in `src/services/index.ts`, env `NEXT_PUBLIC_DEMO_TODAY`).

- [ ] **Step 1:** `npm run lint`, `npx tsc --noEmit`, `npx vitest run`, `npm run build` all green.
- [ ] **Step 2:** Accessibility pass on every route at 390 and 1440 px: keyboard-only walk through all three flows, focus visible, dialogs trap and return focus, contrast ≥ 4.5:1, tap targets ≥ 44 px, headings in order, chart has text alternative.
- [ ] **Step 3:** Security pass: response headers present (`curl -I http://localhost:3000`), no `dangerouslySetInnerHTML`, no secrets or `NEXT_PUBLIC_*` keys besides `NEXT_PUBLIC_DEMO_TODAY`, uploaded file bytes never stored or sent (grep for `FileReader`, `fetch(`).
- [ ] **Step 4:** Grep copy for «ß» and «Nicht im Prototyp» → none.
- [ ] **Step 5:** Commit `chore: accessibility and security pass, README`.
