---
name: local-dev
description: Use when running or debugging the stack locally. Ports, env, pitfalls.
---

## When to use

Starting the dev stack, hitting CORS/404s, or env values not taking effect.

## Steps

1. Dependencies (once per clone): `npm run install:all` from the repo root.
2. Both apps: `npm run dev` → front http://localhost:3000, back http://localhost:3001/api.
3. One app only: `npm run dev:front` / `npm run dev:back`.
4. Health check the API: `curl http://localhost:3001/api` (returns `Hello World!` from `AppController`).
5. Verify config is reaching the apps: change `APP_NAME` in the root `.env` and confirm both restart (back watches, front reloads `next.config.ts`).

## Pitfalls

- **Only the root `.env` is read.** A `front/.env` or `back/.env` is ignored by design.
- **Env changes need a restart.** `NEXT_PUBLIC_*` values are inlined at build/dev-start; restart Next after editing them.
- **Nest ESM imports need `.js`.** `import { X } from './x.js'` — omitting it fails at runtime, not compile time.
- **Port clash.** If 3000 or 3001 is taken, change `API_PORT`/`NEXT_PUBLIC_API_URL` for the back, and run front with `npm --prefix front run dev -- -p 3002`; update `CORS_ORIGIN` to match.
- **404 on every API call.** The back serves under the `API_PREFIX` set in `back/src/main.ts` (`api`), so `/health` is really `/api/health`.
