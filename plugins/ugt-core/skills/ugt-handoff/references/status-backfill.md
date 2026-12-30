# Fill the map's status once, from what already happened

For a project that was deployed before `docs/project-context/deploy-status.json`
existed: `/ugt-map` shows its server, dev-test and prod stages as "ยังไม่ยืนยัน".
Collect the evidence, show ONE table, write after the user confirms. From then on
`/ugt-provision` and `/ugt-nextjs-system-test` keep the file current.

No `docs/project-context/00-index.md` → `/ugt-context` first, then come back.
The file already has a part (`server`, `test`, `backup`) → keep that part as it is,
fill only the missing ones, unless the user says it is wrong. The file cannot be
read (broken JSON, conflict markers) → show it and repair it with the user, never
overwrite it.

## 1. Collect (read only)

| Stage | Proves it | Does NOT prove it |
| --- | --- | --- |
| 1–4 requirement, brief, setup, GitHub | the files themselves: the map reads them, nothing to write | — |
| 5 features | rows in `board.md` | a branch or a commit title alone |
| 6 server | a green **dev** build **and** the dev address answers. Build: Jenkins (read-only tools, when this session has them), else a dated line in `handoff.md`, its archive, `board.md` or `troubleshooting.md`. Address: a dated line that a person used it or `/api/health` gave 200 through the real URL | `Jenkinsfile` on `develop` · a green build alone: nginx may still be missing |
| 7 dev test | a dated result of a test on the **live dev**: `handoff.md`, `system-test.md`, `board.md` | the unticked list in `system-test.md`, a container run, unit tests |
| 8 prod build | a green **prod** build **and** the prod address answers, same sources as stage 6 | a merge to `main`, `Jenkinsfile` on `main` |
| 8 backup | the user, or a dated line that it runs | a plan, a request to the admin team, a one-off backup file |

- Green = Jenkins `SUCCESS`. `UNSTABLE` (yellow) is not green.
- Build green, nothing about the address → put it in the table as a question
  ("เปิด <dev/prod> ผ่านเว็บได้แล้วใช่ไหม"); no answer → do not record that stage.
- Two sources disagree → the newer dated one wins; say so in the table.
- A line that says "ยังไม่", "พักไว้", "รอ" or BLOCKED is evidence of NOT done.
- No evidence → "ไม่พบหลักฐาน". Never fill a gap by guessing: provision never
  lowers a recorded step, so a wrong one stays.

**Turn it into values**

- `server.step` = 10 when stage 6 and the prod build are both proven · 8 when only
  stage 6 is · nothing else: any other state → write no `server`, a dry run of
  `/ugt-provision` finds the exact step.
- Prod green with no trace of a dev build → ask whether the project has a dev.
  `server.noDev` = `true` only when `docs/admin-handoff.md` has the `[NODEV]` line
  ("environment เดียว (prod)") or the user says there is no dev.
- `test.login` · `test.files` (Mail + Upload) · `test.data` (everything else):
  `pass`, `fail`, `blocked` (could not be tried) or `skip` (module not installed).
  A total with no detail ("20 ผ่าน / 4 ไม่ผ่าน") names no group → leave them out.
- Each `date` = the day of the evidence, not today.

**Board has no feature rows** → draft rows from merged PRs and the features in the
code: one row per feature a user would name, not per PR. Copy the header of the
existing `board.md`. Shipped → `✅ done`.

## 2. Show one table, ask once

| Stage | จะจดว่า | หลักฐาน |
| --- | --- | --- |
| 6 server | เสร็จ (ข้อ 10) | handoff 2026-12-25: dev build #1 และ prod build #4 ผ่าน |
| 7 ทดสอบ dev | ไม่จด | handoff: พักไว้ |
| 8 backup | ไม่จด | ไม่พบหลักฐาน: ตั้งแล้วหรือยัง |

Board rows to add go under the table. End with one question: write this? The user
may correct any row in the same answer. **Write nothing before the answer.**

## 3. Write

`docs/project-context/deploy-status.json`, only the parts that were confirmed:

```json
{
  "server": { "step": 10, "noDev": false, "date": "2026-12-25" },
  "backup": { "date": "2026-12-26" }
}
```

Nothing confirmed → write `{}`: the map stops offering this, and the person can
still tick. No host, URL, account name or secret. It goes into the next ordinary
commit: a push of its own starts a build.

Close with what is still "ยังไม่ยืนยัน" and the one command that settles each:
server → `/ugt-provision` · dev test → `/ugt-nextjs-system-test` · backup → tell
`/ugt-provision` once it is set up. The open map refreshes by itself after this turn.
