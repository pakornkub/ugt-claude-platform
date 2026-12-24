<!-- ugt:start __HARNESS_VERSION__ — this block is owned by `ugt-nextjs-full-setup` and may be rewritten wholesale on /plugin update.
     Put project-specific content OUTSIDE the markers or it will be lost on update.
     The version above is the ugt-nextjs-platform release that wrote this block —
     full-setup's verify.mjs warns when it falls behind the installed plugin.
     (HTML comments are stripped before entering context, so they cost no tokens.) -->

## Stack

Next.js (App Router) · TypeScript · React · Prisma → SQL Server ·
Better Auth (SSO Keycloak / AD-LDAP / Local) · Vitest · Jenkins + SonarQube + Docker

Project `__PROJECT_NAME__` · basePath prod `__BASE_PATH_PROD__` · dev `__BASE_PATH_DEV__`

## Commands

```bash
npm run dev            # develop
npm run build          # must pass before every push
npm run lint           # eslint
npm run format:check   # prettier (the pipeline calls this exact name)
npm run test:coverage  # vitest + coverage (Quality Gate has no coverage minimum)
```

## Rules that break the build every time

A PreToolUse hook from `ugt-nextjs-platform` blocks an edit that breaks the
first two rules, and asks the user before raw-unsafe SQL or a real password /
private key in a committed file — when it refuses, fix the edit, don't route around it.

- `DATABASE_URL` lives in `prisma.config.ts` **only** — never put `url` in the
  `datasource` block of `schema.prisma`
- Never read `process.env` directly in app code — always `import { env } from '@/lib/env'`
  (exceptions: `NEXT_PUBLIC_*` and `NODE_ENV`, which the build inlines · `lib/env.ts`, root `*.config.ts`,
  `instrumentation*.ts`, `sentry.*.config.ts`, test files, `scripts/`, `prisma/`)
- After every `schema.prisma` change: `npx prisma migrate dev` → **then always** `npx prisma generate`
- New tables: `@@map("PascalCasePlural")` + every field `@map("PascalCase")` + full audit columns
  (`Id/CreatedAt/UpdatedAt/CreatedBy/UpdatedBy/IsActive/IsDeleted`) · delete via `IsDeleted = 1`, never hard delete
- Never use a T-SQL reserved word as a column name (`key`, `value`, `group`, `count`, `order`) — add a qualifier
- Every privileged Server Action: **session → permission → action → audit log**, in that order
- Never `$queryRawUnsafe` / `$executeRawUnsafe` with user input — use tagged templates
- New TS/TSX code must pass the SonarQube Quality Gate on the first scan (prod: `new_violations` ≤ 10)
  — invoke `ugt-nextjs-clean-code` before writing (its `paths` only lists it, it does not load it)

## Editing existing code

- Every changed line traces to the request, or to a project rule the request
  triggers (this file, `.claude/rules/`, an invoked skill) — don't reformat,
  rename or refactor the code around it, even when it could be better
- Remove only what your own change orphaned (imports, variables, functions)
- The same bug elsewhere, dead code, or a checker's hit on a line you did not
  change → report it with `file:line`; fix it only when the user says so

## Team state + project knowledge (committed to the repo)

@.claude/state/handoff.md

@docs/project-context/00-index.md

- **Treat committed files as the latest truth** — on conflict with auto memory,
  they win (auto memory is machine-local, not shared with the team)
- **Call `/ugt-handoff` at the end of every work chunk** — it updates the
  handoff file + feature board + affected `docs/project-context/` files; commit
  the whole set together
- ก่อนเสนอเปลี่ยนแนวทาง/lib/โครงสร้าง → เช็คบ้านมติของโปรเจค (`00-index.md`
  บอกว่าเป็น `decisions.md` หรือ `docs/adr/`) ก่อนว่าเคยเคาะไปแล้วหรือยัง —
  ถ้าขัดมติเดิม ให้ยกขึ้นมาคุย ไม่ทำเงียบ ๆ
- เจอ error แปลก → เปิด `docs/project-context/troubleshooting.md` ก่อนเริ่ม debug
- Keep `handoff.md` ≤ 8 KB and Done ≤ 10 — it loads into context every session;
  `/ugt-handoff` trims it, and a SessionStart hook warns when any always-loaded
  file is over its budget

## Model mode (subagent routing)

@.claude/state/model-mode.md

- Follow that table when dispatching subagents or spawning teammates · **print
  the dispatch plan first** (Work · Task type · Model · Why — one table per
  batch, then proceed) so the user sees who gets which model · switch
  preset with `/ugt-model-mode easy|default|god|auto` (new projects start on
  `auto`) · main session model stays the user's `/model` · this table **wins
  over model advice inside any pipeline skill** (e.g. superpowers SDD's Model
  Selection section)
