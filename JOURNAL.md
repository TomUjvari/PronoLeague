# Journal de prompts — PronoLeague

Une ligne par prompt important, pas par message. Le **verdict** et la **correction apportée** sont la
partie la plus utile : ils montrent ce qui a été vérifié, ce que l'IA a raté, et ce que vous en avez
fait.

| # | Objectif | Prompt (résumé) | Outil | Résultat | Verdict | Correction apportée |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Fiche de décision de stack | Rôle : architecte. Contexte : ligue de pronostics entre amis, équipe à l'aise en TypeScript. Tâche : comparer Next.js + NestJS, Laravel et Spring Boot sur 5 critères. | Ludiviine | Tableau des trois stacks, avantages et inconvénients. | Partiel | Versions annoncées fausses (NestJS « v9 »). Vérifiées sur npm et la doc officielle avant d'écrire docs/decisions/0001-stack.md. |
| 2 | Configuration partagée et SQLite | Un seul .env lu par Next.js et NestJS dans un monorepo sans workspaces ; base SQLite sans dépendance à compiler. | Ludiviine | Propose dotenv + better-sqlite3. | Partiel | better-sqlite3 exige une compilation native : remplacé par node:sqlite (module natif), node ≥ 20 requis. |
