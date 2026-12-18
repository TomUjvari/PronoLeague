---
name: local-dev
description: Use when running or debugging the stack locally. Ports, env, admin, DB.
---

## Steps

1. Dependencies (once per clone): `npm run install:all` from the repo root.
2. Both apps: `npm run dev` → front http://localhost:3000, API http://localhost:3001/api.
3. One app: `npm run dev:front` / `npm run dev:back`.
4. API health: `curl http://localhost:3001/api/health`.
5. Admin login (default, from `.env`): `admin@pronoleague.local` / `admin12345`.
   The account is created at boot only if it does not exist.
6. Reset data: stop the API, `rm -rf back/data`, restart — schema and admin are recreated.

## Pitfalls

- **Only the root `.env` is read.** A `front/.env` or `back/.env` is ignored by design.
- **Env changes need a restart.** `NEXT_PUBLIC_*` values are inlined at dev start.
- **Nest ESM imports need `.js`** — missing extension fails at runtime, not at compile time.
- **Port clash.** Change `API_PORT`/`NEXT_PUBLIC_API_URL` for the back, and run the front with
  `npm --prefix front run dev -- -p 3002`; update `CORS_ORIGIN` to match.
- **Killing `npm run dev` can orphan children** (ports stay bound). Check
  `netstat -ano | grep LISTENING | grep -E ":3000|:3001"` and stop the leftover PIDs.
- **404 on every API call.** The back serves under `API_PREFIX` (`api`), so `/health` is
  `/api/health`.
- **Empty match list** is normal until an admin creates matches on `/admin`.
