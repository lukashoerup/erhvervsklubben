# Erhvervsklubben

Rebuild of a Copenhagen club's members site (currently a Lovable app) — a better,
mobile-friendly frontend on the SAME Supabase backend. Old site stays live until
cutover; production data must never be lost.

## Commands
- Test: `npm test`
- Build: `npm run build`
- Lint: `npm run lint`
- Dev: `npm run dev`

## Contract (non-negotiable)
- Run test + build + lint BEFORE every commit. NEVER commit on red.
- Work on a branch `task/T<id>-<slug>`. Never directly on main.
- Commit per completed task (atomic — rollback = one revert).
- NEVER add dependencies without Lukas's approval.
- Production data changes only through a migration that is committed, guarded
  (writes nothing on a fresh stack), re-runnable, and read back after writing.
- NEVER touch: `~/.secrets/`, `~/backups/`, `.env`.
- Dev/CI NEVER holds prod credentials — only local stack + staging.
- Max 3 attempts on the same failing test → stop, note it in the task file, move on.
- Done = tests green + affected docs updated + task file moved to `tasks/done/`.

## Autonomy boundary (agreed with Lukas 2026-07-24; database rule changed 2026-09-05)
**Proceed without asking:** anything inside an approved plan/task file —
expanding agreed test suites, building pages per the reviewed spec, fixing red
tests, updating docs — and, since 2026-09-05, **the database**: reading
production, adding rows, additive migrations. Lukas: *"Kan vi gøre sådan at jeg
ikke skal acceptere alt du laver på databasen? Jeg tjekker alligevel ikke hvad
du udfører."* The Supabase tools are pre-approved in `.claude/settings.json`;
the safeguard moved from his thumb to the migration file (see Contract). **That file is
read only when this repository is the session's primary working directory** — a web
session started on two repositories ignores it and prompts for every call (2026-09-11).
Either way, batch database reads into one query: see the `moede` skill.
**Always stop and ask first:** anything that deletes or overwrites the club's
data, RLS changes (who can see what), new dependencies, deploys, cutover,
anything that costs money, secrets.
**Blocked on a decision?** Park it: write the question into the task file,
push, notify Lukas (Telegram if available), and continue with unblocked work.
Lukas answers via the Claude app; the answer gets committed to the task file.

## Start here after a fresh session
Read **docs/STATUS.md** — where we are, what's green, what's next. Then SETUP.md
to bring the local stack up. The repo is the memory: trust `git log` + a green
test run, never a status summary.

## Code Review Rules
- Apply `docs/WORKBENCH.md` before substantial work; initiate independent review.
- Check the idea's benefit and needless complexity as well as actual behavior.
- Flag changes that violate data/access boundaries or fail on a fresh database.
- Missing or stale independent review is pending, never approval.

## Document routing (read ONLY when needed)
| Working on... | Read first |
|---|---|
| Current status / what to do next | docs/STATUS.md |
| Shared review and critical project partner | docs/WORKBENCH.md |
| Components, dataflow, interfaces | docs/ARCHITECTURE.md |
| Running it, commands, gotchas | docs/SETUP.md |
| Decisions + why + open questions | docs/PROJECT.md |
| Dated gotchas / war-stories | docs/LEARNINGS.md |
| What the old app is (schema, RLS, routes, design) | docs/DISCOVERY.md |
| The rebuild plan + phases | docs/PLAN.md |
| Test spec + review findings | docs/PLAN-REVIEW.md |
| Verbatim schema/RLS to reproduce | docs/schema-snapshot-2026-07-23.sql |
| Recording a meeting from Lukas's message (bøder, fremmøde, sted) | `.claude/skills/moede/SKILL.md` — three database calls, not twenty |
| Cross-project patterns | `workbench` repo → context/PATTERNS.md |

## Stack
React 19 + Vite + TS + Tailwind v4 + supabase-js + React Router + TanStack Query
+ Recharts. Tests: Vitest + RTL (+ Playwright e2e later). Hosting: Vercel.

## Theme seam
All colors/spacing live as tokens in `src/index.css` (`@theme`). Components use
tokens only, so Lukas's Claude Design template reskins in one file (task T031/T070).

## Docs duty
Any change that invalidates a docs statement fixes it in the same commit.
New decisions → docs/PROJECT.md. Dated gotchas → `workbench` repo → context/LEARNINGS.md.
