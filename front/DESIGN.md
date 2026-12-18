---
name: PronoLeague
description: "L'Album — a printed football sticker album for a friends' prediction league."
colors:
  paper: "#f1eee4"
  paper-deep: "#e8e2d3"
  card: "#faf8f1"
  ink: "#1c211e"
  inksoft: "#3f4540"
  muted: "#65614f"
  rule: "#d7d1c0"
  rule-soft: "#e4ded0"
  blue: "#23394d"
  blue-deep: "#1a2c3c"
  blue-tint: "#e4e8e7"
  gold: "#a8823f"
  gold-soft: "#d9c28b"
  gold-pale: "#efe6d1"
  green: "#2e5c44"
  green-tint: "#e3eae1"
  red: "#9e3e2c"
  red-tint: "#f0dfd9"
typography:
  display-hero:
    fontFamily: "Alfa Slab One, Georgia, serif"
    fontSize: "3.55rem"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  display-section:
    fontFamily: "Alfa Slab One, Georgia, serif"
    fontSize: "2.4rem"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "0em"
  display-case:
    fontFamily: "Alfa Slab One, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.55
  lead:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 500
    lineHeight: 2rem
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0.09em"
  button:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.06em"
rounded:
  stamp: "3px"
  button: "6px"
  score-box: "6px"
  num-tab: "7px"
  case: "10px"
  panel: "12px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  section: "56px"
components:
  button:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "10px 16px"
  button-primary:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.paper}"
    rounded: "{rounded.button}"
    padding: "10px 16px"
  button-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "10px 16px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "10px 12px"
  case:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.case}"
    padding: "16px"
  panel:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "20px"
  number-tab:
    backgroundColor: "{colors.gold-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.num-tab}"
    size: "44px"
  stamp:
    backgroundColor: "{colors.green-tint}"
    textColor: "{colors.green}"
    rounded: "{rounded.stamp}"
    padding: "3px 8px"
  score-box:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.score-box}"
    size: "44px"
---

# Design System: PronoLeague

## Overview

**Creative North Star: "L'Album de la Ligue"**

PronoLeague is designed as the printed football sticker album a group of friends might keep for
their own league: an album-paper page, fixtures set as numbered cases with ink-framed score
boxes, a league table of member vignettes, and saved predictions stamped onto the page. The
app is a working tool first: navigation, fixtures, inputs and the table stay standard and
immediately readable; the album is a quiet material world laid over them.

The palette was deliberately cooled down from the bright primaries of a tin-sticker album. The
user's steer — "less cartoony colours" — settled it on earthy print inks: a single deep
steel-blue field, muted ochre tabs, bottle-green stamps and brick urgency on warm album paper.
Light is chosen by the physical scene (a paper album under lamp light), never dark mode.

**Key Characteristics:**
- Paper ground, ink frames, tinted printed inks; no gradients, no glass, no drop shadows.
- One field of colour owns the top band; everything else is paper, card and rule lines.
- Sticker-slot module: numbered ochre tab, ink-framed score boxes, double-ring team discs,
  hairline deadline rail.
- Alfa Slab One for the album voice; Archivo for every working control.

## Colors

A restrained printed-ink palette: paper and ink carry the page; one steel-blue field, one ochre
trim, green for confirmed states and brick for urgency.

