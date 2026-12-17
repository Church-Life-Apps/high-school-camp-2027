# CLAUDE.md

## Project context

High School Camp 2027 site. Next.js 16 (App Router, `cacheComponents`) — read `AGENTS.md` and `node_modules/next/dist/docs/` before writing Next code. Neon Postgres (`src/lib/db.ts`), Cloudflare R2 photos (`src/lib/storage.ts`), Resend email, Tailwind 4 with `hsc-*` colors.

- **Schema:** `db/schema.sql`, idempotent; apply with `npm run db:setup` after changing it.
- **Auth:** `/admin/*` uses `requireAdmin()`; leaders sign in at `/upload` with name, small group and the shared `LEADER_PASSWORD`; their challenge photos are locked to that group server-side (`requireUploader()`). Every server action re-checks auth.
- **Pattern:** pure, tested rules in `src/lib/*-rules.ts`; DB access in `src/lib/*.ts` (`server-only`); actions in `actions.ts` files.
- **Camp scoring:** small groups = teams. `/admin/groups` (groups JSON), `/admin/challenges` "SG challenges" (challenges JSON + photo entries), `/admin/verses` (verse points JSON, verse form + memorized-verses JSON), `/admin/activities` (points per group, winners), `/admin/scores` (weights + standings), public `/standings` (polls `/api/standings`). Score = Σ category points × that category's weight share (verse points come from the uploaded list, 1 pt if unlisted). Logic: `src/lib/camp-rules.ts`.
- **Check:** `npm test`, `npx tsc --noEmit`, `npx eslint src`; use the `verify` skill to check in the browser on localhost.
- **Visual changes:** after any UI change, look at it yourself in Chrome (Claude in Chrome, the Mac browser) on `localhost:3000` before reporting done. Don't write test data to the database.

## Guidelines

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.