---
name: ugt-nextjs-full-setup
description: >
  Entry point for turning an existing Next.js project into one deployable on the
  org's infrastructure. Use when someone asks to "ทำให้ deploy ได้", "เอาขึ้น
  production", "ยังใช้งานจริงไม่ได้", "ทำให้ใช้งานได้จริง",
  "ทำตามมาตรฐานบริษัทให้ด้วย", wants to prepare a project built with AI, asks
  for several of database / login / test-lint / CI at once, or describes the
  symptom instead of the fix ("โปรเจคยังไม่มีอะไรเลย",
  "ต้องเตรียมอะไรบ้างก่อนขึ้น server") — they don't yet know which pieces they
  need, and this skill finds out. It interviews once, runs the child setup
  skills in dependency order (database → test-lint → design → auth → cicd, plus
  optional mail/upload), then installs the harness files (CLAUDE.md block,
  .claude/rules, .claude/state) so the standards outlive the session. Do NOT use
  when the request names exactly one area ("ต่อ database", "ทำ CI", "ใส่ login
  SSO", "ตั้ง vitest", "ทำข้อตกลง design") — go straight to that skill. Formerly
  ugt-nextjs-setup.
---

# UGT Full Setup — org-standard installer (parent skill)

## Overview

Projects users build with AI usually have no login, no database, no CI. This
skill is the entry point: inspect the stack → ask what to install → invoke the
child skills in the correct order → summarize + one question: test in
containers now (`ugt-nextjs-system-test`) or wait for the admin team.

| Child skill | Installs |
| --- | --- |
| `ugt-nextjs-database-setup` | SQL Server via Prisma + naming conventions |
| `ugt-nextjs-test-lint-setup` | Vitest (JUnit + lcov) + ESLint + Prettier + pre-commit |
| `ugt-nextjs-design-setup` | Design agreement (`docs/DESIGN.md`) + shadcn tokens/fonts/shell + org UI kit |
| `ugt-nextjs-auth-setup` | Login: SSO (Keycloak) / AD-LDAP / Local + RBAC + admin bootstrap |
| `ugt-nextjs-mail-setup` | Workflow email over the org SMTP relay + admin-editable templates + dev mode (optional — only if the project sends mail) |
| `ugt-nextjs-upload-setup` | File attachments on a Docker volume + guarded download route, with opt-in ClamAV scanning (optional — only if users attach files) |
| `ugt-nextjs-cicd-setup` | Jenkins + SonarQube Quality Gate + OWASP DC + Docker deploy + `/api/health` |

`ugt-nextjs-clean-code` and `ugt-nextjs-pitfalls` are not part of the install
order. Their `paths` frontmatter only puts their names in the skill listing — it
does not load them; the CLAUDE block tells the model to invoke them, and
`ugt-nextjs-test-lint-setup` installs `.claude/rules/ugt-nextjs-code.md` (the
short list that does load by path). Do not invoke them from here.

## Workflow

### 1. Inspect the project before asking

Read `package.json` and the file layout to learn:

- Is this really Next.js App Router? This skill set is built for exactly this
  stack (TS/React/Next.js + Prisma/SQL Server + Keycloak + Jenkins + SonarQube).
  If it is not, say so plainly — **never try to adapt the assets yourself.**
  **Empty folder** (no app code in any language) is a new project, not a refusal:
  interview first, then **`references/new-project.md`** creates the app before §3.
- What already exists: Prisma or another ORM, any auth system, vitest/jest/
  eslint, a Jenkinsfile/Dockerfile — **never overwrite existing setup silently.**
  Report what you found and ask first.
- **What the prototype already does.** Projects from Google AI Studio, v0,
  Lovable, Bolt or a hand-built demo arrive with three things the original
  "no login, no database" assumption misses, and each one changes the
  install:
  - **A real UI** — routes and screens people already use → design-setup's
    existing-project path, never the fresh-project interview.
  - **A prototype data layer** — `provider = "sqlite"` in `schema.prisma`,
    `better-sqlite3` / `sqlite3` / `sql.js` / `@libsql/client` / `lowdb` /
    `drizzle-orm`, JSON fixtures under `data/`, `services/*.ts` returning
    hard-coded arrays, domain state in `localStorage`. List what users save and
    where in the table of `references/module-fit.md` §What users save. Prisma
    installed *beside* the store changes nothing: every screen keeps reading it.
  - **A fake login** — a mock user context, a hard-coded credential check, a
    `token` in localStorage. Better Auth installed beside it does nothing;
    the old gate keeps deciding who gets in.
  Report all three as findings **before** the interview — they set the defaults of §2 Q0–Q0c.
- **Layout + documents**: app not at the repo root, or setup notes outside `docs/` → `references/project-layout.md` (Q0d; the move runs before §3).

### 2. Interview — one combined batch of questions

Ask everything below in one interview round before any install work —
without AskUserQuestion, one message; with it (≤4 questions per call),
back-to-back calls with nothing installed in between:

**Existing project — preserve mode (first, whenever §1 found a real UI, a
prototype data layer or a fake login; skip on a bare scaffold):**

0. **ของเดิมที่ใช้งานอยู่ — คงไว้ไหม?** Two halves: **(ก)** ตำแหน่ง สี ฟอนต์
   (default **คงของเดิม**; "ใช้ design เดิม", "อย่าเปลี่ยนหน้าตา" answer only this half) ·
   **(ข)** ปุ่ม ช่องกรอก ตารางในหน้าเดิม: คงไว้ (default) หรือเปลี่ยนเป็นชุดกลางในรอบนี้ —
   this answers design ข้อ 8. (ก) = คงของเดิม switches on **preserve mode**, a
   constraint handed to every child skill (มติ 2026-09-09, level: **token + shell**):
   - **Workflow, routes and business logic stay.** The install changes what
     runs underneath (real DB, real login), not what the user does.
   - **The look stays; old pages keep their components unless (ข) says switch.** design-setup runs its
     existing-project scan and rebases the kit tokens (primary / radius /
     font / control scale) onto the measured values — ข้อ 1 = โปรเจคเดิม,
     ข้อ 9 = ยึดของเดิม, and the font is asked, not assumed (design ข้อ 10,
     default คงฟ้อนต์เดิม). "คง design เดิม" is **never** "don't touch design":
     skipping the scan leaves the kit on org indigo/mira defaults, and every
     kit-built page that follows (login, `/admin/*`) ships as a foreign
     template — the exact field bug.
   - **The shell stays.** No new shadcn shell block; auth/admin pages mount
     inside the project's own layout and menu (auth §5.6 merge branch, never
     `<AdminNav>`).
   - **Admin pages keep the kit's DataTable/dialogs.** They blend in through
     the rebased tokens + the existing shell. Rewriting them against the
     project's own component set is per-project feature work, not setup.
