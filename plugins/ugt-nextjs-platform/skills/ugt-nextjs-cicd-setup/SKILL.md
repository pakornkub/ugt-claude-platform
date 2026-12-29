---
name: ugt-nextjs-cicd-setup
description: >
  Use when a project needs the org-standard delivery pipeline — "ทำ CI/CD",
  "ตั้ง Jenkins", "deploy ด้วย docker", "ต่อ SonarQube", "ยัง deploy
  มือทุกครั้ง" — the Jenkinsfile, sonar-project.properties, Dockerfile, compose
  files, OWASP suppression and /api/health route. Also when the pipeline or a
  deploy misbehaves: Quality Gate that never finishes (SonarQube→Jenkins webhook)
  or goes red after a CVE wave with no code change, OWASP stage timing out,
  container never healthy, `COPY .next/standalone` failing, client-side env vars
  empty in the browser, Groovy parse error after removing a block, a page left
  open across a deploy that can't save ("ส่งข้อมูลไม่ได้หลัง deploy", `Server
  Action … was not found on the server`). Run ugt-nextjs-test-lint-setup first —
  the pipeline calls its npm scripts by name. Not for writing code that passes
  the gate (→ ugt-nextjs-clean-code) or DB/auth setup.
---

# UGT CI/CD Setup

## When to use — pipeline symptoms with a documented cause here

| Symptom | Cause | Where |
| --- | --- | --- |
| Build stops before Checkout: `Tool type "nodejs" does not have an install of "NodeJS-26" configured` | the server still has only `NodeJS-22` — add `NodeJS-26`, keep the old one | `references/jenkins-one-time-setup.md` §A2 |
| Quality Gate stage never finishes | SonarQube → Jenkins webhook missing | `references/jenkins-one-time-setup.md` |
| OWASP stage times out | NVD download on first run — 90-min timeout + cached data dir | `references/jenkins-one-time-setup.md` |
| Container never reaches `healthy` | `/api/health` route missing or healthcheck path lacks the basePath | `references/docker-deploy.md` |
| `COPY .next/standalone` fails | `output: 'standalone'` not set in next.config | `references/docker-deploy.md` |
| A new runtime env var is in the Jenkins Secret File and `lib/env.ts`, yet the app acts as if it is unset (feature silently off) | compose passes env by name — `.env` only substitutes `${VAR}`; the key is missing from `environment:` | `references/docker-deploy.md` §D.1 |
| Build / Docker build fails `Can't resolve '@vercel/turbopack-next/internal/font/google/font'` on some runs | `next/font/google` downloads fonts at build time and the agent could not reach Google | design-setup `references/root-layout.md` §Build host can't reach Google (`next/font/local`) |
| Client-side env vars empty in the browser | `NEXT_PUBLIC_*` must be build args, not runtime env | `references/docker-deploy.md` |
| DB password visible in the Deploy console (`+ DB_URL=sqlserver://…;password=…`) | migrate step expanded the URL under `sh -x`; `withCredentials` masks the file path only | `assets/Jenkinsfile` Deploy `[DB]` block · `references/docker-deploy.md` |
| `npm ci` fails with `ERESOLVE` in Install or the Docker deps stage | `.npmrc` (`legacy-peer-deps=true`, auth-setup §5.1) missing from the repo or not copied by the Dockerfile | `assets/Dockerfile` deps stage · auth-setup §5.1 |
| OWASP UNSTABLE (yellow) — HIGH in `deepmerge-ts`, `effect`, `mysql2`: brought in by the Prisma 7.9.1 CLI; projects set up before plugin 4.107.0 lack the overrides, and kit-sync does not touch `package.json` | `npm pkg set "overrides.deepmerge-ts=^8.0.0" "overrides.effect=^3.22.1" "overrides.mysql2=^3.24.7"` → `npm install` → `npm audit` = 0. Never suppress these: fixed releases exist | `references/sonarqube-setup.md` §F |
| OWASP Dependency Check stays UNSTABLE (yellow) on every build — HIGH `braces@3.0.3` (`GHSA-vfj7-8cjw-p6xm`) via `eslint-config-next`, moderate `sprintf-js@1.1.3` (`GHSA-hp3w-g68c-fv3c`) via `@prisma/adapter-mssql` → tedious; `npm audit fix` offers a downgrade of `eslint-config-next` to 14.x | no fixed release of either package exists; both were reviewed (CI-lint-only / literal format strings) — do **not** take the audit downgrade (cannot run Next 16); suppress pinned to exact version + advisory after `npm ls braces sprintf-js` confirms the same path | `references/sonarqube-setup.md` §E "OWASP: two reviewed findings" |
| Two quick pushes → two builds of the same job run at once; the second `prisma migrate deploy` / `docker compose up` collides with the first still deploying (flaky Deploy, container recreated mid-health-poll) | `options {}` had no `disableConcurrentBuilds()` — Jenkins runs same-job builds in parallel by default | `assets/Jenkinsfile` `options {}` · `references/docker-deploy.md` §C |
| Deploy fails `The container name "/<app>" is already in use` — often a build that ran in the `<job>@2` workspace | `docker compose up` without `-p`: the project name follows the workspace folder, so another workspace (or a moved/recreated job) is a different project that cannot replace the running container | `assets/Jenkinsfile` Deploy `compose -p` · `references/jenkins-project-setup.md` (one-time `docker rm -f`) |
| Right after a deploy, a page that was already open fails every Server Action ("ส่งข้อมูลไม่ได้หลัง deploy") — console `UnrecognizedActionError: Server Action "…" was not found on the server` + `POST … 409`; a refresh fixes it | Server Action ids change every build and the old client bundle calls the previous ids; no `deploymentId` is set, so Next.js cannot detect the skew and reload — `next.config` `deploymentId` ← Docker `ARG NEXT_DEPLOYMENT_ID` ← Jenkins `--build-arg NEXT_DEPLOYMENT_ID=${deployId}` on both builds | `references/version-skew.md` · pitfalls `version-skew.md` (client half) |
| Quality Gate red with no code change ("deploy ไม่ได้ทั้งที่โค้ดไม่ผิด") — `new_violations` jumps and most issues are `OWASP:UsingComponentWithKnownVulnerability`; often the OWASP stage is red too (a CRITICAL) | the Dependency-Check plugin imports every CVE as a Sonar issue inside the new-code period, so a fresh CVE wave counts against `new_violations`; the publisher separately fails on CRITICAL ≥ 1 | `references/sonarqube-setup.md` §F "A CVE wave turns the gate red" |
| Groovy parse error after removing an optional block | dangling comma / brace in the declarative pipeline | `assets/Jenkinsfile` comments |

