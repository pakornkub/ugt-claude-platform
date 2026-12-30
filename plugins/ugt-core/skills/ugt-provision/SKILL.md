---
name: ugt-provision
description: >
  Walk the user through the server side of a new project with the provision
  script instead of setting Jenkins, SonarQube, Keycloak, the GitHub webhook and
  ports by hand — checks which step the project is on, gives the ONE next
  command, reads the output with them, in the fixed order SQL → .env → dry run →
  --apply → nginx → build dev → test → build prod. Use after
  `ugt-<stack>-full-setup` / cicd-setup wrote `docs/admin-handoff.md`, or when
  the user says "ตั้งค่า server", "ตั้ง Jenkins/Keycloak/Sonar ให้หน่อย", "ทำตาม
  admin-handoff", "รัน provision", "provision", "ขั้นต่อไปของการ deploy", or pastes
  the script's output — and on a running project when `.env` / `.env.dev` changed and
  Jenkins needs the new file ("อัปเดต credential", "เพิ่ม env แล้วต้องทำไงต่อ"). Do NOT use to write the Jenkinsfile or the handoff file
  (→ the stack's cicd-setup), or to fix a red pipeline (→ cicd-setup).
---

# UGT Provision — server setup, one command at a time

`scripts/provision.mjs` creates what `docs/admin-handoff.md` asks for, copying the
settings of a project that already runs (`--like`, default `ugt-hrms`). Dry run by
default, safe to rerun, never prints a secret, never changes what already exists
(except a webhook with the wrong options, and a credential named with `--update-env`). Node 22+, nothing to install.

| Script does | Handoff table |
| --- | --- |
| Free port pair, found by probing the Docker host from 3000 up (50 at a time, stops at the first empty window) → `APP_PORT` in `.env` / `.env.dev` + writes `nginx-<project>.conf` (both `location` blocks, ready to paste) beside `provision.env` | H |
| Keycloak client prod + dev, secret written to `.env` / `.env.dev` | G |
| Mail, only where the file has an unfilled `SMTP_HOST` / `SMTP_FROM`: same relay as the `--like` project (read from its `.env` in the folder next to this project, or `SMTP_HOST` in `provision.env`), sender `<project>@ube.com` for prod, dev and local | — |
| `.env.local`: `DATABASE_URL` (only if unfilled) + `KEYCLOAK_CLIENT_SECRET` from `.env.dev` | — |
| Jenkins credentials `env-<project>` (`.env`) and `env-<project>-dev` (`.env.dev`); replaces an existing one with `--update-env dev` / `prod` | C |
| SonarQube projects, each on the gate its `--like` twin uses (prod `UGT way`, dev `UGT develop way`) + a webhook → Jenkins on each, copied from the twin (skipped when the server has a global one) | F |
| Jenkins jobs prod `*/main` + dev `*/develop`, checking out with the runner's own `JENKINS_GIT_CREDENTIAL` (never the `--like` owner's) | D |
| GitHub webhook: json, push only, SSL verification off | E |

**By hand, always:** SQL (A) · backup (B) · pasting nginx · `sentry-dsn-*` · the
first-time server appendix · checking that Jenkins has the global `NOTIFY_FROM` (note under
table D), before step 7 on every project.

## Rules

- **The user runs every command that writes** (`--apply`, SQL, nginx, builds).
  You read files, prepare the line, and explain the output.
- Tokens live in one env file **outside the repo** and never in chat. Never open or
  print it; never print a value from `.env*` — check names and shapes only
  (filled or not, user is `sa` or not, port, database name).
- Always dry run → the user looks at the `+` lines → `--apply` → dry run again = 0.
- **`sa` is refused.** `--allow-sa` exists for one case: the user says, in their own words
  and for this project, that `sa` is intended. Never offer it, never carry it to another project.