0b. **[Prototype data layer found] ย้ายข้อมูล/feature เดิมจาก <store ที่พบ> ไป
   SQL Server จริงตอนนี้ไหม?** (default: **ย้าย** — "ทำให้ใช้งานได้จริง" means
   exactly this) → database-setup §4b runs right after its schema step.
   "ทีหลัง" is allowed but must be said out loud in the close-out summary —
   *the app still runs on <store>; nothing the user sees touches SQL Server
   yet* — and recorded in the project's decision home (`decisions.md`, or an
   ADR under `docs/adr/` on the mattpocock bundle) + a board.md row. Never report "ต่อ database แล้ว" while the screens read the old store.
0c. **[Fake login found] ถอด login จำลองเดิม แทนด้วย login จริง?** (default:
   ถอด) → auth-setup §5.7. Keeping both is not an option — two gates means
   the mock one still lets people in.

**Module selection:**

1. What to install? Database / Quality (test+lint) / Design / Auth / CI — **default: the
   parts §1 shows this app needs** (`references/module-fit.md`; all five when nothing rules one out).
   **Users save something (§1 table has a row) → Database and Login are never ➖ on your own word**: ask
   whether to move that work to SQL Server, even when the command already names the parts
   without Database — `/ugt-help` or an earlier session may have written those words. A no is recorded (module-fit). Every
   part you propose to leave out stays an option the user can add back in this question.
2. Does the project need either of the optional feature modules? Ask both as a
   yes/no, phrased in terms of what the app does, not the module name:
   - **Mail** — "ระบบนี้ต้องส่งอีเมลแจ้งเตือนไหม (เช่น แจ้งผู้อนุมัติ / แจ้งผลกลับผู้ขอ)"
   - **Upload** — "ผู้ใช้ต้องแนบไฟล์ไหม (เช่น เอกสารประกอบ ใบเสร็จ รูป)"
   Both default to **no**: each adds real infrastructure (an SMTP relay to request; a Docker
   volume to back up, plus a ~2 GB ClamAV container if virus scan is turned on).
