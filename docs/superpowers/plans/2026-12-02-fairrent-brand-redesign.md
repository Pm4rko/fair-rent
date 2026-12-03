# FairRent Marken-Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebrand the FairRent web app with the new logo and palette, remove template/AI-look patterns, and add spring-based, interruptible motion plus clearer step guidance.

**Architecture:** Token swap in `globals.css` drives the recolour; shared UI components are restyled in place (same props where possible). A small motion layer (`src/components/motion/`) wraps the `motion` library (LazyMotion + `domAnimation`) and exposes pure, testable geometry helpers. Route-level slides use React 19.3 `<ViewTransition>` with Next 16 `Link`/`router.push` `transitionTypes`.

**Tech Stack:** Next 16.4 (App Router), React 19.3, Tailwind 4.3, `motion` 12.x, Vitest + Testing Library, Playwright (screenshots only).

**Spec:** `docs/superpowers/specs/2026-12-02-fairrent-brand-redesign-design.md`

## Global Constraints

- Before writing Next-specific code, read the matching guide in `node_modules/next/dist/docs/` (AGENTS.md). View transitions: `01-app/02-guides/view-transitions.md`; Link: `01-app/03-api-reference/02-components/link.md`.
- No changes to `src/domain/**`, `src/services/**`, legal copy, routes, or `next.config.ts` (CSP stays).
- Palette exactly: bg `#F7F4EC`, paper `#FFFDF8`, surface `#EFEADF`, line `#E4DECF`, line-strong `#CBC3AF`, ink `#0C2E28`, ink-2 `#34504A`, muted `#5B6B65`, forest `#0A3F36`, green `#0E7C66`, green-soft `#DCEEE7`, amber `#F2A922`, amber-soft `#FCEFCF`, warn `#8A5300`, bad `#B0261C`, bad-soft `#FAE5E2`.
- Amber is never text colour. Body/placeholder text ≥4.5:1, large text ≥3:1.
- Removed everywhere: tokens `mark`, `mark-soft`, `petrol`, `petrol-soft`; classes `t-label-mono`, `t-number-mono`, `font-mono`; Geist Mono font; one-sided bars on rounded boxes; eyebrow/kicker labels above headings.
- Springs: default `{ type: "spring", bounce: 0, duration: 0.35 }`; bounce only after a momentum gesture (none planned).
- Reduced motion: no translate/scale/magnet/spring; only opacity fades ≤200 ms; nothing stays hidden.
- Magnetic effect only when `(hover: hover) and (pointer: fine)` matches and reduced motion is off; max offset 6 px, label 1.5×.
- Breakpoints checked: 320 (no horizontal scroll), 390, 768, 1024, 1440.
- `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` green at the end of every task.
- Commits end with the session attribution lines; push to `claude/fairrent-brand-redesign` only.

## Review Focus

1. **Reduced motion on:** houses, chart bars, steps and hero mark render in their final state immediately; no element stuck at opacity 0. (Tests in Tasks 3 and 8.)
2. **Touch device (coarse pointer):** tapping a primary button must not leave it displaced by the magnet. (Test in Task 3.)
3. **Rent equal to, below, or far above the median (e.g. 900 vs 1920, 5000 vs 1920):** houses stay inside their frame, equal rent overlaps fully. (Tests in Task 8.)
4. **Browser without View Transitions support:** navigation still works without errors; content is never invisible. (Verification in Task 7.)
5. **Printing the Gesuch (`/anfechtung/bereit`):** print output has no app chrome, no leftover transforms, readable black text. (Verification in Task 10.)

---

### Task 1: Brand tokens, type and browser surfaces

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx` (drop `Geist_Mono`, keep `Schibsted_Grotesk`; add `themeColor` viewport export `#F7F4EC`)
- Modify: every file listed by `grep -rln "petrol\|mark-soft\|bg-mark\|text-mark\|t-label-mono\|t-number-mono\|font-mono" src` (mechanical replacements below)
- Modify: `src/app/print.css` only if it references removed tokens

