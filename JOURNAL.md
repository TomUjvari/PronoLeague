# Journal de prompts — PronoLeague

Une ligne par prompt important, pas par message. Le **verdict** et la **correction apportée** sont la
partie la plus utile : ils montrent ce qui a été vérifié, ce que l'IA a raté, et ce que vous en avez
fait.

| # | Objectif | Prompt (résumé) | Outil | Résultat | Verdict | Correction apportée |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Fiche de décision de stack | Rôle : architecte. Contexte : ligue de pronostics entre amis, équipe à l'aise en TypeScript. Tâche : comparer Next.js + NestJS, Laravel et Spring Boot sur 5 critères. | Ludiviine | Tableau des trois stacks, avantages et inconvénients. | Partiel | Versions annoncées fausses (NestJS « v9 »). Vérifiées sur npm et la doc officielle avant d'écrire docs/decisions/0001-stack.md. |
| 2 | Configuration partagée et SQLite | Un seul .env lu par Next.js et NestJS dans un monorepo sans workspaces ; base SQLite sans dépendance à compiler. | Ludiviine | Propose dotenv + better-sqlite3. | Partiel | better-sqlite3 exige une compilation native : remplacé par node:sqlite (module natif), node ≥ 20 requis. |
| 3 | Tests du calcul des points (R1–R3) | Rôle : développeur back-end. Règles R1 à R3 + 3 exemples « prono / résultat → points » en few-shot. Demande : tableau des cas limites. | Ludiviine | 8 cas proposés, dont un faux sur le nul exact (1 point au lieu de 3). | Partiel | Nul exact corrigé à 3 points, cas 0-0 et 2-2 ajoutés aux tests ; règle reformulée dans le prompt suivant. |
| 4 | Fenêtre de pronostic (R4) | Fonction pure canSubmitPrediction(kickoff, now) qui accepte un pronostic strictement avant le coup d'envoi, dates comparées en instants absolus. Coller les tests d'abord. | Ludiviine | Fonction correcte mais comparaison '>=' et now implicite (Date.now()). | Rejeté | Comparaison stricte '>', paramètre now injecté : le cas « pile à l'instant du coup d'envoi » devient testable. |
| 5 | Modèle de données | À partir de la spec v1 : entités, attributs, types, relations pour SQLite ; exiger les contraintes d'unicité, clés étrangères et valeurs interdites. | Ludiviine | Schéma avec UNIQUE(user_id, match_id), mais aucune activation des FK et aucun CHECK sur les scores. | Partiel | PRAGMA foreign_keys = ON, CHECK entier ≥ 0 sur predictions et matches, test back/src/database/schema.spec.ts. |
| 6 | Points stockés ou recalculés | Argumente en 10 lignes : stocker les points dans predictions ou les recalculer à chaque affichage du classement ? | Ludiviine | Recommande une colonne points mise à jour à la saisie du résultat. | Rejeté | Recalcul depuis scoring.ts : un résultat corrigé rend le classement juste immédiatement, et R8 a besoin des scores exacts. Choix justifié dans docs/modele-donnees.md. |
