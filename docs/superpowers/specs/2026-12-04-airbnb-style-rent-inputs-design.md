# Airbnb-style rent inputs — design

> **Revised 2026-12-04 after review:** the card stack on `/vergleich` felt unconventional. `/vergleich` is a plain
> single form again, with every field visible, and only an Airbnb touch:
> - Labels sit inside rounded fields, and Wohnfläche | Mietbeginn are joined in one box.
> - The room pills turn black when selected.
> - Neubau is a switch.
> - The submit button runs the full width, with a reassurance line.
>
> The start page bar and the phone sheet stay as designed below. The card stack is used only inside that sheet.

## Intent

The two rent inputs should look and behave like Airbnb's search: the short form on the start page and the full
form on `/vergleich`. Only the UI and layout change. The fields stay exactly as they are: Zimmer, Nettomiete,
Wohnfläche (optional), Mietbeginn (optional), Erstbezug Neubau.

## Goals

- The start page gets Airbnb's segmented search bar. On a phone it is a pill that opens a full-screen sheet.
- `/vergleich` gets Airbnb's expanded search, a stack of cards with one open at a time, on every screen size.
- One field at a time, big touch targets, values visible at a glance, an obvious "Miete vergleichen" button.

## Non-goals and anti-goals

- No new fields: no "Wo?", no canton, no guests-style extras.
- No Airbnb branding. Everything uses FairRent's green `#2BAD50`, yellow `#FFF59D`, ink, TeX Gyre Heros, and the
  existing radii and shadows.
- No change to validation, the prefill hash, the flow state or the result page.
- It would be a failure if the form gets slower to fill in than today, or if anything only works with a mouse.

## Approaches considered

- **A. Search bar on both pages.** Four sections don't fit the 480 px hero column or a phone.
- **B. Bar on the start page, card stack on `/vergleich`.** *Chosen (Claude's recommendation; the user left the
  choice to Claude).* Each page gets the Airbnb pattern that suits its number of fields, and both work on a phone.
- **C. Restyle only.** Cheap, but without the interaction it doesn't feel like Airbnb.

## Design

### Shared: `SearchCards` (new, `src/components/rent/SearchCards.tsx`)

- Takes the list of steps to show. `/vergleich` shows all four; the start page phone sheet shows Zimmer and
  Nettomiete.
- **Open card:** white, rounded-card, shadow, with a big question heading and the control below it:
  - *Wie viele Zimmer?* A round −/+ stepper in half rooms from 1 to «5+», with the value large in the middle.
    Nothing is selected at first: the first + sets 1, or 3.5 as a sensible start (builder's call).
  - *Wie hoch ist deine Nettomiete?* A large CHF amount field (inputmode decimal), the hint «Ohne Nebenkosten»,
    and the «Wo finde ich die Nettomiete?» link, which opens the existing NettomieteDialog.
  - *Wie gross ist die Wohnung?* An m² field. Optional.
  - *Wann hast du eingezogen?* A native date field, styled large: Mietbeginn is often years back, so native is
    better than a custom calendar. The «Erstbezug eines Neubaus» toggle sits in the same card. Optional.
  - Each open card has «Weiter», and optional cards also have «Überspringen». Both open the next card.
- **Closed card:** one row with the label on the left and the value on the right (e.g. «CHF 2'150», «85 m²»), or
  «Hinzufügen» in grey. Tapping it opens that card.
- **Bottom bar:** «Alles löschen» (underlined text button) on the left, primary «Miete vergleichen» on the right.
  On a phone it is sticky above the TabBar; on desktop it sits below the cards.
- **Submit:** the same validation as today (`validateRentForm`). On an error, the first card with an error opens
  and shows the error message inside it, with focus on its control.
- **Motion:** height and opacity with motion/react springs, no bounce. With reduced motion it switches instantly.

### `/vergleich` (`RentForm`)

- Replaces today's single card with `SearchCards` (all four steps). Initial values and prefill behave as now.
- The Zimmer card is open first. If the start page already filled rooms and rent, the first empty card opens.
- The desktop help aside stays.

### Start page (`QuickRentForm`)

- **sm and up:** one rounded-full white bar with two sections, «Zimmer» and «Nettomiete». Each shows a small bold
  label and its value or a grey placeholder, with a thin divider between them and a round green button with an
  arrow on the right.
  - Clicking a section greys the rest of the bar and raises that section as a white pill. A floating panel opens
    below it: room chips for Zimmer, the amount field for Nettomiete.
  - Picking a room moves on to Nettomiete by itself.
  - While a section is active, the button widens to show «Vergleichen».
  - Esc or a click outside closes the panel.
- **Phone:** one big pill («Miete vergleichen» with the subline «Zimmer · Nettomiete») that opens a full-screen
  sheet with a close ✕ and `SearchCards` (Zimmer and Nettomiete).
- **Submit:** unchanged. Complete input goes straight to the result; anything else goes to `/vergleich`,
  prefilled.

### Accessibility

- Card headers are buttons with `aria-expanded` and `aria-controls`, and the open card is a labelled region.
- The stepper has «Weniger Zimmer» and «Mehr Zimmer» buttons and an `aria-live` value.
- The bar's sections are buttons; the panel is labelled and closes on Esc, returning focus to its section.
- The phone sheet uses the existing Dialog, so it gets a focus trap and Esc.
- Targets are at least 44 px.

### Tests

- Keep `rent-form.test.ts`.
- New component tests:
  - The card stack: opening and closing cards, the stepper, «Überspringen», «Alles löschen», that submitting
    dispatches `setRent` with the same payload as today, and that an error opens the right card.
  - The bar: complete input goes to the result, incomplete input goes to `/vergleich`.

## Left to the builder

Exact spacing, the shadows on the raised pill and panel, spring timings, icon choice, and the stepper's starting
value.
