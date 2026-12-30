---
name: ugt-handoff
description: >
  Close out a work chunk by writing each result to its home: work state →
  `.claude/state/handoff.md`, feature status and changed knowledge →
  `docs/project-context/`, decisions → the project's decision log. Use at the END
  of any work chunk, even when the same person continues tomorrow — "บันทึกไว้",
  "บันทึกมติ", "จบงานแล้ว", "save state", "handoff", "checkpoint" — when a feature
  just finished, when a bug was just diagnosed and the fix is worth recording, or
  when the handoff file looks stale or contradicts the code. Also fills
  `/ugt-map` once for a project deployed earlier ("เติมสถานะแผนที่"). These files are the
  TEAM's committed memory, separate from Claude's auto memory. Not for DESIGN
  decisions ("บันทึกมติ design" → the stack's design skill), installing (→
  ugt-<stack>-full-setup), the first docs/project-context/ (→ ugt-context), or a
  stack-wide gotcha (→ /ugt-contribute). Formerly ugt-checkpoint.
---

# UGT Handoff — close the chunk, file every result where it belongs

## The two homes

| Home | Nature | Loaded |
| --- | --- | --- |
| `.claude/state/handoff.md` | **ของสด** — work state, changes weekly, deleted when resolved | every session (CLAUDE.md import) — ≤ 8 KB · Done ≤ 10 |
| `docs/project-context/` | **ความรู้** — what the system is, grows with the project | on demand (only `00-index.md` is always loaded) |

Auto memory (`~/.claude/projects/...`) is one person's machine. Anything the
team must share lives in these committed files — **on conflict, committed
files win**.

## Workflow

**"เติมสถานะแผนที่"** (the `/ugt-map` button, or server/test/prod on the map stay
"ยังไม่ยืนยัน" on a project already deployed) → follow
[references/status-backfill.md](references/status-backfill.md) instead of the steps below.

### Step 1 — update the handoff file (every run)

Read the existing `.claude/state/handoff.md` and bring it up to date. Fixed
sections — keep all four, add none:

```markdown
# Handoff

Last updated: <YYYY-MM-DD>

## In progress
- <work genuinely mid-flight, with the files touched halfway — or "Nothing in progress">

## Next
- <upcoming work in order — including non-feature work: waiting on admin values, pending upgrades>

## Open Questions
- <question blocking work + who owes the answer — delete the row once answered>

## Done (newest first — keep only 10; older history lives in git and board.md)
- YYYY-MM-DD <what finished + the main files involved>
```

Entries are **traceable** (file names, function names, PR numbers — not
"fixed the user page") and dated. No secrets — the file is committed.

Then keep it inside its budget — **≤ 8 KB, Done ≤ 10** (ugt-core's
size budget). Every session reads the whole file, so each extra KB is paid
on every task, and nothing else ever shrinks it:

0. **"Ship the setup" under Next** → delete it once the setup is merged and the server side is finished, or there is no
   `Jenkinsfile`. `docs/admin-handoff.md` went to the admin team → write "ส่ง admin แล้ว <date>" on that line instead.
1. **Done over 10** → delete the oldest entries. git history and `board.md`
   already hold them; nothing is lost.
2. **Next / In progress entries that are finished, or dated 14+ days ago with
   no sign of movement** (`git log` since that date) → ask the user once, for
   the whole batch: close each, or move it to the file it belongs to (e.g. a
   log of notices owed to the business side). Don't decide alone — an old
   entry may be waiting on someone outside the repo.
3. **Still over 8 KB** (measure: `wc -c .claude/state/handoff.md`) → cut each
   entry to one line that points at where its detail lives (spec, PR,
   troubleshooting entry); detail with no other home goes verbatim to
   `.claude/state/archive/handoff-<YYYY-MM-DD>.md`.

### Step 2 — fan out this chunk's results (only the rows that apply)

