# Modèle de données — PronoLeague

Base : **SQLite** (`node:sqlite`, fichier `back/data/pronoleague.db`).
Le schéma est créé au démarrage par `back/src/database/database.service.ts` (constante `SCHEMA`).

## Diagramme (Mermaid)

```mermaid
erDiagram
    USERS ||--o{ LEAGUES : "possède"
    USERS ||--o{ LEAGUE_MEMBERS : "adhère"
    LEAGUES ||--o{ LEAGUE_MEMBERS : "compte"
    USERS ||--o{ PREDICTIONS : "saisit"
    MATCHES ||--o{ PREDICTIONS : "reçoit"
    USERS ||--o{ MATCHES : "saisit le résultat"

    USERS {
        INTEGER id PK
        TEXT email UK "unique, minuscule"
        TEXT name
        TEXT password_hash "scrypt$sel$hash"
        INTEGER is_admin "0/1"
        TEXT created_at "ISO UTC"
    }

    LEAGUES {
        INTEGER id PK
        TEXT name
        TEXT invite_code UK "8 caractères, unique"
        INTEGER owner_id FK
        TEXT created_at "ISO UTC"
    }

    LEAGUE_MEMBERS {
        INTEGER league_id PK, FK
        INTEGER user_id PK, FK
        TEXT joined_at "ISO UTC"
    }

    MATCHES {
        INTEGER id PK
        TEXT competition
        TEXT home_team
        TEXT away_team
        TEXT kickoff_at "ISO UTC"
        INTEGER home_score "NULL tant que non saisi, >= 0"
        INTEGER away_score "NULL tant que non saisi, >= 0"
        TEXT result_entered_at "ISO UTC"
        INTEGER result_entered_by FK
    }

    PREDICTIONS {
        INTEGER id PK
        INTEGER user_id FK
        INTEGER match_id FK
        INTEGER home_score ">= 0, entier"
        INTEGER away_score ">= 0, entier"
        TEXT created_at "ISO UTC"
        TEXT updated_at "ISO UTC"
    }
```

## Entités et attributs

