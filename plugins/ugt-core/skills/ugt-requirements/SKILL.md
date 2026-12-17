---
name: ugt-requirements
description: >
  Read every document under the project's requirements folder and produce a
  committed Thai-language brief — `docs/requirements-brief/00-overview.md`
  (system purpose, user types, feature list, candidate tables, open questions)
  plus one file per feature, sized for handing one feature to the installed
  pipeline in its own session. Use
  when starting a project from a requirements folder, or when the user says
  "อ่าน requirement แล้วสรุป", "ทำ brief จาก docs", "สรุป requirement แยก
  feature", "เริ่มโปรเจคจากเอกสาร", or asks what the requirement docs are
  missing before building. Do NOT use for a quick question about one document
  (answer directly — no files), to design or build a feature (→ the installed
  pipeline reading the brief), or to install anything (→ ugt-<stack>-full-setup
  skills).
---

# UGT Requirements — from a docs folder to a per-feature brief

## Overview

A new project usually arrives as a folder of raw documents: requirements,
mockups, business rules — scattered, sometimes contradictory, always
incomplete. Building straight from them fails in two ways: features get built
on guesses the documents never confirmed, and every later session has to
re-read the whole folder to work on one feature.

This skill turns that folder into a **committed brief**: one overview plus one
file per feature, in Thai (stakeholders read the open questions), each file
small enough to hand to the installed pipeline on its own. The most
important output is not the summary — it is the **Open Questions**: what the
documents do not say but the build needs, surfaced *before* code goes in the
wrong direction.

This skill only reads sources and writes the brief. It never designs,
scaffolds, or writes code — the handoff at the end is where its job stops.

## Reading the sources

1. Input folder: `docs/requirements/`. If it does not exist, ask the user
   where the requirement documents live — never guess and never scan the
   whole repo unprompted. No documents anywhere yet → they get written first:
   give the step 1 line from `../ugt-help/SKILL.md` §4 (the line applies to any stack; an interview that ends
   in `docs/requirements/01-overview.md`) and stop.
2. Read **every** readable file in the folder (recursively): Markdown, text,
   CSV, images and PDFs via the Read tool.
3. If a root `GLOSSARY.md` (domain glossary; `CONTEXT.md` in projects set up
   with an older mattpocock-skills) or `docs/adr/` exists — written
   by the mattpocock pipeline's `domain-modeling`, and they keep growing
   with every grill — always read them as sources too: list them in the
   overview's **Sources** section like any other file and cite them in the
   briefs. Never write into them, and never restate them: a project that
   keeps ADRs has `docs/adr/` as its only decision home (no
   `decisions.md`), and the glossary stays the glossary.
4. A file that cannot be read (e.g. `.docx`, spreadsheets, corrupt files) is
   listed in the overview's **Sources** section as `unread` — visibly, so
   nobody mistakes the brief for complete coverage. Do not silently skip it,
   and do not invent its contents.
5. While reading, collect three kinds of findings:
   - **Facts** — what the documents actually state
   - **Conflicts** — places where documents contradict each other (a conflict
     is always promoted to an Open Question naming both sources)
   - **Gaps** — what the build needs but no document answers

If the folder implies many features (drafting each brief sequentially would
take a while), offer the user a parallel draft via the `Workflow` tool
instead: one agent per feature drafts its `<NN>-*.md`, independently and
read-only, then one pass reconciles cross-feature conflicts and writes
`00-overview.md`. State plainly that this spawns multiple agents and costs
more tokens than the single-agent draft. Only if the user opts in — a
handful of features stays single-agent. (Harness without a `Workflow` tool:
dispatch the same fan-out via the `Agent`/`Task` tool instead.)

If an interview settled questions the documents left open before this skill
ran, have those decisions written to `docs/requirements/00-decisions.md` so
this skill reads them as a source — optional, never required. (An interview
that *is* the requirement, on a project with no documents, writes
`01-overview.md` instead.)

## The brief structure

Output goes to `docs/requirements-brief/` (committed). All content in
**Thai**, except identifiers, table names, and file paths.

### `00-overview.md`

| Section | Content |
| --- | --- |
| ระบบทำอะไร | 2–5 sentences, the system's purpose in plain language |
| ผู้ใช้ / role | Every user type the documents mention, with what each can do |
| รายการ feature | Table: feature name → brief file → priority (if stated) → depends on — **no status column**; live status is the board's job (`docs/project-context/board.md`) |
| ตารางข้อมูล (candidate) | Union of tables/entities implied across features — candidates, not a schema |
| Cross-cutting | Concerns spanning features: auth, audit, notifications, integrations |
| Open Questions (ระดับระบบ) | System-wide gaps and conflicts, each phrased as a question a stakeholder can answer |
| Sources | Every source file: read (with a 1-line description) or `unread` (with reason) |

