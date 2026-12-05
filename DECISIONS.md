# DECISIONS.md

What we chose and why. Newest entry on top, right after the --- line.
Never delete an entry. If a choice changes, add a new entry and mark the old one
`Status: Replaced by D-00X`.

Entry format:

```
## D-00X: Title
- Date: YYYY-MM-DD
- Status: Accepted | Replaced by D-00X
- Decision: what we chose
- Why: the reason
- Options we skipped: what else we looked at, and why not
- Undo cost: low | medium | high, and what undoing would take
```

---

## D-001: December 2026 cleanup
- Date: 2026-12-02
- Status: Accepted
- Decision: December 2026 cleanup: standard files, CI checks, fixes listed in PR
- Why: The repo had no CI, no agent rules and AI routes that anyone could call without signing in. That let strangers spend the Gemini quota.
- Options we skipped: A Next.js 16 upgrade (major change, needs its own PR and a live test). A rate limiter (needs a store such as Upstash or Supabase, and the database is paused).
- Undo cost: Revert the merge commit
