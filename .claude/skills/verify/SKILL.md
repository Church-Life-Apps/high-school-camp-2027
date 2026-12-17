---
name: verify
description: Verify the HSC/27 site works on localhost — run checks, start the dev server, and exercise the admin camp-scoring flows (groups JSON, verses, challenges + photos, activities, weights, /standings). Use after changing the app, or when asked to test/verify/check it locally.
---

# Verify on localhost

Goal: prove a change works in the running app, not just that it compiles. Report what passed, what failed (with output), and what was skipped and why.

## 1. Static checks (always)

```bash
npm test                  # vitest: camp-rules, photo-rules, game engine
npx next typegen && npx tsc --noEmit
npx eslint src
```

Stop and fix before going further if any fail.

## 2. Database

`.env.local` must have `DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET` (plus the email vars, or `/admin` shows a setup notice). If `db/schema.sql` changed, run `npm run db:setup` (idempotent). Photo uploads also need the `R2_*` vars and `LEADER_PASSWORD`; without them, skip photo steps and say so.

**This points at a real (possibly live) Neon database.** Schema changes via `db:setup` are fine. For anything that needs camp data, use the fake-data script instead of typing data in by hand. The user approved it; it never touches real rows:

```bash
npm run verify:seed    # 2 "ZZ Test" groups, 2 challenges, verses, an activity, 2 photos (1 untagged, in zz-test-photos)
npm run verify:check   # compares /api/standings with the expected scores (run before changing anything)
npm run verify:clean   # deletes every zz-test row and R2 photo, puts the weights back; always run it at the end
```

- `seed` refuses while real camp data exists (the admin JSON imports replace whole lists). Then stay read-only and say so.
- Name anything you add in the browser `ZZ Test …` (groups, challenges, activities, verse references) so `clean` removes it. Never import the built-in "Use example" JSON as is: its names aren't marked.
- Before `seed` and after `clean`, count rows in the camp tables and photos; the counts must match.
- Sign in with throwaway passwords: restart your own dev server with `ADMIN_PASSWORD=local-… LEADER_PASSWORD=leader-…` env overrides, never the real ones.

## 3. Start the server

Check port 3000 first (`lsof -i :3000`); reuse a running dev server. Otherwise run `npm run dev` in the background, wait for `Ready`, and stop only the process you started when done.

## 4. Smoke test (no login needed)

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
curl -s http://localhost:3000/api/standings | head -c 500   # {"enabled":true,"standings":[...]}
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/standings
```

Watch the dev server output for errors.

## 5. Browser flows

Use the available browser tool (claude-in-chrome or the built-in browser) at http://localhost:3000. Sign in at `/admin` with `ADMIN_PASSWORD` (ask the user to type it if you don't have it — never print it).

1. **Small groups** `/admin/groups`: re-import the seeded groups as JSON (`ZZ Test Eagles`/`ZZ Test Hawks`) → groups and members listed. Re-import with a member removed who has a verse → a confirm checkbox must appear before anything is deleted.
2. **Verses** `/admin/verses`: pick a verse + group, tick members, Record → counts go up; recording the same verse again reports "already had it"; Undo removes it.
3. **SG challenges** `/admin/challenges`: the seeded challenges show in the progress grid (import only `ZZ Test` challenges). Upload a photo for a group + challenge → cell shows ✓ 1 and links to the photo folder.
4. **Activities** `/admin/activities`: add an activity with points per group → winner shown. **Verses**: upload verse points → points show in the list and the verse form.
5. **Scores** `/admin/scores`: per-category point totals × weight share add up to the score. Weights are percentages: a total other than 100% disables Save; Save → scores change.
6. **Live board** `/standings`: matches the admin standings, and refreshes within ~10 s after a change made in another tab.
7. **SG Leaders** `/upload` (with `LEADER_PASSWORD`): sign-in asks for name, small group and password; the challenge panel has no group picker and uploads count only for that group. Panels sit side by side on wide screens and stack on phones. Signed out, only `/standings` is public.
8. **Photo tagging** `/admin/photos?folder=zz-test-photos`: Tag stays disabled until a challenge and group are picked; Tag moves the photo to `challenges/<challenge>/<group>` and the score goes up; "Not a challenge" → Untag removes the points.

Take a screenshot of `/admin/scores` and `/standings` as evidence.

## 6. Clean up

Run `npm run verify:clean`, check the counts match the snapshot, restart your dev server without the throwaway passwords (or stop it if you started it), and close your browser tabs.
