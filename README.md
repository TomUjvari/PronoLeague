# PronoLeague

Monorepo skeleton: **Next.js 16** front end (`/front`) and **NestJS 12** API (`/back`), sharing one git repo, one `.env`, one README, one `AGENTS.md`, and one `skills/` folder.

## Structure

```
PronoLeague/
├── front/              # Next.js (App Router, TS, Tailwind, src/)
├── back/               # NestJS (TS, ESM, vitest)
├── skills/             # Shared agent skills (procedural knowledge for this repo)
├── .env                # Shared runtime config for BOTH apps (not committed)
├── .env.example        # Documented template
├── AGENTS.md           # Conventions for AI agents / contributors
├── package.json        # Root scripts: run both apps together
└── README.md
```

## Requirements

- Node.js ≥ 20 (developed on v25)
- npm ≥ 10

## First-time setup

```bash
npm run install:all   # root + front + back dependencies
cp .env.example .env  # first clone only — .env already exists locally
```

## Develop

```bash
npm run dev        # both: front on :3000, back on :3001
npm run dev:front  # front only
npm run dev:back   # back only (watch mode)
```

| App | URL |
| --- | --- |
| Front | http://localhost:3000 |
| Back  | http://localhost:3001/api |

## Build, lint, test

```bash
npm run build   # back then front
npm run lint    # both
npm run test    # back (vitest)
```

## Environment

There is exactly **one** `.env`, at the repo root. Nothing reads `front/.env` or `back/.env`.

- `front/next.config.ts` loads it with `dotenv` before the build starts, so `NEXT_PUBLIC_*` values are inlined at build time.
- `back/src/app.module.ts` loads it with `@nestjs/config` (`envFilePath: ['../.env']`, resolved from `back/`).

Only `NEXT_PUBLIC_*` variables reach the browser. Treat everything else as server-only and never expose `JWT_SECRET` or database credentials to the client.

See `.env.example` for the full list.

## Notes

- NestJS runs as **ESM** (`"type": "module"`): relative imports inside `back/src` must end in `.js`, even in `.ts` files.
- The generated `front/AGENTS.md` and `back/AGENTS.md` are framework scaffold docs; the root `AGENTS.md` governs the repo.