**Feature board**: this skill also writes one row per feature into
`docs/project-context/board.md` — a table
`| Feature | Brief | Priority | Depends on | สถานะ |` — if the file is
missing, **copy `ugt-context`'s `assets/board.md` skeleton first, then append
rows** — never hand-author the table (the skeleton's header comment carries
the single-writer rule + status legend that `/ugt-handoff` depends on;
a bare table loses them). Every row starts
`☐ todo`; updating statuses later is `/ugt-handoff`'s job, and only the
สถานะ column — one writer per column, so the board cannot drift from the
handoff file. Status values: `☐ todo` · `🔨 in progress` ·
`⏳ blocked — <what it waits on>` · `✅ done`.

### `<NN>-<kebab-feature>.md` — one per feature

Number in dependency order (`01-` first buildable). Sections:

| Section | Content |
| --- | --- |
| ทำอะไร / ทำไม | What the feature does and the business reason |
| ผู้ใช้ที่เกี่ยวข้อง | Roles that touch this feature and how |
| Flow หลัก | Main flows as numbered steps; alternate/error flows if documented |
| ข้อมูลที่แตะ | Tables/entities this feature reads or writes |
| Dependency | Other features this one needs first (must match the overview table) |
| Open Questions | What the documents don't say but this feature's build needs — the most important section; write "ไม่มี" only if genuinely complete |
| อ้างอิง | Source files + section names backing this brief — cite, don't copy long passages |

Anything inferred rather than stated must be marked `(assumption)` inline —
an unmarked guess is worse than a gap, because nobody knows to question it.

### Rules on money, permissions or day types — a case table before any code

A rule that decides **how much is paid, who may do what, or what kind of day
it is** (workday / rest day / holiday / shift) gets, in that feature's Open
Questions, a case table with real-looking numbers for the business owner to
tick — prose alone gets a "yes" that means something else:

```markdown
**ยืนยันกติกา OT วันหยุด (รอเจ้าของธุรกิจยืนยัน — ห้ามเริ่มโค้ดส่วนนี้)**
| กรณี | ตัวอย่าง | ระบบจะคิด | ถูก / ไม่ถูก |
| พนักงานกะ ทำวันหยุด 12 ชม. | 07:00–19:00 วันอาทิตย์ | 8 ชม. ×2 + 4 ชม. ×3 = 28 หน่วย | ☐ / ☐ |
| พนักงานปกติ ทำวันหยุด 4 ชม. | 08:00–12:00 วันเสาร์ | 4 ชม. ×2 = 8 หน่วย | ☐ / ☐ |
```

Cover the edges the documents skip (crossing midnight, a holiday on a rest
day, a role change mid-period). The table stays an Open Question until the
owner confirms it, and the feature does not start before that. Why: one
project confirmed a rest-day OT rule after the code shipped and had to
recalculate 131 slips. Thin mode writes the same tables under Cross-cutting
in `00-overview.md` — `/grill-with-docs` asks questions but does not produce
worked numbers.

## Thin mode — when the mattpocock pipeline is installed

That pipeline already owns "find what the documents don't say": `/wayfinder`
(a whole project, decision tickets on the tracker) and `/grill-with-docs`
(one feature, writing `GLOSSARY.md`/ADRs as it goes). Running the full brief
next to it produces a second, competing set of open questions. So when
`mattpocock-skills` is installed, this skill writes **only**:

- `00-overview.md` with ระบบทำอะไร · ผู้ใช้ / role · รายการ feature ·
  ตารางข้อมูล (candidate) · Cross-cutting · **Sources** — and in place of
  Open Questions a single line: "ช่องว่างปิดด้วย `/wayfinder` (ทั้งโปรเจค) หรือ
  `/grill-with-docs` (ทีละ feature)"
- one `☐ todo` row per feature on `docs/project-context/board.md`

No `<NN>-*.md` files. The handoff sentence becomes `/wayfinder` (many
features, or fog everywhere) or `/grill-with-docs` on one feature → `/to-spec`
→ `/to-tickets` → `/implement`. Everything else in this skill (sources
discipline, re-runs, board single-writer) applies unchanged.

## Open questions discipline

- Questions that **block** a feature's build: tell the user to take them to
  stakeholders *before* starting that feature — that is the whole point of
  extracting them early.
- Questions still unresolved when the session ends: point the user to
  `/ugt-handoff`, which records them under Open Questions in
  `.claude/state/handoff.md`. This skill **never writes `.claude/state/`
  itself** — that file has one owner.

## Re-runs and requirement changes

If `docs/requirements-brief/` already exists, report what is there and ask
before touching anything. Never overwrite silently — the brief is in git so
the user can diff either way, but the choice is theirs.

A requirement change is NOT always a new feature — route by the affected
feature's status on `docs/project-context/board.md`:

