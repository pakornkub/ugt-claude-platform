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
  the script's output. Do NOT use to write the Jenkinsfile or the handoff file
  (→ the stack's cicd-setup), or to fix a red pipeline (→ cicd-setup).
---

# UGT Provision — server setup, one command at a time

`scripts/provision.mjs` creates what `docs/admin-handoff.md` asks for, copying the
settings of a project that already runs (`--like`, default `ugt-hrms`). Dry run by
default, safe to rerun, never prints a secret, never changes what already exists
(except a webhook with the wrong options). Node 22+, nothing to install.

| Script does | Handoff table |
| --- | --- |
| Free port pair, found by probing the Docker host from 3000 up (50 at a time, stops at the first empty window) → `APP_PORT` in `.env` / `.env.dev` + writes `nginx-<project>.conf` (both `location` blocks, ready to paste) beside `provision.env` | H |
| Keycloak client prod + dev, secret written to `.env` / `.env.dev` | G |
| Mail, only where the file has an unfilled `SMTP_HOST` / `SMTP_FROM`: same relay as the `--like` project (read from its `.env` in the folder next to this project, or `SMTP_HOST` in `provision.env`), sender `<project>@ube.com` for prod, dev and local | — |
| `.env.local`: `DATABASE_URL` (only if unfilled) + `KEYCLOAK_CLIENT_SECRET` from `.env.dev` | — |
| Jenkins credentials `env-<project>` (`.env`) and `env-<project>-dev` (`.env.dev`) | C |
| SonarQube projects, each on the gate its `--like` twin uses (prod `UGT way`, dev `UGT develop way`) + a webhook → Jenkins on each, copied from the twin (skipped when the server has a global one) | F |
| Jenkins jobs prod `*/main` + dev `*/develop`, checking out with the runner's own `JENKINS_GIT_CREDENTIAL` (never the `--like` owner's) | D |
| GitHub webhook: json, push only, SSL verification off | E |

**By hand, always:** SQL (A) · backup (B) · pasting nginx · `sentry-dsn-*` · the
first-time server appendix · checking that Jenkins has the global `NOTIFY_FROM` (note under
table D), before step 8 on every project.

## Rules

- **The user runs every command that writes** (`--apply`, SQL, nginx, builds).
  You read files, prepare the line, and explain the output.
- Tokens live in one env file **outside the repo** and never in chat. Never open or
  print it; never print a value from `.env*` — check names and shapes only
  (filled or not, user is `sa` or not, port, database name).
- Always dry run → the user looks at the `+` lines → `--apply` → dry run again = 0.
- **`sa` is refused.** `--allow-sa` exists for one case: the user says, in their own words
  and for this project, that `sa` is intended. Never offer it, never carry it to another project.
- One step per reply, with the result it should show. The script ends every run with
  `ขั้นต่อไป: …` — follow that line; do not invent another order.

## The order