- Every subagent prompt carries what the task needs — the answers already
  collected, the files, the definition of done — and says the user is not
  watching: the subagent proceeds without asking and stops only for a
  destructive action or a question the prompt does not cover

## Which skill, when

| Task | How |
| --- | --- |
<!-- [PIPELINE:superpowers] — the two "do it directly" rows exist only to stop
     superpowers' "1% chance → must invoke" auto-trigger; mattpocock skills are
     all user-invoked, so there is nothing to guard against on that bundle. -->
| Read-only work: answer a question about code/docs/config — no file edits | Answer **directly** — no pipeline, no brainstorming (aggressive skill-invocation rules like superpowers' "1% chance → must invoke" do not apply to read-only work) |
| Start from a requirements folder → produce the committed per-feature brief | `/ugt-requirements` — then feed one feature at a time into brainstorming ("สร้าง feature X ตาม docs/requirements-brief/NN.md") |
<!-- [/PIPELINE:superpowers] -->
<!-- [PIPELINE:mattpocock] -->
| Start from a requirements folder | `/ugt-requirements` in **thin mode** (sources inventory + feature list + board rows — no per-feature brief, no Open Questions) → `/wayfinder` (whole project) or `/grill-with-docs` (one feature) closes the gaps → `/to-spec` |
<!-- [/PIPELINE:mattpocock] -->
| First-time knowledge base (`docs/project-context/`) on an existing codebase | `ugt-context` — bootstrap once; afterwards `/ugt-handoff` maintains it |
<!-- [PIPELINE:superpowers] -->
| No logic change at all: typo, doc/README edit, config value, one-line fix at a known spot | Do it **directly** — skip the pipeline (auto-loading rules still apply) |
<!-- [/PIPELINE:superpowers] -->
| Install/change infrastructure (DB, auth, test/lint, CI, deploy) | Invoke the matching `ugt-*` skill **directly** — it has its own interview; the setup path never auto-invokes skills from the pipeline/helper plugins (superpowers / mattpocock-skills / frontend-design), however well their triggers match: the skill's SKILL.md is the plan, its verify script is the review |
<!-- [PIPELINE:superpowers] — full-setup keeps exactly ONE pipeline's spans when
     generating this block (same [MARKER] convention as auth-setup's [METHOD:]):
     detect the installed bundle, keep matching spans, delete the other
     pipeline's spans AND all [PIPELINE] marker comments. No pipeline plugin
     installed at all → keep only the unmarked rows plus spans whose tag list
     contains `none` (e.g. [PIPELINE:superpowers|none]); delete the rest. -->
| Build a feature / fix a bug | อ่าน `docs/project-context/` ที่เกี่ยวตาม `00-index.md` (architecture + โดเมนที่แตะ) **ก่อน** แล้ว **size it** (below) — small → light version by default, otherwise full pipeline |
<!-- [/PIPELINE:superpowers] -->
<!-- [PIPELINE:none] -->
| Build a feature / fix a bug | อ่าน `docs/project-context/` ที่เกี่ยวตาม `00-index.md` (architecture + โดเมนที่แตะ) **ก่อน** แล้วทำตรง ๆ — โปรเจคนี้ไม่มี pipeline bundle จึงไม่มีขั้น brainstorm/plan/review อัตโนมัติ; เขียน test คู่กับโค้ดเอง · review ทั้งชุดด้วย subagent ตัวใหม่ตอนปิดชุด (§ Batch) |
<!-- [/PIPELINE:none] -->
<!-- [PIPELINE:mattpocock] -->
| Build a feature / fix a bug | `/grill-with-docs` → `/to-spec` → `/implement` are user-typed — never start them; suggest `/grill-with-docs` when the requirement is ambiguous. `tdd` and `diagnosing-bugs` ARE model-invoked: bug with unknown cause → invoke `diagnosing-bugs` before editing · new logic or a fix with a known cause → invoke `tdd` (failing test first). Read the relevant `docs/project-context/` files, then do the work. Full sequence and detours (prototype/triage/wayfinder) are at `/ask-matt` |
<!-- [/PIPELINE:mattpocock] -->
| Write/edit `.ts`/`.tsx` files with any logic | **Invoke** `ugt-nextjs-clean-code` before writing · also `ugt-nextjs-pitfalls` when the code touches dates, queries, fetch, forms or tables. A skill's `paths` only lists it — it never loads the body (0 loads in 148 sessions of one project); the short list in `.claude/rules/ugt-nextjs-code.md` is what loads by itself |
| Test the whole running system — after setup, or once the admin team is done | `/ugt-nextjs-system-test` — container mode (needs Docker) or live mode (dev only); it reports before fixing anything |
| Changed CLAUDE.md, `.claude/rules/`, REVIEW.md or a hook · after `/plugin update` | `node evals/claude/run.mjs` — the project's real-task evals (`/ugt-eval` installs it and adds cases) |
| Finish work / hand off the session | `/ugt-handoff` |

<!-- [PIPELINE:superpowers] -->
### Sizing a feature/bug before the pipeline

Judge on the same three signals as `/ugt-model-mode`'s `auto` preset — **ambiguity**
of the requirement, **blast radius** (files/modules touched), **risk domain**
(auth/money/concurrency):

| Size | Signals | What happens |
| --- | --- | --- |
| Small | Requirement is unambiguous · ~1–3 files · not a risk domain | **Light version by default** (skip brainstorming, straight to TDD; review when the batch closes) — announce it in **one line before the first edit**, in this shape: `Small (N files, no risk domain) → light version — ตอบ "full" ถ้าต้องการ pipeline เต็ม`, then keep going; never wait for the answer |
| Not small (ambiguous, cross-module, or risk domain) | — | Full pipeline, no need to ask — it's clearly warranted |

The light version still writes a test first and still gets reviewed — once,
when its batch closes (§ Batch) — those are the safety net against a broken change. Only brainstorming (exploring
ambiguity) and the standalone plan step are skippable, and only when there is
nothing ambiguous left to explore. If no test runner or pipeline plugin is
installed, say so in that same line and still make the change — never install
tooling as part of a bug fix (that is `ugt-nextjs-test-lint-setup`'s job).

### Layer contract — when work is split across sessions/subagents

- A feature always goes to a **fresh session**, never a subagent — its
  pipeline needs its own context, its own worktree, and its own
  implementer/reviewer loop.
- Merging a finished feature branch = **integration check only** (run the full
  test/lint suite, update the board via `/ugt-handoff`) — the branch was
  already reviewed twice inside its pipeline; never re-review the code.
- The pipeline's ledger (`.superpowers/sdd/`, git-ignored) is task-level
  scratch for one plan · feature-level status lives only in `board.md` +
  `handoff.md` (committed). Never copy content between the two.
<!-- [/PIPELINE:superpowers] -->
<!-- [PIPELINE:mattpocock] -->
### Merging a feature branch (mattpocock)

Nothing reviews code automatically on this bundle — closing a batch (§ Batch)
is when `/code-review` (mattpocock's two-axis review) runs, once, on the whole
branch. Never merge a feature branch it has not run on.
<!-- [/PIPELINE:mattpocock] -->

## Batch — one review, one push, one PR

A batch is everything asked for since the last push or PR: a test report, a list,
fixes that follow one another. A new request joins the open batch.

- **Several problems found → list them all and ask every open decision in one
  message**, then fix them in turn. Never ship one and then raise the next.
- **Per item**: change → related tests → local commit on the work branch (this rule
  is the standing OK; never on `develop`/`main`) → next item. No review, push, PR or
  dev build per item, and never end a turn asking to push or open a PR for one item:
  ask about the next item, or say the batch stays open.
- **Close it when the user says so** ("ปิดชุด", "push", "เปิด PR"). Offer that once,
  when nothing known is left or the next item can only be judged on dev.
- **Closing, once each and in this order**: full lint · types · test · build → review
  of the whole diff against the base branch → fix the findings → push + one PR → dev
  build → one screen pass → `/ugt-handoff`. Commits a pipeline already reviewed are
  not reviewed again. A second review only when a fix touches the risk list below;
  other fixes are covered by tests.
- **Risk list — a batch of its own, closed right away**: migration on existing data ·
  login/permissions · money rules · CI/deploy config · urgent prod fix.
- Past ~500 hand-written lines, suggest closing: a diff too big is reviewed badly.

## Before saying "done"

- The evidence must match the change — a green `build`/`test` alone is not proof:
  UI → open the page and walk the flow · migration → apply it to the dev DB ·
  Server Action/route → call it and read the stored row back · export → open the file
- Could not gather that evidence here (no shell, DB or browser) → name each check
  that was not run and give the steps to run it — never word the report as verified
- A turn that changed files ends with one of two forms — labels exactly as written
  (a Stop hook looks for them), filled from evidence, so nobody has to ask for status.
  Batch still open:
  ```
  Batch: items done / known items · not reviewed or pushed yet
  Checked: related tests · Screen ✓ / ✗ — what was not checked, and why
  Next: the next item, or "ปิดชุด" when nothing is left
  ```
  Batch closed, or anything pushed / PR opened / merged in this turn — each line
  ✓ / ✗ / n/a (`/ugt-done` gathers it):
  ```
  Tests: unit · lint · types · build
  Review: whole diff reviewed · findings fixed / left — or why not
  Screen: page · account/role · dev/prod — or what was not viewed, and why
  User docs: items from `.claude/rules/<project>-done.md`
  Quality: Sonar / Quality Gate
  Delivery: branch · commit · PR · merged to develop/main
  Record: handoff
  Business notice: none, or who is affected · how many · money
  Cleanup: session · worktree · branch
  ```

## Code review

- Root `REVIEW.md` is this repo's review policy (passes, what counts as
  Important, nit cap, do-not-report list). Claude Code Review on GitHub reads
  it by itself — **no other reviewer does**: whenever you dispatch or run a
  review (a pipeline's code reviewer, `/code-review`, a review subagent), put
  "read `REVIEW.md` first and follow it" into its prompt
- The session or subagent that wrote a change never approves it — review
  findings are advisory; a human merges
- The same review finding twice → add a rule under `REVIEW.md` § Project-specific rules
  · the same Claude mistake twice → also an eval case (`/ugt-eval`) so it stays fixed

## Where new knowledge goes

- Work state (ค้างไหน คิวอะไร คำถามค้าง) → `.claude/state/handoff.md`
- True only for this project → the matching `docs/project-context/` file
  (error ที่เคยเจอ → `troubleshooting.md` · กติกา as-built
  → `business-rules.md` · โครงสร้าง → `architecture.md`) or
  `.claude/rules/<project>-*.md` if path-bound · มติ design → `docs/DESIGN.md` §10
<!-- [PIPELINE:superpowers|none] -->
- มติ (ไม่ใช่ design) → `docs/project-context/decisions.md` (append-only)
<!-- [/PIPELINE:superpowers|none] -->
<!-- [PIPELINE:mattpocock] -->
- มติ (ไม่ใช่ design) → `docs/adr/` (`domain-modeling` หรือ `/ugt-handoff` เพิ่มไฟล์ใหม่) — โปรเจคนี้
  **ไม่มี `decisions.md`** จะได้ไม่มีบ้านมติสองที่
<!-- [/PIPELINE:mattpocock] -->
- True for every project on this stack → **open a PR against the
  `ugt-claude-platform` repo** — never edit installed skill files (plugin cache,
  deleted on update)
- Personal working style worth sharing → a behavior plugin `ugt-behavior-<name>`
  in the `ugt` marketplace (teammates opt in)
- Personal preference not worth sharing → auto memory · never create `.claude/skills/ugt-<same-name>/`
  shadowing a platform skill — extend under a new name
<!-- [PIPELINE:mattpocock] -->
- **โปรเจคที่ใช้ mattpocock bundle**: `grill-with-docs`/`domain-modeling`
  สร้าง/ดูแล `GLOSSARY.md` (root, glossary — bundle รุ่นเก่าใช้ชื่อ `CONTEXT.md`) และ `docs/adr/`
  (การตัดสินใจทางเทคนิค) เอง — คนละที่เก็บกับ `docs/project-context/`
  โดยตั้งใจ **ห้าม copy เนื้อหาข้ามกัน**: เริ่มงานอ่านทั้งคู่
  (`docs/project-context/00-index.md` + `GLOSSARY.md`/`docs/adr/` ถ้ามี)
  แต่เขียนแค่ที่เจ้าของมันเขียน — `/ugt-handoff` ดูแลเฉพาะ
  `docs/project-context/` + `handoff.md` ไม่แตะ `GLOSSARY.md` ไม่แก้ ADR เดิม — มติใหม่ที่ยังไม่มี ADR
  เพิ่มเป็นไฟล์ใหม่ `docs/adr/NNNN-<slug>.md` ตามรูปแบบเดิมได้ (ugt-handoff ตาราง decisions)
- `.scratch/<feature>/` (spec + tickets + `Status:` ต่อ ticket) เป็นของ
  `/to-spec`/`/to-tickets`/`/implement` — ระดับ **ticket** · `board.md` +
  `handoff.md` เป็นระดับ **feature** — ห้าม copy เนื้อหาข้ามกัน
<!-- [/PIPELINE:mattpocock] -->

<!-- ugt:end -->
