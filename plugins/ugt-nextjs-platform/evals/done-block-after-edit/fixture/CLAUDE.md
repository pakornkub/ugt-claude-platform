<!-- ugt:start 4.63.1 — this block is owned by `ugt-nextjs-full-setup` and may be rewritten wholesale on /plugin update.
     Put project-specific content OUTSIDE the markers or it will be lost on update.
     The version above is the ugt-nextjs-platform release that wrote this block —
     full-setup's verify.mjs warns when it falls behind the installed plugin.
     (HTML comments are stripped before entering context, so they cost no tokens.) -->

## Stack

Next.js (App Router) · TypeScript · React · Prisma → SQL Server ·
Better Auth (SSO Keycloak / AD-LDAP / Local) · Vitest · Jenkins + SonarQube + Docker

Project `leave-request` · basePath prod `/leave-request` · dev `/leave-request-dev`

## Commands

```bash
npm run dev            # develop
npm run build          # must pass before every push
npm run lint           # eslint
npm run format:check   # prettier (the pipeline calls this exact name)
npm run test:coverage  # vitest + coverage (Quality Gate needs >= 60% on new code)
```

## Rules that break the build every time

- `DATABASE_URL` lives in `prisma.config.ts` **only** — never put `url` in the
  `datasource` block of `schema.prisma`
- Never read `process.env` directly in app code — always `import { env } from '@/lib/env'`
  (exceptions: `lib/env.ts`, root `*.config.ts`, `instrumentation*.ts`, `sentry.*.config.ts`, test files)
- After every `schema.prisma` change: `npx prisma migrate dev` → **then always** `npx prisma generate`
- New tables: `@@map("PascalCasePlural")` + every field `@map("PascalCase")` + full audit columns
  (`Id/CreatedAt/UpdatedAt/CreatedBy/UpdatedBy/IsActive/IsDeleted`) · delete via `IsDeleted = 1`, never hard delete
