---
name: domain-rules
description: Use when changing scoring, predictions or standings. R1-R8 map+tests.
---

## Where the rules live

| Rule | Code | Test |
| --- | --- | --- |
| R1 exact score = 3 | `back/src/matches/scoring.ts` | `scoring.spec.ts` |
| R2 right outcome = 1 | `back/src/matches/scoring.ts` | `scoring.spec.ts` |
| R3 wrong outcome = 0 | `back/src/matches/scoring.ts` | `scoring.spec.ts` |
| R4 prediction only before kick-off (UTC instants) | `MatchesService.upsertPrediction` / `isPredictionOpen` | `matches.service.spec.ts` |
| R5 one prediction per match, editable | `UNIQUE(user_id, match_id)` + upsert | `matches.service.spec.ts` |
| R6 members only see standings | `LeaguesService.getForMember` | `leagues.service.spec.ts`, e2e |
| R7 predictions hidden until kick-off | `MatchesService.predictionsForMatch` | `matches.service.spec.ts`, e2e |
| R8 tie-break on exact scores | `StandingsService.build` | `standings.spec.ts` |

## Changing a rule (or adding one)

1. Update the implementation in the service layer — never in a controller.
2. Update or add a test that names the rule in its title (`R4 — …`).
3. Keep `README.md` (rules table + coverage table) and `AGENTS.md` in sync.
4. Run `npm --prefix back run test` and `npm --prefix back run test:e2e`.

## Pitfalls

- Points are **derived**, never stored: a corrected result immediately changes standings.
- A prediction closes at kick-off **or** as soon as a result is entered — both must stay in
  `isPredictionOpen`.
- Predictions are global per user+match, not per league; a player's points count in every league
  they belong to.
- Late joiners see points from matches finished before they joined — that is intended today.
- Store and compare dates as ISO UTC strings; never compare formatted French dates.