### `users`
| Attribut | Type | Contrainte |
| --- | --- | --- |
| `id` | INTEGER | PK AUTOINCREMENT |
| `email` | TEXT | NOT NULL, **UNIQUE** (normalisé en minuscules à l'inscription) |
| `name` | TEXT | NOT NULL |
| `password_hash` | TEXT | NOT NULL (`scrypt` + sel, jamais le mot de passe en clair) |
| `is_admin` | INTEGER | NOT NULL, 0/1 |
| `created_at` | TEXT | NOT NULL, ISO 8601 UTC |

### `leagues`
| Attribut | Type | Contrainte |
| --- | --- | --- |
| `id` | INTEGER | PK |
| `name` | TEXT | NOT NULL |
| `invite_code` | TEXT | NOT NULL, **UNIQUE** — 8 caractères sur `ABCDEFGHJKMNPQRSTUVWXYZ23456789` (sans 0/O/1/I/L) |
| `owner_id` | INTEGER | NOT NULL, FK → `users(id)` |
| `created_at` | TEXT | NOT NULL, ISO UTC |

### `league_members`
| Attribut | Type | Contrainte |
| --- | --- | --- |
| `league_id` | INTEGER | FK → `leagues(id)` ON DELETE CASCADE |
| `user_id` | INTEGER | FK → `users(id)` ON DELETE CASCADE |
| `joined_at` | TEXT | NOT NULL, ISO UTC |

Clé primaire composite **`PRIMARY KEY (league_id, user_id)`** : un joueur ne rejoint une ligue
qu'une fois. Le créateur est inséré comme membre dans la même transaction que la création.

### `matches`
| Attribut | Type | Contrainte |
| --- | --- | --- |
| `id` | INTEGER | PK |
| `competition` | TEXT | NOT NULL, défaut `''` |
| `home_team`, `away_team` | TEXT | NOT NULL |
| `kickoff_at` | TEXT | NOT NULL, ISO 8601 **UTC** (comparé comme instant absolu) |
| `home_score`, `away_score` | INTEGER | NULL tant que le résultat n'est pas saisi ; `CHECK (typeof = 'integer' AND >= 0)` |
| `result_entered_at` | TEXT | ISO UTC |
| `result_entered_by` | INTEGER | FK → `users(id)` |

### `predictions`
| Attribut | Type | Contrainte |
| --- | --- | --- |
| `id` | INTEGER | PK |
| `user_id` | INTEGER | FK → `users(id)` ON DELETE CASCADE |
| `match_id` | INTEGER | FK → `matches(id)` ON DELETE CASCADE |
| `home_score`, `away_score` | INTEGER | NOT NULL, `CHECK (typeof = 'integer' AND >= 0)` |
| `created_at`, `updated_at` | TEXT | NOT NULL, ISO UTC |

**`UNIQUE (user_id, match_id)`** : un seul pronostic par joueur et par match (R5). La modification
est un `INSERT … ON CONFLICT (user_id, match_id) DO UPDATE`, donc pas de doublon possible.

## Contraintes garanties par le modèle (pas par le code)

| Exigence TD2 | Garantie | Test |
| --- | --- | --- |
| R5 — un pronostic par joueur et par match | `UNIQUE (user_id, match_id)` | `back/src/database/schema.spec.ts` |
| Unicité du code d'invitation | `leagues.invite_code UNIQUE` (+ génération par `uniqueCode()`) | `schema.spec.ts` |
| Un membre par ligue | `PRIMARY KEY (league_id, user_id)` | `schema.spec.ts` |
| Email unique | `users.email UNIQUE` | `auth.service.spec.ts` |
| Valeurs interdites (score négatif / non entier) | `CHECK` sur `predictions` et `matches` | `schema.spec.ts` |
| Intégrité référentielle | `FOREIGN KEY` + `PRAGMA foreign_keys = ON` | `schema.spec.ts` |
| Un joueur ne rejoint une ligue qu'une fois | PK composite + `joinByCode` idempotent | `leagues.service.spec.ts` |

Le contrôle applicatif (DTO `class-validator`) reste en première ligne pour renvoyer un 400 lisible ;
le `CHECK` SQLite est le filet de sécurité si un autre chemin d'écriture apparaît.

## Décision : les points sont-ils stockés ou recalculés ?

**Choix : recalculés à chaque affichage du classement, jamais stockés.**

Implémentation : `StandingsService.build` relit les pronostics des matchs terminés et appelle
`scorePrediction()` (`back/src/matches/scoring.ts`). Le même calcul sert aux vues de match
(`MatchesService.toView`, `predictionsForMatch`).

Justification :

1. **Une seule source de vérité** : `scoring.ts` est la seule implémentation de R1–R3. Stocker les
   points créerait un second endroit où la règle vit, avec le risque de désynchronisation.
2. **Correction d'un résultat** : si l'administrateur corrige un score mal saisi, le classement est
   juste immédiatement, sans script de recalcul ni migration de données.
3. **R8 (départage)** a besoin du nombre de scores exacts par joueur, pas seulement du total : il
   faudrait stocker deux compteurs de plus, tenus à jour à chaque changement de résultat.
4. **Coût** : une ligue entre amis = quelques dizaines de joueurs et de matchs ; la jointure
   `predictions ⨝ matches` est négligeable à cette échelle, et `idx_predictions_match` aide.
5. **Testabilité** : R1–R3 se testent sur une fonction pure, sans base.

Limite assumée : à plusieurs milliers de matchs par ligue, il faudrait matérialiser un cache
(`predictions.points` mis à jour à la saisie du résultat). Le point de bascule est
documenté ici plutôt que subi.

## Script de création du schéma (bonus)

Le DDL complet (tables, `CHECK`, `UNIQUE`, index) est la constante `SCHEMA` de
`back/src/database/database.service.ts`, exécutée au démarrage et dans les tests via une base
SQLite `:memory:` (`back/test/support/test-database.ts`). Aucun script de migration séparé à ce
stade : `CREATE TABLE IF NOT EXISTS` suffit au développement local.