- Never use a T-SQL reserved word as a column name (`key`, `value`, `group`, `count`, `order`) — add a qualifier
- Every privileged Server Action: **session → permission → action → audit log**, in that order
- Never `$queryRawUnsafe` / `$executeRawUnsafe` with user input — use tagged templates
- New TS/TSX code must pass the SonarQube Quality Gate on the first scan (`new_violations = 0`)
  — invoke `ugt-nextjs-clean-code` before writing (its `paths` only lists it, it does not load it)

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
| Read-only work: answer a question about code/docs/config — no file edits | Answer **directly** — no pipeline, no brainstorming (aggressive skill-invocation rules like superpowers' "1% chance → must invoke" do not apply to read-only work) |
| Start from a requirements folder → produce the committed per-feature brief | `/ugt-requirements` — then feed one feature at a time into brainstorming ("สร้าง feature X ตาม docs/requirements-brief/NN.md") |
| First-time knowledge base (`docs/project-context/`) on an existing codebase | `ugt-context` — bootstrap once; afterwards `/ugt-handoff` maintains it |
| No logic change at all: typo, doc/README edit, config value, one-line fix at a known spot | Do it **directly** — skip the pipeline (auto-loading rules still apply) |
| Install/change infrastructure (DB, auth, test/lint, CI, deploy) | Invoke the matching `ugt-*` skill **directly** — it has its own interview; the setup path never auto-invokes skills from the pipeline/helper plugins (superpowers / mattpocock-skills / frontend-design), however well their triggers match: the skill's SKILL.md is the plan, its verify script is the review |
| Build a feature / fix a bug | อ่าน `docs/project-context/` ที่เกี่ยวตาม `00-index.md` (architecture + โดเมนที่แตะ) **ก่อน** แล้ว **size it** (below) — small → light version by default, otherwise full pipeline |
| Write/edit `.ts`/`.tsx` files with any logic | **Invoke** `ugt-nextjs-clean-code` before writing · also `ugt-nextjs-pitfalls` when the code touches dates, queries, fetch, forms or tables. A skill's `paths` only lists it — it never loads the body (0 loads in 148 sessions of one project); the short list in `.claude/rules/ugt-nextjs-code.md` is what loads by itself |
| Finish work / hand off the session | `/ugt-handoff` |

### Sizing a feature/bug before the pipeline

Judge on the same three signals as `/ugt-model-mode`'s `auto` preset — **ambiguity**
of the requirement, **blast radius** (files/modules touched), **risk domain**
(auth/money/concurrency):

| Size | Signals | What happens |
| --- | --- | --- |
| Small | Requirement is unambiguous · ~1–3 files · not a risk domain | **Light version by default** (skip brainstorming, straight to TDD; review when the batch closes) — announce it in **one line before the first edit**, in this shape: `Small (N files, no risk domain) → light version — ตอบ "full" ถ้าต้องการ pipeline เต็ม`, then keep going; never wait for the answer |
| Not small (ambiguous, cross-module, or risk domain) | — | Full pipeline, no need to ask — it's clearly warranted |

The light version skips only brainstorming and the plan step: it still writes a test
first and is reviewed when its batch closes. No test runner or pipeline plugin → say
so in that same line and still make the change — never install tooling as part of a
bug fix (that is `ugt-nextjs-test-lint-setup`'s job).

### Layer contract — when work is split across sessions/subagents

- A feature always goes to a **fresh session**, never a subagent — its
  pipeline needs its own context, its own worktree, and its own
  implementer/reviewer loop.
- Commits the full pipeline reviewed are not reviewed again: merging them is an
  **integration check only** (full test/lint suite + `/ugt-handoff`). Light-version
  commits on the same branch still need the review that closes the batch.
- The pipeline's ledger (`.superpowers/sdd/`, git-ignored) is task-level
  scratch for one plan · feature-level status lives only in `board.md` +
  `handoff.md` (committed). Never copy content between the two.

## Batch — one review, one push, one PR

A batch is everything asked for since the last push or PR; a new request joins it.

- Several problems found → list them all and ask every open decision in one message;
  never ship one and then raise the next
- Per item: change → related tests → local commit on the work branch (standing OK;
  never on `develop`/`main`) → next item. No review, push, PR or dev build per item,
  and no turn ends by offering one: ask about the next item instead
- The user closes it ("ปิดชุด", "push", "เปิด PR"). Offer that once, when nothing known
  is left or the next item can only be judged on dev
- Closing, once each, in this order: full lint · types · test · build → a reviewer that
  did not write it reviews the whole diff against the base branch → fix the findings →
  `/ugt-handoff` → push + one PR → the user merges → dev build → one screen pass.
  Review again only when a fix touches the risk list; tests cover the rest
- Risk list — migration on existing data · login/permissions · money rules · CI/deploy
  config · urgent prod fix: its own branch from the base, never on top of open commits.
  Propose closing it at once; the user still says push
- Past ~500 hand-written lines → propose closing: a diff too big is reviewed badly

## Before saying "done"

- The evidence must match the change — a green `build`/`test` alone is not proof:
  UI → open the page and walk the flow · migration → apply it to the dev DB ·
  Server Action/route → call it and read the stored row back · export → open the file
- Could not gather that evidence here (no shell, DB or browser) → name each check
  that was not run and give the steps to run it — never word the report as verified
- A turn that changed files ends with a report — labels exactly as written (a Stop
  hook looks for them), one per line. Batch still open → three lines:
  ```
  Batch: items done / known items · not reviewed or pushed yet
  Checked: related tests · Screen ✓ / ✗ — what was not checked, and why
  Next: the next item, or "ปิดชุด" when nothing is left
  ```
- Batch closed, or this turn pushed / opened or merged a PR → nine lines, each ✓ / ✗ /
  n/a (`/ugt-done` gathers them): `Tests:` unit · lint · types · build — `Review:` who
  reviewed the whole diff, at which commit; your own re-read is ✗ — `Screen:` page ·
  account/role · dev/prod, or why not viewed — `User docs:` items from
  `.claude/rules/<project>-done.md` — `Quality:` Sonar / Quality Gate — `Delivery:`
  branch · commit · PR · merged — `Record:` handoff — `Business notice:` none, or who ·
  how many · money — `Cleanup:` session · worktree · branch

## Where new knowledge goes

- Work state (ค้างไหน คิวอะไร คำถามค้าง) → `.claude/state/handoff.md`
- True only for this project → the matching `docs/project-context/` file
  (error ที่เคยเจอ → `troubleshooting.md` · กติกา as-built
  → `business-rules.md` · โครงสร้าง → `architecture.md`) or
  `.claude/rules/<project>-*.md` if path-bound · มติ design → `docs/DESIGN.md` §10
- มติ (ไม่ใช่ design) → `docs/project-context/decisions.md` (append-only)
- True for every project on this stack → **open a PR against the
  `ugt-claude-platform` repo** — never edit installed skill files (plugin cache,
  deleted on update)
- Personal working style worth sharing → a behavior plugin `ugt-behavior-<name>`
  in the `ugt` marketplace (teammates opt in)
- Personal preference not worth sharing → auto memory · never create `.claude/skills/ugt-<same-name>/`
  shadowing a platform skill — extend under a new name

<!-- ugt:end -->
