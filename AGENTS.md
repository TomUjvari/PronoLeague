# AGENTS.md — PronoLeague

Règles pour les agents IA et les humains qui travaillent dans ce dépôt. Portée : **tout le dépôt**.
Les `front/AGENTS.md` et `back/AGENTS.md` générés par les scaffolds sont indicatifs ; ce fichier
fait foi en cas de conflit.

## Produit

Ligue de pronostics entre amis. Les joueurs pronostiquent le score des matchs, les points sont
calculés à partir du résultat final, et chaque ligue possède son classement.

Les règles métier **R1–R8** (voir `README.md`) sont la référence du projet : elles ne se
négocient pas et **chaque règle doit rester couverte par au moins un test**.

## Structure et responsabilités

- `front/` — Next.js 16 (App Router, TypeScript, Tailwind v4, `src/`, alias `@/*`).
  **Toute la copie visible par l'utilisateur est en français.**
- `back/` — NestJS 12 (TypeScript **ESM**, vitest, oxlint, SQLite via `node:sqlite`).
- `skills/` — savoir-faire réutilisable propre à ce dépôt.
- Racine — un `.env`, un `.env.example`, ce fichier, `README.md`, `package.json` avec les scripts
  inter-applications.

Pas de workspaces npm : chaque application a son `node_modules`. Depuis la racine, utiliser
`npm --prefix front …` / `npm --prefix back …`.

## Règles dures

1. **Un seul fichier d'environnement** : `.env` à la racine. Ne créez jamais `front/.env*` ou
   `back/.env*`. Toute nouvelle variable doit être documentée dans `.env.example`.
2. **Aucun secret versionné.** `.env` est ignoré ; les données SQLite (`data/`) aussi.
3. **`NEXT_PUBLIC_*` est public.** Jamais de secret derrière ce préfixe.
4. **Séparation stricte** : le front parle à l'API en HTTP uniquement (`NEXT_PUBLIC_API_URL`),
   aucun import croisé entre `front/src` et `back/src`.
5. **Backend par module** : `back/src/<domaine>/` avec service + contrôleur + DTO. Les règles
   métier vivent dans les services, jamais dans les contrôleurs.
6. **Scoring centralisé** : `back/src/matches/scoring.ts` est la seule implémentation des points
   (R1/R2/R3). Classement et vues de match l'utilisent ; ne dupliquez pas la logique.
7. **Contrôles d'accès** : `JwtAuthGuard` sur toute route privée, `AdminGuard` sur les routes
   d'administration. Les règles R6/R7 se vérifient côté service (les contrôleurs ne font que
   déléguer).
8. **Comparaisons de dates** : toujours en instants absolus (`new Date(iso).getTime()`), jamais
   en chaînes locales. Les dates sont stockées en ISO UTC.
9. **ESM en backend** : les imports relatifs doivent finir par `.js`
   (`import { AppService } from './app.service.js'`).
10. **TypeScript strict**, pas de `any` non justifié. Les types partagés front sont dans
    `front/src/lib/types.ts` (miroir des DTO publics de l'API).
11. **UI en français** : libellés, messages d'erreur, dates (`Intl` `fr-FR`), toutes les chaînes
    visibles. Les identifiants de code (variables, routes, champs JSON) restent en anglais.
12. **Pas de `setState` synchrone dans un `useEffect`** : les chargements écrivent l'état après
    un `await` (règle eslint `react-hooks/set-state-in-effect` déjà activée).

## Tests

- Unitaire : `*.spec.ts` à côté du code (`back/src/**`), vitest. Base SQLite `:memory:` via
  `back/test/support/test-database.ts`.
- E2E : `back/test/app.e2e-spec.ts`, parcours HTTP complet (inscription → ligue → pronostic →
  résultat → classement) avec `DB_PATH=:memory:`.
- Toute évolution du scoring, des pronostics ou du classement doit conserver la couverture R1–R8 :
  `npm --prefix back run test` et `npm --prefix back run test:e2e` doivent passer.
- Front : pas de suite de tests automatisés ; valider manuellement les parcours modifiés
  (`npm run dev`, puis navigateur) avant de conclure.

## Vérifications avant de rendre

```bash
npm run lint && npm run build && npm run test
npm --prefix back run test:e2e
```

## skills/

`skills/<slug>/SKILL.md` avec frontmatter YAML :

```md
---
name: slug
description: Use when <déclencheur>. <comportement, description ≤ 60 caractères>
---
```

Une compétence par sujet, impérative, avec les vraies commandes et les pièges connus. Étendre une
compétence existante plutôt que d'en créer une quasi identique.