| # | Step | Done when |
| --- | --- | --- |
| 1 | **Files ready**: `docs/admin-handoff.md`, `.env`, `.env.dev`, `origin` on GitHub with `main` + `develop`, and the setup merged into `develop` (`git fetch origin`, then `git show origin/develop:Jenkinsfile` prints it, and it picks env file, compose file and port by branch). Not yet → commit → review → PR into `develop` first — every fix this step turns up goes into that one PR; no `develop` → create it from `main`. An older Jenkins job already deploys this repo → ask which branch it builds before any push. Node project → `npm audit --audit-level=high` too: one HIGH turns the first build yellow; fix it with an upgrade or `overrides` (cicd-setup has the known ones) and push before step 8 | they exist · audit exits 0 |
| 2 | **Tokens** (once per person, Keycloak's once per project): copy `<skill-dir>/scripts/provision.env.example` to e.g. `C:\secure\provision.env`, fill it in | file exists |
| 3 | **SQL**: check the names first — database `UGT_WisdomHub` / `UGT_WisdomHub_DEV`, never the slug `ugt-wisdom-hub`. Copy `docs/admin-db-setup.sql` outside the repo, fill `LoginName` (the project owner's login, **never `sa`**) + `LoginPassword`, SSMS → SQLCMD Mode → F5, delete the copy | `dbcreator` and `db_owner` = 1 |
| 4 | **`DATABASE_URL`** in `.env` and `.env.dev`: that login, prod / dev database. Leave `APP_PORT`, `KEYCLOAK_CLIENT_SECRET`, `SMTP_*` and `.env.local` — the script fills them. **The app reads a view of another database** → the user opens SSMS **as that login** on the dev server and runs `SELECT TOP 1 * FROM <server>.<db>.<schema>.<view>` for each one the code names | no `CHANGE_ME` but the Keycloak secret and `SMTP_*` · every view returns a row (an error here = wrong server name or missing right: fix it now, the app would only show "no data") |
| 5 | `DOCKER_HOST_IP` in `provision.env` (once per machine; blank in the example on purpose: this repo is public, never write an internal IP into it) · on the company network or VPN. No `nginx.conf` needed; `--nginx-conf <file>` is an optional second check that also sees stopped apps | dry run prints a port pair |
| 6 | **Dry run**, then `--apply`, then dry run again | `!` 0, then 0 items |
| 7 | **nginx**: paste `nginx-<project>.conf` into `server { }`, `nginx -t`, reload | rerun moves on to the build step |
| 8 | **Build dev** — first the user opens Manage Jenkins → System → Global properties and sees `NOTIFY_FROM` with a value (missing → add it, same value as the old `SMTP_FROM`; without it the result mail comes from `Jenkins CI <null>`; the script cannot check this). Then Jenkins → `<project>-dev` → Build Now (or `--apply --build`, dev only). **A push to any branch wakes every job of the repo, and a job that never built builds at once** — so the script creates the prod job disabled; a prod job made by hand must be disabled too | dev build green |
| 9 | **Test on dev**: log in; Next.js → `/ugt-nextjs-system-test` live mode | user says it passes |
| 10 | **Build prod** — merge `develop` into `main`, then Enable + Build Now on `<project>`. This deploys to production: ask first. Next.js: log in right away and claim `/admin/setup`, open to the first login | `/api/health` 200 |
| 11 | **Backup**: both databases incl. transaction log + the upload folder in table B | user confirms |

No push to `main` / `develop` between 6 and 7: a push there is a build once a job has run.

Command for step 6 — fill in the real absolute path of this skill's folder and show it whole:

```powershell
node --env-file=C:\secure\provision.env <skill-dir>\scripts\provision.mjs --project my-app --name "My App" --like ugt-hrms --dir D:\Projects\my-app
```

Options: `--only nginx,keycloak,mail,local,credentials,sonarqube,jobs,github` (steps 3–5 not
finished yet → `--only keycloak,sonarqube,jobs,github` can go first) · `--repo <url>` when
`origin` is not the repo to deploy · `--build` never together with `--only`.

## Reading the output

| Line | Tell the user |
| --- | --- |
| `+` / `✓` / `=` | will create / created / already there |
| `401 … clients-registrations` | the Initial Access Token is used up or expired: realm → Clients → Initial access token → Create (1 day, count 2), save the env file, rerun |
| `client … ขาดค่า` | an older client: add the listed values in Keycloak, or — nothing uses it yet — delete that client, new token, rerun |
| `ไม่รู้ SMTP_HOST` | the `--like` project is not cloned next to this one: add `SMTP_HOST=` to `provision.env` (its value is in that project's `.env`) |
| `JENKINS_GIT_CREDENTIAL` | the line lists the credential IDs Jenkins has: ask the user which one is theirs, they put it in `provision.env`, rerun. None is theirs → they add one (Username with password = GitHub user + token) |
| `ใช้ login sa` | `sa` opens every database on the server: use the owner's login from step 3 |
| `เป็นไฟล์เก่า` | Jenkins keeps the old file: upload `.env` / `.env.dev` again there |
| `credential … มีแล้ว` | the content is **not** compared — changed `.env` since → Jenkins → credential → Update |

Limits: a stopped container's port looks free (the pair is taken above the highest port in use, which lowers the risk; `docker ps -a` or `--nginx-conf` settles it) · jobs at the Jenkins root only · one
`location` per app on the shared domain. **Python / PHP**: no `KEYCLOAK_CLIENT_ID` in `.env` →
the Keycloak step skips itself; the redirect path and `.env.local` step are Next.js-only;
not yet tried on a real Python / PHP project — check the printed nginx block by hand.

Finished → `/ugt-handoff` (step 1 done → the "Ship the setup" line leaves `handoff.md` Next).
