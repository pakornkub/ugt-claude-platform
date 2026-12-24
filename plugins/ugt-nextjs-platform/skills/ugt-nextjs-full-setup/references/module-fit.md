# Which modules fit this app

Full setup is a menu, not a bundle. Work out the default set from what §1 found,
show it, and let the user add or remove in the same question (§2 Q1). An app that
needs only two of the modules still gets a full setup: those two + the harness.

## What users save — fill this in before choosing

Show it above the module table, one row per thing a user can change:

| ผู้ใช้บันทึกอะไร | เก็บที่ไหนตอนนี้ | เปิดอีกเครื่องเห็นไหม |
| --- | --- | --- |
| สถานะ + โน้ตของลูกค้า | `localStorage` (`src/lib/use-lead-notes.ts`) | ไม่เห็น |

Search the **app folder** (`frontend/`, `src/` included): a search of the wrong
folder finds nothing and looks like "read-only". Patterns: `localStorage.setItem`,
`indexedDB`, `persist(` / `persist<` (zustand), `writeFile`, `'use server'`, `POST` handlers, plus
the store list in database-setup `references/prototype-migration.md` §1.

- Theme, column order, a collapsed menu = preferences, not a row.
- No row → write "ไม่มี — ค้นใน `<folder>` แล้ว": only now is the app read-only.
- **A row → the user decides about Database, in this conversation**: "<ของ> ตอนนี้อยู่ใน
  <ที่เก็บ> ย้ายลง SQL Server ไหม (แนะนำ: ย้าย — ข้อมูลหายเมื่อล้างเบราว์เซอร์ และคนอื่นไม่เห็น)".
  Yes turns Auth on too, unless they say otherwise. Until they answer, the row in the
  module table is ❔, never ➖. A `⚠ deviation` line, `architecture.md` or a summary an
  earlier session wrote is not their answer. A dated decision by the user is: quote it.
- **They say no → record it**, or every later run asks again: once §4 step 5 has made the decision
  home (`decisions.md`, or an ADR in `docs/adr/`), add `<date> — ผู้ใช้เลือกไม่ย้าย <ของ> ลง SQL Server
  เก็บใน <ที่เก็บ> ต่อ: <เหตุผล>`.

## The set

| Module | Default **on** | Default **off** — say why in half a line |
| --- | --- | --- |
| Database | the default. Always on with an ORM, a prototype data layer (§1), a fake login, a form that saves, or requirement docs that describe records people create | the app only reads: a bundled data file or another system's API, and nothing a user does has to be there tomorrow |
| Quality | always, unless the scripts and coverage already exist | — |
| Design | new app, or any module that adds pages (auth, mail) | finished UI and no new pages coming → optional; picked → preserve mode (Q0) |
| Auth | Database is on | Database is off: Better Auth stores users in it. See "Access" below |
| Mail · Upload | never by default (Q2) | Database is off → do not ask Q2; both need Auth |
| CI | no `Jenkinsfile` | a `Jenkinsfile` exists → **merge**: add only the missing pieces (test stage, coverage, `-p`, `set +x`, **dev/prod by branch** — `after-setup.md` §Existing Jenkinsfile) after the user agrees; never replace the file |
| Harness (§4) + documents (`project-layout.md` §4) | always | — |

**In doubt → on.** A module is off only when a file you read says so. Name that file.

**The user already named the parts** ("เอาแค่ test กับ CI", "เลือกเฉพาะที่เข้ากับ
โปรเจค") → that is the answer to Q1. Named parts: install those. "เลือกให้": use
the set above. Either way list it once, do not ask Q1 again — except the
Database question of §What users save, when that table has a row and the named
parts leave Database out.

## Access — never drop a login silently

Auth off does not mean the app is open. Check for a gate (`middleware.ts` /
`proxy.ts`, Basic auth, an SSO proxy in front) and say which one it is:

- a real gate exists → keep it, one line in the table
- no gate, and the app shows company data → ask: "ใครเปิดหน้านี้ได้บ้าง" — a real
  login needs Database + Auth, so the answer may turn both back on
- a mock login is not a gate → §2 Q0c

## Show it like this

| | ส่วน | เหตุผล |
| --- | --- | --- |
| ✅ | Test + lint | ยังไม่มี test |
| ✅ | กติกาทีม | ลงเสมอ |
| 🔧 | CI | มี `Jenkinsfile` แล้ว เติมขั้น test ไม่เขียนทับ |
| ❔ | Design | หน้าจอใช้ได้อยู่ เลือกได้ |
| ➖ | Database · Login · Mail · Upload | ค้น `frontend/src` แล้วไม่มีจุดบันทึกข้อมูล · มีรหัสผ่านหน้าเว็บแล้ว |

An app with a row in §What users save has this instead of the ➖ line:

| | ส่วน | เหตุผล |
| --- | --- | --- |
| ❔ | Database · Login | สถานะ + โน้ตอยู่ใน `localStorage` — แนะนำให้ย้าย |
| ➖ | Mail · Upload | ไม่มีการส่งเมลหรือแนบไฟล์ |

Then one question: ลงตามนี้ไหม หรือจะเพิ่ม/ตัดอะไร — together with the rest of the
interview batch, minus the questions of modules that are off.

## App in a subfolder (`frontend/`, `web/`)

Only for a mixed repo, or when the user said no to the move — a lone Next.js app
moves to the root first (`project-layout.md`).

The app's own files (`package.json`, vitest/eslint config, `components/`,
`lib/`) go in the app folder; `CLAUDE.md`, `.claude/`, `docs/`, `Jenkinsfile`,
compose and `sonar-project.properties` stay at the repo root, and pipeline steps
`cd` into the app folder. Run the full-setup / test-lint / design / cicd
`verify.mjs` from the **repo root**: they find the app one level down. The
database, auth, mail and upload scripts do not — run those from the app folder.

A `Jenkinsfile` the project wrote itself will not match the kit's 10 stages:
the cicd `verify.mjs` ✘ lines are then a gap list to show the user, not
failures to fix before closing.
