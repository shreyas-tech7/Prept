# AGENTS.md

Every agent (Claude Code, Cowork, Codex, Hermes) reads this file before it does anything.
Confirm with this first line in your reply: "Read AGENTS.md (version <date>)."

AGENT-RULES START (version 2026-11-30)
These are stand-in rules. The agents-kit installer replaces everything between the
START and END lines with the current shared rules. Do not edit this block by hand.

1. Do not ask questions. If something is not clear, write your assumption and continue.
2. Do not stop until you have a deliverable result.
3. Use free tools and free tiers only. Do not spend money.
4. Skip any step that needs a key, a sign-in or a payment. List it under "Manual steps".
5. Never commit secrets. Keys go in .env (git ignored). List every key in .env.example.
6. Ask before you delete files, rewrite history or change anything you cannot undo.
7. Write the least code that works. Test each step before the next step.
8. Record each real choice (stack, service, data model) in DECISIONS.md.
9. Keep README.md and PROJECT_CONTEXT.md true when setup or commands change.
10. End with a plain recap: what works, what is left, Manual steps.
AGENT-RULES END

## Project notes

Put rules that are only for this project below this line. The installer keeps them.

- Read PROJECT_CONTEXT.md next, then DECISIONS.md.
- Every AI route must check the signed-in user before it calls Gemini. Size caps and allow lists live in `lib/limits.ts`.
- All database reads and writes go through the user's Supabase session so RLS applies. Do not add a service role client.

### Commands

| Job | Command |
| --- | --- |
| Install | `npm ci` |
| Lint | `npm run lint` |
| Typecheck | `npx tsc --noEmit` |
| Test | `npm test` (node --test on `tests/*.test.mjs`) |
| Build | `npm run build` |
| Run | `npm run dev` then open http://localhost:3000 |

### Folder map

- `app/`: pages (landing, auth, dashboard, session, history) and API routes in `app/api/`.
- `components/`: UI parts by area (ui, layout, landing, session, dashboard).
- `lib/`: Supabase clients, Gemini client, prompts, input limits.
- `types/`: shared types and the Web Speech typings.
- `supabase/schema.sql`: tables and RLS policies.
- `middleware.ts`: redirects signed-out users away from /dashboard, /session and /history.
