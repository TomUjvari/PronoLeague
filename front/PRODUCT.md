# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

French-speaking friend groups who follow football together. Players (amis) predict match scores
before kickoff and check their private league standings; one member of the group acts as
administrator and enters the match list and final scores. Usage happens around match days, mostly
on phones, often in the evening, sometimes in front of the TV.

## Product Purpose

PronoLeague lets friends run their own private prediction league without messenger threads and
spreadsheets: create a league, share its invite code, predict exact scores before kickoff, and
let the server score every prediction and keep a per-league standings table automatically.
Success is a group that actually fills in predictions before each match and comes back to see
who leads its league.

## Positioning

Private, invite-only leagues between friends rather than a public global leaderboard. Each
league has its own code and its own standings, scored by a simple published rule set (exact score
3 points, correct outcome 1 point) with exact scores as the tie-breaker.

## Operating Context

- Match days: a fixture list, kickoff deadlines (predictions close strictly before kickoff),
  results arriving afterwards.
- The invite code is shared outside the app (group chat), read aloud or retyped by hand.
- Two views of the same data: the match list (what to predict, what was predicted, what everyone
  else predicted once the match started) and the league standings.
- French is the product language. Dates and points are formatted in fr-FR. Football (Ligue 1 by
  default) is the assumed sport.

## Capabilities and Constraints

- Accounts: register (name, email, password ≥ 8 chars), log in/out, session cookie.
- Leagues: create, join by 8-character invite code (unambiguous alphabet), per-league standings.
- Matches: list upcoming / finished; each shows competition, kickoff, status, final score.
- Predictions: one score per player per match, editable until kickoff; a player's own prediction
  and points are shown; once kicked off, everyone's predictions are visible.
- Administration: an admin creates matches and enters final scores.
- Rules R1–R8: exact score 3 pts; correct outcome (home win / draw / away win) 1 pt; wrong
  outcome 0; predictions strictly before kickoff only; one prediction per match, editable until
  kickoff; only league members see its standings; others' predictions visible only after kickoff;
  ties broken by number of exact scores.
- No odds, no money, no chat, no public global leaderboard: the product is about bragging rights
  among friends.
- Existing stack to respect: Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4,
  French UI copy spoken in vouvoiement ("Créez une ligue", "Vos ligues").

## Brand Commitments

- Name: PronoLeague (one word, capital P and L). No logo or brand assets exist yet: `public/`
  only holds leftover Next.js starter SVGs and a default favicon, which may be replaced.
- Voice: plain, friendly French in vouvoiement. No invented claims, no gambling imagery.

## Evidence on Hand

- Real product flows and copy live in `front/src/` (pages, components, `lib/format.ts`) and in
  the repo `README.md` and `docs/specification.md` (rules R1–R8, user stories).
- No real user data, screenshots, brand assets, or testimonials exist. Any league, player,
  fixture, and score shown in design work is demonstration data.

## Product Principles

1. The prediction is the product: the fixture card and its two score boxes are the primary
   object, not a secondary table row.
2. Rules stay legible: 3 points / 1 point / 0 point and the kickoff deadline are always
   understandable without opening a help page.
3. Friends-first: the league code, its members, and their standings are the social surface.
4. Clarity before cleverness: it is a working tool used on a phone on match night.
5. French, direct, no jargon.

## Accessibility & Inclusion

- Target WCAG AA: body text ≥ 4.5:1, large text ≥ 3:1, keyboard-operable controls, visible focus,
  labelled inputs. No audit of the current front exists yet.
