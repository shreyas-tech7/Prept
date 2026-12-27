# PROJECT_CONTEXT.md

## Purpose

An AI interview coach in the browser. The user picks a role, answers questions out loud or by typing, and gets a score and coaching from Gemini.

## Stack

- Next.js 14 App Router, React 18, TypeScript, Tailwind 3.
- Supabase for auth (email and password) and Postgres with RLS.
- Google Gemini (`gemini-2.5-flash`) through `@google/genai`.
- Web Speech API in the browser for voice input.
- Vercel hosting.

## Where things live

- Pages and API routes: `app/`. AI routes: `app/api/generate-question`, `app/api/evaluate-answer`. Session close: `app/api/end-session`.
- Prompts: `lib/prompts.ts`. Gemini client: `lib/gemini.ts`. Input caps and allow lists: `lib/limits.ts`.
- Tests: `tests/limits.test.mjs` (4 tests).
- Schema and RLS: `supabase/schema.sql`.

## Current state (2026-12-27)

- Checked on 2026-12-27 (Node v24.22.1, npm 11.19.1, no keys in the environment): `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm test` (4 tests, 4 pass, 0 fail) and `npm run build` all pass.
- CI `checks` passed on `main` on 2026-12-05 (run 47477825580).
- https://prept-red-nine.vercel.app returned HTTP 200 on 2026-12-27. The last deploy date (2026-07-10, READY) is from the earlier 2026-12-02 note and was not verified from the repo.
- The owner marked the project parked. The Supabase project is reported PAUSED (2026-12-02); this was not re-checked. Sign in and history do not work until it is restored.
- `npm audit` on 2026-12-27 reports 8 vulnerabilities (1 critical, 5 high, 2 moderate). Next.js 14 still carries advisories that only a major upgrade fixes.

## Next work

1. Owner decides: restore the Supabase project or leave the app parked.
2. Upgrade Next.js 14 to 16 and React 18 to 19 to clear the remaining advisories.
3. Add a few route tests (auth gate, size caps, JSON parse failure).