3. [If Auth selected] Which login methods? SSO / LDAP / Local (default: SSO only)
4. [If Mail selected] SMTP host/port, sender address, support contact for the
   email footer — see `ugt-nextjs-mail-setup`'s Interview
5. [If Upload selected] Max file size + is there a reverse proxy in front,
   which records get attachments, **how attachments link to those records**
   (see that skill's Interview — it is a business-logic decision, not a
   default), and retention for deleted files

**Shared identity (used by every module — ask once, don't let child skills re-ask):**

6. Project name in kebab-case (e.g. `expense-portal`) + display name
7. Deployed under a basePath / shared domain? If yes → basePath prod/dev
   (org default `/<project>`, `/<project>-dev`)
8. Host ports prod / dev (e.g. 3000 / 3001) · no dev environment? only when the user says so (default: has dev)
9. Domain (org default `https://ugtweb.ube.co.th`) → URLs prod `<domain>/<project>`,
   dev `<domain>/<project>-dev`; no basePath → ask the full URLs instead

   Ask 6–9 as four separate numbered items — "basePath?" alone does not yield
   the URLs, and Q9 feeds the Keycloak redirect URIs, `KEYCLOAK_ISSUER`
   (`<domain>/keycloak/realms/ugt`) and every env file.
   The installer then **fills** `.env.local` / `.env.dev` (not when Q8 = no dev) / `.env` from these answers — secrets
   generated by running the command (no shell → `CHANGE_ME` + the command under
   "ยังไม่ได้รัน", never a hand-typed string), URLs/basePath/app name/client ID per file — per
   `ugt-nextjs-database-setup` `references/env-files.md`; only admin-returned
   values stay `CHANGE_ME`.

**Module-specific questions** — **open the Interview section in the SKILL.md of
every selected child skill and fold its questions into this same batch**
(example topics, not the full list: DB: server, database name, existing or new,
stored procedures needed, project owner (the one SQL login, prod + dev), prod/dev on one SQL Server (default) or two, rights `db_owner` (default) or reader/writer/ddladmin/EXECUTE (cicd Q4a–c → `docs/admin-db-setup*.sql`) · Design: prototype/brand to match?, primary color,
shell sidebar/topbar, dark mode, ภาษา UI · Auth: Keycloak client exists yet,
AD details, org email domains, directory view, scope/approval · CI: Sentry?, deploy target).
**Never ask "who is the first admin"** — auth-setup §3 Q5 forbids it (the
answer cannot be used: no pre-created accounts, มติ 2026-08-11 — roles can be
pre-assigned from the HR view only once the app runs and has an admin); the first person
to log in becomes Administrator via `/admin/setup`, and that sentence goes in
the summary + `docs/admin-handoff.md` instead.

### 2.5 Choose the run shape — one proposal, confirmed once

Every answer is now on file, so nothing below re-asks the user anything — and nothing
**reopens** them either: no "ถ้าไม่โอเคบอกได้" about an answered item, no "I'll let you choose X
later" halfway through the install. An item the user left open — "ใช้ default ทั้งหมด" included — gets the documented default; state it once, in the
close-out. **No documented default = still open**: whose data each record is, the server and name of
an external view, which events send mail, how files attach to records (SQL login unknown → `CHANGE_ME`, cicd Q4a). Ask only
those once more, together, before §3. A value the user gave (a database name off the convention
included) is used as given: note the difference in one line, propose no other. If the
plan lists defaults under a "tell me if not" line, that list holds **only** items the user
left open — an answered item (deploy target, scheduled jobs, the `/admin/setup` sentence …)
inside it reopens it; state answered items as decisions elsewhere in the plan.
Judge the load and propose ONE way to run the install:

| Signal | Proposal |
| --- | --- |
| Default, whatever the module count | Run straight through in this session — context is not the constraint; do not split, stop or suggest a new session on account of it |
| Existing project where the user wants to review each module's merge before the next starts | Split into chunks of 1–3 modules; end each chunk with `/ugt-handoff` (answers + progress land in `handoff.md`) and continue in a fresh session — §3 order unchanged |
| User asks for isolated modules | Dispatch each module to a subagent: the dispatch prompt = the child skill's SKILL.md path + only the interview answers that module needs + this line: "You are operating autonomously — every answer you need is in this prompt; proceed without asking, and stop only for a destructive action or a question these answers do not cover." The subagent follows the skill and returns a summary + its `verify.mjs` result — never file dumps |

Either split keeps the §3 order: chunks/subagents run **sequentially**, never
two modules at once — they edit the same `package.json` / `schema.prisma` /
compose files.

**The setup path never invokes any skill from the pipeline/helper plugins
(`superpowers`, `mattpocock-skills`, `frontend-design`)**, however well their
triggers match a setup step: each child SKILL.md already is the plan and its
`verify.mjs` + checklist already are the review, so a brainstorm / plan / TDD /
wizard / design pass from those plugins collides with a step a child skill
owns (`frontend-design` may propose only in later feature work, per the
DESIGN.md precedence rule). This binds installer subagents too: they dispatch
nothing further. Skills from `ugt-nextjs-platform` / `ugt-core` are the setup
path itself — this rule never blocks them.

### 3. Install in order (never reorder)

```
Database → Quality → Design → Auth → [Mail] → [Upload] → CI
```

- **Auth must come after Database** — Better Auth stores user/session/account in Prisma.
- **Mail comes after Auth** — it needs the actor (session email) and adds the
  `dev-mode:enable` permission to the auth permission list. It is optional:
  install it only when the project sends email.
  **[Local login + Mail] one step back afterwards**: "ลืมรหัสผ่าน" lives in
  auth but sends through mail, so it cannot be wired while mail does not exist
  yet. Once mail-setup finishes, return to auth-setup §5.5 and install the
  reset pieces (`sendResetPassword` in `lib/auth.ts`, the forgot dialog, the
  `/reset-password` page). Skipping this leaves local accounts with **no
  recovery path except an admin** — say so out loud rather than leaving it
  silently undone.
- **Design must come before Auth** — auth generates themed pages (login, `/admin/*`).
- **Quality must come before CI** — the pipeline calls `lint`/`format:check`/
  `test:coverage` by exact name; without them it goes red at the third stage on
  the very first push.
- **Upload comes after Auth and before CI** — it needs the permissions and
  audit log from Auth. **But its compose/Dockerfile snippet waits for CI**:
  the storage bind mount + `clamav` service are edits to files cicd-setup is
  the one that writes — so at Upload time install everything except that
  snippet, then apply upload-setup §4.4 as a close-out step right after
  cicd-setup lays down the Dockerfile + both compose files (and add
  `storage` + `clamav-db` to the Jenkinsfile `[VOLUME]` `mkdir -p` line).
  Optional: only when users attach files.
- **CI comes last** — the pipeline needs to know whether a DB exists (migrate
  stage) and the build must pass first.
- **Preserve mode (§2 Q0) travels with every module explicitly** — the first
  line of the interview answers passed down, or of the dispatch prompt when
  §2.5 uses subagents: design → Step 1 preserve path (scan mandatory; ข้อ 1 =
  โปรเจคเดิม · ข้อ 5 = shell เดิม · ข้อ 9 = ยึดของเดิม) · auth → §5.6 merge branch
  only + §5.7 remove the prototype login · database → §4b migrate the
  prototype store (Q0b). A child skill that never received the flag falls
  back to its own defaults — org indigo admin pages over an app that still
  runs on SQLite.
- Skip unselected modules; the relative order of the rest is unchanged.
- For each module: invoke the child skill (`ugt-nextjs-database-setup` /
  `ugt-nextjs-test-lint-setup` / `ugt-nextjs-design-setup` / `ugt-nextjs-auth-setup` /
  `ugt-nextjs-cicd-setup`) and follow its
  SKILL.md — pass down the interview answers already collected, never re-ask
  the user.
- **No shell** (this session cannot run commands — e.g. an eval sandbox):
  never skip an install line silently. For each `npm i` / `npm install` line a
  step would run, add every package to `package.json` by editing the file —
  `devDependencies` for `-D`/`--save-dev`, else `dependencies` — at the range
  that line uses (`better-auth@^1.7.4` → `"better-auth": "^1.7.4"`,
  `prisma@7.9.1` → `"7.9.1"`; no version on the line → `^<current major>` — the kit
  is version-coupled, never `"latest"`; only re-running that exact `npm i <pkg>` line
  re-pins it, a bare `npm i` keeps what you wrote). A command whose only effect is a
  file (`.npmrc`, `.husky/pre-commit`, `components.json`) is done by writing that file. List under the close-out's "ยังไม่ได้รัน" (§5)
  every command not run: each `npm i` line verbatim (it also writes the
  lockfile), each `npx shadcn@latest init/add …` with its component list,
  `prisma migrate`/`generate`, `npx husky init`. A `components/ui/*` file a copied
  asset imports stays missing until that `add` runs — say so; never hand-write
  a primitive from memory (Radix, not base-mira). A child skill run on its
  own applies the same rule in its own summary.
- **`⚠ deviation` before `docs/project-context/architecture.md` exists**: it is
  created only at §4 step 5 (never in a standalone child-skill run). Until
  then, a step that says to record a `⚠ deviation` line in
  `docs/project-context/architecture.md` appends the same line to
  `docs/setup-finish.md` under `## Deviations (to move into architecture.md)`
  (create the file/heading if missing); §4 step 5 moves them in.

### 4. Install the harness layer (always, regardless of module selection)

The modules above install **code**, but the knowledge would vanish with the
session that installed it — this step is what makes it persist. Every file here
is **owned by the skill and may be overwritten on `/plugin update`**, except
where noted.

**A write under `.claude/` (or `.husky/`) refused by the environment** is not a
reason to stop or to tell the user to "re-run setup later": put every refused
file's path + full content into `docs/setup-finish.md` (settings.json written
out in full, `autoUpdate` included), keep going, and name that file in the close-out's "ยังไม่ได้รัน".

