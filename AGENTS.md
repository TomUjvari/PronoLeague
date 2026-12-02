# AGENTS.md — PronoLeague

Repo-level rules for AI agents and humans. Scope: **everything in this repo**. Per-app notes live in `front/AGENTS.md` and `back/AGENTS.md`; where they conflict with this file, this file wins.

## Layout

- `front/` — Next.js 16 (App Router, TypeScript, Tailwind v4, `src/` dir, import alias `@/*`)
- `back/` — NestJS 12 (TypeScript, **ESM**, vitest, oxlint)
- `skills/` — shared procedural knowledge for this repo (see `skills/README.md`)
- Root: one `.env`, one `.env.example`, one `README.md`, one root `package.json` with cross-app scripts

Both apps are plain npm projects. There is **no** npm workspace hoisting: each app has its own `node_modules`. Use `npm --prefix front …` / `npm --prefix back …` from the root.

## Hard rules

1. **One env file.** Read config from the root `.env` only. Do not create `front/.env*` or `back/.env*` (except Nest CLI tooling that writes its own keys — surface it instead).
2. **Never commit secrets.** `.env` is gitignored; update `.env.example` when you add a variable, and document the purpose in a comment.
3. **`NEXT_PUBLIC_*` is public.** Anything with that prefix ships to the browser. Never prefix secrets.
4. **Keep the apps separate.** Front talks to back over HTTP only (`NEXT_PUBLIC_API_URL`); no shared `src/` package, no cross-imports between `front/` and `back/`.
5. **Backend module boundaries.** Feature code goes in `back/src/<feature>/` as a Nest module (controller + service + DTOs); register it in `app.module.ts`. Don't pile logic into `app.controller.ts`.
6. **Frontend structure.** Routes in `front/src/app/`, reusable components in `front/src/components/`, server-side data access in `front/src/lib/`. Prefer React Server Components; add `"use client"` only when state/effects/browser APIs are needed.
7. **ESM discipline in `back/`.** Relative imports must include the `.js` extension (e.g. `import { AppService } from './app.service.js'`). The scaffold has no `@nestjs/observe` dependency anymore — don't reintroduce paid telemetry.
8. **TypeScript strict.** No `any` without a written reason. Types for API payloads live next to their feature, not in a global dump file.
9. **Tests.** Backend: colocate `*.spec.ts` (vitest). Frontend: Playwright not set up — if you add tests, propose the tooling first.
10. **Formatting.** `npm --prefix front run format --if-present`, `npm --prefix back run format` (prettier).

## Workflow expectations

- Verify changes by actually running them: `npm run build`, `npm run lint`, `npm run test`, and boot the affected app.
- Never access or modify files outside this repo without explicit permission.
- Update `README.md` when setup, scripts, or env variables change.
- Add a skill under `skills/` when you discover a reusable, non-obvious procedure (see below).

## skills/

`skills/<slug>/SKILL.md` with YAML frontmatter:

```md
---
name: slug
description: Use when <trigger>. <what it does, ≤60 chars total for description>
---

## Steps
...
```

Keep one skill per topic, imperative, with real commands and known pitfalls. Extend an existing skill before adding a near-duplicate.
