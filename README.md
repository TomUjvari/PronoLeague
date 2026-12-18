# PronoLeague

Ligue de pronostics entre amis : les joueurs pronostiquent le score des matchs, les points sont
calculés automatiquement dès que le résultat est saisi, et chaque ligue a son propre classement.

Monorepo : **Next.js 16** (front, interface 100 % en français) + **NestJS 12** (API), une seule
base git, un seul `.env`, un seul `README.md`, un seul `AGENTS.md`, un seul dossier `skills/`.

## Fonctionnalités

- Inscription et connexion (cookie httpOnly, JWT 7 jours).
- Créer une ligue → elle reçoit un code d'invitation unique (8 caractères, sans caractères ambigus).
- Rejoindre une ligue avec ce code.
- Liste des matchs à venir, avec formulaire de pronostic.
- Pronostic (score domicile / extérieur) modifiable jusqu'au coup d'envoi.
- Un administrateur crée les matchs et saisit les résultats finaux.
- Points calculés automatiquement à partir du résultat.
- Classement par ligue, visible uniquement par ses membres.

## Règles métier

| Code | Règle |
| --- | --- |
| R1 | Un score exact rapporte 3 points. |
| R2 | La bonne issue (victoire domicile, nul, victoire extérieur) sans le score exact rapporte 1 point. |
| R3 | Une mauvaise issue rapporte 0 point. |
| R4 | Un pronostic n'est accepté que strictement avant le coup d'envoi. Les dates sont comparées en instants absolus (UTC). |
| R5 | Un joueur a un seul pronostic par match, modifiable jusqu'au coup d'envoi. |
| R6 | Seuls les membres d'une ligue voient son classement. |
| R7 | Les pronostics des autres membres ne sont visibles qu'après le coup d'envoi. |
| R8 | À égalité de points, le joueur avec le plus de scores exacts passe devant. |

Chaque règle est couverte par au moins un test (voir le tableau « Couverture des règles » plus bas).

## Structure

```
PronoLeague/
├── front/                    # Next.js (App Router, TS, Tailwind v4, src/)
│   └── src/
│       ├── app/              # routes : /, /connexion, /inscription, /ligues, /ligues/[id], /matchs, /admin
│       ├── components/       # auth-provider, site-header, match-card, standings-table, require-auth
│       └── lib/              # api (client HTTP), types, format (dates/points en français)
├── back/                     # NestJS (TS, ESM, vitest, oxlint)
│   └── src/
│       ├── auth/             # inscription, connexion, JWT, hachage scrypt
│       ├── leagues/          # ligues, code d'invitation, classement (standings.service)
│       ├── matches/          # matchs, pronostics, scoring (scoring.ts)
│       ├── database/         # SQLite (node:sqlite), schéma, helpers SQL
│       └── common/           # gardes JWT/admin, décorateur CurrentUser
├── skills/                   # savoir-faire réutilisable (voir skills/README.md)
├── docs/                     # décisions (0001-stack), spécification v1, modèle de données
├── JOURNAL.md                # journal des prompts (une ligne par prompt important)
├── .env                      # configuration partagée des deux applications (non versionné)
└── package.json              # scripts racine (dev / build / lint / test)
```

## Prérequis

- Node.js ≥ 20 (développé sur v25 — `node:sqlite` est utilisé, aucune compilation native)
- npm ≥ 10

## Démarrage

```bash
npm run install:all   # dépendances racine + front + back
npm run dev           # front http://localhost:3000, API http://localhost:3001/api
```

Au premier démarrage, l'API crée la base SQLite (`back/data/pronoleague.db`) et le compte
administrateur déclaré dans `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).

**Compte administrateur par défaut (local)** : `admin@pronoleague.local` / `admin12345`
— à changer dans le `.env` avant tout déploiement.

## Configuration

Un seul `.env`, à la racine. Les deux applications le lisent :

- front : `front/next.config.ts` (dotenv, avant compilation → `NEXT_PUBLIC_*` inlinés)
- back : `back/src/app.module.ts` (`ConfigModule`, `envFilePath: ['../.env']`)

| Variable | Rôle |
| --- | --- |
| `API_PORT`, `API_PREFIX` | Port et préfixe de l'API (3001 / `api`) |
| `CORS_ORIGIN` | Origines autorisées (séparées par des virgules) |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Signature et durée de vie des jetons |
| `DB_PATH` | Fichier SQLite (`data/pronoleague.db`, ou `:memory:`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Administrateur créé au démarrage s'il n'existe pas |
| `NEXT_PUBLIC_API_URL` | URL de l'API vue par le navigateur |

Seules les variables `NEXT_PUBLIC_*` atteignent le navigateur.

## API

Préfixe `/api`. Authentification par cookie `pl_token` (ou en-tête `Authorization: Bearer …`).

| Méthode | Route | Accès |
| --- | --- | --- |
| POST | `/auth/register` | public |
| POST | `/auth/login` | public |
| POST | `/auth/logout` | public |
| GET | `/auth/me` | authentifié |
| GET | `/leagues` | authentifié |
| POST | `/leagues` | authentifié |
| POST | `/leagues/join` | authentifié |
| GET | `/leagues/:id` | membre (R6) |
| GET | `/leagues/:id/standings` | membre (R6) |
| GET | `/matches?scope=upcoming\|finished\|all` | authentifié |
| GET | `/matches/:id` | authentifié |
| GET | `/matches/:id/predictions` | authentifié, 403 avant coup d'envoi (R7) |
| PUT | `/matches/:id/prediction` | authentifié (R4, R5) |
| POST | `/matches` | administrateur |
| POST | `/matches/:id/result` | administrateur |
| GET | `/health` | public |

## Scripts

```bash
npm run dev          # les deux applications
npm run dev:front    # front seul
npm run dev:back     # API seule (watch)
npm run build        # back puis front
npm run lint         # eslint (front) + oxlint (back)
npm run test         # tests unitaires de l'API (vitest)
npm --prefix back run test:e2e   # parcours HTTP complet
```

## Couverture des règles

| Règle | Test |
| --- | --- |
| R1 | `back/src/matches/scoring.spec.ts` — « un score exact rapporte 3 points » |
| R2 | `back/src/matches/scoring.spec.ts` — « la bonne issue sans le score exact rapporte 1 point » |
| R3 | `back/src/matches/scoring.spec.ts` — « une mauvaise issue rapporte 0 point » |
| R4 | `back/src/matches/matches.service.spec.ts` — « pronostic accepté uniquement strictement avant le coup d'envoi » (+ e2e) |
| R5 | `back/src/matches/matches.service.spec.ts` — « un seul pronostic par match, modifiable » |
| R6 | `back/src/leagues/leagues.service.spec.ts` + `back/test/app.e2e-spec.ts` — « seuls les membres voient le classement » |
| R7 | `back/src/matches/matches.service.spec.ts` — « pronostics masqués jusqu'au coup d'envoi » (+ e2e) |
| R8 | `back/src/leagues/standings.spec.ts` — « à points égaux, le plus de scores exacts passe devant » |

## Réinitialiser les données locales

```bash
rm -rf back/data            # supprime la base SQLite
npm --prefix back run start:dev   # recrée le schéma + le compte admin
```