**Interfaces:**
- Produces Tailwind colour utilities: `bg|text|border|ring-{bg,paper,surface,line,line-strong,ink,ink-2,muted,forest,green,green-soft,amber,amber-soft,ok,ok-soft,warn,warn-soft,bad,bad-soft}`. `ok` = `green`, `ok-soft` = `green-soft`, `warn-soft` = `amber-soft` (aliases so status code keeps reading semantically).
- Produces type utility `.t-num` = `font-variant-numeric: tabular-nums; font-feature-settings: "tnum"` (replaces `t-number-mono`, same size 15/20 weight 500 when used standalone as `.t-num-m`).
- Produces `.t-meta` (14/20, weight 600, `ink-2`, normal case, no tracking) replacing `t-label-mono` where a small label is genuinely needed (clause paragraph, document name) — never above a heading.

- [ ] **Step 1:** Replace `:root` tokens and `@theme inline` mapping with the Global Constraints palette; delete `--font-mono`, `mark*`, `petrol*`. Add `--radius-*` unchanged. Add `h1,h2,h3 { text-wrap: balance }`, `::selection { background: var(--green-soft); color: var(--ink) }`, `html { caret-color: var(--green); accent-color: var(--green) }`, `a { text-underline-offset: 3px }`, `:focus-visible { outline-color: var(--green) }`. `.glass` background becomes `rgb(247 244 236 / 0.82)`.
- [ ] **Step 2:** Mechanical mapping in components/pages: `petrol` → `green`, `petrol-soft` → `green-soft`, `bg-mark` (highlight/selection) → `bg-amber` for the hero «fair?», `bg-amber-soft` for the Nettomiete highlight row in `vergleich/page.tsx`, `bg-green-soft` for selection states (tab pill, selected clause, upload hover), `mark-soft` → `green-soft`; `t-number-mono` → `t-num-m`; `t-label-mono` → `t-meta` (and delete the element entirely where it is an eyebrow above a heading: Stepper text is handled in Task 5, PetitionPreview header line stays as `t-meta`); `font-mono` → `t-num`.
- [ ] **Step 3: Verify no removed token remains**

Run: `grep -rn "petrol\|mark-soft\|bg-mark\|text-mark\|ring-mark\|t-label-mono\|t-number-mono\|font-mono\|geist" src`
Expected: no output.

- [ ] **Step 4: Verify contrast of text tokens**

Run a node one-off computing WCAG ratio for ink, ink-2, muted on bg, paper and surface; warn on amber-soft; green on bg; white on forest and green.
Expected: every pair ≥ 4.5. If `muted` on `surface` fails, darken `muted` until it passes and note the final hex in the commit message.

- [ ] **Step 5:** `npm test && npm run typecheck && npm run lint && npm run build` — all pass.
- [ ] **Step 6:** Commit `feat(brand): logo palette tokens, tabular sans numbers, themed browser surfaces`.

### Task 2: Logo, favicon, app icon

**Files:**
- Create: `public/brand/fairrent-logo-mit-name.svg`, `public/brand/fairrent-zeichen.svg`, `public/brand/fairrent-zeichen-transparent.svg` (copied verbatim from the uploads in `/root/.claude/uploads/3047d8e5-ad19-530a-a91a-db7d1f325da2/`)
- Create: `src/app/icon.svg` (= `fairrent-zeichen.svg`), `src/app/apple-icon.png` (180×180, rendered from `icon.svg` with Playwright, cream ground, no rounding — iOS rounds itself)
- Delete: `src/app/favicon.ico`
- Create: `src/components/shell/BrandMark.tsx`
- Modify: `src/components/shell/Logo.tsx`
- Test: `src/components/shell/shell.test.tsx`