- `docs/project-context/deploy-status.json` in the project is the step record `/ugt-map` reads. The script
  writes `server` itself, dry run included, after a full run with no 🔴 (never with `--only` / `--update-env`);
  it never goes back a step. A project deployed before the file existed: `/ugt-handoff เติมสถานะแผนที่` fills it
  once from past evidence. An admin ran the script in their own clone → they send the file back with the
  "ส่งกลับ" table and the project team commits it. It holds a step number and a date, no host or secret. It goes into the next
  ordinary commit, never a push of its own (that starts a build).
- One step per reply, in the shape below. The script ends every run with
  `👉 ทำต่อ: ข้อ n/10 …` — follow it; do not invent another order.
  It cannot see a test result, so it stays on step 8 until prod is green: the user says dev passes → give step 9.

## What the user sees

Every reply of this skill opens with the step number, so the user always knows where they are:

```markdown
## 📍 ข้อ 7/10 · Build dev
✅ ผ่านแล้ว 1–6 · ต่อไป: ทดสอบ dev

**👉 ทำตามนี้**
1. Jenkins → Manage Jenkins → System → Global properties → ดูว่า **`NOTIFY_FROM` มีค่า**
2. Jenkins → **`my-app-dev`** → **Build Now**

**✅ เสร็จเมื่อ:** build เป็น**สีเขียว** (เหลืองยังไม่ผ่าน)

**⚠️ ระวัง:** อย่ากด `my-app` เพราะเป็น **prod**
```

Stuck → same shape, one problem at a time in the order the script lists them:

```markdown
## 🔴 ข้อ 5/10 · รัน script: ติด 1 เรื่อง
**ติดที่:** ยังไม่ได้บอกว่า job จะใช้ credential ไหนดึงโค้ด

**👉 แก้:** เปิด `provision.env` แล้วเพิ่ม **`JENKINS_GIT_CREDENTIAL=<ID ของคุณ>`** · มีให้เลือก: `somchai-git`, `suda-git`

**แล้ว:** รันคำสั่งเดิมซ้ำ
```

