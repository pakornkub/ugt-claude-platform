---
name: ugt-help
description: >
  Tell the user where their project stands on the org setup and the ONE or two
  things to do next — plus which ugt helpers run on their own and which they
  must ask for. Reads the project's files (no writes, no installs) and answers
  in a few lines. Use when the user says "/ugt-help", "help", "เริ่มยังไง",
  "ต้องทำอะไรก่อน", "ลง plugin แล้วทำไงต่อ", "ใช้ตัวไหนตอนไหน", "มีคำสั่งอะไรบ้าง",
  "อันไหนทำเองอันไหนต้องสั่ง", "ตอนนี้โปรเจคถึงไหนแล้ว", or seems lost right after
  installing an ugt plugin. Do NOT use to run a setup (→ the step it names),
  to record work (→ /ugt-handoff), or to explain one skill in depth — answer
  that directly from the skill itself.
---

# UGT Help — where am I, what next

A router, not a manual. The user wants to know what to do **now**, so read the
project, pick the next step, and stop. Never dump the whole skill catalogue —
the `/` menu already lists it.

Read-only: look at files, write nothing, start no setup. If the user answers
"ทำเลย" afterwards, invoke the named skill then.

## 1. Read the project (quietly — one batch of checks)

| Check | Means |
|---|---|
| `package.json` has `next` · `pyproject.toml`/`requirements.txt` · `composer.json` | stack: Next.js · Python · PHP |
| none of those and no source code | **empty project** — the stack is the installed plugin's (`ugt-nextjs-*` · `ugt-python-*` · `ugt-php-*`); several → name the Next.js step and say so |
| `CLAUDE.md` contains `<!-- ugt:start` | Next.js full-setup harness installed (Python/PHP don't write one) |
| `docs/requirements/` has files · `docs/requirements-brief/00-overview.md` exists | requirement docs present · already summarised |
| `docs/project-context/00-index.md` | team knowledge base exists |
| `.claude/state/handoff.md` (its "In progress" / "Next") | work in flight |
| `docs/DESIGN.md` | design agreement done (Next.js) |
| `Jenkinsfile` | CI/CD done |
| `docs/project-context/board.md` | feature status |
| `ONBOARDING.md` | the team's start-here guide exists |

Pipeline (Next.js), first match wins: the `ugt:start` block in `CLAUDE.md` —
the heading `### Merging a feature branch (mattpocock)` → **mattpocock**, the
heading `### Sizing a feature/bug before the pipeline` → **superpowers**, a
block with neither → no pipeline (mattpocock/superpowers steps do not apply) ·
`CODING_STANDARDS.md` at the root → **mattpocock** · the skills in this
session: `mattpocock-skills:*` → **mattpocock**, `superpowers:*` →
**superpowers**, both → don't guess: say both are installed and ask which one
this project uses, in place of the steps that differ.

Which ugt skills exist in this session tells you which plugins are installed —
recommend only skills that are actually listed. Exception: mattpocock's typed
commands (`/grill-with-docs`, `/to-spec`, `/to-tickets`, `/implement`,
`/setup-matt-pocock-skills`) never appear in that list; any other
`mattpocock-skills:*` skill in it means they are installed.

## 2. Pick the next step — first row that matches wins

| State | Next step |
|---|---|
| No stack plugin skills (only `ugt-core`) | install the stack bundle: `/plugin install ugt-nextjs-standard-superpowers@ugt` (or `-mattpocock`, `ugt-python-platform`, `ugt-php-platform`) → `/reload-plugins` |
| `docs/requirements/` has docs, no brief | `/ugt-requirements` |
| Empty project, no requirement docs and no brief | write down what to build first — give the line to type from §4 step 1 (the installed pipeline's column) · second step: `/ugt-requirements` · Next.js: show the §4 sequence as well |
| Next.js (or an empty project with the Next.js plugin), no `ugt:start` block | `/ugt-nextjs-full-setup` (asks once, creates the Next.js app when there is none, installs database → test-lint → design → auth → cicd) |
| Empty project, Python / PHP plugin, brief exists | build the first feature from the brief — those plugins install delivery only, they do not create the app |
| Python / PHP, no `Jenkinsfile` | `/ugt-python-cicd-setup` · `/ugt-php-cicd-setup` |
| Setup done (`ugt:start` block or `Jenkinsfile`), no `docs/project-context/00-index.md` (a lone `board.md` from `/ugt-requirements` does not count) | `/ugt-context` |
| `handoff.md` has an unfinished item under "In progress" | continue that item — quote it |
| Next.js: the user or `handoff.md` says the admin work is done, and the `/ugt-nextjs-system-test` line is still under Next | `/ugt-nextjs-system-test` in live mode |
| Next.js, `ugt:start` block present, and either no `[remote` in `.git/config` or (mattpocock) no `docs/agents/issue-tracker.md` | no remote → push to GitHub · mattpocock, no issue tracker yet → then `/setup-matt-pocock-skills` (once per project) |
| Brief exists, board has unbuilt features | build one feature per session (the `/ugt-nextjs-system-test` line still under Next → name it as the second step, live mode once the admin team has replied) — superpowers: "สร้าง feature X ตาม docs/requirements-brief/NN.md" · mattpocock: `/grill-with-docs` → `/to-spec` → `/to-tickets` → `/implement` |
| Next.js: the system-test line is still under Next | `/ugt-nextjs-system-test` — live mode once the admin team has replied, container mode any time Docker is installed |
| Setup done, no `ONBOARDING.md` | `/ugt-onboard` — the page a new teammate starts from |
| Everything present | nothing to set up — point to `ONBOARDING.md` §3 ("งานแบบไหน ใช้อะไร") for which command fits the work instead of restating it; end each chunk with `/ugt-handoff` |

## 3. Answer — Thai, short, this shape

```
**โปรเจคนี้ตอนนี้:** <stack> · <2–4 ข้อที่มี/ยังไม่มี>

**ทำต่อ:** <คำสั่งหรือประโยคที่พิมพ์ได้เลย> — <เหตุผลครึ่งบรรทัด>
(ถ้ามีขั้นที่สอง ใส่อีกบรรทัดเดียว)

**ทำงานเอง ไม่ต้องสั่ง:** <บรรทัดเดียว ไม่เกิน 3 อย่างที่เกี่ยวกับงานถัดไปที่สุด>
**ต้องสั่งเอง:** <บรรทัดเดียว — `/ugt-handoff` ก่อนเสมอ + อีกไม่เกิน 2>
```

The whole answer fits on one screen (~15 lines). The full lists below are
for choosing from, not for copying out.

Two steps at most, counted honestly: no third step slipped in as a
conditional ("ถ้ามี requirement ให้…") or a side note ("ข้อสังเกต: ควรติดตั้ง…").
What comes after those two, the user gets by asking `/ugt-help` again — except
where §4 says to show the whole sequence, which then goes under the two steps.

If the user asked something narrower ("อันไหนทำเอง"), answer only that part.

## 4. The whole sequence — Next.js, empty folder to features

Next.js projects only, and only when §2 matched the "no requirement docs and no
brief" row or the user asks for the order of commands ("ลำดับคำสั่ง",
"มีขั้นไหนบ้าง", "เริ่มจนจบทำยังไง"). Python / PHP: answer from §2, no sequence.
Any other row (requirement docs already there, setup half done, work in flight) and
no such question → no sequence: the one or two steps of §3 only.

List every step, one line each, from the installed pipeline's column only
(neither installed → superpowers; its lines are plain sentences). Tick the
finished ones ✅ and put `← ตอนนี้อยู่ตรงนี้` on the step §2 picked:
`/ugt-context` belongs to step 4, an in-progress item to step 6. A step with
nothing to show on an app that already exists (no requirement docs, no
mockups) → ➖ not done, can be skipped. §2 picked
`/ugt-onboard` or "everything present" → no marker; say the setup is complete.

| Step | mattpocock | superpowers |
|---|---|---|
| 1. คุยความต้องการ → `docs/requirements/01-overview.md` | `/grill-with-docs อยากทำระบบ <ชื่อ/เป้าหมาย> ถามเฉพาะภาพรวม: ใครใช้ ทำอะไรได้ ใช้ข้อมูลอะไร มี feature อะไร อะไรไม่ทำ กติกาเรื่องเงินหรือสิทธิ์ให้ยกตัวอย่างเป็นตัวเลข จบแล้วเขียนเป็น docs/requirements/01-overview.md ยังไม่ต้องเขียนโค้ด` | "ถามผมทีละข้อว่าอยากทำระบบอะไร ใครใช้ ใช้ข้อมูลอะไร แล้วเขียนเป็น `docs/requirements/01-overview.md` ยังไม่ต้องเขียนโค้ด" |
| 2. mockup (ถ้าต้องการ) | ภาพหรือ HTML นิ่งใน `docs/requirements/mockups/` | same |
| 3. สรุปเป็นรายการ feature แล้ว commit (ยังไม่มี git → `git init` ก่อน) | `/ugt-requirements` | same |
| 4. session ใหม่: สร้างแอป + ติดตั้งมาตรฐาน แล้ว commit | `/ugt-nextjs-full-setup` | same |
| 5. push ขึ้น GitHub | then `/setup-matt-pocock-skills`, once per project | push only |
| 6. ทีละ feature, session ใหม่ทุก feature | `/grill-with-docs` → `/to-spec` → `/to-tickets` → `/implement` | "สร้าง feature X ตาม docs/requirements-brief/NN.md" |
| 7. จบงานแต่ละรอบ | `/ugt-handoff` | same |
| 8. admin ส่งค่ากลับแล้ว, ก่อนขึ้นใช้งานจริง: ทดสอบทั้งระบบ | `/ugt-nextjs-system-test` | same |

Why the order is this one — for answering questions, not for copying out:

- Step 1 is `/grill-with-docs`, not `/wayfinder`: an overview fits in one
  session, and each feature gets its own grill in step 6. `/wayfinder` is for
  an effort too big for one session; it plans through tickets.
- A mockup is a static file, never a page under `app/`: full-setup reads real
  screens as an existing app and by default keeps their look, not the org design.
  Colours and fonts come from `docs/DESIGN.md` later.
- `/init` is not a step: full-setup writes `CLAUDE.md`.
- A fresh session at steps 4 and 6 builds from the committed files, not from
  the conversation that produced them.

## What runs by itself vs what the user must ask for

Every ugt skill can be picked by Claude when the request matches its
description — but some moments nobody will ever "request", so they only happen
when the user says so.

**Runs by itself**

- Claude loads it when the work touches its area: `ugt-nextjs-clean-code`
  (any code edit), `ugt-nextjs-pitfalls` (dates, cache, basePath …),
  `ugt-nextjs-database-setup` (schema / SQL), `ugt-nextjs-auth-setup`
  (permissions), design rules from `docs/DESIGN.md` (UI work), cicd skills when
  a pipeline goes red.
- superpowers pipeline: brainstorming → plan → TDD → review starts on its own
  from "สร้าง feature X".
- Hooks (no tokens): audit log of every tool call → `.claude/logs/`; a warning
  at session start if an `@ugt` plugin is installed at project scope; with
  `ugt-devops-mcp`, a warning if the old Jenkins/SonarQube MCP scripts are
  still configured.

**Must be asked for**

- `/ugt-handoff` — end of every work chunk ("จบงานแล้ว", "บันทึกไว้"). Skipping
  it means the next session starts blind.
- `/ugt-nextjs-kit-sync` — after every `/plugin update`.
- `/ugt-nextjs-system-test` — after the admin team finishes `docs/admin-handoff.md` (the full system test is required before go-live).
- `/ugt-model-mode` — change the model preset (default `auto`).
- `/ugt-contribute` — when a fixed gotcha is true for every project.
- mattpocock pipeline: every step is typed by the user
  (`/implement` then runs `/tdd` and `/code-review` itself).

## Red flags

| Don't | Instead |
|---|---|
| List every skill | Name the 1–2 that apply now |
| Start the setup because it is "obviously next" | Say the command; wait for "ทำเลย" |
| Recommend a skill not listed in this session (§1 has the mattpocock exception) | Tell them which plugin to install first |
| Guess state you didn't check | Read the file, or say "ยังไม่ได้เช็ค" |
