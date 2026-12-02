# skills/

Shared procedural knowledge for this repo — read by humans and AI agents.

One folder per topic, each with a `SKILL.md`:

```
skills/
└── local-dev/
    └── SKILL.md
```

## SKILL.md format

```md
---
name: local-dev
description: Use when running or debugging the local stack. Ports, env, common failures.
---

## When to use

...

## Steps

1. ...

## Pitfalls

- ...
```

Rules:

- `description` ≤ 60 characters, starts with `Use when …`, states the trigger and the behaviour.
- Imperative steps with exact commands. No filler, no history, no dates.
- One skill per topic. Extend an existing skill before adding a near-duplicate.
- If a command in a skill stops working, fix the skill in the same change.
