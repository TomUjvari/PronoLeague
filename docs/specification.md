# Spécification — PronoLeague (v1)

- **Version** : v1 (TD2, étape 2) — remplace `docs/specification-v0.md`
- **Source** : liste des fonctionnalités (TD1 §1) + règles métier R1–R8, transformées en user
  stories avec critères d'acceptation testables.
- **Méthode** : prompt structuré (rôle / contexte / fonctionnalités / règles / consigne / format),
  précédé d'une phase de planification et suivi d'une auto-critique.

## Acteurs

- **Visiteur** : pas de compte.
- **Joueur** : compte créé, peut créer/rejoindre des ligues et pronostiquer.
- **Administrateur** : joueur avec `is_admin = 1`, crée les matchs et saisit les résultats.

## User stories

### US-01 — S'inscrire
En tant que **visiteur**, je veux **créer un compte** afin de **participer aux ligues**.

- Étant donné une adresse email inconnue et un mot de passe d'au moins 8 caractères, quand je
  m'inscris, alors le compte est créé (201), le mot de passe est stocké haché (`scrypt` + sel) et je
  reçois un cookie `pl_token` `httpOnly`.
- Étant donné une adresse email déjà utilisée, quand je m'inscris, alors la réponse est 409 et aucun
  second compte n'est créé.
- Étant donné un mot de passe trop court, quand je m'inscris, alors la réponse est 400.

### US-02 — Se connecter et se déconnecter
En tant que **joueur**, je veux **me connecter** afin de **retrouver mes ligues et mes pronostics**.

- Étant donné un email et un mot de passe valides, quand je me connecte, alors je reçois un cookie
  `pl_token` valable 7 jours et `GET /auth/me` renvoie mon profil.
- Étant donné un mot de passe erroné, quand je me connecte, alors la réponse est 401.
- Quand je me déconnecte, alors le cookie est effacé et les routes privées répondent 401.

### US-03 — Créer une ligue
En tant que **joueur**, je veux **créer une ligue** afin de **jouer avec mes amis**.

- Quand je crée une ligue avec un nom, alors elle reçoit un code d'invitation de 8 caractères,
  unique en base, sans caractères ambigus (0/O, 1/I/L).
- Le créateur est membre de la ligue immédiatement (`league_members`), dans la même transaction.
- Deux ligues ne peuvent jamais partager le même code (contrainte `UNIQUE` sur `invite_code`).

### US-04 — Rejoindre une ligue
En tant que **joueur**, je veux **rejoindre une ligue avec son code** afin de **participer à son
classement**.

- Étant donné un code valide, quand je rejoins, alors je deviens membre (201) et la ligue apparaît
  dans ma liste.
- Étant donné un code inconnu, quand je rejoins, alors la réponse est 404.
- Étant donné un code que j'utilise déjà, quand je rejoins, alors je reste membre une seule fois
  (pas de doublon, réponse idempotente).

### US-05 — Voir les matchs à venir
En tant que **joueur**, je veux **voir la liste des matchs à venir** afin de **savoir sur quoi
pronostiquer**.

- Quand je demande `GET /matches`, alors je reçois uniquement les matchs dont le coup d'envoi est
  postérieur à l'instant courant, triés par coup d'envoi croissant.
- Chaque match expose `homeTeam`, `awayTeam`, `kickoffAt` (ISO 8601 UTC, suffixe `Z`) et son statut
  (`upcoming`, `live`, `finished`).
- Un visiteur non connecté reçoit 401.

### US-06 — Saisir et modifier son pronostic (R4, R5)
En tant que **joueur**, je veux **pronostiquer le score d'un match et le corriger** afin de
**marquer des points**.

- Étant donné un match dont le coup d'envoi est dans le futur, quand j'envoie `PUT
  /matches/:id/prediction` avec deux entiers ≥ 0, alors mon pronostic est créé ou remplacé (200).
- Étant donné un match dont le coup d'envoi est **passé, ou à l'instant exact**, quand je pronostique,
  alors la réponse est 400 (R4).
- Les dates sont comparées comme des **instants absolus** : `2026-12-05T21:00:00+01:00` vaut
  `2026-12-05T20:00:00Z`.
- Un joueur n'a jamais deux pronostics pour le même match : une modification met à jour la ligne
  existante (`UNIQUE (user_id, match_id)`) (R5).
- Étant donné un score négatif, non entier ou non numérique, quand je pronostique, alors la réponse
  est 400.
- Dès que le résultat du match est connu, les pronostics sont fermés (400).

### US-07 — Saisir le résultat d'un match
En tant qu'**administrateur**, je veux **saisir le résultat final** afin de **déclencher le calcul
des points**.

- Quand un administrateur envoie `POST /matches/:id/result` avec deux entiers ≥ 0, alors le match
  passe au statut `finished` et le résultat est horodaté (`result_entered_at`, `result_entered_by`).
- Quand un joueur non administrateur appelle cette route, alors la réponse est 403.
- Quand un administrateur crée un match (`POST /matches`), alors `kickoffAt` est stocké en UTC.

### US-08 — Calcul automatique des points (R1, R2, R3)
En tant que **joueur**, je veux **que mes points soient calculés automatiquement** afin de **savoir
ce que vaut mon pronostic**.

- Étant donné le résultat 2-1 et mon pronostic 2-1, quand le résultat est saisi, alors j'obtiens
  **3 points** (R1), y compris pour un nul exact 0-0 ou 2-2.
- Étant donné le résultat 2-1 et mon pronostic 3-0, quand le résultat est saisi, alors j'obtiens
  **1 point** (bonne issue sans le score exact) (R2), y compris pour un nul prédit avec un autre
  score de nul.
