# RUNBOOK.md

## Start locally

1. `npm ci`
2. `cp .env.example .env.local` and fill in the three values.
3. On first setup, run `supabase/schema.sql` in the Supabase SQL editor (Dashboard → SQL Editor → New query).
4. `npm run dev`, then open http://localhost:3000

If `.env.local` is missing or empty, the landing page and its guest demo still load, but protected pages redirect to login and sign-in cannot work.

## Stop

Press Ctrl+C in the terminal.

## Deploy

Vercel builds `main` on push. Set the three env vars in Vercel, Project Settings, Environment Variables.

## Roll back

In Vercel, open Deployments, pick the last good one and choose Promote to Production.
In git, revert the bad merge commit on `main` and push.

## Check health

- Open the landing page. The guest demo runs in the browser and needs no keys.
- Sign in and start a session. A question should appear within a few seconds.
- In the Supabase dashboard, confirm the project is Active, not Paused.

## Restore the database if it is paused (owner step)

The Supabase paused state was last reported on 2026-12-02 and was not re-checked in this pass. If the dashboard shows the project as Paused:

1. Open the Supabase dashboard and pick the prept project.
2. Choose Restore project. Free projects can take a few minutes.
3. Load the site and sign in to confirm.

## Rotate a key (owner steps)

1. Gemini: make a new key in Google AI Studio, set `GEMINI_API_KEY` in Vercel, redeploy, then delete the old key.
2. Supabase anon key: rotate in Supabase, Project Settings, API. Set `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel and redeploy.

## Common errors

- 401 "Sign in required" from an API route: the user is signed out, or the Supabase project is paused.
- 413 "Input too long": the answer or role is past the caps in `lib/limits.ts`.
- 500 "Failed to generate question": `GEMINI_API_KEY` is missing or the model returned bad JSON.
- 500 "Failed to evaluate answer": same cause as above, on the evaluate route.
- Sign in hangs: the Supabase project may be paused.