| Asset | Destination | Overwritable? |
| --- | --- | --- |
| `assets/CLAUDE-block.md` | inserted into root `CLAUDE.md` | **only between `<!-- ugt:start -->` … `<!-- ugt:end -->`** |
| `assets/settings.json` | merged into `.claude/settings.json` | merge our keys only |
| `assets/state/handoff.md` | `.claude/state/handoff.md` | **create once, never overwrite** |
| `assets/state/model-mode.md` | `.claude/state/model-mode.md` | **create once, never overwrite** — afterwards owned by `/ugt-model-mode` |
| (via `ugt-context` skill) | `docs/project-context/` (7 files — 6 on the mattpocock bundle, no `decisions.md`) | **create once** — afterwards owned by `/ugt-handoff` |
| `assets/CODING_STANDARDS.md` | root `CODING_STANDARDS.md` | **mattpocock bundle only** — create once, never overwrite |
| `assets/REVIEW.md` | root `REVIEW.md` | every bundle (and none) — create once, never overwrite |

`.claude/rules/ugt-nextjs-*.md` files are NOT installed from here — each child
skill ships its own rule in its `assets/rules/` and installs it as part of its
own steps (so installing a single skill directly also gets its rule).

How:

1. **`CLAUDE.md`** — no file → create it from the block · file exists → look for
   the `<!-- ugt:start` marker (any version suffix): found → replace only the
   span between the markers · not found → **append** the block. Never touch a
   single line of the project's own content. Substitute `__PROJECT_NAME__` /
   `__BASE_PATH_PROD__` / `__BASE_PATH_DEV__` from the interview answers and
   `__HARNESS_VERSION__` from this plugin's current `plugin.json` version —
   verify.mjs warns when that stamp falls behind the installed plugin.
   **Drop what this install lacks**: every Commands line whose script is not in
   `package.json`, every Stack item whose module was not installed.
   **Pipeline spans**: the asset carries `[PIPELINE:superpowers]` /
   `[PIPELINE:mattpocock]` marker comments (same convention as auth-setup's
   `[METHOD:]`). Detect the installed pipeline (see step 3's detection rule —
   one detection, used by both steps), keep only the matching spans, delete
   the other pipeline's spans and every `[PIPELINE]` marker comment. **No
   pipeline plugin installed at all** (step 3's "none" answer) → keep the
   unmarked content plus every span whose tag list contains `none`
   (`[PIPELINE:none]`, `[PIPELINE:superpowers|none]` — a tag list works like
   auth-setup's `[METHOD: LDAP|LOCAL]`), delete the rest — the block must
   still render as a complete table either way, with a "Build a feature / fix
   a bug" row and `decisions.md` named as the decision home. Switching bundles
   later → re-run this step.
   > **Size check**: if the combined file exceeds ~200 lines, move project
   > content that is path-bound into `.claude/rules/<project>-*.md` instead of
   > letting CLAUDE.md bloat (longer files get followed less).
   > **`AGENTS.md` at the root** (create-next-app and `next dev` write it: the
   > rules for the installed Next.js version) → put a line `@AGENTS.md` in
   > `CLAUDE.md`, outside the ugt markers, unless one is there. Claude Code
   > reads `AGENTS.md` by itself only while no `CLAUDE.md` exists — this step
   > creates one, and Next.js 16.5 no longer adds the import. Commit the file,
   > leave its `BEGIN:nextjs-*` blocks alone (opt-out: `agentRules: false`).
2. **`.claude/rules/`** — verify each installed module's child skill wrote its
   rule file (`ugt-nextjs-database.md` / `ugt-nextjs-auth.md` /
   `ugt-nextjs-ci.md` / `ugt-nextjs-design.md` — plus `ugt-nextjs-mail.md` /
   `ugt-nextjs-upload.md` when those optional modules were selected). These
   files carry `paths`
   frontmatter, so the runtime loads them by itself when Claude touches
   matching files — there is no need to write "if you edit X, read Y" into
   CLAUDE.md.
3. **`.claude/settings.json`** — merge the keys `extraKnownMarketplaces`
   (the `ugt` entry, repo `pakornkub/ugt-claude-platform`, **with
   `"autoUpdate": true`** — third-party marketplaces default to off) and
   `permissions` · if the file already exists, merge — do not overwrite.
   **Never write `enabledPlugins` for an `@ugt` plugin**: a committed
   `enabledPlugins` key makes Claude Code create a **project-scope** install
   record on every machine that opens the repo, even when the plugin is
   already installed at user scope — the record then updates separately, so
   `/plugin update` run in one project leaves the others on the old version.
   The org installs bundles at **user scope only** (README §ติดตั้ง);
   ugt-core's SessionStart hook flags leftover project records. **An existing
   `*@ugt` key is removed by the CLI, not by hand** — run (or, with no shell,
   tell the user to run) `claude plugin uninstall <key> --scope project` in
   the project for each one: that removes this machine's record *and* the key
   (verified on 2.1.300). Deleting the key yourself first leaves the record
   behind with nothing for the uninstall to match. Only after that, drop
   `enabledPlugins` if it is left empty.
   **Bundle detection** (resolves the `[PIPELINE]` spans in step 1 and the
   `CODING_STANDARDS.md` row): `superpowers` skills/commands available in
   the current session → superpowers · `mattpocock-skills` skills/commands
   available → mattpocock. **Ambiguous (both present) or neither found →
   never guess: ask the user one question** — which bundle this project
   uses, or none (they installed `ugt-nextjs-platform` standalone or copied
   files directly). The resolved CLAUDE.md block is the committed record of
   the choice — verify.mjs reads the bundle back from it.
4. **`.claude/state/`** — create from the skeletons **only if absent** · if
   present, do not touch (it is the team's memory) · fill in the date and the
   installed modules in `handoff.md` · `model-mode.md` ships with the `auto`
   preset (model judged per task at dispatch time + the dispatch plan printed
   before the first spawn) — changing it is `/ugt-model-mode`'s job, not this
   skill's.
   If legacy v2.x files exist (`checkpoint.md` / `mode.md` /
   `project-notes.md`) → stop and migrate first per the v3.0.0 CHANGELOG.
5. **`docs/project-context/`** — invoke the **`ugt-context`** skill (ugt-core):
   fresh project → skeleton files; existing codebase → its scan path (draft →
   user review → write). Skip only if its `00-index.md` already exists. If
   `docs/setup-finish.md` has a `## Deviations (to move into architecture.md)`
   section (§3), say so — `ugt-context` moves those lines into
   `architecture.md` and removes the section. Tell it
   which pipeline step 3 detected — on **mattpocock** it skips `decisions.md`
   (decisions live in `docs/adr/`, written by `domain-modeling`) and points
   `00-index.md` at `docs/adr/` instead; one decision home, never two.
5b. **`CODING_STANDARDS.md`** (mattpocock bundle only) — copy
   `assets/CODING_STANDARDS.md` to the project root if absent. mattpocock's
   `/code-review` Standards axis looks only for `CODING_STANDARDS.md` /
   `CONTRIBUTING.md`; without this pointer it never sees `.claude/rules/` or
   `ugt-nextjs-clean-code`, and reviews against Fowler smells alone.
5c. **`REVIEW.md`** (every bundle) — copy `assets/REVIEW.md` to the project
   root if absent; an existing one is the team's, never touch it. It is the
   review policy: Claude Code Review on GitHub reads it natively, and the
   CLAUDE-block's "Code review" section makes every other reviewer read it.
6. **`.gitignore`** — add `.claude/logs/` (audit logs are not committed), but
   **`.claude/state/` and `docs/project-context/` must be committed** — never
   ignore `.claude/` wholesale.
   Also add the real-data patterns — business files (Excel/Word/CSV/PDF of
   real people) must never reach the repo (PDPA; every clone is a copy):
   `requirements/raw/**/*.xlsx` (and `.xls` `.csv` `.docx` `.pdf` — one line
   each, `.gitignore` has no `{a,b}`) and `docs/business/` —
   the org's agreed homes for such files; the ugt-core SessionStart hook warns
   about any other untracked one.
7. If the org has no machine-level hard boundary yet → point the user at the
   IT deployment guide `contracts/org-managed-settings.md` in the **ugt-core**
   plugin (canonical copy:
   https://github.com/pakornkub/ugt-claude-platform/blob/main/plugins/ugt-core/contracts/org-managed-settings.md)
   — a human-facing document for the IT team; the skill cannot install that part.

### 5. Close out

1. **Run `node <skill-dir>/scripts/verify.mjs` for every installed module**
   (cwd = project root), **including `ugt-nextjs-full-setup`'s own `scripts/verify.mjs`
   which checks the harness layer.** Fix every ✘ before closing — never report
   done with an exit code 1 outstanding. Then walk the remaining checklist
   items in each skill that a machine can't verify.
2. Summarize for the user: every file added/changed (grouped by module),
   env vars that need real values, and anything noticed but left alone — a
   pre-existing bug, lint debt or a gap outside the selected modules is a
   follow-up in the summary, not a fix in this run. **Admin handoff is a FILE, not a chat
   message**: if CI was installed, `ugt-nextjs-cicd-setup` has already
   written `docs/admin-handoff.md` (from its
   `assets/admin-handoff.template.md` — overview table + one table per system
   (DB, server folders, Jenkins, GitHub, SonarQube, Keycloak, reverse proxy) + one "ส่งกลับ" table); confirm
   it exists, has no `__...__` left (with [DB]: so does `docs/admin-db-setup*.sql`, password `CHANGE_ME`),
   and tell the user: has server rights → `/ugt-provision` (script, step by step); otherwise forward that file (+ the SQL script) to the admin team; returned values go in
   `.env` + `.env.dev`. **A `Jenkinsfile` the project wrote itself counts as CI installed**: the file is still required, values from that Jenkinsfile (`references/project-layout.md` §4). No `Jenkinsfile` at all → render that same cicd-setup template to the same file with only these tables, their
   overview and "ส่งกลับ" rows: Database whose database or login is still to be created → A, + `docs/admin-db-setup*.sql` from
   cicd-setup's `assets/admin-db-setup.template.sql` (its RENDER RULES; never hand-written) · SSO → G. Neither → no file, and delete `handoff.md`'s "Request from admins" line and the `/ugt-provision` end of its "Ship the setup" line. A file that is already there is never overwritten → cicd-setup §4.6 "already exists".
3. **Testing the running system is `ugt-nextjs-system-test`'s job, and it
   starts only on the user's answer.** Never test on your own here — not on
   whatever database the machine happens to have, not against `CHANGE_ME`
   values, not by editing `.env.local`. End with exactly one question
   (AskUserQuestion when available), nothing started before the answer:
   - **ทดสอบใน container ตอนนี้ (แนะนำ · ต้องมี Docker)** → invoke
     `ugt-nextjs-system-test` in `container` mode (its gates take over).
   - **ยังไม่ทดสอบ — รอ admin** → add `· container test: ข้าม <date> — ผู้ใช้เลือก (<เหตุผล>)` to the end of the "Ship the setup" line in `handoff.md`, nothing more here. Say the price in the option: migration
     กับหน้าจอจะยังไม่เคยรันกับ SQL Server จริงจนกว่าจะ build dev.

   Either answer, `.claude/state/handoff.md` `## Next` must hold exactly one
   line "After the admin work: `/ugt-nextjs-system-test` (live mode) …" — the
   state asset carries it; a project whose existing `.claude/state/` was kept
   gets it added once, and so does the "Ship the setup" line above it (what it means, step by
   step → **`references/after-setup.md`**). The live test after the admin work is not optional, a
   container run does not replace it, and the system-test skill removes the
   line once the live run is done.

   **Items 2–3 go in the closing chat message itself**, even when you also wrote a
   finish-guide doc (e.g. because nothing could be run here). "See docs/…" alone does
   not satisfy this — the user reads the message. The closing message always has these
   sections, in this order (drop only one whose module was not installed):
   1. ไฟล์ที่เพิ่ม/แก้ (by module) · 2. env vars ที่ต้องเติมค่าจริง · 3. **ทางไปถึง deploy** — the numbered
   list of `references/after-setup.md` with this project's branch and Jenkinsfile filled in, ending at
   `/ugt-provision` หรือส่ง admin (`docs/admin-handoff.md`) · 4. ผู้ดูแลคนแรก — `/admin/setup` sentence (Auth) ·
   5. ยังไม่ได้รัน — every command this session could not run, as commands for
   the user (No shell: §3 — incl. the packages added to `package.json` by hand
   and every `npx shadcn` component list) · 6. **ทดสอบระบบ** — what
   `ugt-nextjs-system-test` will check (one line per installed module), then the
   one question above, last
4. **mattpocock bundle**: tell the user to run `/setup-matt-pocock-skills`
   themselves (it is user-invoked only — this skill cannot run it, and
   §2.5 forbids trying) — as a line in closing section 5 ยังไม่ได้รัน, so the
   test question still ends the message. It writes `docs/agents/*.md` and its own
   `## Agent skills` section in `CLAUDE.md` outside our markers, so the two
   never collide whichever runs first.

## Quick Rules

| DO ✅ | DON'T ❌ |
| --- | --- |
| Inspect existing setup before asking | Overwrite existing Prisma/auth/Jenkinsfile silently |
| §1 finds a real UI → ask Q0 (default คงของเดิม) and hand preserve mode to every child skill | Read "ใช้ design เดิม" as "skip design" — the kit stays org default and `/admin/*` ships as a second template |
| Prototype store / fake login found → migrate + remove (Q0b/Q0c), or say plainly the app still runs on them | Install Prisma + Better Auth beside SQLite + a mock login and report "ต่อแล้ว" |
| One combined interview batch (incl. child-skill questions) | Ask one-by-one / let child skills re-ask |
| Propose one run shape (§2.5) and confirm it once | Split or stop on account of context limits — split only when the user wants to review between modules |
| A module does not fit → drop that module, give the reason, install the rest | Refuse the setup, or install all five, because one module does not fit |
| Users save work in the browser → show it and ask (Q1) | Mark Database ➖ because the typed parts, a `⚠ deviation` line or an old summary leave it out |
| End with the one test question (§5.3) — container now, or wait for the admin | Smoke-test on your own: a LocalDB / proxy / stand-in DB, `CHANGE_ME` values, an edited `.env.local` |
| Install the harness every time (step 4) | Install only code and stop — knowledge dies with the session |

## Verification Checklist

Every installed module has its own `verify.mjs`; this skill has one too, for
the harness layer. Run them all, then walk the rest of this list — the
login, `/admin/setup` and pipeline items are checked in the running app by
`ugt-nextjs-system-test` (container mode now, or live mode once the admin work
is done — §5.3), never by this skill:

```bash
node <skill-dir>/scripts/verify.mjs      # cwd = project root, once per module
```

- [ ] every module's `verify.mjs` exits 0, **including this skill's own**
- [ ] `CLAUDE.md` stays under 200 lines (this skill's verify.mjs enforces it)
- [ ] `.claude/rules/` and `.claude/state/` exist and the rule files carry a
      `paths:` frontmatter — without it a rule never loads
- [ ] `docs/admin-handoff.md` (§5.2) exists with no `__...__` left, and the user has
      been told to forward it (it is a FILE, not a chat message)
- [ ] `npm run build` passes
- [ ] the close-out ended with the one test question (§5.3) and started no
      test before the answer; `handoff.md` `## Next` has the system-test line exactly once
- [ ] preserve mode (§2 Q0): DESIGN.md §10 records ยึดของเดิม and
      `globals.css --primary` is the measured value, not org indigo (design
      verify) · no `<AdminNav>` rendered beside the project's own shell (auth
      verify) · no SQLite/mock store left beside Prisma and at least one
      screen imports `@/lib/prisma` (database verify)
