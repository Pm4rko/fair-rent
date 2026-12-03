# Kantonskarte, Footer, Konto Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Footer with legal pages, a rent comparison against official BFS canton averages on an interactive Swiss canton map, and optional accounts with saved progress, reminders opt-in and anonymous rent sharing.

**Architecture:** BFS table and swisstopo outlines are turned into committed JSON by build scripts; the comparison is a pure domain function; the map is a React SVG. Accounts use Better Auth on a libSQL/SQLite database through Drizzle; a new `Mailer` service follows the existing simulated-service pattern. All server code lives under `src/server/` and route handlers/server actions.

**Tech Stack:** Next 16.4 (App Router), React 19.3, Tailwind 4.3, motion 12, better-auth 1.7, drizzle-orm 0.45 + drizzle-kit 0.31, @libsql/client 0.18, mapshaper 0.8 (dev), read-excel-file 9 (dev), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-03-fairrent-kantonskarte-konto-footer-design.md`

## Global Constraints

- Read the matching guide in `node_modules/next/dist/docs/` before Next-specific code (auth: `01-app/02-guides/authentication.md`, `data-security.md`).
- Rating thresholds unchanged: ratio ≤ 0.10 → `ueblich`, ≤ 0.25 → `eher-hoch`, else `deutlich-hoeher` (ratio = (rent − average) / average).
- Half rooms: x.5 → mean of class x and x+1; 5.5 («5+») → mean of class 5 and «6+»; rooms 1 → class 1.
- Suppressed BFS value (`X`) → no colour, «zu wenig Daten»; value in `( )` → flag `uncertain`.
- Source lines verbatim: «Mietpreise: BFS, Strukturerhebung 2024» and «Kantonsgrenzen: © swisstopo».
- Honesty note verbatim under the map: «Vergleich mit dem Durchschnitt aller bestehenden Mietverhältnisse inkl. Genossenschaften (BFS 2024). Neue Mietverträge liegen meist darüber.»
- Account is optional: no route of the existing flows may require login.
- Never store contract file contents; rent contributions carry no user reference.
- Community values shown only when n ≥ 10 per canton and room class.
- Passwords ≥ 10 characters; auth errors never reveal whether an email exists.
- Secrets only via env: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `DATABASE_URL` (default `file:data/fairrent.db`).
- Design system: tokens, `btn-step`, `lift`, `link-draw`/`.ld`, `word-draw`, `tap`, `nudge` from `globals.css`; no new colours.
- Every task ends with `npm test && npm run typecheck && npm run lint && npm run build` green; commits end with the session attribution lines; push to `claude/fairrent-brand-redesign`.

## Review Focus

1. A browser holding an old saved flow (`fairrent.flow.v1` with `plz`/`place`, no `canton`) must load it without reset or crash. (Test in Task 5.)
2. A canton whose value is suppressed for the chosen rooms (e.g. Appenzell I.Rh., 1 Zimmer) must render grey, be described as «zu wenig Daten», and give no rating when selected. (Tests in Tasks 4 and 6.)
3. Room bounds 1, 5 and «5+» (5.5) must map to the right BFS classes. (Test in Task 2.)
4. Wrong password and unknown email must show the same message. (Test in Task 9.)
5. Deleting an account removes user, sessions, snapshot and opt-ins but leaves anonymous contributions. (Test in Task 11.)

---

## Part 1 · Footer

### Task 1: Footer columns and legal pages

**Files:**
- Modify: `src/components/shell/Footer.tsx`
- Create: `src/app/datenschutz/page.tsx`, `src/app/nutzungsbedingungen/page.tsx`, `src/app/cookies/page.tsx`, `src/components/LegalPage.tsx`
- Test: `src/components/shell/shell.test.tsx`

**Interfaces:**
- Produces: `LegalPage({ title, updated, children })` (frame + h1 + draft notice «Entwurf – vor dem Livegang von einer Fachperson prüfen lassen» + `max-w-[68ch]` body).
- Footer columns (headings `h2`, lists `ul`): «FairRent» (Miete vergleichen `/vergleich`, Vertrag prüfen `/vertrag`, Anfangsmiete anfechten `/anfechtung`), «Unterstützung» (Wichtig zu wissen `/hilfe`, Fachperson fragen = button opening `useExpertDialog().open()`), «Rechtliches» (Nutzungsbedingungen, Datenschutzerklärung, Cookie-Einstellungen). «Miete teilen» is added in Task 12. Bottom row: logo tile, disclaimer, «© 2026 FairRent · Schulprojekt M245», source line «Mietpreise: BFS, Strukturerhebung 2024 · Kantonsgrenzen: © swisstopo».
- Footer becomes a client component (button needs the dialog context); it already renders inside `ExpertDialogProvider`.

- [ ] **Step 1: Write failing test**

```tsx
describe("Footer", () => {
  it("lists the three columns and the legal links", () => {
    render(<ExpertDialogProvider><Footer /></ExpertDialogProvider>);
    for (const h of ["FairRent", "Unterstützung", "Rechtliches"]) expect(screen.getByRole("heading", { name: h })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Datenschutzerklärung" })).toHaveAttribute("href", "/datenschutz");
    expect(screen.getByRole("link", { name: "Nutzungsbedingungen" })).toHaveAttribute("href", "/nutzungsbedingungen");
    expect(screen.getByRole("link", { name: "Cookie-Einstellungen" })).toHaveAttribute("href", "/cookies");
    expect(screen.getByRole("button", { name: "Fachperson fragen" })).toBeInTheDocument();
    expect(screen.getByText(/Kantonsgrenzen: © swisstopo/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2:** `npx vitest run src/components/shell` — FAIL.
- [ ] **Step 3:** Implement Footer and the three pages (each wrapped in `PageTransition`). Datenschutz covers: Verantwortliche Stelle (placeholder field «[Name und Adresse der verantwortlichen Stelle]»), data without account (browser only, sessionStorage), data with account (email, password hash, saved progress, reminder dates), anonymous rent sharing, storage location (`DATABASE_URL` host, EU/CH), retention (until deletion; sessions 30 days), rights (Auskunft, Berichtigung, Löschung im Konto), no tracking. Cookies page: only the session cookie `better-auth.session_token` after login, HttpOnly, no consent needed; no switches.
- [ ] **Step 4:** Tests and build green; visual check of footer at 390 and 1440.
- [ ] **Step 5:** Commit `feat(footer): link columns and legal pages`.

---

## Part 2 · Kantonskarte

### Task 2: BFS rent table as data

**Files:**
- Create: `data/raw/bfs-T09.03.03.01-mietpreis-zimmer-kanton.xlsx` (download from `https://dam-api.bfs.admin.ch/hub/api/dam/assets/36398431/master`), `data/raw/README.md` (source, asset id, download date, licence «OGD, Quellenangabe Pflicht»), `scripts/data/build-rent-table.mjs`, `src/data/bfs-rents-2024.json`, `src/domain/rent/cantons.ts`, `src/domain/rent/bfs.ts`
- Test: `src/domain/rent/bfs.test.ts`
- Modify: `package.json` (devDependency `read-excel-file`, script `"data:rents": "node scripts/data/build-rent-table.mjs"`)

**Interfaces:**
- Produces `cantons.ts`: `export const CANTONS = [{ code: "ZH", name: "Zürich" }, … 26 in BFS order]` and `type CantonCode = (typeof CANTONS)[number]["code"]`, `isCantonCode(s: string): s is CantonCode`.
- Produces JSON shape: `{ year: 2024, classes: ["1","2","3","4","5","6+"], cantons: Record<CantonCode, Record<"1"|"2"|"3"|"4"|"5"|"6+", { avg: number; ci: number; uncertain: boolean } | null>> }` (null = suppressed `X`).
- Produces `bfs.ts`: `averageRent(canton: CantonCode, rooms: number): { avg: number; ci: number; uncertain: boolean } | null` applying the half-room rule; null if any needed class is null.

- [ ] **Step 1: Write failing tests**

```ts
it("returns the published value for whole rooms", () => expect(averageRent("ZH", 3)?.avg).toBe(1732));
it("averages neighbouring classes for half rooms", () => expect(averageRent("ZH", 3.5)?.avg).toBe(Math.round((1732 + 2016) / 2)));
it("maps 5+ to the mean of 5 and 6+", () => expect(averageRent("ZH", 5.5)?.avg).toBe(Math.round((2446 + 3236) / 2)));
it("uses class 1 for one room", () => expect(averageRent("BE", 1)?.avg).toBe(805));
it("returns null when a needed class is suppressed", () => expect(averageRent("AI", 1)).toBeNull());
it("has all 26 cantons", () => expect(Object.keys(data.cantons)).toHaveLength(26));
```

- [ ] **Step 2:** Run — FAIL. **Step 3:** Write the script (reads sheet «2024», maps German canton names to codes, `X` → null, values in `( )` → `uncertain: true`), run it, implement `bfs.ts` (`ci` of a mean = mean of the two `ci`). **Step 4:** PASS. **Step 5:** Commit `feat(data): BFS 2024 rent by canton and rooms`.

### Task 3: Canton outlines as data

**Files:**
- Create: `scripts/data/build-canton-map.mjs`, `src/data/cantons-map.json`, `data/raw/README.md` (append swisstopo source, release, licence)
- Test: `src/domain/rent/canton-map.test.ts`
- Modify: `package.json` (devDependency `mapshaper`, script `"data:map"`)

**Interfaces:**
- Produces JSON: `{ viewBox: "0 0 W H", cantons: Array<{ code: CantonCode; d: string; label: [number, number] }> }`, coordinates in LV95 projected to a 1000-wide viewBox, simplified (target ≤ 70 KB file).

- [ ] **Step 1: Write failing test** — 26 unique codes equal to `CANTONS` codes; every `d` starts with `M` and length > 50; file size < 70 000 bytes; label inside viewBox.
- [ ] **Step 2:** FAIL. **Step 3:** Script: fetch latest item from `https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo.swissboundaries3d/items`, download its `.shp.zip`, take the canton layer (`*_TLM_KANTONSGEBIET`), dissolve by canton number, map number → code via BFS canton numbers 1–26, `mapshaper -simplify 1.5% keep-shapes -proj` to SVG paths, label = `inlabel` point. Write raw downloads to a git-ignored `data/cache/`. **Step 4:** PASS. **Step 5:** Commit `feat(data): simplified canton outlines from swisstopo`.

### Task 4: Comparison against canton averages

**Files:**
- Modify: `src/domain/rent/compare.ts` (keep `Rating`, `ratingLabel`; remove listing-based `compareRent`)
- Delete: `src/domain/rent/demo-listings.ts`, `src/domain/rent/demo-listings.test.ts`
- Test: `src/domain/rent/compare.test.ts` (rewrite)

**Interfaces:**
- Consumes: `averageRent` (Task 2).
- Produces: `type CantonComparison = { canton: CantonCode; avg: number | null; ci: number | null; uncertain: boolean; diffChf: number | null; diffPct: number | null; rating: Rating | null }`; `compareToCanton(netRent: number, rooms: number, canton: CantonCode): CantonComparison`; `compareAllCantons(netRent: number, rooms: number): CantonComparison[]` (BFS order).

- [ ] **Step 1: Write failing tests** — ZH, 3.5 rooms, 2150: `diffChf === 2150 - 1874`, rating `eher-hoch` (ratio 0.147); rent below average → `ueblich`; ratio exactly 0.10 → `ueblich`, 0.25 → `eher-hoch`; suppressed (AI, 1 room) → all numeric fields null, `rating === null`; `compareAllCantons` length 26.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat(domain): compare rent with canton averages`.

### Task 5: Rent input without PLZ

**Files:**
- Modify: `src/state/flow.ts`, `src/components/rent/rent-form.ts`, `src/components/rent/RentForm.tsx`, `src/components/challenge/ChallengeFacts.tsx`, `src/components/challenge/PetitionPreview.tsx`, `src/domain/challenge/petition.ts`, `src/app/anfechtung/gesuch/page.tsx`, `src/app/naechste-schritte/page.tsx`
- Test: `src/state/flow.test.ts`, `src/components/rent/rent-form.test.ts`, `src/domain/challenge/petition.test.ts`

**Interfaces:**
- Produces: `RentInput = { rooms: number; netRent: number; handover: IsoDate | null; canton: CantonCode | null; plz: string | null; place: string | null }`; flow action `{ type: "setCanton"; canton: CantonCode }`; `hasAddress(r: RentInput): r is RentInput & { plz: string; place: string }`; `isZurich(r: RentInput): boolean` (canton `ZH` or plz starting `80`).
- `validateRentForm(v, { petition })`: compare mode validates rooms, netRent, handover only (location ignored); petition mode additionally requires PLZ + Ort and a canton (`RentFormValues` gains `canton: string`, select of 26 cantons, preselected from `rent.canton`).
- Loader accepts old shape (`plz` string, no `canton`) and new shape; missing `canton` → null; missing `plz`/`place` → null.
- Prefill hash keys: `zimmer`, `miete` only.

- [ ] **Step 1: Write failing tests**

```ts
it("loads a v1 flow saved before cantons existed", () => {
  const old = { ...initialFlowState, rent: { plz: "8004", place: "Zürich", rooms: 3.5, netRent: 2150, handover: null } };
  expect(loadFlow(store(JSON.stringify(old))).rent).toEqual({ ...old.rent, canton: null });
});
it("accepts a comparison without location", () => {
  const r = validateRentForm({ location: "", rooms: "3.5", netRent: "2150", handover: "", canton: "" });
  expect(r.ok && r.rent).toMatchObject({ rooms: 3.5, netRent: 2150, plz: null, canton: null });
});
it("requires PLZ, Ort and canton for the petition", () => {
  const r = validateRentForm({ location: "", rooms: "3.5", netRent: "2150", handover: "2026-11-01", canton: "" }, { petition: true });
  expect(!r.ok && Object.keys(r.errors).sort()).toEqual(["canton", "location"]);
});
```

- [ ] **Step 2:** FAIL. **Step 3:** Implement; QuickRentForm = Zimmer (chips) + Nettomiete; RentForm drops the location field; challenge pages show the mini-form when `!hasAddress(rent)`; replace `plz.startsWith("80")` checks with `isZurich`; Beratung heading uses canton name. **Step 4:** full suite PASS (update existing tests that built `RentInput` with plz). **Step 5:** Commit `feat(flow): rent input by rooms and canton, address only for the petition`.

### Task 6: Canton map component

**Files:**
- Create: `src/components/rent/CantonMap.tsx`, `src/components/rent/CantonList.tsx`, `src/components/rent/canton-colors.ts`
- Test: `src/components/rent/canton-map.test.tsx`

**Interfaces:**
- Consumes: `compareAllCantons` (Task 4), `cantons-map.json` (Task 3), `CANTONS`.
- Produces: `CantonMap({ comparisons: CantonComparison[]; selected: CantonCode | null; onSelect(c: CantonCode): void; community?: Partial<Record<CantonCode, { median: number; n: number }>> })`; `CantonList` same props (sortable by name or difference; rows are buttons with `aria-pressed`); `fillFor(rating: Rating | null): string` → `ueblich` `var(--green)` at 55 %, `eher-hoch` `var(--amber)`, `deutlich-hoeher` `var(--bad)` at 70 %, null → hatched pattern `url(#nodata)`.
- Each canton path: `role="button"`, `tabIndex={0}`, `aria-label` like «Zürich: Durchschnitt CHF 1'874, deine Miete +15 %, eher hoch» or «Appenzell I.Rh.: zu wenig Daten»; `aria-pressed` for selection; Enter/Space selects; hover/focus shows tooltip (desktop) and the info card below the map (touch, `pointerType === "touch"`).
- Legend: three swatches with labels + «zu wenig Daten».

- [ ] **Step 1: Write failing tests** — renders 26 buttons; ZH label contains «+15 %» for 3.5 rooms / 2150; AI at 1 room labelled «zu wenig Daten» and uses `url(#nodata)`; pressing Enter on ZH calls `onSelect("ZH")`; list sort by difference puts the most expensive canton for the user (largest negative diff) last.
- [ ] **Step 2:** FAIL. **Step 3:** Implement (React SVG, no map library; tooltip `position: fixed` near pointer, clamped to viewport; reduced motion: no transitions on fill). **Step 4:** PASS. **Step 5:** Commit `feat(map): interactive canton map and list`.

### Task 7: Result page with map

**Files:**
- Modify: `src/app/vergleich/ergebnis/page.tsx`, `src/components/rent/MitteDialog.tsx` (explains BFS source, half-room rule, honesty note), `src/services/types.ts`, `src/services/rent-data.ts`, `src/services/index.ts`
- Delete: `src/components/rent/RentChart.tsx`, `src/components/rent/chart-layout.ts`, `src/components/rent/chart-layout.test.ts`
- Test: `src/test/vergleich-result.test.tsx`

**Interfaces:**
- `RentDataSource` becomes `{ isSimulated: false; compare(netRent: number, rooms: number): CantonComparison[]; describe(): string }` (`BfsRentData`, `describe()` → «BFS, Strukturerhebung 2024»).
- Page: heading «So liegt deine Miete in der Schweiz» (no canton) / rating headline for the selected canton; map + list; honesty note; on selection: `HouseCompare` (median = canton avg), difference rows, FristBanner, «Nächste Schritte ansehen» (magnetic). Selection dispatches `setCanton`.

- [ ] **Step 1: Write failing test** — render page with flow `{ rooms: 3.5, netRent: 2150, canton: null }`: map present, no personal result; click ZH button → personal result shows «CHF 1'874» and «Eher hoch».
- [ ] **Step 2:** FAIL. **Step 3:** Implement, delete histogram files. **Step 4:** PASS + Playwright screenshots 390/1440, hover and tap checks. **Step 5:** Commit `feat(vergleich): result on the canton map`.

### Task 8: Challenge flow asks for the address

**Files:** `src/components/challenge/ChallengeFacts.tsx`, `src/app/anfechtung/gesuch/page.tsx`, `src/app/anfechtung/bereit/page.tsx`; Test: `src/test/challenge-address.test.tsx`

- [ ] **Step 1: Failing test** — with rent lacking plz, `/anfechtung` shows the mini-form with «PLZ und Ort» and «Kanton» (preselected «Zürich» when `canton: "ZH"`); after saving, the Gesuch preview contains «8004 Zürich».
- [ ] **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat(anfechtung): ask for the flat's address where the petition needs it`.

---

## Part 3 · Konto und «Miete teilen»

### Task 9: Database, Better Auth, Mailer

**Files:**
- Create: `src/server/db.ts`, `src/server/schema.ts`, `src/server/auth.ts`, `src/app/api/auth/[...all]/route.ts`, `src/lib/auth-client.ts`, `src/services/mailer.ts`, `drizzle.config.ts`, `drizzle/` (generated migrations), `.env.example`
- Modify: `package.json` (deps `better-auth`, `drizzle-orm`, `@libsql/client`; dev `drizzle-kit`; scripts `db:generate`, `db:migrate`), `.gitignore` (`data/*.db`, `data/cache/`), `src/services/types.ts`, `src/services/index.ts`
- Test: `src/server/auth.test.ts` (`// @vitest-environment node`, temp DB file per run)

**Interfaces:**
- `db` (Drizzle on libSQL, `DATABASE_URL` default `file:data/fairrent.db`); `schema.ts`: Better Auth tables (generated via `npx @better-auth/cli generate`) + `flowSnapshot(userId pk fk cascade, json text, updatedAt)`, `reminderOptIn(userId fk cascade, deadline text, createdAt)`, `rentContribution(id, canton, rooms real, netRent int, leaseStartYear int, createdMonth text)`; `user.rentSharedYear int null`.
- `auth = betterAuth({ database: drizzleAdapter(db, { provider: "sqlite", schema }), emailAndPassword: { enabled: true, minPasswordLength: 10, requireEmailVerification: !mailer.isSimulated, sendResetPassword }, emailVerification: { sendVerificationEmail }, rateLimit: { enabled: true }, plugins: [nextCookies()] })`.
- `Mailer { isSimulated; send(m: { to: string; subject: string; text: string; link?: string }): Promise<void> }`; `DemoMailer` keeps the last message per address in memory (`lastFor(email)`) for the test-mode screen.
- `authClient = createAuthClient()`.

- [ ] **Step 1: Failing tests** — sign up `a@example.test`/`langes-passwort-1` succeeds; sign in with the wrong password and with an unknown email return the same error code; password `kurz` rejected.
- [ ] **Step 2–4:** FAIL → implement (read `node_modules/next/dist/docs/01-app/02-guides/authentication.md` first; migrations applied in test setup) → PASS. **Step 5:** Commit `feat(auth): Better Auth on libSQL with a simulated mailer`.

### Task 10: Sign-up, sign-in, account menu

**Files:** Create `src/app/anmelden/page.tsx`, `src/app/registrieren/page.tsx`, `src/app/passwort-vergessen/page.tsx`, `src/app/passwort-neu/page.tsx`, `src/components/account/AuthForm.tsx`, `src/components/account/AccountButton.tsx`; Modify `src/components/shell/DesktopNav.tsx` (on phones the account is an icon button next to «Fachperson»; the tab bar stays unchanged). Test: `src/components/account/auth-form.test.tsx`

- Header: «Anmelden» (secondary, m) when signed out; «Mein FairRent» when signed in. Phone: icon button with label.
- Forms: Field components, inline errors, generic message «E-Mail oder Passwort stimmt nicht.», password field with show/hide toggle, `autocomplete` attributes, redirect back via `?zurueck=` (same-origin paths only).
- Test-mode notice on sign-up/reset pages shows the link from `DemoMailer`.

- [ ] Steps: failing test (form shows the generic message on 401; rejects `zurueck=https://evil.example`) → implement → PASS → commit `feat(account): sign-up, sign-in and account entry in the header`.

### Task 11: «Mein FairRent», saved progress, reminders, delete

**Files:** Create `src/app/konto/page.tsx`, `src/app/konto/actions.ts` (server actions), `src/state/sync.ts`; Modify `src/state/FlowProvider.tsx`, `src/app/anfechtung/bereit/page.tsx` (reminder opt-in when signed in). Test: `src/server/account.test.ts` (node env).

**Interfaces:**
- Server actions (session required, else `{ error: "unauthenticated" }`): `saveFlowSnapshot(json: string)` (validates with the same loader as `loadFlow`), `loadFlowSnapshot(): FlowState | null`, `setReminder(deadline: IsoDate)`, `deleteAccount()` (deletes user → cascades snapshot, opt-ins, sessions).
- `FlowProvider`: when a session exists, load the snapshot once (server wins only if the local flow is initial), then save debounced 800 ms on change.
- `/konto`: saved comparison summary with link back to the result, appeal status, reminder date, «Miete teilen» status, «Abmelden», «Konto löschen» (Dialog with typed confirmation «LÖSCHEN»).

- [ ] Steps: failing tests (snapshot round trip; delete removes user rows and snapshot but `rentContribution` count unchanged) → implement → PASS → commit `feat(account): saved progress, reminder opt-in, account deletion`.

### Task 12: «Miete teilen» and community values

**Files:** Create `src/app/miete-teilen/page.tsx`, `src/app/miete-teilen/actions.ts`, `src/app/api/community/route.ts`, `src/server/community.ts`; Modify `src/components/shell/Footer.tsx` (add «Miete teilen» to Unterstützung), `src/app/vergleich/ergebnis/page.tsx` (pass `community` to the map). Test: `src/server/community.test.ts` (node env).

**Interfaces:**
- `shareRent(input: { canton: CantonCode; rooms: number; netRent: number; leaseStartYear: number })` → `{ ok: true } | { error: "unauthenticated" | "already-shared" | "invalid" }`; one per user per calendar year (`user.rentSharedYear`); stored row has no user id; `createdMonth` = `YYYY-MM`.
- `communityMedians(rooms: number): Partial<Record<CantonCode, { median: number; n: number }>>` — only groups with n ≥ 10; same half-room class mapping as Task 2 (exact rooms match).
- `GET /api/community?rooms=3.5` → that object, `Cache-Control: public, max-age=300`.

- [ ] Steps: failing tests (second share in the same year → `already-shared`; 9 contributions → canton absent, 10 → median present; stored row has no user column) → implement page (explains purpose and anonymity, form prefilled from the flow, sign-in prompt when signed out) → PASS → commit `feat(community): anonymous rent sharing with a minimum group size`.

### Task 13: Docs, preview mode, whole-app verification

**Files:** `README.md` (setup: `.env`, `npm run db:migrate`, data scripts, env vars, what is simulated), `src/lib/preview.ts` (`IS_PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1"`: account UI shows «In der Vorschau nicht verfügbar – lokal mit npm run dev testen»).

- [ ] Steps: full suite, typecheck, lint, build; Playwright at 320/390/1440 for start, vergleich, ergebnis (hover, tap, keyboard select), anfechtung address form, anmelden/registrieren, konto, miete-teilen, footer; reduced motion; contrast of the map fills against white borders; commit `docs: setup for accounts and data; preview mode` and push.