| What happened this chunk | Write to | How |
| --- | --- | --- |
| A feature's status changed | `docs/project-context/board.md` | update **only** the สถานะ column (`☐` `🔨` `⏳ — <รออะไร>` `✅`). This skill is the board's only writer after row creation (rows are added only by "เติมสถานะแผนที่" on an empty board) |
| A feature reached `✅ done` | `docs/project-context/business-rules.md` | summarize the **as-built** rules (including what changed from the brief along the way) under its domain, each rule pointing at `path:function`. The feature's brief in `docs/requirements-brief/` is now frozen history |
| Structure changed (new module, table, flow) | `docs/project-context/architecture.md` | update the affected section — pointers, not prose; deviations get `⚠ deviation:` + reason + date |
| Endpoint added/changed/removed | `docs/project-context/api.md` | keep the table current |
| Setup, access, MCP or the commands the team uses changed | `ONBOARDING.md` | fix the affected section only (`/ugt-onboard` if the file is missing) — a newcomer follows it literally |
| A decision was taken | `docs/project-context/decisions.md` — **or `docs/adr/`** when the project keeps ADRs (`00-index.md`'s decisions row says which; the mattpocock pipeline always does) | **append**: `- YYYY-MM-DD <what> — **because** <reason> · rejected: <alternative>`; ADR home → one new `docs/adr/NNNN-<slug>.md` in the existing ADR format. Never edit old entries — reversing = new entry referencing the old. **Design decisions go to `docs/DESIGN.md` §10 instead**, never here |
| A bug that cost real time was diagnosed | `docs/project-context/troubleshooting.md` | `- **<อาการ>** → <สาเหตุ> → <วิธีแก้> (date)` — write while details are fresh |
| `00-index.md` rows no longer match reality | `docs/project-context/00-index.md` | fix the index |

Then **commit the whole set together** — handoff + context in one commit is
the atomic unit of "what this chunk did and what it taught us".

## Where new knowledge goes — the 5-way triage

| Knowledge | Goes to | Never do |
| --- | --- | --- |
| Work state (ค้างไหน คิวอะไร คำถามอะไร) | `handoff.md` | Let it rot in chat history |
| True only for this project | the matching `docs/project-context/` file, or `.claude/rules/<project>-*.md` if path-bound | — |
| True for every project on this stack — or on every stack (Jenkins/Sonar/Docker host) | **`/ugt-contribute`** — opens the PR against the platform repo (a proven `troubleshooting.md` entry graduates into the owning platform skill under the CHANGELOG `## Unreleased` heading, then deleted here) | Edit installed skill files (plugin cache is disposable) |
| A personal working style worth sharing with the team | a behavior plugin `ugt-behavior-<name>` in the `ugt` marketplace — teammates opt in | Push it into every project's committed files |
| Personal preference not worth sharing | auto memory | Force it into committed files |

**Never create `.claude/skills/ugt-<same-name>/`** shadowing a platform skill —
extend under a new name (e.g. `.claude/skills/<project>-payroll-rules/`).

## Quick Rules

| DO ✅ | DON'T ❌ |
| --- | --- |
| Update the existing handoff file | Rewrite it from scratch |
| Done ≤ 10 and file ≤ 8 KB — measure after writing | Let the always-loaded file grow unbounded |
| Decisions append-only, with reason + rejected alternative | Editing/deleting old decisions, or a bare "decided X" |
| Design decision → `DESIGN.md` §10 · everything else → `decisions.md` | A third home, or the same decision in two homes |
| Board: touch only the สถานะ column | Rewrite board rows (they belong to /ugt-requirements; an empty board may be filled by "เติมสถานะแผนที่") |
| Board + handoff = feature level | Copy ticket-level state in from the pipeline's own files (`.scratch/<feature>/`, `.superpowers/sdd/`) — or write into them |
| Feature done → as-built summary into business-rules.md | Leave the knowledge only in the frozen brief |
| Reference real file/function names | Vague "improved the user page" |
| Stack-wide gotcha → `/ugt-contribute` (PR to the platform) | Keep it in one project and let others rediscover it |
| Commit handoff + context changes together | Commit state but leave knowledge dirty |

## Verification Checklist

- [ ] `handoff.md` has exactly the 4 sections, "Last updated" is today, Done ≤ 10 rows, `wc -c` ≤ 8 KB · stale Next entries were put to the user
- [ ] `docs/project-context/board.md` สถานะ agrees with handoff's In progress/Done
- [ ] Every decision taken this chunk is in the project's decision home — `decisions.md`, or `docs/adr/` when the project keeps ADRs (or DESIGN.md §10 if design) — with reason + rejected alternative
- [ ] Feature(s) that reached done this chunk have their rules in `business-rules.md`
- [ ] Every added entry is dated · every pointer names a real file
- [ ] No secrets / `.env` values in any of these files (they are committed)
- [ ] `CLAUDE.md` still imports all three always-loaded files: `@.claude/state/handoff.md`, `@docs/project-context/00-index.md`, `@.claude/state/model-mode.md`
- [ ] One commit covers the whole set