- **Full list of 10** (table: # · ข้อ · สถานะ, with ✅ done / 👉 ตอนนี้ / blank): in the **first**
  reply of the run, right under the one heading · in the **last** one, all ✅, under
  `## 🎉 ครบ 10/10` · and when the user asks where they are. Never in between.
  ✅ only for what you checked or the user confirmed; not verified → write `ยังไม่ได้เช็ค` in its สถานะ cell.
- At most 5 actions, one action per line. A command goes in its own code block.
- Bold only what they must click, type or not get wrong. `⚠️ ระวัง` only when a mistake here
  touches prod, loses data or cannot be undone; otherwise leave the line out.
- Only the parts of the shape, nothing in between: no opening paragraph, no list of what you
  checked, no background reasons, no other steps' details, no text after the last line. `ติดที่` is one sentence. They ask why → explain then.

## The order

Step names are what the user sees; the script uses the same ones.

| # | Step | Done when |
| --- | --- | --- |
| 1 | **ไฟล์และ branch พร้อม**: `docs/admin-handoff.md`, `.env`, `.env.dev`, `origin` on GitHub with `main` + `develop`, and the setup merged into `develop` (`git fetch origin`, then `git show origin/develop:Jenkinsfile` prints it, and it picks env file, compose file and port by branch). Not yet → commit → review → PR into `develop` first — every fix this step turns up goes into that one PR; no `develop` → create it from `main`. An older Jenkins job already deploys this repo → ask which branch it builds before any push. Node project → `npm audit --audit-level=high` too: one HIGH turns the first build yellow; fix it with an upgrade or `overrides` (cicd-setup has the known ones) and push before step 7 | they exist · audit exits 0 |
| 2 | **กรอก provision.env** (once per person, Keycloak's token once per project): copy `<skill-dir>/scripts/provision.env.example` to e.g. `C:\secure\provision.env`, fill it in, incl. `DOCKER_HOST_IP` (blank in the example on purpose: this repo is public, never write an internal IP into it) and `JENKINS_GIT_CREDENTIAL` | user says every line is filled |
| 3 | **สร้าง database**: check the names first — database `UGT_WisdomHub` / `UGT_WisdomHub_DEV`, never the slug `ugt-wisdom-hub`. Copy `docs/admin-db-setup.sql` outside the repo, fill `LoginName` (the project owner's login, **never `sa`**) + `LoginPassword`, SSMS → SQLCMD Mode → F5, delete the copy | `dbcreator` and `db_owner` = 1 |
| 4 | **กรอก .env**: `DATABASE_URL` in `.env` and `.env.dev`: that login, prod / dev database. Leave `APP_PORT`, `KEYCLOAK_CLIENT_SECRET`, `SMTP_*` and `.env.local` — the script fills them. **The app reads a view of another database** → the user opens SSMS **as that login** on the dev server and runs `SELECT TOP 1 * FROM <server>.<db>.<schema>.<view>` for each one the code names | no `CHANGE_ME` but the Keycloak secret and `SMTP_*` · every view returns a row (an error here = wrong server name or missing right: fix it now, the app would only show "no data") |
| 5 | **รัน script**: on the company network or VPN. Dry run, then `--apply`, then dry run again. No `nginx.conf` needed; `--nginx-conf <file>` is an optional second check that also sees stopped apps | no 🔴, then 0 items |
| 6 | **วาง nginx**: paste `nginx-<project>.conf` into `server { }`, `nginx -t`, reload | rerun moves on to the build step |
| 7 | **Build dev** — first the user opens Manage Jenkins → System → Global properties and sees `NOTIFY_FROM` with a value (missing → add it, same value as the old `SMTP_FROM`; without it the result mail comes from `Jenkins CI <null>`; the script cannot check this). Then Jenkins → `<project>-dev` → Build Now (or `--apply --build`, dev only). **A push to any branch wakes every job of the repo, and a job that never built builds at once** — so the script creates the prod job disabled; a prod job made by hand must be disabled too | dev build green |
| 8 | **ทดสอบ dev**: log in; Next.js → `/ugt-nextjs-system-test` live mode | user says it passes |
| 9 | **Build prod** — merge `develop` into `main`, then Enable + Build Now on `<project>`. This deploys to production: ask first. Next.js: log in right away and claim `/admin/setup`, open to the first login | `/api/health` 200 |
| 10 | **ตั้ง backup**: both databases incl. transaction log + the upload folder in table B | user confirms |

No push to `main` / `develop` between 5 and 6: a push there is a build once a job has run.

Command for step 5 — fill in the real absolute path of this skill's folder and show it whole:

```powershell
node --env-file=C:\secure\provision.env <skill-dir>\scripts\provision.mjs --project my-app --name "My App" --like ugt-hrms --dir D:\Projects\my-app
```

**Step 10, after the user says the backup is set** → add `backup` to `docs/project-context/deploy-status.json`
with today's date, keep every other key:

```json
{
  "backup": { "date": "2026-12-30" }
}
```

**No dev** — `docs/admin-handoff.md` says `มี environment เดียว (prod) ไม่มี dev` → add `--no-dev` to every
run: prod only, every part still created, never `--only` or a copy of the script to get around dev.
Steps 7–8 are skipped (สถานะ `ข้าม — ไม่มี dev`), step 1 needs no `.env.dev` / `develop` (the setup is
merged into `main`), Keycloak token count 1. Step 3: one database; Next.js: the file is
`docs/admin-db-setup-prod.sql` and done = `db_owner` 1, no `dbcreator` (never grant it on prod). Step 4: the
user fills `DATABASE_URL` and the Keycloak keys of `.env.local` by hand: a database of its own, never prod's; for
Keycloak the only client is prod's (`KEYCLOAK_CLIENT_ID=<project>`; the script allows `localhost:3000/<project>-dev` on it, so the
local basePath stays `/<project>-dev`): ask before its secret goes on a developer machine. Step 9 has nothing to merge and starts
with the `NOTIFY_FROM` check of step 7. The user says there is no dev but the line is missing → write it
under the header of that file first. Never decide it from a missing file: ask.

Options: `--only nginx,keycloak,mail,local,credentials,sonarqube,jobs,github` (steps 3–4 not
finished yet → `--only keycloak,sonarqube,jobs,github` can go first) · `--repo <url>` when
`origin` is not the repo to deploy · `--build` never together with `--only`, and it starts nothing until nginx answers.

## `.env` changed on a running project

Never send the user to the Jenkins credential page. No 10-step table, no step number: heading
`## 🔑 อัปเดต credential · dev`, then the usual shape.

1. A new key → check it is also in `environment:` of that environment's compose file (compose passes env
   by name) and in `.env.example`. Missing → add it; it has to be merged before the build.
2. The file on this machine replaces **the whole file** in Jenkins, which cannot be read back or
   restored. Ask whether it is the latest one: someone else may have uploaded since. Not sure → stop and
   get the latest file from whoever uploaded last.
3. Give the step 5 command with `--only credentials --update-env dev` (no nginx or port scan needed):
   dry run → the user looks at the `+` line → `--apply`. The content cannot be compared, so a rerun with
   `--update-env` shows `+` again: do not rerun to check.
4. Build Now on `<project>-dev`: the app gets the new value only from a build. Green + the feature works
   → the same for `prod`. That build deploys to production: ask first.

One environment at a time; `dev,prod` only when the user asks for both. No dev → `--no-dev --update-env prod`. Only `.env.local` changed → nothing to upload.

## Reading the output

| Line | Tell the user |
| --- | --- |
| `+` / `✓` / `=` | will create / created / already there |
| `🔴 ต้องแก้เอง` | the numbered list of what blocks this run: take number 1 first |
| `401 … clients-registrations` | the Initial Access Token is used up or expired: realm → Clients → Initial access token → Create (1 day, count 2), save the env file, rerun |
| `client … ขาดค่า` | an older client: add the listed values in Keycloak, or — nothing uses it yet — delete that client, new token, rerun |
| `ไม่รู้ SMTP_HOST` | the `--like` project is not cloned next to this one: add `SMTP_HOST=` to `provision.env` (its value is in that project's `.env`) |
| `JENKINS_GIT_CREDENTIAL` | the line lists the credential IDs Jenkins has: ask the user which one is theirs, they put it in `provision.env`, rerun. None is theirs → they add one (Username with password = GitHub user + token) |
| `ใช้ login sa` | `sa` opens every database on the server: use the owner's login from step 3 |
| `เป็นไฟล์เก่า` | this run changed `.env` / `.env.dev`, Jenkins has the old file: same command + the `--update-env` the line names |
| `⚠️  เคยอัปโหลด credential` | shown once, no later run repeats it: always pass it on, as the first action of your reply, with the full command it names |
| `credential … มีแล้ว` | the content is **not** compared — changed `.env` since → `--update-env` (section above) |
| `ไม่พบ credential … ให้อัปเดต` | the job reads another ID: compare with `credentialsId` in the Jenkinsfile and check `--project` |
| `ไม่มีสิทธิ์ Credentials/Update` | the Jenkins account in `provision.env` lacks that permission: ask the Jenkins admin for it |

Limits: a stopped container's port looks free (the pair is taken above the highest port in use, which lowers the risk; `docker ps -a` or `--nginx-conf` settles it) · jobs at the Jenkins root only · one
`location` per app on the shared domain. **Python / PHP**: no `KEYCLOAK_CLIENT_ID` in `.env` →
the Keycloak step skips itself; the redirect path and `.env.local` step are Next.js-only;
not yet tried on a real Python / PHP project — check the printed nginx block by hand. A `[BATCH]` project has no route, so the script stays on step 6 and `--build` never starts: use Build Now.

Finished → `/ugt-handoff` (step 1 done → the "Ship the setup" line leaves `handoff.md` Next).