**Interfaces:**
- Produces `BrandMark({ size?: number; animate?: boolean; className?: string })`: the two-house mark as inline SVG (paths/clip from `fairrent-zeichen-transparent.svg`, viewBox `30 55 196 154`, colours via `var(--green)`, `var(--amber)`, `var(--forest)`, windows `var(--bg)`). `useId()` for `clipPath`/`path` ids so several marks can coexist. `aria-hidden`. When `animate` is true it plays the hero assembly from Task 3's `springs.enter` (amber house starts at `x: +40`, opacity 0, slides to 0; overlap fades in 0.15 s later). With reduced motion it renders final state.
- Produces `Logo()`: `<Link href="/" aria-label="FairRent – Startseite">` containing `BrandMark size={30}` + wordmark (paths from `fairrent-logo-mit-name.svg`'s second `<g>`, fill `var(--forest)`, height 20 px desktop / 18 px phone).

- [ ] **Step 1: Write failing test**

```tsx
describe("Logo", () => {
  it("links home with an accessible name and renders two marks without id clashes", () => {
    render(<><Logo /><BrandMark /></>);
    expect(screen.getByRole("link", { name: "FairRent – Startseite" })).toHaveAttribute("href", "/");
    const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
```

- [ ] **Step 2:** Run `npx vitest run src/components/shell/shell.test.tsx` — FAIL (BrandMark missing / name differs).
- [ ] **Step 3:** Implement `BrandMark` (static part; the `animate` branch is wired in Task 3) and `Logo`; add assets, icon files, delete `favicon.ico`.
- [ ] **Step 4:** Run the test — PASS. `npm run build` and `curl -sI localhost:<port>/icon.svg` returns 200 on a `next start`.
- [ ] **Step 5:** Commit `feat(brand): real logo, favicon and apple icon`.

### Task 3: Motion foundation and magnetic buttons

**Files:**
- Modify: `package.json` (`npm install motion@^12`)
- Create: `src/components/motion/springs.ts`, `src/components/motion/MotionProvider.tsx`, `src/components/motion/magnetic.ts`, `src/components/motion/Magnetic.tsx`, `src/components/motion/useFinePointer.ts`
- Test: `src/components/motion/motion.test.tsx`
- Modify: `src/app/layout.tsx` (wrap body content in `MotionProvider`)
- Modify: `src/components/ui/Button.tsx`, `src/components/ui/cn.ts`

**Interfaces:**
- `springs.ts`: `export const spring = { type: "spring", bounce: 0, duration: 0.35 } as const; export const springSoft = { type: "spring", bounce: 0, duration: 0.5 } as const; export const fade = { duration: 0.2, ease: "easeOut" } as const;`
- `MotionProvider({ children })`: `<LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user" transition={spring}>{children}</MotionConfig></LazyMotion>`. Components use `m.*`, never `motion.*` (strict mode enforces).
- `magnetic.ts`: `magneticOffset(pointer: {x:number;y:number}, rect: {left:number;top:number;width:number;height:number}, max = 6): {x:number;y:number}` — vector from rect centre to pointer, scaled by `max / (max(width,height)/2)`, each axis clamped to `[-max, max]`.
- `useFinePointer(): boolean` — `matchMedia("(hover: hover) and (pointer: fine)")`, false on server and when `prefers-reduced-motion: reduce` matches; subscribes to changes.
- `Magnetic({ children, className })`: `m.span` wrapper using `useMotionValue` + `useSpring(…, spring)` for x/y; on `pointermove` sets `magneticOffset`, on `pointerleave` resets to 0. Inner label span moves `1.5×`. Renders a plain `span` (no listeners) when `useFinePointer()` is false.
- `Button`: variants become `primary` (`bg-forest text-paper hover:bg-ink`), `secondary` (`bg-paper text-ink border border-line-strong hover:border-forest`), `ghost`, `accent` (`bg-green text-paper hover:bg-forest`); `lime` removed. New prop `magnetic?: boolean` (default `true` for `primary` and `accent` with `size="l"`, otherwise false). Arrow icon gets `transition-transform duration-200 group-hover:translate-x-[3px]`. Press stays on pointer-down via `press`.
- `cn.ts`: add `export const lift = "transition-[translate,box-shadow] duration-200 ease-out motion-safe:hover:-translate-y-0.5 hover:shadow-float";` for linked cards/rows.

- [ ] **Step 1: Write failing tests**

```ts
describe("magneticOffset", () => {
  const rect = { left: 0, top: 0, width: 200, height: 56 };
  it("is zero at the centre", () => expect(magneticOffset({ x: 100, y: 28 }, rect)).toEqual({ x: 0, y: 0 }));
  it("never exceeds the max on either axis", () => {
    const o = magneticOffset({ x: 2000, y: -900 }, rect);
    expect(Math.abs(o.x)).toBeLessThanOrEqual(6);
    expect(Math.abs(o.y)).toBeLessThanOrEqual(6);
  });
  it("points toward the pointer", () => {
    const o = magneticOffset({ x: 180, y: 10 }, rect);
    expect(o.x).toBeGreaterThan(0);
    expect(o.y).toBeLessThan(0);
  });
});
describe("Magnetic", () => {
  it("adds no transform on a coarse pointer", () => {
    mockMatchMedia({ "(hover: hover) and (pointer: fine)": false });
    render(<MotionProvider><Magnetic><button>Los</button></Magnetic></MotionProvider>);
    fireEvent.pointerMove(screen.getByRole("button"), { clientX: 190, clientY: 5 });
    expect(screen.getByRole("button").closest("span")?.getAttribute("style") ?? "").not.toMatch(/translate/);
  });
  it("adds no transform under reduced motion even with a fine pointer", () => {
    mockMatchMedia({ "(hover: hover) and (pointer: fine)": true, "(prefers-reduced-motion: reduce)": true });
    // same assertion as above
  });
});
```

`mockMatchMedia(map)` is a helper added to `src/test/setup.ts` (returns `matches: map[query] ?? false`, no-op listeners).

- [ ] **Step 2:** Run `npx vitest run src/components/motion` — FAIL.
- [ ] **Step 3:** Install `motion`, implement the five files, wire `MotionProvider` in layout, update `Button` and `cn.ts`. Existing `Button` tests must still pass unchanged.
- [ ] **Step 4:** Wire `BrandMark animate` (Task 2 interface) using `m.g` + `spring`.
- [ ] **Step 5:** Run `npm test` — PASS; `npm run build` — PASS.
- [ ] **Step 6:** Commit `feat(motion): spring layer, magnetic primary buttons, press and lift`.

### Task 4: Core UI components restyle

**Files:**
- Modify: `src/components/ui/{Badge,Chip,IconTile,Notice,Option,Field,Card,ListRow,FristBanner,Dialog}.tsx`, `src/components/EmptyState.tsx`, `src/components/Skeleton.tsx`
- Test: `src/components/ui/ui.test.tsx` (existing tests must pass unchanged; add the one below)

**Interfaces (props unchanged unless stated):**
- `Badge` tones: `ok` (green-soft/green), `warn` (amber-soft/warn), `bad`, `info` (`bg-green-soft text-forest`), `frist` (amber-soft/warn, Clock icon).
- `Chip` selected: `border-forest bg-green-soft text-forest`; check icon scales in with `m.span` (`initial={{scale:0.6,opacity:0}}`).
- `IconTile` tones: `surface`, `amber` (`bg-amber text-forest`, replaces `mark`), `warn`, `green` (`bg-green-soft text-forest`), `bad` (`bg-bad-soft text-bad`). Update the 3 call sites using `tone="mark"`.
- `Notice` `info` tone → green-soft / forest.
- `Option` checked ring → `ring-forest`, radio `checked:border-forest`.
- `Field` input focus: `focus:border-green focus:ring-4 focus:ring-green/15`; error state unchanged semantics.
- `Card` `highlight="warn"` → `border-[1.5px] border-amber`; `highlight="ink"` → `border-forest`. Add optional `interactive?: boolean` applying `lift`.
- `ListRow` gets `lift` when it is a link/button.
- `FristBanner`: `bg-amber-soft border-amber/60`, icon tile `IconTile tone="amber"`; button `variant="primary"`.
- `Dialog`: phone = sheet slides from bottom and exits to bottom (`starting:translate-y-full`, and an exit via `transition-behavior: allow-discrete` on `[open]`); desktop = `starting:scale-[0.96] starting:opacity-0`; backdrop `backdrop:bg-forest/40` fading in via `starting:backdrop:opacity-0`. Reduced motion: opacity only (CSS media query in `globals.css`).

- [ ] **Step 1: Write failing test**

```tsx
describe("IconTile", () => {
  it("supports the amber tone used by the deadline banner", () => {
    const { container } = render(<IconTile icon={Clock} tone="amber" />);
    expect(container.firstElementChild).toHaveClass("bg-amber");
  });
});
```

- [ ] **Step 2:** Run `npx vitest run src/components/ui` — FAIL (tone missing).
- [ ] **Step 3:** Restyle the components per the Interfaces block.
- [ ] **Step 4:** `npm test && npm run typecheck && npm run lint` — PASS.
- [ ] **Step 5:** Commit `feat(ui): restyle core components on the brand palette`.

### Task 5: Named-step indicator

**Files:**
- Modify: `src/components/ui/Stepper.tsx`
- Modify: `src/components/contract/StepHeader.tsx`, `src/components/challenge/PageTop.tsx`, `src/app/vergleich/page.tsx`, `src/app/vergleich/ergebnis/page.tsx`, `src/app/anfechtung/{page,gesuch/page,bereit/page}.tsx` (call sites)
- Test: `src/components/ui/ui.test.tsx`

**Interfaces:**
- `Stepper({ steps: readonly string[]; current: number })` (1-based). Renders an ordered list: done steps show a `Check` in a filled `forest` dot, current step a `green` ring dot + bold label, upcoming a `line-strong` dot + `muted` label; connectors between dots fill (`m.span` scaleX from 0→1, origin left, `spring`) when the step is done. Keeps `role="progressbar"` on the list container with `aria-valuemin=1`, `aria-valuemax=steps.length`, `aria-valuenow=current`, `aria-valuetext="Schritt {current} von {n}: {steps[current-1]}"`, `aria-label="Schritt {current} von {n}"`. Visible labels are `aria-hidden`.
- Step lists (constants next to each flow): vergleich `["Angaben", "Ergebnis"]`; vertrag `["Hochladen", "Vorabcheck", "Ergebnis"]`; anfechtung `["Prüfen", "Gesuch", "Bereit"]`.
- `StepHeader({ back, step })` and `PageTop({ …, step })` drop `label`/`stepLabel` props (derive from the flow's list).
- Phone: labels shown only for the current step (others are dots) to fit 320 px.

- [ ] **Step 1: Write failing test**

```tsx
describe("Stepper", () => {
  it("names the current step and marks earlier steps done", () => {
    render(<Stepper steps={["Hochladen", "Vorabcheck", "Ergebnis"]} current={2} />);
    const bar = screen.getByRole("progressbar", { name: "Schritt 2 von 3" });
    expect(bar).toHaveAttribute("aria-valuetext", "Schritt 2 von 3: Vorabcheck");
    expect(bar.querySelectorAll("[data-state='done']")).toHaveLength(1);
    expect(bar.querySelectorAll("[data-state='current']")).toHaveLength(1);
  });
});
```

- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** Implement `Stepper`, update all call sites.
- [ ] **Step 4:** `npm test && npm run typecheck` — PASS (contract/payment flow tests included).
- [ ] **Step 5:** Commit `feat(flow): named step indicator`.

### Task 6: Shell (header, tab bar, footer)

**Files:**
- Modify: `src/components/shell/{DesktopNav,TabBar,Footer,ExpertDialog}.tsx`
- Test: `src/components/shell/shell.test.tsx` (existing tests pass unchanged)

**Interfaces:**
- DesktopNav active item `bg-green-soft text-forest font-semibold`; hover `hover:bg-surface`; dot before «Anfangsmiete anfechten» `bg-amber`. «Fachperson fragen» = `Button variant="secondary" size="m"`.
- TabBar active pill: `m.span` with `layoutId="tab-pill"` (`bg-green-soft`), so the pill glides between tabs; icon `text-forest`. Reduced motion: no layout animation (MotionConfig handles it).
- Footer: `bg-surface` band, text `ink-2`, small `BrandMark size={20}` before «FairRent ersetzt keine Rechtsberatung.» Copy unchanged.

- [ ] **Step 1:** Restyle the three shell components.
- [ ] **Step 2:** `npx vitest run src/components/shell` — PASS.
- [ ] **Step 3:** Commit `feat(shell): branded header, gliding tab pill, footer`.

### Task 7: Directional page transitions

**Files:**
- Create: `src/components/motion/PageTransition.tsx`
- Modify: `src/app/layout.tsx` (wrap `{children}` in `<PageTransition>`), `src/app/globals.css` (view-transition CSS)
- Modify: `src/components/BackLink.tsx` (`transitionTypes={["nav-back"]}`; `router.back()` path stays untyped → crossfade)
- Modify: forward navigations inside flows to pass `transitionTypes={["nav-forward"]}`: `Button` gets an optional `transitionTypes?: string[]` forwarded to `Link`; `router.push(...)` calls in `RentForm.tsx`, `vertrag/page.tsx`, `vertrag/vorabcheck/page.tsx`, `anfechtung/*` pass `{ transitionTypes: ["nav-forward"] }` (check exact `push` signature in `use-router` doc first).

**Interfaces:**
- `PageTransition({ children })`: `<ViewTransition enter={{ "nav-forward": "slide-from-right", "nav-back": "slide-from-left", default: "fade-in" }} exit={{ "nav-forward": "slide-to-left", "nav-back": "slide-to-right", default: "fade-out" }}>{children}</ViewTransition>` (verify prop shape against the guide's lines ~245–315).
- CSS: slide = 24 px translate + opacity, 280 ms, `cubic-bezier(0.22, 1, 0.36, 1)`; fade = 160 ms. `::view-transition { pointer-events: none }` per the guide. Header gets `view-transition-name: site-header` so it does not slide. Under `prefers-reduced-motion: reduce` all `::view-transition-*` animations become 150 ms opacity only.

- [ ] **Step 1:** Read `view-transitions.md` sections «directional navigation» and «pointer events»; implement.
- [ ] **Step 2:** `npm test && npm run build` — PASS.
- [ ] **Step 3: Verify in Chromium** with a Playwright script: from `/vergleich` fill the form and submit; record `document.getAnimations().length > 0` during the navigation and the final URL `/vergleich/ergebnis`. Then click «Angaben ändern» and confirm URL `/vergleich`. Expected: both navigations complete, no console errors.
- [ ] **Step 4: Verify without View Transitions:** same script with `delete document.startViewTransition` injected via `addInitScript`. Expected: navigation completes, `main` is visible (opacity 1).
- [ ] **Step 5:** Commit `feat(motion): directional view transitions in flows`.

### Task 8: Comparison result — signature houses and chart reveal

**Files:**
- Create: `src/components/rent/houses.ts`, `src/components/rent/HouseCompare.tsx`
- Test: `src/components/rent/houses.test.ts`
- Modify: `src/components/rent/RentChart.tsx` (bars grow), `src/app/vergleich/ergebnis/page.tsx` (place `HouseCompare` at top of the summary card, meta row in sans, feedback morph)

**Interfaces:**
- `houseLayout(rent: number, median: number): { medianHeight: number; yourHeight: number; offset: number }` — heights are fractions of the frame height: the larger of the two is `1`, the other `min/max`, floored at `0.55`. `offset` is a fraction of one house width: `min(Math.abs(rent - median) / median / 0.25, 1) * 0.8`. Equal rent → offset `0`.
- `HouseCompare({ rent, median }: { rent: number; median: number })`: SVG frame 220×150 (scales to container width, max 320 px), two houses using the `BrandMark` house path, median house `var(--green)` left-anchored, your house `var(--amber)`; overlap region `var(--forest)` via clipPath (as in the logo). Labels below: «Mitte ähnlicher Wohnungen» / «Deine Miete» with CHF values (`formatChf`). `role="img"` with `aria-label="Deine Miete CHF 2'150, Mitte ähnlicher Wohnungen CHF 1'920"`. Animation: both start at offset 0, your house slides to `offset` with `springSoft` after 250 ms; under reduced motion renders final offset directly.
- `RentChart`: each bar `m.rect` from `scaleY: 0` (origin bottom) with `spring`, delay `i * 0.02`; «Deine Miete» marker fades in after the bars. Reduced motion: final state.
- Feedback «War das verständlich?»: after Ja/Nein, `AnimatePresence` swaps the buttons for «Danke für deine Rückmeldung.» with a `Check` icon (crossfade, `mode="wait"`); the message is in an `aria-live="polite"` region.

- [ ] **Step 1: Write failing tests**

```ts
describe("houseLayout", () => {
  it("overlaps fully when the rent equals the median", () =>
    expect(houseLayout(1920, 1920)).toEqual({ medianHeight: 1, yourHeight: 1, offset: 0 }));
  it("makes the higher rent the taller house", () => {
    const l = houseLayout(2150, 1920);
    expect(l.yourHeight).toBe(1);
    expect(l.medianHeight).toBeCloseTo(1920 / 2150);
  });
  it("stays inside the frame for extreme values", () => {
    for (const [r, m] of [[900, 1920], [5000, 1920], [1, 1920]]) {
      const l = houseLayout(r, m);
      expect(l.offset).toBeLessThanOrEqual(0.8);
      expect(Math.min(l.medianHeight, l.yourHeight)).toBeGreaterThanOrEqual(0.55);
    }
  });
});
```

Plus a render test: with `mockMatchMedia({"(prefers-reduced-motion: reduce)": true})`, `HouseCompare` has an accessible image name containing «Deine Miete CHF 2'150» and the amber house group has no `opacity: 0` style.

- [ ] **Step 2:** Run `npx vitest run src/components/rent` — FAIL.
- [ ] **Step 3:** Implement `houses.ts`, `HouseCompare.tsx`, chart reveal, result page changes, feedback morph.
- [ ] **Step 4:** `npm test && npm run typecheck` — PASS.
- [ ] **Step 5:** Commit `feat(vergleich): house comparison and chart reveal`.

### Task 9: Start page

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/components/rent/RentForm.tsx` (QuickRentForm styling only)

**Interfaces / layout:**
- Hero: full-bleed `bg-forest` band (breaks out of `frame` with `-mx` equivalents or a separate wrapper), headline `t-display text-bg` with «fair?» on `bg-amber text-forest` (rounded 12/14 px as today). Lead `text-bg/80`. Trust items in `text-bg/85` with `Check` in `text-amber`. Desktop: form card on the right on `bg-paper` with `BrandMark size={40} animate` in its header next to «Miete vergleichen». Phone: band holds headline + lead; the form card overlaps the band's bottom edge by 40 px.
- «Neu eingezogen?» link: `bg-paper border border-amber/60`, `IconTile tone="amber"`, `lift`.
- «Was möchtest du tun?»: replace `TaskCard` with `TaskRow` — `<ul>` with `divide-y divide-line border-y border-line`; each row is a full-width `Link` (min-height 96 px desktop, 76 px phone): title `t-h3`, one sentence `t-body text-ink-2` (desktop) / short text (phone), meta on the right (desktop) or below (phone), arrow in a 40 px circle that turns `bg-forest text-paper` and moves 4 px on hover. Rows: Miete vergleichen (Gratis), Vertrag prüfen (Vorabcheck gratis), Anfangsmiete anfechten (`Badge tone="frist"`). The phone view now also shows «Miete vergleichen».
- Mietrecht chips and «Lieber mit einem Menschen?» keep content; chips hover `border-forest`, ListRows `lift`.

- [ ] **Step 1:** Implement the page.
- [ ] **Step 2:** `npm test && npm run lint && npm run build` — PASS.
- [ ] **Step 3:** Screenshot `/` at 1440 and 390 (scratchpad script), check: hero band edges flush, no horizontal scroll at 320, CTA visible in first viewport at 390.
- [ ] **Step 4:** Commit `feat(start): branded hero band and task list`.

### Task 10: Flow pages — Vertrag, Anfechtung, Nächste Schritte, Hilfe

**Files:**
- Modify: `src/components/contract/{ClauseList,ClauseDetail,UploadZone,LetterDialog}.tsx`, `src/app/vertrag/{page,vorabcheck/page,ergebnis/page}.tsx`
- Modify: `src/components/challenge/{ChallengeFacts,PetitionPreview}.tsx`, `src/app/anfechtung/**/page.tsx`, `src/app/naechste-schritte/page.tsx`, `src/app/hilfe/page.tsx`, `src/app/hilfe/[thema]/page.tsx`, `src/app/not-found.tsx`
- Test: `src/test/contract-flow.test.tsx` (existing tests pass unchanged)

**Interfaces / changes:**
- `ClauseList`: delete the `bar` span; leading `IconTile` 36 px per status (`ok`→`green`, `pruefen`→`warn`, `auffaellig`→`bad`, icons `CheckCircle2`/`AlertTriangle`/`XCircle`). Header line «§ 6 · Sicherheitsleistung» in `t-meta`. Selected: `ring-2 ring-forest bg-green-soft`. Unselected selectable rows get `lift`.
- `ClauseDetail`: wrapped in `AnimatePresence mode="wait"` keyed by clause id, crossfade + 8 px rise (`spring`); law citation box `bg-green-soft`, citation in `t-meta text-forest` (no mono).
- `UploadZone`: drag-over → `border-green bg-green-soft` and `m.div` scale 1.01; accepted file row shows a `Check` that scales in.
- Anfechtung/Nächste Schritte/Hilfe: recolour only, remove any remaining eyebrow labels; `hilfe/[thema]` article body `max-w-[68ch]`.
- `print.css`: confirm `@media print` resets transforms (`* { transform: none !important; }` for printed area) and hides header/tab bar/footer as before.

- [ ] **Step 1:** Implement the changes.
- [ ] **Step 2:** `npm test && npm run typecheck && npm run lint` — PASS.
- [ ] **Step 3: Verify print:** Playwright `page.emulateMedia({ media: "print" })` on `/anfechtung/bereit` after seeding the flow (reuse the steps from the flow test or `sessionStorage` state); screenshot. Expected: no header, tab bar or footer; text dark on white.
- [ ] **Step 4:** Commit `feat(flows): brand pass on contract, challenge, help pages`.

### Task 11: Whole-app verification and polish

**Files:**
- Modify: whatever the checks below turn up.
- Modify: `README.md` (one short section «Design & Bewegung»: palette, motion layer location, reduced-motion behaviour)

- [ ] **Step 1:** `npm test && npm run typecheck && npm run lint && npm run build` — all PASS.
- [ ] **Step 2:** Screenshot every route (`/`, `/vergleich`, `/vergleich/ergebnis` with filled state, `/vertrag`, `/vertrag/vorabcheck`, `/vertrag/ergebnis`, `/anfechtung`, `/anfechtung/gesuch`, `/anfechtung/bereit`, `/naechste-schritte`, `/hilfe`, `/hilfe/depot`) at 1440×900 and 390×844, plus `/` and `/vergleich/ergebnis` at 320 and 768. Review each against the spec; fix overflow, collisions, contrast, leftover lime/petrol.
- [ ] **Step 3:** Same routes with `reducedMotion: "reduce"` context: assert via script that no element inside `main` has computed `opacity` < 1 after 500 ms.
- [ ] **Step 4:** Keyboard pass on `/`, `/vergleich`, `/vertrag/ergebnis`: Tab order logical, focus ring visible (green, not hidden under the sticky header).
- [ ] **Step 5:** Commit `chore: verification fixes and README design notes`, push branch.