### Primary
- **Steel Blue** (#23394d): the header band, primary buttons, the deadline rail fill.
- **Steel Blue Deep** (#1a2c3c): hover of primary buttons.
- **Blue Tint** (#e4e8e7): the current user's row in standings and predictions.

### Accent
- **Ochre** (#a8823f): focus ring; accent text only at large sizes (never small body copy).
- **Ochre Soft** (#d9c28b): number tabs, rotated heading tabs, number-tab fills.
- **Ochre Pale** (#efe6d1): leader row tint, hover fill of neutral buttons.

### Neutral
- **Album Paper** (#f1eee4): page ground and the band behind "Comment ça marche".
- **Paper Deep** (#e8e2d3): the second landing section band only.
- **Card** (#faf8f1): cases, panels, fields and the sheet of a fixture.
- **Ink** (#1c211e): text, 2px frames, final-score pill.
- **Ink Soft** (#3f4540): supporting paragraphs.
- **Muted** (#65614f): meta lines, labels, placeholders, table headers (≥ 5:1 on paper/card).
- **Rule** (#d7d1c0) and **Rule Soft** (#e4ded0): hairlines, dividers, rail tracks.

### States
- **Bottle Green** (#2e5c44) on **Green Tint** (#e3eae1): saved stamps, "3 points", positive states.
- **Brick** (#9e3e2c) on **Red Tint** (#f0dfd9): errors, live pill, urgent deadline (< 6 h).

### Team discs
Seven earthy tones only, each with paper or ink code text passing 4.5:1: navy `#2b3f58`,
petrol `#2d5a5c`, brick `#8f4632`, ochre `#b08a45` (ink text), olive `#5c6040`, slate `#4c5760`,
ink `#1c211e`. Known Ligue 1 clubs get a fixed tone and short code; unknown teams hash into the
set.

### Named Rules
**The Paper Owns the Ground Rule.** The page is always album paper; never introduce a dark
theme, gradient field or glass surface to add depth. Depth is a card on paper.

**The One Field Rule.** Exactly one large colour field is allowed per screen — the steel-blue
top band (and its sibling closing band on the landing page). Everything else earns colour
locally: tabs, discs, stamps, one tinted row.

**The Muted Ink Rule.** No saturated primaries. Team badges, tabs and state colours come from
the seven earthy tones above; bright toy colours are off-brand.

## Typography

**Display:** Alfa Slab One (400) — heavy American slab, italicised by skew only on the wordmark.
**Body/UI:** Archivo (500–800), tabular numerals globally.

### Hierarchy
- **Display / Hero** (400, 2.5rem → 3.1rem → 3.55rem, lh 1.05, tracking -0.01em, balanced): the
  landing headline only.
- **Display / Page title** (400, 2rem → 2.4rem, lh 1.15): page H1 on Matchs, Mes ligues, Ligue,
  Administration, auth pages.
- **Display / Section** (400, 1.9rem → 2.4rem): landing section titles and closing CTA.
- **Display / Case** (400, 1.25rem / 1.05rem): case numbers, scores, point totals, table rank
  tabs.
- **Lead** (500, 1.0625rem, lh 2rem, max-w-xl): hero paragraph.
- **Body** (500, 0.9375rem, lh 1.75): landing section copy.
- **Small** (500–600, 0.8125–0.875rem): table cells, hints, secondary lines.
- **Label / Meta** (700–800, 0.6875rem, uppercase, tracking 0.06–0.09em): field labels, case
  meta, table headers, status pills, stamps.
- **Button** (700, 0.75rem uppercase, tracking 0.06em; sm 0.6875rem).
- Floor: no functional text below 11px anywhere.

### Named Rules
**The No Eyebrow Rule.** Never place a small kicker label above a heading; headings start with
the heading.

**The Label Is Small Caps Rule.** Uppercase micro-type appears only on labels, meta lines,
buttons, stamps and table headers — never as display voice.

## Layout

- Containers: landing / Matchs / Ligue use `max-w-6xl` (72rem); Mes ligues / Administration
  `max-w-5xl`; auth `max-w-md`; gutters `px-4` → `sm:px-6`.
- Header: full-bleed steel-blue band, inner `max-w-6xl`, 3px ink bottom rule, sticky.
- Landing hero: full-width headline, then a two-column grid `1fr / 0.95fr` on `lg` (copy + CTA +
  barème on the left, live example sheet on the right).
- Working pages: `1fr / 320–380px` aside grids on `lg`; single column, stacked, below.
- Fixture case: grid `36px | 1fr` on mobile, `44px | 1fr | auto` from `sm`; the action row drops
  under the fixture on phones.
- Rhythm: 4px base; section bands `py-14/16`; page headers `pt-8/10`; card padding 12–20px; gap
  between cases 12px; case list top margin 12px; more space above a heading than below it.
- Breakpoints: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px (Tailwind defaults).

## Elevation & Depth

No drop shadows and no blur anywhere. Depth comes from paper-on-paper layering: card `#faf8f1`
inside a paper `#f1eee4` page, 2px ink frames, 1.5px ink frames for small controls, dashed
1.5px invite slips, and the tinted rows of the standings table. Focus states use a 3px ochre
glow (inputs) or 2px ochre outline (controls) — a state signal, not decoration.

## Shapes

- Corners: panels 12px, cases 10px, number tabs 7px, buttons and score boxes 6px, rotated
  heading tabs 5px, stamps 3px, discs and pills fully round.
- Frames: 2px solid ink on cases, panels, fields and buttons; 1.5px on tabs, tags, stamps and
  small controls; 1.5px dashed on invite-code slips.
- Signature geometry: the square numeric tab pinned to the left of every case; two equal square
  score boxes joined by a slab en dash; a 4px hairline rail.

## Components

- **Buttons** (`.btn`): uppercase Archivo 700, 2px ink frame, 6px radius, `10px 16px`. Default
  card fill, hover `gold-pale`. `.btn-primary` steel blue/paper. `.btn-paper` and
  `.btn-outline-paper` for the blue band. `.btn-ghost` for tertiary actions. `.btn-sm` for
  copy / toggle actions. Disabled 55% opacity.
- **Fields** (`.field`): card fill, 2px ink frame, 6px radius, 14px Archivo; label above in
  uppercase 11px muted; placeholder in muted; focus = 3px ochre glow. `.field-code` adds spaced
  uppercase for invite codes.
- **Score inputs / boxes** (`.score-input`, `.score-box`): 44×42px, 2px ink frame, 6px radius,
  Alfa Slab One 20px, centered, tabular. Score inputs hide native spinners and select on focus.
- **Match case** (`.case`): numbered tab, meta line, home team + disc, score boxes or an
  ink-filled final score, away team + disc, deadline rail + "Reste 24 h", then the saved stamp
  ("Collé à 15:42") and the primary or outline action. Closed matches add a rule-topped footer
  with the prediction, points and the predictions toggle.
- **Number tab** (`.num-tab`): 44px (cases) / 36px (mobile) / 24–28px (tables), ochre-soft
  fill, 2px ink frame, 7px radius, Alfa Slab One. `.num-tab.light` swaps the fill for paper
  (non-leader ranks, rule codes).
- **Heading tab** (`.heading-tab`): ochre-soft sticker, rotated -1.2°, used once per panel at
  most ("Le classement", "L'album de la ligue").
- **Team disc** (`.disc`): circle, 2px ink frame, earthy tone background, 11px Archivo 800 code.
  Hidden under 640px inside fixture rows to keep names legible.
- **Stamp** (`.stamp`): 11px uppercase green on green-tint, 1.5px green frame, 3px radius.
  `.stamp-live` is the page's single authored motion: a settle-in from 1.3× scale and -7° to
  -3°, 0.55s exponential ease-out, on the landing example only.
- **Deadline rail** (`.rail`): 4px track `rule-soft`, fill steel blue, 0.6s ease transition;
  `.urgent` turns the fill brick.
- **Panels** (`.panel`): card fill, 2px ink frame, 12px radius, 16–20px padding; side panels
  stack with 16px gap.
- **Standings table**: fixed-layout table, `N° / Joueur / Exacts / Pronos / Pts` (26 / auto /
  50 / 50 / 34 px columns); 11px uppercase header over a 2px ink rule; hairline rows; leader row
  `gold-pale` with an ochre rank tab; current-user row `blue-tint` with an ink "VOUS" tag.
- **Barème** (`ScoreScale`): three paper tiles, Alfa Slab numeral (3 / 1 / 0) in steel blue and
  an 11px uppercase label.
- **Alerts** (`.alert`): brick frame on red-tint, 8px radius, 14px semibold brick text.
- **Skeletons** (`.skeleton`): rule-soft bars with a soft 1.6s pulse, disabled under
  `prefers-reduced-motion`.

## Do's and Don'ts

### Do:
- **Do** keep frames at 2px ink on cases, panels, fields and buttons, and 1.5px on small
  elements.
- **Do** use ochre-soft tabs (`#d9c28b`) as the album's one repeating structural accent.
- **Do** write all functional labels in uppercase 11px+ Archivo 700–800 with 0.06–0.09em
  tracking.
- **Do** tint the current user with `blue-tint` and name it "VOUS" / "vous".
- **Do** keep body copy ≥ 4.5:1 (muted `#65614f` on paper/card) and team codes ≥ 4.5:1 on
  their disc tone.

### Don't:
- **Don't** add drop shadows, glass blur, gradient text, or a dark theme.
- **Don't** use bright primaries (pure red/yellow/cobalt/lime) for badges, tabs or backgrounds;
  the ink set is deliberate.
- **Don't** put a kicker label above a heading.
- **Don't** nest a bordered card inside another panel; cases sit on the page, panels hold
  tables and forms.
- **Don't** let text drop below 11px, including table headers and tags.
- **Don't** use the heading tab more than once in a panel, or rotate any other element.