## 1. Overview

> **ต้องติดตั้งก่อน**: `ugt-nextjs-test-lint-setup` — pipeline เรียก npm script
> ชื่อ `lint`, `format:check`, `test:coverage` ตรง ๆ ถ้าไม่มีสักตัว stage
> Code Quality กับ Unit Tests จะแดงทันทีตั้งแต่รันแรก

Installs the org-standard CI/CD into an existing project:
**10-stage Jenkins declarative pipeline + SonarQube Quality Gate (blocking) +
OWASP Dependency Check + two-image Docker build/deploy** — extracted from a
pipeline running in production.

Skill layout:

| Where | Contents |
| --- | --- |
| `assets/` | Jenkinsfile, sonar-project.properties, Dockerfile, compose ×2, owasp-suppressions.xml, api-health-route.ts — copy and substitute placeholders |
| `references/jenkins-one-time-setup.md` | what the admin prepares on the Jenkins server once (plugins/tools/snap-Docker gotcha/NVD) + frequent pitfalls |
| `references/jenkins-project-setup.md` | what the admin repeats per project (credentials/job config/webhook/dev reverse proxy) |
| `references/sonarqube-setup.md` | creating projects, tokens, Quality Gate thresholds, suppression strategy |
| `references/docker-deploy.md` | two-image deploy, migrate-then-deploy, health polling, build-arg rule, compose, reverse proxy |
| `references/scheduled-jobs.md` | `cron` service in the prod compose (alpine + busybox crond, crontab in the service `command:`) → `POST /api/cron/<job>` + `CRON_SECRET` — never the host crontab |
| `references/version-skew.md` | `deploymentId` ← `NEXT_DEPLOYMENT_ID` build arg — a tab left open across a deploy |
| `references/external-config-handoff.md` | the three docs above, pulled into **one table** with this project's real substituted names — what actually gets handed to the admin |

## 2. Org Standards

The shared contract **every project follows identically**:

### 2.1 Stages (all 10, in order)

```
Checkout → Install → Code Quality (parallel: lint / format:check / typecheck)
  → Unit Tests (JUnit + coverage publish) → Build
  → OWASP Dependency Check (90-min timeout + suppression file)
  → SonarQube Analysis → Quality Gate (waitForQualityGate abortPipeline: true)
  → Docker Build → Deploy          ← last 2 stages only on main/develop
post: emailext (success/unstable/failure/aborted) + cleanWs
```

### 2.2 Branch model

| Branch | Environment | Differs in |
| --- | --- | --- |
| `main` | prod | container name, host port, basePath, sonar projectKey, env credential |
| `develop` | dev | everything suffixed `-dev` + separate compose file |

Jenkins: **two plain Pipeline jobs** — `<project>` (branch `*/main`) and
`<project>-dev` (branch `*/develop`), both "Pipeline script from SCM" on the same
`Jenkinsfile` — **never Multibranch** (org rule 2026-11-16, `references/jenkins-project-setup.md` §B2).

The `-dev` basePath suffix is also what the app reads to show its **DEV
environment bar** and `[DEV] ` tab title (`ugt-nextjs-design-setup` Step 3.3 → `references/root-layout.md`,
`isDevEnvironment()`) — keep `__BASE_PATH_DEV__` ending in `-dev`; a project deployed
without a basePath has no dev/prod signal and gets no bar.

