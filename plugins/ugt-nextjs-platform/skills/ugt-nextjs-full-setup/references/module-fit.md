# Which modules fit this app

Full setup is a menu, not a bundle. Work out the default set from what §1 found,
show it, and let the user add or remove in the same question (§2 Q1). An app that
needs only two of the modules still gets a full setup: those two + the harness.

| Module | Default **on** | Default **off** — say why in half a line |
| --- | --- | --- |
| Database | the default. Always on with an ORM, a prototype data layer (§1), a fake login, a form that saves, or requirement docs that describe records people create | the app only reads: a bundled data file or another system's API, and nothing a user does has to be there tomorrow |
| Quality | always, unless the scripts and coverage already exist | — |
| Design | new app, or any module that adds pages (auth, mail) | finished UI and no new pages coming → optional; picked → preserve mode (Q0) |
| Auth | Database is on | Database is off: Better Auth stores users in it. See "Access" below |
| Mail · Upload | never by default (Q2) | Database is off → do not ask Q2; both need Auth |
| CI | no `Jenkinsfile` | a `Jenkinsfile` exists → **merge**: add only the missing pieces (test stage, coverage, `-p`, `set +x`) after the user agrees; never replace the file |
| Harness (§4) + documents (`project-layout.md` §4) | always | — |

**In doubt → on.** A module is off only when a file you read says so. Name that file.

**The user already named the parts** ("เอาแค่ test กับ CI", "เลือกเฉพาะที่เข้ากับ
โปรเจค") → that is the answer to Q1. Named parts: install those. "เลือกให้": use
the set above. Either way list it once, do not ask Q1 again.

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
| ➖ | Database · Login · Mail · Upload | แอปอ่านอย่างเดียว · มีรหัสผ่านหน้าเว็บแล้ว |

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
