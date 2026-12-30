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
| `package.json` has `next` (root, or one folder down: `frontend/`, `web/`) · `pyproject.toml`/`requirements.txt` · `composer.json` | stack: Next.js · Python · PHP |
| none of those and no source code | **empty project** — the stack is the installed plugin's (`ugt-nextjs-*` · `ugt-python-*` · `ugt-php-*`); several → name the Next.js step and say so |
| `CLAUDE.md` contains `<!-- ugt:start` | Next.js full-setup harness installed (Python/PHP don't write one) |
| `docs/requirements/` has files · `docs/requirements-brief/00-overview.md` exists | requirement docs present · already summarised |
| `docs/project-context/00-index.md` | team knowledge base exists |
| `.claude/state/handoff.md` (its "In progress" / "Next") | work in flight |
| `docs/DESIGN.md` | design agreement done (Next.js) |
| `Jenkinsfile` | CI/CD done |
| `prisma/schema.prisma` · `better-auth` in deps, or `middleware.ts` / `proxy.ts` · `vitest` in deps · what the pages save and where | the Database / Login / Test rows of §3 |
| `docs/project-context/board.md` | feature status |
| `docs/project-context/deploy-status.json` | server, dev test and prod steps already done (§2) |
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

`docs/project-context/deploy-status.json` beats a leftover line under Next: `server.step` 8 or more = the setup
is merged and the server side done, so the "Ship the setup" and `/ugt-provision` rows do not match · `test` with
`login`, `data` and `files` all `pass` or `skip` = the `/ugt-nextjs-system-test` rows do not match.

| State | Next step |
|---|---|
| No stack plugin skills (only `ugt-core`) | install the stack bundle: `/plugin install ugt-nextjs-standard-superpowers@ugt` (or `-mattpocock`, `ugt-python-platform`, `ugt-php-platform`) → `/reload-plugins` |
| `docs/requirements/` has docs, no brief | `/ugt-requirements` |
| Empty project, no requirement docs and no brief | write down what to build first — give the line to type from §4 step 1 (the installed pipeline's column) · second step: `/ugt-requirements` · Next.js: show the §4 sequence as well |
| Next.js (or an empty project with the Next.js plugin), no `ugt:start` block | `/ugt-nextjs-full-setup` + the parts this app needs (§3 "Full setup is a menu"; creates the Next.js app when there is none) · second step: none — it runs `ugt-context` itself |
| Empty project, Python / PHP plugin, brief exists | build the first feature from the brief — those plugins install delivery only, they do not create the app |
| Python / PHP, no `Jenkinsfile` | `/ugt-python-cicd-setup` · `/ugt-php-cicd-setup` |
| Setup done (`ugt:start` block or `Jenkinsfile`), no `docs/project-context/00-index.md` (a lone `board.md` from `/ugt-requirements` does not count) | `/ugt-context` |
| `handoff.md` has an unfinished item under "In progress" | continue that item — quote it |
| Next.js, `ugt:start` block present, and users save work with no Database (§3 "what the pages save") | `/ugt-nextjs-full-setup เพิ่ม Database กับ Login` — unless `decisions.md` / `docs/adr/` holds a dated decision by the user to leave it |
| Next.js: the user or `handoff.md` says the admin work is done, and the `/ugt-nextjs-system-test` line is still under Next | `/ugt-nextjs-system-test` in live mode |
| Next.js, `ugt:start` block present, and either no `[remote` in `.git/config` or (mattpocock) no `docs/agents/issue-tracker.md` | no remote → push to GitHub · mattpocock, no issue tracker yet → then `/setup-matt-pocock-skills` (once per project) |
| "Ship the setup" is still under Next in `handoff.md` | the first part not done yet, by evidence — **commit**: no commits, or setup files still untracked · **container test**: neither that line nor Done holds a result or "container test: ข้าม" (skipped = done: do not propose it again; a result with a FAIL = not done: fix it and test again) · **review + PR into `develop`**: `develop` does not hold the setup yet (no `Jenkinsfile` → the branch the team works on, no `develop` needed · `docs/admin-handoff.md` says `ไม่มี dev` → `main`) · all three done → `/ugt-provision`, or send `docs/admin-handoff.md` to the admin when they hold no server rights. **Row finished, go on to the next row**: all three done and there is no `Jenkinsfile`, or `handoff.md` says the file went to the admin. Cannot see git state → say so and ask "commit และ merge แล้วหรือยัง", never tell them to commit again. Full setup is not run again |
| `docs/admin-handoff.md` exists, the project is on GitHub, and the user asks how to deploy or set up the server (or `handoff.md` has provisioning in progress) | `/ugt-provision` when they hold the server rights — no rights → send `docs/admin-handoff.md` to the admin |
| Brief exists, board has unbuilt features | build one feature per session (the `/ugt-nextjs-system-test` line still under Next → name it as the second step, live mode once the admin team has replied) — superpowers: "สร้าง feature X ตาม docs/requirements-brief/NN.md" · mattpocock: `/grill-with-docs` → `/to-spec` → `/to-tickets` → `/implement` |
| Next.js: the system-test line is still under Next | `/ugt-nextjs-system-test` — live mode once the admin team has replied, container mode any time Docker is installed |
| Setup done, no `ONBOARDING.md` | `/ugt-onboard` — the page a new teammate starts from |
| Everything present | nothing to set up — point to `ONBOARDING.md` §3 ("งานแบบไหน ใช้อะไร") for which command fits the work instead of restating it; end each chunk with `/ugt-handoff` |

## 3. Answer — Thai, always this shape

```
**<ชื่อโปรเจค>** · <stack> · **พร้อม <ที่มีแล้ว>/<ที่ต้องมี>**

| | ส่วน | สถานะ |
|---|---|---|
| ✅ | <ส่วนที่มีแล้ว> | <ไม่เกินครึ่งบรรทัด> |
| ⬜ | <ส่วนที่ยังไม่มี> | <ไม่เกินครึ่งบรรทัด> |
| ➖ | <ส่วนที่แอปนี้ไม่ต้องใช้ รวมเป็นแถวเดียว> | <เหตุผลจากไฟล์ที่อ่าน> |

**👉 พิมพ์ต่อ:** `<คำสั่งหรือประโยคที่พิมพ์ได้เลย>`
**แล้วค่อย:** `<ขั้นที่สอง ถ้ามี>`

⚠️ <ข้อที่ต้องรู้ก่อนพิมพ์ ข้อเดียว — ไม่มีก็ตัดบรรทัดนี้>

จบงานทุกรอบพิมพ์ `/ugt-handoff`
```

- **Rows**, in this order, done ones first. Next.js: Database · Login ·
  Test + lint · Design · CI/CD · กติกาทีม (`CLAUDE.md`) · สารบัญโปรเจค — plus
  Requirement when `docs/requirements/` has docs. Python / PHP: CI/CD ·
  สารบัญโปรเจค. The score counts ✅ over ✅ + ⬜; ➖ is not counted.
- **Everything ✅** → no table, only the heading line (`พร้อม 7/7 ✅`).
- **Empty project** → no table and no score: heading "โฟลเดอร์ยังว่าง", the 👉
  line, then the §4 sequence.
- An in-progress item → `**👉 ทำต่อ:**` with the item quoted and what is left.
- Two steps at most, counted honestly: no third one hidden in the ⚠️ line or in
  a condition. A risk that does not change the next step stays out.
- Nothing outside these lines: no extra sentence between the 👉 line and the end,
  such as what else the command will create.
- The 👉 line is the thing to type and nothing after it: the ⬜ rows are the reason.
- Every status is a fact from a file you read; never predict what a pipeline or
  command will do.
- Say what to do, never how you chose it: no "ตามตารางปกติจะแนะนำ…".
- What runs by itself vs what must be asked for is **not** in this answer —
  the last section below is for when the user asks ("อันไหนทำเอง"). A narrower
  question gets only its own part.

### Full setup is a menu

`/ugt-nextjs-full-setup` installs the parts that fit; no app has to take all of
them. So for a Next.js app without the `ugt:start` block it is always the next
step — a missing database, an existing `Jenkinsfile` or a finished UI changes
**which parts**, never whether. Put the parts in the line to type:

`/ugt-nextjs-full-setup เอา test-lint กับกติกาทีม คง Jenkinsfile เดิม`

A lone app in `frontend/` or admin steps kept in the README are also part of what
full-setup puts right — another reason to run it, never a reason not to.

**What the pages save** — search the app folder (`frontend/src` included) for
`localStorage.setItem`, `persist(` / `persist<`, `indexedDB`, `writeFile`, `'use server'` and `POST` handlers before
the Database row. Work found there (not theme or column order) or an ORM, SQLite, a mock login →
Database and Login are ⬜, with the file as the reason: `โน้ตอยู่ใน localStorage (lib/notes.ts)`.
A `⚠ deviation: ไม่มี database` line does not turn it into ➖: a session wrote it. The 👉 line then
names Database and Login too. Nothing found → Database, Login, Mail, Upload are ➖, and the reason
says where you looked. Unsure → ⬜, and full-setup asks.
An app that has its own gate (Basic auth, SSO proxy) → say so in the ➖ row; no
gate on company data → that is the ⚠️ line.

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
| 8. ตั้งค่า server แล้ว build dev (Jenkins · SonarQube · Keycloak · webhook) | `/ugt-provision` | same |
| 9. ทดสอบทั้งระบบบน dev ก่อน build prod | `/ugt-nextjs-system-test` | same |

Why the order is this one — for answering questions, not for copying out:

- Step 1 is `/grill-with-docs`, not `/wayfinder`: an overview fits in one
  session, and each feature gets its own grill in step 6. `/wayfinder` is for
  an effort too big for one session; it plans through tickets.
- A mockup is a static file, never a page under `app/`: full-setup reads real
  screens as an existing app and by default keeps their look, not the org design.
  Colours and fonts come from `docs/DESIGN.md` later.
- Step 8 can run any time after step 5; a tester needs it before step 9. No server
  rights → `docs/admin-handoff.md` goes to the admin instead.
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

- `/ugt-map` — a pane with the project's stages as a clickable diagram (Next.js; `/ugt-map <name>` for a
  project beside this one). Opens by itself at session start only while a Next.js project has no org
  setup yet; an open pane rereads the files after every turn. Server, dev test and prod come from
  `docs/project-context/deploy-status.json` (written by `/ugt-provision` and `/ugt-nextjs-system-test`); no
  record → the person ticks, or `/ugt-handoff เติมสถานะแผนที่` fills it once on a project already deployed. Skip / done ticks are per person and not visible here.
- `/ugt-handoff` — end of every work chunk ("จบงานแล้ว", "บันทึกไว้"). Skipping
  it means the next session starts blind.
- `/ugt-nextjs-kit-sync` — after every `/plugin update`.
- `/ugt-provision` — after setup wrote `docs/admin-handoff.md`: the server side with a
  script, step by step; the user runs each command.
- `/ugt-nextjs-system-test` — after the admin team finishes `docs/admin-handoff.md` (the full system test is required before go-live).
- `/ugt-model-mode` — change the model preset (default `auto`).
- `/ugt-contribute` — when a fixed gotcha is true for every project.
- mattpocock pipeline: every step is typed by the user
  (`/implement` then runs `/tdd` and `/code-review` itself).

## Red flags

| Don't | Instead |
|---|---|
| List every skill | Name the 1–2 that apply now |
| ➖ Database while a page writes `localStorage` | ⬜ with the file name (§3) |
| "ไม่แนะนำ full-setup เพราะไม่มี database" | Recommend it with the parts that fit (§3) |
| Start the setup because it is "obviously next" | Say the command; wait for "ทำเลย" |
| Recommend a skill not listed in this session (§1 has the mattpocock exception) | Tell them which plugin to install first |
| Guess state you didn't check | Read the file, or say "ยังไม่ได้เช็ค" |