- Étant donné le résultat 2-1 et mon pronostic 1-2, quand le résultat est saisi, alors j'obtiens
  **0 point** (R3).
- Le calcul vit dans une seule fonction (`scorePrediction`, `back/src/matches/scoring.ts`), utilisée
  par les vues de match et par le classement.

### US-09 — Consulter le classement de sa ligue (R6)
En tant que **membre d'une ligue**, je veux **voir le classement** afin de **me situer face à mes
amis**.

- Quand un membre demande `GET /leagues/:id/standings`, alors il reçoit les membres de la ligue
  classés avec points, nombre de scores exacts, nombre de bonnes issues et nombre de pronostics.
- Quand un joueur qui n'est pas membre demande ce classement, alors la réponse est 403.
- Les points pris en compte sont ceux des matchs terminés, recalculés à partir des résultats
  (aucun point stocké).

### US-10 — Voir les pronostics des autres après le coup d'envoi (R7)
En tant que **joueur**, je veux **voir les pronostics des autres après le coup d'envoi** afin de
**comparer nos intuitions**.

- Étant donné un match dont le coup d'envoi est dans le futur et sans résultat, quand je demande
  `GET /matches/:id/predictions`, alors la réponse est 403.
- Étant donné un match dont le coup d'envoi est passé, quand je demande ces pronostics, alors je
  reçois les pronostics de tous les joueurs, avec les points s'ils sont connus.
- Étant donné un match dont le résultat est saisi, les pronostics sont visibles même si le coup
  d'envoi n'est pas encore arrivé (plus rien à copier).

### US-11 — Départage au classement (R8)
En tant que **membre d'une ligue**, je veux **être classé devant à égalité de points si j'ai plus de
scores exacts** afin que **le classement soit équitable**.

- Étant donné deux joueurs à égalité de points, quand l'un a plus de scores exacts, alors il est
  classé devant.
- Étant donné deux joueurs à égalité de points et de scores exacts, alors ils partagent le même rang
  (égalité stricte, départage stable par nom pour l'affichage).
- Le classement est recalculé à chaque appel ; il ne dépend d'aucun champ « points » en base.

### US-12 — Classement accessible aux seuls membres et perspectives
En tant que **joueur**, je veux **que ma ligue reste privée** afin de **jouer entre amis**.

- Quand un utilisateur authentifié mais non membre appelle `GET /leagues/:id` ou
  `GET /leagues/:id/standings`, alors la réponse est 403.
- Quand un visiteur appelle une route privée, alors la réponse est 401.
- (Reporté au TD3+) Un pronostic ne peut être saisi que dans une ligue dont le joueur est membre :
  aujourd'hui le pronostic est lié au joueur et au match, pas à la ligue ; le classement ne compte
  que les membres de la ligue (`StandingsService` ignore les non-membres).

## Matrice de traçabilité R1–R8 → user stories

| Règle | User stories | Test de référence |
| --- | --- | --- |
| R1 — score exact = 3 points | US-08 | `back/src/matches/scoring.spec.ts` (dont nul exact) |
| R2 — bonne issue = 1 point | US-08 | `back/src/matches/scoring.spec.ts` |
| R3 — mauvaise issue = 0 point | US-08 | `back/src/matches/scoring.spec.ts` |
| R4 — pronostic strictement avant le coup d'envoi (UTC) | US-06 | `scoring.spec.ts` (`canSubmitPrediction`), `matches.service.spec.ts` |
| R5 — un seul pronostic, modifiable | US-06 | `matches.service.spec.ts`, `schema.spec.ts` (`UNIQUE`) |
| R6 — classement réservé aux membres | US-03, US-04, US-09, US-12 | `leagues.service.spec.ts`, `app.e2e-spec.ts` |
| R7 — pronostics visibles après le coup d'envoi | US-10 | `matches.service.spec.ts`, `app.e2e-spec.ts` |
| R8 — départage par scores exacts | US-11 | `back/src/leagues/standings.spec.ts` |

Aucune règle R1–R8 sans user story ; aucune user story sans critère d'acceptation vérifiable.

## Comparaison v0 (TD1) / v1 (TD2)

| Critère | v0 (TD1) | v1 (TD2) |
| --- | --- | --- |
| Nombre de user stories | *v0 absente du dépôt* | 12 |
| Règles R1–R8 couvertes (sur 8) | *v0 absente du dépôt* | 8 / 8 (voir matrice ci-dessus) |
| Hypothèses inventées par l'IA | *v0 absente du dépôt* | 1 hypothèse assumée : le pronostic est lié au joueur, pas à la ligue (US-12, reportée au TD3) |
| Critères d'acceptation testables | *v0 absente du dépôt* | 12 stories, chacune avec des critères « étant donné… quand… alors… » |
| Ce qui explique la différence | — | Prompt structuré (rôle, contexte, fonctionnalités, **règles R1–R8**, format imposé) + phase de planification + auto-critique, au lieu d'un zero-shot sur la seule liste de fonctionnalités. |

> **Trou à combler** : `docs/specification-v0.md` (et `docs/experiences-td1.md`) ne sont pas dans le
> dépôt à ce jour. La colonne v0 doit être remplie dès que la v0 est restaurée (5 minutes, TD2 §0 :
> « S'il vous manque la spécification v0, faites-la en premier »).

## Points laissés ouverts (à trancher au TD3)

1. Le pronostic appartient au joueur et au match, pas à une ligue : deux ligues voient le même
   classement pour un joueur donné (le classement filtre sur les membres).
2. Les ligues ne filtrent pas les matchs : tous les matchs de la base sont pronostiquables.
3. Pas de clôture automatique d'une ligue ni de règle pour les matchs annulés/reportés.
