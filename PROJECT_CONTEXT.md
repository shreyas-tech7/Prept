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
- Prompts: `lib/prompts.ts`. Gemini client: `lib/gemini.ts`. Input caps: `lib/limits.ts`.
- Schema and RLS: `supabase/schema.sql`.

## Current state (2026-12-02)

- Parked. Last Vercel deploy 2026-07-10 (READY).
- The Supabase project is PAUSED. Sign in and history do not work until it is restored.
- Lint, typecheck, build and the input check tests pass.
- Next.js 14 still carries advisories that only a major upgrade fixes.

## Next work

1. Owner decides: restore the Supabase project or leave the app parked.
2. Upgrade Next.js 14 to 16 and React 18 to 19 to clear the remaining advisories.
3. Add a few route tests (auth gate, size caps, JSON parse failure).
