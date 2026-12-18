# 0001 — Choix de la stack

- **Statut** : accepté
- **Date** : 2026-12-02
- **Portée** : tout le dépôt (front + back)

## Contexte

PronoLeague est une ligue de pronostics de football entre amis : inscription/connexion, ligues
privées avec code d'invitation, pronostics avant le coup d'envoi, saisie des résultats par un
administrateur, points calculés automatiquement (R1–R3) et classement par ligue (R6–R8). Le module
DEVE561 impose de livrer vite, par petites étapes, avec des tests pour chaque règle métier et un
linter propre.

L'équipe est déjà à l'aise avec **TypeScript** et **Node.js** (formation CDA : JS/TS, npm, tests
unitaires). Aucun membre n'a d'expérience de PHP, Java ou C#.

## Décision

| Élément | Choix |
| --- | --- |
| Langage | TypeScript (strict) |
| API | NestJS 12, modules par domaine, validation par DTO (`class-validator`) |
| Base de données | SQLite via `node:sqlite` (module natif de Node, aucune compilation) |
| Front | Next.js 16 (App Router, React 19, Tailwind v4) |
| Tests | Vitest (unitaires + e2e HTTP avec supertest) |
| Linter / formateur | oxlint `--type-aware` + Prettier (back), ESLint (front) |
| Dépôt | monorepo `front/` + `back/`, un seul `package.json` racine pour les scripts |

## Raisons et alternatives écartées

- Un seul langage (TypeScript) du schéma au JSX : pas de changement de contexte, types partagés par
  convention, un seul outillage npm.
- NestJS : modules, injection de dépendances et DTO validés donnent un emplacement naturel pour
  chaque règle R1–R8 (services testables sans HTTP), ce qu'Express nu ne cadrerait pas.
- Next.js : rendu React prêt à l'emploi, routage par dossiers, l'interface est entièrement en
  français ; React seul aurait demandé de monter nous-mêmes le routeur et le build.
- SQLite (`node:sqlite`) : base dans un fichier, zéro service à installer, pas de compilation
  native — suffisant pour une ligue entre amis ; une migration vers PostgreSQL reste possible
  derrière `DatabaseService`.
- Écartées : Laravel/PHP (aucun membre ne pratique), Spring Boot/Java (démarrage plus lourd),
  Express + React sans framework (moins de garde-fous, plus de code d'infrastructure).

## Conséquences

- `node:sqlite` impose Node ≥ 20 (développé sur Node 25) ; pas de dépendance native à compiler.
- Le back est en ESM : tout import relatif se termine par `.js`.
- Un seul `.env` à la racine, lu par les deux applications (voir `README.md`).