| เคส | ทำ |
| --- | --- |
| ของใหม่ ไม่กระทบ feature เดิม | brief ใหม่ (`NN-*.md`) + แถวใหม่บน board `☐ todo` |
| กระทบ feature ที่ยัง `☐ todo` | แก้ brief เดิมตรง ๆ — ยังไม่ได้ build อะไร |
| กระทบ feature ที่ `🔨 in progress` | แก้ brief เดิม + ให้ผู้ใช้บันทึกว่า scope เปลี่ยนกลางทางผ่าน `/ugt-handoff` |
| กระทบ feature ที่ `✅ done` | **ห้ามแก้ brief เดิม** (มันคือประวัติ) — เขียน brief ใหม่เป็น change (`NN-<feature>-revision.md`, อ้าง `business-rules.md` สำหรับพฤติกรรมปัจจุบันแทนการลอกความเข้าใจระบบมาใหม่) + แถวใหม่บน board · ห้ามดึงแถวเดิมกลับจาก ✅ |

Cross-cutting: if the new requirement contradicts a recorded decision
(`docs/project-context/decisions.md`, or `DESIGN.md` §10 for design) —
surface the conflict with the decision's date and reason; never silently
build against a standing decision.

## Handoff

Close out with, in this order:

1. The feature list in build order (dependencies first)
2. Open questions to resolve with stakeholders **before** each affected
   feature, blockers flagged
3. **Next.js plugin installed and `CLAUDE.md` has no `ugt:start` block** (often
   there is no app yet) → the next step is `/ugt-nextjs-full-setup`, which
   creates the app and reads this brief; the feature sentence below comes after
   it. Building a feature first leaves it without database, login or design kit.

   Otherwise, the next-step sentence, ready to paste into a fresh session:

   ```
   สร้าง feature <ชื่อ> ตาม docs/requirements-brief/<file>
   ```

   which enters the installed pipeline — superpowers: brainstorming → plan →
   TDD → review · mattpocock (thin mode): `/grill-with-docs` on that feature
   → `/to-spec` → `/to-tickets` → `/implement`, or `/wayfinder` first when
   the whole project is still foggy. One feature per session — the pipeline
   inside it owns its own subagents (see the orchestration rules below).
4. Remind: commit the brief (no `.git` yet → `git init` first), then `/ugt-handoff`.

### Orchestration decision — propose ONE build plan, confirmed once

Before closing, judge three signals and propose a single build plan in one
message — never a per-feature question, and never dispatch anything silently:

| Signal | Route |
| --- | --- |
| The brief is done, setup is in place (item 3) and implementation is next | Hand off + commit, then start the first feature in a **fresh session** — one feature per session is the pipeline's structure (below), not a context budget |
| ≥ 2 features whose board `Depends on` is empty **and** whose blocking Open Questions are cleared | Offer parallel: one fresh session + git worktree per feature |
| Features form a chain, or several touch the same tables | Sequential in dependency order; shared `schema.prisma` changes land first on the main branch, then the independent parts may parallelize |

Rules the plan must state out loud:

- A feature is always dispatched to a **fresh session**, never a subagent —
  its pipeline needs a full context window, its own worktree, and its own
  implementer/reviewer loop.
- A feature with an unresolved blocking Open Question is not dispatchable —
  resolving it with stakeholders is the plan's first step, not a footnote.
- Merging a finished feature back = **integration check only**: run the full
  test/lint suite after each merge and update the board via `/ugt-handoff` —
  the branch was already reviewed twice inside its own pipeline; do not
  re-review it.
- The user confirms the plan **once**; how many parallel sessions to actually
  open is theirs to trim (each one costs real tokens).

## Quick Rules

| DO ✅ | DON'T ❌ |
| --- | --- |
| Ask where the docs are if `docs/requirements/` is missing | Scan the whole repo guessing |
| List unreadable files as `unread` in Sources | Skip them silently or invent their contents |
| Promote every conflict between documents to an Open Question | Pick one version silently |
| Mark inferences `(assumption)` | Present guesses as documented facts |
| Ask before touching an existing brief | Regenerate over it silently |
| Write the brief in Thai | Mix in English prose (identifiers/table names stay as-is) |
| Stop at the handoff | Start designing or coding the first feature |
| One orchestration plan, confirmed once | Dispatch features silently, or interrogate the user per feature |

## Verification Checklist

Before closing out, confirm:

- [ ] `00-overview.md` has all seven sections, none empty (thin mode: Open Questions is the one-line pointer, and there are no feature files)
- [ ] Every feature file has an Open Questions section ("ไม่มี" only if truly complete)
- [ ] Every file in the requirements folder appears in Sources — as read or `unread`
- [ ] Every conflict found while reading appears as an Open Question
- [ ] Every rule on money, permissions or day types has a case table with numbers, marked "รอเจ้าของธุรกิจยืนยัน"
- [ ] No unmarked assumptions — check the brief for claims no source backs
- [ ] Feature dependency references match the overview table
- [ ] `docs/project-context/board.md` has one `☐ todo` row per feature file
