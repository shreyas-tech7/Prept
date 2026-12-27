# Prept — AI Interview Coach

Prept is a browser-based interview practice app for job seekers. Pick a role, answer interview questions out loud or by typing, and get a 1–10 score with strengths, improvements, a model answer and (for behavioral questions) a STAR breakdown from Google Gemini.

Live site: <https://prept-red-nine.vercel.app> (read-only; see [Status](#status)).

## Prerequisites

- Node.js 22.18 or newer (CI uses Node 22; the tests rely on Node's built-in TypeScript type stripping, on by default from Node 22.18 and Node 24)
- A free Supabase project (email/password auth and Postgres)
- A free Google Gemini API key: <https://aistudio.google.com/apikey>
- A browser with the Web Speech API for voice input (Chrome or Edge). There is a typing fallback.

## Quick Start

```bash
git clone https://github.com/shreyas-tech7/Prept.git
cd Prept
npm ci
cp .env.example .env.local
# Fill the three values in .env.local (see Environment Variables)
npm run dev
```

Open <http://localhost:3000>.

Then set up the database once: open your Supabase project's SQL editor and run [`supabase/schema.sql`](supabase/schema.sql). It creates the `sessions` and `responses` tables with Row Level Security policies.

Checks run in this repo on 2026-12-27 (Node v24.22.1, npm 11.19.1, no keys or `.env.local` present):

| Command | Result |
| --- | --- |
| `npm ci` | exit 0 |
| `npm run lint` | exit 0, "No ESLint warnings or errors" |
| `npx tsc --noEmit` | exit 0, no output |
| `npm test` | exit 0, 4 tests, 4 pass, 0 fail |
| `npm run build` | exit 0, compiled, static pages generated (13/13) |

With no `.env.local`, the production build and the landing page render. Sign-in, saved sessions and history need valid Supabase values; the AI routes also need a Gemini key. The landing page guest demo scores typed answers with a rule-based function in the browser (`components/landing/DemoSection.tsx`); it does not call Gemini.

## Environment Variables

| Name | Used by | Where to get it |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server Supabase clients | Supabase Dashboard → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser and server Supabase clients | Supabase Dashboard → Project Settings → API |
| `GEMINI_API_KEY` | Server only, via `lib/gemini.ts` from the two AI routes | <https://aistudio.google.com/apikey> |

`.env.local` is git ignored. The code does not read a Supabase service role key. Do not add one.

## Features

- Voice-to-text via the Web Speech API, with a typing fallback
- Gemini evaluation: 1–10 score, strengths, improvements, model answer, STAR breakdown for behavioral questions
- 6 suggested roles, 3 difficulty levels (entry, mid, senior), 3 interview types (behavioral, technical, mixed), and 3, 5 or 10 questions per session
- Paste a job description for tailored questions
- Dashboard stats and practice history with inline Q&A breakdown
- Guest demo on the landing page: one sample question, no sign-up, rule-based feedback in the browser

## Tech Stack

| Layer | Tool |
| --- | --- |
| Framework | Next.js 14.2.35 (App Router), React 18, TypeScript 5 |
| Styling | Tailwind CSS 3 + hand-rolled shadcn-style UI |
| Auth + DB | Supabase (`@supabase/ssr`, Postgres, Row Level Security) |
| AI | Google Gemini (`gemini-2.5-flash`) through `@google/genai` |
| Voice | Web Speech API (browser-native) |
| Fonts | DM Serif Display (headings) and DM Sans (body) |
| Deployment | Vercel |

No paid third-party services. Everything runs on free tiers.

## Database Setup

1. Open your Supabase project's SQL editor.
2. Run [`supabase/schema.sql`](supabase/schema.sql).
3. Row Level Security policies are in that file: users only see their own sessions and responses.

## Deployment

1. Push to GitHub.
2. Import the repo into Vercel.
3. Add the three environment variables in the Vercel dashboard.
4. Deploy.

## How It Works

1. **Choose your role** — pick one of the suggested roles or type a job title; optionally paste a job description.
2. **Answer out loud or type** — the Web Speech API transcribes speech live; type mode is always available.
3. **Get coached** — the answer goes to `/api/evaluate-answer`, is scored by Gemini, and returns strengths, improvements, a model answer and (for behavioral questions) a STAR breakdown.

Questions are generated one at a time through `/api/generate-question`. Earlier questions are sent back to the model so it does not repeat them. Answers are stored in `responses` through the user's Supabase session; `/api/end-session` sets the session score and marks it `completed`.

## Project Structure

```
Prept/
├── app/
│   ├── globals.css                # Design tokens + fonts
│   ├── layout.tsx                 # Root layout, metadata, toast provider
│   ├── page.tsx                   # Landing page (+ guest demo)
│   ├── auth/login | signup/       # Supabase email/password auth
│   ├── dashboard/                 # Stats + recent sessions
│   ├── session/new/               # 3-step setup wizard
│   ├── session/[id]/              # Active interview
│   ├── history/                   # Past sessions with inline Q&A breakdown
│   └── api/
│       ├── generate-question/     # Gemini → next question
│       ├── evaluate-answer/       # Gemini → score + feedback (saved to DB)
│       └── end-session/           # Computes average, marks complete
├── components/
│   ├── auth/                      # AuthForm
│   ├── ui/                        # button, card, badge, toast, dialog, …
│   ├── layout/                    # Navbar, Footer
│   ├── landing/                   # Hero, HowItWorks, Features, Demo, CTA
│   ├── session/                   # VoiceRecorder, QuestionCard, FeedbackCard,
│   │                              # ScoreRing, SessionSummary
│   ├── dashboard/                 # StatCard, RecentSessions
│   └── ThemeProvider.tsx          # Dark/light theme toggle
├── lib/
│   ├── supabase/{client,server}.ts
│   ├── gemini.ts                  # Lazy Gemini client + JSON parsing
│   ├── limits.ts                  # Input caps and allow lists for the AI routes
│   ├── prompts.ts                 # All AI prompts in one place
│   └── utils.ts                   # cn, date and score helpers
├── tests/limits.test.mjs          # Input check tests (node --test)
├── types/                         # Shared types and Web Speech typings
├── middleware.ts                  # Protects /dashboard, /session, /history
├── supabase/schema.sql
├── AGENTS.md, CLAUDE.md           # Rules for AI coding agents
├── PROJECT_CONTEXT.md             # Short state of the project
├── DECISIONS.md, RUNBOOK.md       # Decision log and ops steps
└── .github/workflows/ci.yml       # Required files, env check, gitleaks, install, lint, typecheck, test, build
```

## Status

As of 2026-12-27:

- `main` is at `f745bb1` (2026-12-05). The `CI` workflow's `checks` job passed on `main` on 2026-12-05 (run [47477825580](https://github.com/shreyas-tech7/Prept/actions/runs/47477825580)).
- <https://prept-red-nine.vercel.app> returned HTTP 200 on 2026-12-27.
- `PROJECT_CONTEXT.md` (2026-12-02) marks the project parked and says the Supabase project is paused. Supabase state was not re-checked in this pass. Sign-in and history do not work until it is restored; see [RUNBOOK.md](RUNBOOK.md).
- The last Vercel deploy date (2026-07-10) comes from the 2026-12-02 note and could not be verified from the repo.

## Testing

`npm test` runs 4 tests in `tests/limits.test.mjs` across allow lists, `isOneOf`, `normalizeQuestionType` and input size caps. Also run `npm run lint`, `npx tsc --noEmit` and `npm run build`. CI (`.github/workflows/ci.yml`) runs all of these plus a required-files check, a check that no env file is committed, and a gitleaks secret scan.

## Not Built Yet

- Rate limiting on the AI routes
- Automatic closing of sessions left in progress
- Route and UI tests (only the input checks have tests)
- Next.js 16 and React 19 upgrade to clear the security advisories below

## Known Issues

- `npm audit` on 2026-12-27 reports 8 vulnerabilities (1 critical, 5 high, 2 moderate). `npm audit` says the fix for the Next.js advisories is a breaking upgrade to `next@16.5.3`, and `eslint-config-next` also moves to 16. Some dev-dependency fixes are available through `npm audit fix`; others need `--force`. No dependency was changed in this pass.
- A session the user leaves early stays `in_progress` until the user resumes it from History and finishes it.
- The AI routes have no rate limit. They need a signed-in user and cap input size (see `lib/limits.ts`).
- The Supabase project is reported paused (see Status; not re-checked in this pass). While paused, sign-in and saved history do not work on the live site.

## Security Notes

- `/api/generate-question` and `/api/evaluate-answer` require a signed-in user. Input sizes are capped and interview type, difficulty and question type are checked against allow lists in `lib/limits.ts`.
- `/api/end-session` has no explicit sign-in check. It acts through the user's Supabase session, so Row Level Security blocks reads and updates for rows the user does not own.
- `GEMINI_API_KEY` is read server-side only in `lib/gemini.ts` (called from `app/api/generate-question` and `app/api/evaluate-answer`); it is never exposed to the browser.
- All database access goes through the user's Supabase session and Row Level Security.
- Model JSON output is parsed defensively (markdown fences stripped, wrapped in try/catch).

## Docs

- [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) — short state of the project
- [DECISIONS.md](DECISIONS.md) — decision log
- [RUNBOOK.md](RUNBOOK.md) — local run, deploy, rollback and key rotation steps
- [AGENTS.md](AGENTS.md) — rules for AI coding agents
- [.env.example](.env.example) — environment variable names
- [supabase/schema.sql](supabase/schema.sql) — tables and RLS policies

## References

- Google Gemini API: <https://ai.google.dev/gemini-api/docs>
- Supabase Docs: <https://supabase.com/docs>
- Web Speech API: <https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API>
- STAR method: <https://en.wikipedia.org/wiki/Situation,_task,_action,_result>
