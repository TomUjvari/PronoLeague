---
name: pronoleague-tests
description: Use when changing a PronoLeague rule. Tests first.
---

# Tester une règle métier (R1–R8) de PronoLeague

## Quand l'utiliser

À chaque fois qu'une règle R1–R8 est ajoutée, modifiée ou contestée : nouveau comportement, test
manquant, ou bug dont la règle est la cause. Les règles vivent dans `docs/specification.md` et
`README.md`, le code dans `back/src/**`, les tests à côté du code (`*.spec.ts`).

## Étapes

1. **Relire la règle** dans `docs/specification.md` (formulation + user story associée). La reformuler
   en une phrase dans le titre du `describe` : `R4 — pronostic accepté uniquement strictement avant
   le coup d’envoi`.
2. **Lister les cas avant d'écrire du code** : normal (la règle s'applique), limite (la frontière),
   erreur (entrée refusée). Vérifier chaque cas **à la main** — un cas faux pollue le test.
3. **Écrire les tests d'abord, sans implémentation.** Lancer `npm --prefix back run test`: les
   nouveaux tests doivent **échouer** (RED) pour la bonne raison.
4. **Implémenter** dans la couche service (`back/src/<domaine>/*.service.ts`), jamais dans un
   contrôleur. Le calcul de points reste dans `back/src/matches/scoring.ts`.
5. **Vérifier** : `npm --prefix back run test`, `npm --prefix back run test:e2e`,
   `npm run lint` — tout vert, zéro avertissement.
6. **Synchroniser** : `README.md` (tableau « Couverture des règles »), `docs/specification.md`
   (traçabilité) et `skills/domain-rules/SKILL.md` si le code concerné change.

## Cas à toujours couvrir

- Score exact, **y compris le nul exact** (0-0, 2-2) → 3 points (R1).
- Bonne issue avec un mauvais score, et **nul prédit avec un autre score de nul** → 1 point (R2).
- Mauvaise issue → 0 point (R3).
- Score invalide : négatif, non entier, non numérique → refusé (400 côté API, `CHECK` côté base).
- Pronostic **pile à l'instant du coup d'envoi** → refusé (R4, comparaison stricte `>`).
- Coup d'envoi **exprimé dans un autre fuseau** que l'instant de référence → même décision (UTC).
- Unicité : deux appels identiques ne créent pas deux lignes (R5).
- Accès : un non-membre reçoit 403 (R6), un visiteur 401 ; pronostics masqués avant le coup d'envoi
  (R7) ; égalité de points départagée par les scores exacts (R8).

## Exemple court

```ts
// back/src/matches/scoring.spec.ts
describe('R4 — canSubmitPrediction : strictement avant le coup d’envoi', () => {
  it('refuse un pronostic pile à l’instant du coup d’envoi', () => {
    expect(canSubmitPrediction('2026-12-05T20:00:00Z', '2026-12-05T20:00:00Z')).toBe(false);
  });

  it('compare des instants absolus : 21:00+01:00 et 20:00Z sont le même instant', () => {
    expect(canSubmitPrediction('2026-12-05T21:00:00+01:00', '2026-12-05T20:00:00Z')).toBe(false);
  });
});
```

## Pièges

- **Tester avec `Date.now()` caché** : préférer une fonction pure qui reçoit `now` en paramètre
  (`canSubmitPrediction(kickoff, now)`), sinon la frontière est intestable.
- **Un `CHECK` ou `UNIQUE` non testé** n'est pas une garantie : voir `back/src/database/schema.spec.ts`.
- **Ne pas stocker les points** : ils sont recalculés depuis les résultats (voir
  `docs/modele-donnees.md`). Un test qui suppose une colonne `points` est faux.
- **Un titre de test sans numéro de règle** rend la traçabilité R1–R8 impossible : toujours `R<n> — …`.