All per-branch values resolve inside `script {}` from
`def br = (env.BRANCH_NAME ?: env.GIT_BRANCH?.tokenize('/')?.last())` (a plain
Pipeline job has no `BRANCH_NAME`; `GIT_BRANCH` = `origin/develop` → `develop`) —
never put branch-specific values in the global `environment {}`.

### 2.3 Quality Gate thresholds (org standard — on New Code)

| Condition | prod (`UGT way`) | dev (`UGT develop way`) |
| --- | --- | --- |
| `new_violations` | ≤ 10 | ≤ 50 |
| `new_duplicated_lines_density` | ≤ 5% | ≤ 100% |
| `new_coverage` | ≥ 0% (no minimum) | ≥ 0% |
| `new_security_hotspots_reviewed` | = 100% | = 100% |

OWASP publisher: **fail** at CRITICAL ≥ 1 · **unstable** at HIGH ≥ 1
(suppression-aware — counts only unsuppressed CVEs)

### 2.4 Credential naming convention

| Credential ID | Type | Purpose |
| --- | --- | --- |
| `nvd` | Secret text | NVD API key (shared by all projects) |
| `env-<project>` | Secret file | prod `.env` → `cp` into the workspace at Deploy |
| `env-<project>-dev` | Secret file | dev `.env` (dev DB + fresh app secrets; the SQL login is the owner's one login, same as prod) |
| `sentry-dsn-<project>` | Secret text | client-side DSN (optional) |
| SonarQube token | — | bound in System → SonarQube servers (`withSonarQubeEnv`) — never bound manually in the Jenkinsfile |

### 2.5 Secret rules

- Secrets in `sh` are expanded by the **shell** (`"$VAR"`) — never Groovy
  interpolation (`"${VAR}"`), which leaks them into the build log
- Temp files holding secrets (e.g. `dc-nvd.properties`) are deleted in `post { always }`
- `NOTIFY_EMAIL` / `NOTIFY_FROM` = Jenkins Global env vars — never hardcoded

### 2.6 Client-side vars rule

`NEXT_PUBLIC_*` vars are inlined into the bundle at compile time → they must be
**`--build-arg` at docker build only** — setting them as runtime environment
does nothing (details → `references/docker-deploy.md`)

### 2.7 CI env

`CI=true` (enables the JUnit reporter / standalone output) +
`SKIP_ENV_VALIDATION=1` (skips env schema validation — **CI only; never set in
the production container**)

### 2.8 Persistent data

ข้อมูลที่ต้องรอดข้าม deploy ใช้ bind mount ใต้ `/home/docker02/appdata/<project>/<name>`
(dev = `/home/docker02/appdata/<project>-dev/<name>`) เท่านั้น — ห้าม named volume,
ห้ามเก็บ secret ใน volume, ห้าม bind โค้ดทับ image. Deploy stage สร้าง path +
chown ให้ตรง UID ใน container (idempotent); admin เตรียม `/home/docker02/appdata`
ให้เขียนได้ครั้งเดียว (ดู admin handoff).

## 3. Interview — ask first (one batch)

1. **Project name** (kebab-case) → becomes image/container/credential/sonar key
   + display name
2. **Host ports** — prod / dev (e.g. 3000 / 3001) · **is there a dev environment?** (default yes, also
   when not answered) — no dev only when the user says so, never inferred from a missing file → §4.3
3. **Domain + basePath** — domain (org default `https://ugtweb.ube.co.th`) and
   basePath (org default `/<project>` prod, `/<project>-dev` dev) → derive
   `__APP_URL_PROD__` = `<domain>/<project>`, `__APP_URL_DEV__` = `<domain>/<project>-dev`;
   ask for full URLs only when the app is not under a basePath
4. **Database?** — Prisma present → keep the [DB] sections (migrate step +
   builder image); absent → cut them. **DB = yes → three more, for
   `docs/admin-db-setup*.sql`** (§4.6 — the DBA runs it instead of clicking through SSMS):
   - 4a. **SQL login name** of the project owner — known → goes into `:setvar LoginName`;
     unknown → leave it `CHANGE_ME`, the DBA picks it by the org naming rule and returns it
   - 4b. **prod and dev on the same SQL Server?** — same (**org default**, also when not
     answered) → one `admin-db-setup.sql` (`[SAME]`); only when the user says separate →
     `admin-db-setup-prod.sql` + `admin-db-setup-dev.sql` (`[SPLIT]`, `dbcreator` only in the dev file)
   - 4c. **Rights in both databases** — `db_owner` (`[OWNER]`, **org default** มติ 2026-11-18 —
     also for "ค่ามาตรฐาน" / not answered) or, only when the user asks for it, `db_datareader` ·
     `db_datawriter` · `db_ddladmin` · `GRANT EXECUTE` (`[RWX]`)
   - The default render (`[SAME]` + `[OWNER]`) is the ugt-rd-laboratory script: one file,
     `db_owner` in both databases, `dbcreator`, `DEFAULT_DATABASE` = dev
   - 4d. **SQL Server version** → compatibility level (`2019` = `150`, org default ·
     `2022` = `160`; older than 2019 → ask, `150` fails there). The other database settings
     are fixed, not asked: `Thai_CI_AS` · Read Committed Snapshot ON · Recovery FULL
     (table A warns the DBA to schedule log backups) · Containment NONE
   - **Never ask for the password** — `:setvar LoginPassword "CHANGE_ME"` stays a dummy in git; the
     DBA types it at run time and sends it back over a secure channel
5. **Sentry?** — absent → cut the [SENTRY] sections + credential
6. **Deploy target** — which Docker host, is Jenkins on the same machine as the
   Docker daemon or socket-mounted, `docker-compose` v1 or v2 · **Jenkins URL**
   (`__JENKINS_URL__`, for the webhook URLs — org: same host as the app/Keycloak + `/jenkins`; host unknown → ask, never write a `<…>` stand-in) · repo URL = `git remote get-url origin`
   (`__REPO_URL__` — ask only when there is no remote)
7. **Volume?** — มี path ที่ต้อง persist ข้าม deploy ไหม (เช่น uploads) →
   รายชื่อ → บล็อก `[VOLUME]` ในทั้ง 2 compose; ไม่มี → ลบบล็อก `[VOLUME]`
8. **Scheduled jobs?** (งานที่ต้องรันตามเวลา: ชื่อ · ทำอะไร · ทุกเมื่อ) — มี →
   `[CRON]`: route ต่อ job + `CRON_SECRET` + `cron` service ใน compose prod
   (`references/scheduled-jobs.md`) — วิธีเดียว ไม่ถาม host cron (มติ 2026-11-16) ·
   ไม่มี → ลบทุกอย่างที่ติด `[CRON]`

## 4. Setup Steps

### 4.1 Copy assets → project root

```
assets/Jenkinsfile                → Jenkinsfile
assets/sonar-project.properties   → sonar-project.properties
assets/Dockerfile                 → Dockerfile
assets/docker-compose.yml         → docker-compose.yml
assets/docker-compose.dev.yml     → docker-compose.dev.yml
assets/owasp-suppressions.xml     → owasp-suppressions.xml
assets/dockerignore               → .dockerignore   (COPY . . วิ่งบน workspace ที่มี node_modules/.next/รายงาน scan อยู่แล้ว — ไม่มีไฟล์นี้ context บวมและของค้างรั่วเข้า image)
assets/api-health-route.ts        → app/api/health/route.ts
assets/rules/ugt-nextjs-ci.md     → .claude/rules/ugt-nextjs-ci.md   (whole-file overwritable on plugin update)
```

> **`/api/health` is not optional** — the Dockerfile `HEALTHCHECK` and both
> compose healthchecks hit this path. Without a real route the container never
> reports `healthy` and the Deploy stage fails at the `docker inspect` poll
> every time (see `references/docker-deploy.md`). If the project already has
> this route, verify it needs no login and returns no version/commit info.

### 4.2 Substitute placeholders (this is the complete list)

| Placeholder | Meaning | Example |
| --- | --- | --- |
| `__PROJECT_NAME__` | kebab-case id — image/container/sonar key/credential suffix | `my-portal` |
| `__PROJECT_DISPLAY_NAME__` | display name (sonar name, app name) | `My Portal` |
| `__BASE_PATH_PROD__` | prod basePath | `/my-portal` |
| `__BASE_PATH_DEV__` | dev basePath | `/my-portal-dev` |
| `__APP_URL_PROD__` | full prod URL (incl. basePath) | `https://apps.example.com/my-portal` |
| `__APP_URL_DEV__` | full dev URL | `https://apps.example.com/my-portal-dev` |
| `__PORT_PROD__` | prod host port | `3000` |
| `__PORT_DEV__` | dev host port | `3001` |

Names derived automatically from `__PROJECT_NAME__`: dev image/container =
`<project>-dev` · credentials = `env-<project>`, `env-<project>-dev`,
`sentry-dsn-<project>` · sonar keys = `<project>`, `<project>-dev`

**More, only in `admin-handoff.template.md`** — filled at §4.6 render time:

| Placeholder | Meaning |
| --- | --- |
| `__DATE__` | วันที่ render เอกสาร |
| `__REQUESTER__` | ชื่อ/อีเมลผู้ขอ (คนที่ admin ติดต่อกลับ) |
| `__REPO_URL__` | URL ของ git repo |
| `__JENKINS_URL__` | URL เต็มของ Jenkins รวม path ไม่มี `/` ท้าย — ค่าองค์กร: host เดียวกับแอป/Keycloak + `/jenkins` · ไม่รู้ host → ถาม ห้ามเหลือ `<…>` ในไฟล์ |
| `__DB_NAME_PROD__` / `__DB_NAME_DEV__` | ชื่อ database — จากคำตอบ database-setup; ต้องเป็น `<GROUP>_<ชื่อระบบ>` / `…_DEV` เสมอ ห้ามใช้ slug; ไม่รู้หรือได้ slug มา → เสนอจากชื่อโปรเจค (`ugt-rd-laboratory` → `UGT_RdLaboratory` / `UGT_RdLaboratory_DEV`) (ไม่มี shadow database — login ได้ `dbcreator` บน dev แทน) |
| `__DB_ROLES__` | Q4c — `` `db_owner` `` (default) หรือ `` `db_datareader` · `db_datawriter` · `db_ddladmin` · `GRANT EXECUTE` `` |
| `__COMPAT_LEVEL__` | Q4d — `150` (SQL Server 2019, default) · `160` (2022) — also in the SQL template |
| `__LOGIN_NAME_HINT__` | Q4a — รู้ชื่อ → `` กรอกไว้แล้ว: `<ชื่อ>` ``; ไม่รู้ → `ตามมาตรฐานชื่อ login ขององค์กร` |
| `__PROJECT_OWNER__` | เจ้าของโปรเจค — SQL login เป็นของคนนี้ ตัวเดียวใช้ทั้ง prod และ dev (admin สร้าง แล้วส่งชื่อกลับในตาราง "ส่งกลับ"); ไม่ได้บอก → ใช้ค่าเดียวกับ `__REQUESTER__` |
| `__LINKED_SERVER__` / `__LINKED_OBJECTS__` | ชื่อ linked server + object 4 ส่วนที่อ่าน (database-setup Q3) |
| `__VOLUME__` | ชื่อ volume ใน compose (`uploads`, `storage`, …) — หนึ่งคู่แถว prod/dev ต่อ volume |
| `__REALM__` | realm Keycloak ขององค์กร (ค่าเดียวกับ auth-setup) |
| `__UPLOAD_MAX_MB__` | `UPLOAD_MAX_BYTES` ÷ 1 048 576 ปัดขึ้น (upload-setup) |
| `__JOB_LIST__` | job ตั้งเวลาภาษาคน คั่นด้วย `, ` ("ลบไฟล์แนบเก่า ทุกวัน 02:00") — แค่บอก admin ว่ามี ไม่ต้องตั้งอะไร |

**Only in `admin-db-setup.template.sql`** (plus `__PROJECT_NAME__` / `__PROJECT_DISPLAY_NAME__` / `__DB_NAME_*__`):

| Placeholder | Meaning |
| --- | --- |
| `__LOGIN_NAME__` | Q4a — ชื่อ login หรือ `CHANGE_ME` เมื่อยังไม่รู้ |
| `__TARGET_SERVER__` | `SQL Server ที่มีทั้ง prod และ dev` (`[SAME]`) · `SQL Server prod` / `SQL Server dev` (`[SPLIT]` — คนละไฟล์) |
| `__LOGIN_DEFAULT_DB__` | `__DB_NAME_DEV__` (`[SAME]` และไฟล์ `-dev`) · `__DB_NAME_PROD__` (ไฟล์ `-prod`) |

### 4.3 Adjust per interview answers

- **No dev** (interview 2) → no `docker-compose.dev.yml`, no `.env.dev`, no `develop` branch. The
  `Jenkinsfile` stays as the template (its `develop` path never runs; fill the `__…_DEV__`
  placeholders with the defaults). §4.6: keep the `[NODEV]` line in `docs/admin-handoff.md` word for word
  — `verify.mjs` and `/ugt-provision` read it — and render only `docs/admin-db-setup-prod.sql`.
  A `docs/admin-handoff.md` that already exists gets the line under its header too, and loses its dev
  rows and the `-dev` Keycloak client. `.env.local`: a database of its own, never the prod one;
  `KEYCLOAK_CLIENT_ID` = `<project>`, basePath still `/<project>-dev`. §4.7: push `main`; the first
  build deploys to production, so tell the user first.
- Next.js < 15.5 → delete the `next typegen` line in Install (no such command).
- No DB → delete every block commented `[DB]` (prisma generate in Install +
  Dockerfile, builder image build, migrate step in Deploy, `DATABASE_URL` in
  compose, **and the `[DB]` block in `app/api/health/route.ts`** — after
  removal health still correctly returns `healthy`, because `every()` on an
  empty check set is `true`)
- No Sentry → delete everything marked `[SENTRY]`: Jenkinsfile (comment block +
  the opening `withCredentials` sentry-dsn line + the closing brace marked
  `[SENTRY] end withCredentials` + both DSN build-args — **keep the docker
  build block inside, unindented one level**), Dockerfile (`ARG`/`ENV`
  `NEXT_PUBLIC_SENTRY_DSN`), compose (`SENTRY_ENVIRONMENT`)
- compose `environment:` is a fixed list — **uncomment** the lines of every module
  already installed (`[AUTH]`, `[AUTH: SSO]`/`[AUTH: LDAP]` per method, `[MAIL]`,
  `[UPLOAD]`), leave the rest commented (their setup skill uncomments later). Never
  reorder, never delete a commented line, never comment out `NODE_TLS_REJECT_UNAUTHORIZED`
- `[CRON]` (interview 8 = yes) → uncomment `CRON_SECRET` in both compose files and
  `.env.example` section 1 (real value ≥ 32 chars in `.env`/`.env.dev`, different per env) ·
  `lib/env.ts`: `CRON_SECRET: z.string().min(32).optional()` in `server` **and**
  `CRON_SECRET: process.env.CRON_SECRET` in `runtimeEnv` · one `app/api/cron/<job>/route.ts`
  per job + one crontab line per job in the `cron` service of `docker-compose.yml` (replace the
  asset's `__JOB__` line; schedule in Bangkok time — `references/scheduled-jobs.md`) — **never**
  in `docker-compose.dev.yml` · handoff: the `[CRON]` note + the `/api/cron/` bullet in H.
  **No jobs** → delete the `[CRON]` service and lines
- No basePath → basePath = empty, health path = `/api/health`
- Check `package.json` has the scripts the pipeline calls: `lint`,
  `format:check`, `test:coverage`, `build` — add or adjust the stage if missing
- vitest must enable the JUnit reporter when `CI=true` (see the comment in the
  template's Unit Tests stage)
- ไม่มี volume → ลบทุกบล็อกคอมเมนต์ `[VOLUME]` ในทั้ง 2 compose **และลบบล็อก
  `[VOLUME]` ใน Jenkinsfile ด้วย**; มี volume → แทนชื่อตัวอย่างในบรรทัด
  `for p in` ของ Jenkinsfile ด้วยชื่อ volume จริงทุกตัว (มิฉะนั้น dockerd จะ
  สร้าง subdir เป็น `root:root` เมื่อ compose ขึ้น container) — บล็อกวนเช็คทีละ
  subdir จึงรองรับ volume ที่เพิ่มทีหลัง release แรกด้วย

### 4.4 Adjust next.config

- **`output: 'standalone'` is required** — the Dockerfile copies
  `.next/standalone`; without it the `COPY` fails (see
  `references/docker-deploy.md` §F) — commonly gated on CI:
  `output: process.env.CI ? 'standalone' : undefined`
- **`deploymentId: process.env.NEXT_DEPLOYMENT_ID || undefined` is required** —
  the Dockerfile `ARG NEXT_DEPLOYMENT_ID` and the Jenkinsfile
  `--build-arg NEXT_DEPLOYMENT_ID=${deployId}` (both builds) feed it; without it
  a tab left open across a deploy fails every Server Action
  (`references/version-skew.md`). Unset locally and in the CI build stage
- If deploying under a basePath (interview answer 3) → `basePath: process.env.NEXT_PUBLIC_BASE_PATH`
  (database-setup already added it; a project with no DB gets it here)

### 4.5 Local env files for `docker compose` testing

`.env.local` (from database/auth setup) is read by `next dev` — it is **not**
read by `docker compose`, which auto-loads a file literally named `.env` in
the compose file's directory. To let a developer run the prod-shaped and
dev-shaped compose files locally without waiting on a Jenkins deploy, create
two more files alongside `.env.local`, **both gitignored, both real values,
neither ever committed**:

| File | Copy of | Add/override |
| --- | --- | --- |
| `.env` | `.env.local` | prod column of the table below |
| `.env.dev` | `.env.local` | dev column of the table below |

**Fill every derivable value — never hand the user a file of defaults to fix.**
The full per-file table is `ugt-nextjs-database-setup` `references/env-files.md`;
in short (`D` = domain, org default `https://ugtweb.ube.co.th` · `P` = project):

| Key | `.env` | `.env.dev` |
| --- | --- | --- |
| `NEXT_PUBLIC_BASE_PATH` / `NEXT_PUBLIC_APP_URL` | `/P` · `D/P` | `/P-dev` · `D/P-dev` |
| `NEXT_PUBLIC_APP_NAME` | display name | display name + ` (DEV)` |
| `APP_PORT` · `DATABASE_URL` | `__PORT_PROD__` · prod DB | `__PORT_DEV__` · dev DB |
| `BETTER_AUTH_SECRET` · `CRON_SECRET` `[CRON]` | generated — its own value | generated — its own value |
| `BETTER_AUTH_URL` · `BETTER_AUTH_TRUSTED_ORIGINS` | `D` | `D` |
| `KEYCLOAK_ISSUER` · `KEYCLOAK_CLIENT_ID` | `D/keycloak/realms/ugt` · `P` | same issuer · `P-dev` |

Generate each secret separately (`openssl rand -base64 32`, or on Windows
without openssl `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`)
— copying `.env.local`'s secret into `.env` would let a dev session cookie
unlock prod. **No shell → keep the `CHANGE_ME` dummy and list the command per
file under "ยังไม่ได้รัน"; never type a "random" secret yourself** (guessable —
eval 2026-11-18 caught one). Only what the admin returns stays `CHANGE_ME` (DB login/password,
`KEYCLOAK_CLIENT_SECRET`).

Run with `docker compose up` (reads `.env` automatically) and
`docker compose -f docker-compose.dev.yml --env-file .env.dev up`
(`.dev.yml` doesn't auto-load a same-named env file — pass `--env-file`
explicitly).

Ensure `.gitignore` has all of: `.env`, `.env.dev`, `.env.local`, `.env*.local`
— and that `.env.example` is **not** matched by any of those patterns (add
`!.env.example` if the project's `.gitignore` uses a broad `.env*` rule). A
bare `.env` full of real values committed to git is a leaked-secrets incident,
not a style nit.

### 4.6 Server side — hand the list to the admin

- Jenkins: plugins, tools (`NodeJS-26` / `SonarQube-Scanner` /
  `Dependency-Check` — names must match exactly), credentials, global env vars,
  webhook, disable Lightweight checkout →
  **`references/jenkins-one-time-setup.md`** (server) ·
  **`references/jenkins-project-setup.md`** (per project)
- SonarQube: projects ×2 (prod/dev), Global Analysis Token, Quality Gate per
  §2.3, webhook back to Jenkins → **`references/sonarqube-setup.md`**
- **Render `assets/admin-handoff.template.md` → write it to the project as
  `docs/admin-handoff.md`** per the RENDER RULES comment at its top: every
  `__...__` substituted, every `[TAG]` row/section the project lacks deleted
  (no DB → no table A; no Sentry → no Sentry row; no SSO → no Keycloak table;
  not the first project on the server → no appendix), the overview table's #
  column renumbered (section letters/anchors stay fixed — gaps are fine), the rules
  comment and tag comments stripped.
  **[DB] → in the same step render `assets/admin-db-setup.template.sql`** per its RENDER
  RULES header: Q4b same server → `docs/admin-db-setup.sql`; separate →
  `docs/admin-db-setup-prod.sql` + `docs/admin-db-setup-dev.sql`. Table A only links the
  script — the DBA runs it in SQLCMD mode (idempotent, `Thai_CI_AS`, check query at the end).
  `LoginPassword` stays `"CHANGE_ME"` — a typed password in a committed file is a leak (verify fails).
  **`docs/admin-handoff.md` already exists** (database or auth was installed first, or this is a
  re-run) → never write the render over it: the admin may have filled it in, and those values exist
  nowhere else. Add only the sections, overview rows and "ส่งกลับ" rows it lacks, in template order,
  renumber the overview's # column, and keep every existing row and filled-in value as it is.
  **A `docs/admin-db-setup*.sql` that exists stays too** — the DBA may have run it already; fix in
  place only what `verify.mjs` fails on (a typed password, a leftover placeholder). An
  existing row or script that disagrees with the interview (names, one server or two, rights) →
  show the user the difference and change it only on their yes.
  Shape is fixed: one overview table (who · system · what · link), then one
  table per system (menu path on top, `ช่อง | ใส่ค่า` rows), then one
  "ส่งกลับ" table — never add prose sections or explanations; the why lives
  in the references. This is the **standard handoff file** the user forwards
  to the admin/DevOps team. Tell the user explicitly: "ส่งไฟล์
  `docs/admin-handoff.md` ให้ทีม admin ได้เลย แล้วใส่ค่าที่ได้กลับใน `.env` กับ `.env.dev`
  — มีสิทธิ์ตั้งเองให้พิมพ์ `/ugt-provision`". A value nobody could give (`__JENKINS_URL__`, `__REPO_URL__`): keep the `__…__` so
  verify catches it, list it, say the file is **not** ready to send — never swap in a description.
  A chat summary is fine too, but the file is the deliverable — admins never copy names out of a
  chat log. (Raw per-system detail: `references/external-config-handoff.md` + the two setup references.)

### 4.7 Test

Push `develop` → watch the pipeline run all 10 stages → check the Verification
Checklist §6

## 5. Quick Rules

| DO ✅ | DON'T ❌ |
| --- | --- |
| Deploy with `--no-build` (reuse the Docker Build image) | Let compose rebuild at deploy (build args lost → broken bundle) |
| `dependencyCheckPublisher` counts CVEs | Grepping the raw XML (counts suppressed too → false fails) |
| Tag images with `BUILD_NUMBER` | Bare `latest` (no rollback) |
| Healthcheck on `127.0.0.1` + poll `docker inspect` | `localhost` (Alpine → IPv6) / wget from Jenkins |
| `.env` / `.env.dev` local, gitignored, mirror the real Jenkins credential | Committing either — same as `.env.local`, they hold real secrets |
| `NODE_TLS_REJECT_UNAUTHORIZED: '0'` always on in both compose files + `.env.example`/`.env.local` section 1 (org standard, closed intranet) | Removing it, or moving it into the Jenkins Secret File — it is fixed infra, not a per-env secret |
| compose `environment:` = the asset's fixed list, same order as `.env.example`; unused modules stay commented | Ad-hoc keys in a project-specific order — every project must read the same |
| Scheduled jobs = the `cron` service in `docker-compose.yml` (alpine + busybox crond, app called by container name) → `POST /api/cron/<job>` + `CRON_SECRET` — deploys with the app (`references/scheduled-jobs.md`) | Host crontab lines, `node-cron` / `setInterval` in the app, SQL Agent jobs, Jenkins timers for app work |
| Migrate before `compose up` — fail = no deploy | Deploy first, migrate later |
| `deploymentId` in next.config + `NEXT_DEPLOYMENT_ID=${deployId}` build arg on **both** `docker build` commands (`references/version-skew.md`) | Ship without it — every redeploy breaks forms already open in a browser tab |
| `disableConcurrentBuilds()` in `options {}` — the second push queues behind the first | Let two builds of one job migrate + `compose up` the same container together |
| Every suppression/CPD exclusion carries a rationale comment | Suppressing preemptively with no real finding |
| Pipeline red fixed and green again → run `/ugt-contribute`'s gate (Jenkins/Sonar/Docker-host causes are usually every-stack) | Let the fix live only in this project's Jenkinsfile |

## 6. Verification Checklist

**Run the script first** (cwd = target project root) · no dev (§4.3) → skip every dev item below, `main` in place of `develop`:

```bash
node <skill-dir>/scripts/verify.mjs
```

It covers the repo side fully (placeholders, 10 stages, brace balance after
block removal, `sonar.sources` paths existing, compose, health route) — the
server side still needs admin confirmation.

**Files in the repo:**

- [ ] Jenkinsfile has all 10 stages + post (emailext ×4 + cleanWs) — no
      `__*__` placeholders left
- [ ] `[DB]` / `[SENTRY]` blocks kept or cut per the interview answers
- [ ] `app/api/health/route.ts` exists · reachable without login · returns 200
      healthy / 503 when the DB is down · no version/commit in the response
- [ ] sonar-project.properties: sources/tests/exclusions match the real layout ·
      **every path in `sonar.sources`/`sonar.tests` exists in the repo**
      (sonar-scanner fails instantly otherwise) · `sonar.test.inclusions` and
      the test globs in `sonar.exclusions` are mirror images (co-located tests →
      main/test sets must stay disjoint, else "can't be indexed twice") ·
      CPD/multicriteria start empty (examples in comments only)
- [ ] owasp-suppressions.xml (empty skeleton) at the root
- [ ] Both compose files: `pull_policy: never` · `APP_PORT` overridable ·
      healthcheck uses `127.0.0.1` + the right basePath per env
- [ ] `package.json` has scripts: `lint`, `format:check`, `test:coverage`,
      `build` · the test runner emits `test-results/junit.xml` when `CI=true`
- [ ] [DB] `docs/admin-db-setup.sql` (or the `-prod`/`-dev` pair) exists, table A links it,
      no `__*__`/tags left, `:setvar LoginPassword "CHANGE_ME"` (dummy)
- [ ] `.env` and `.env.dev` exist locally with `APP_PORT` set, and both are
      gitignored (`git check-ignore .env .env.dev` — exit 0, they're ignored)

**Server side (admin confirms) — `references/external-config-handoff.md` filled
in and handed over covers this list by exact project name; the items:**

- [ ] Jenkins tools named exactly: `NodeJS-26`, `SonarQube-Scanner`,
      `Dependency-Check` · SonarQube server named `SonarQube`
- [ ] Credentials present: `nvd`, `env-<project>`, `env-<project>-dev`
      (+ `sentry-dsn-<project>` if used)
- [ ] Global env vars: `NOTIFY_EMAIL`, `NOTIFY_FROM`
- [ ] Both webhooks: GitHub → Jenkins (`/github-webhook/`) and
      SonarQube → Jenkins (`/sonarqube-webhook/`)
- [ ] SonarQube prod+dev projects created + the gate assigned (prod `UGT way` · dev `UGT develop way`)
- [ ] Two Pipeline jobs (`<project>` on `*/main`, `<project>-dev` on `*/develop`) — not Multibranch · Lightweight checkout disabled in both

**Live run:**

- [ ] Push `develop` → pipeline green through all 10 stages · coverage report +
      DC report appear on the build page
- [ ] Container `healthy` within 4 minutes · app reachable through the reverse proxy
- [ ] Result email arrives at `NOTIFY_EMAIL`
- [ ] Prove the gate actually blocks: leave one new security hotspot unreviewed (one
      violation is inside the allowance) → pipeline aborts at the Quality Gate stage
