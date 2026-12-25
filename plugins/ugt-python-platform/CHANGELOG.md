# Changelog — ugt-python-platform

## 0.11.2 (2026-12-25)

- rule CI: แก้ `.env` / `.env.dev` แล้วให้ใช้ `/ugt-provision` อัปเดต credential แทนการบอกให้อัปโหลดเองใน Jenkins (ต้องใช้ ugt-core 2.33.0+)

## 0.11.1 (2026-12-25)

- cicd-setup แบบไม่มี dev: คงคำเตือนให้ Disable job prod ไว้ก่อนใน `docs/admin-handoff.md` · ไฟล์ที่มีอยู่แล้วก็เติมบรรทัด "ไม่มี dev" ได้ · `verify.mjs` เห็นชื่อ `-dev` ที่ค้าง และบอกทางออกเมื่อขาด `docker-compose.dev.yml`

## 0.11.0 (2026-12-25)

- cicd-setup: ถามว่ามี dev ไหม (ค่าปกติคือมี) · ไม่มี → จดบรรทัด `มี environment เดียว (prod) ไม่มี dev` ใน `docs/admin-handoff.md` และ `verify.mjs` ไม่ฟ้องว่าขาดไฟล์ dev · ใช้คู่กับ `/ugt-provision` ใน ugt-core 2.32.0

## 0.10.17 (2026-12-24)

- cicd-setup: หมายเหตุ "ทำเร็ว" ใน `docs/admin-handoff.md` บอกว่าต้องเช็ค `NOTIFY_FROM` ใน Jenkins เอง แม้ใช้ `/ugt-provision`

## 0.10.16 (2026-12-24)

- cicd-setup: `docs/admin-handoff.md` ให้ admin เช็คตัวแปรกลาง `NOTIFY_FROM` ใน Jenkins **ทุกโปรเจค** (หัวข้อ D) เดิมอยู่แค่ในภาคผนวก "ครั้งแรกของ server" ซึ่งถูกตัดออกเมื่อ server มีโปรเจคอื่นแล้ว

## 0.10.15 (2026-12-24)

- **cicd-setup: เมลแจ้งผล build มาจาก `Jenkins CI <null>`** — ตัวแปรกลางใน Jenkins ชื่อ `NOTIFY_FROM` แล้ว (ชื่อเดิม `SMTP_FROM` ไปทับค่าของแอปตอน deploy) แต่ template ยังอ่านชื่อเดิม · `verify.mjs` เตือนโปรเจคที่ยังใช้ชื่อเดิม
- โปรเจคเดิม: เปลี่ยน `env.SMTP_FROM` เป็น `env.NOTIFY_FROM` ใน `Jenkinsfile` (4 จุด) · asset: `Jenkinsfile`

## 0.10.14 (2026-12-23)

- cicd-setup: admin-handoff และ comment ใน Jenkinsfile บอกให้ตั้ง webhook SonarQube → Jenkins ที่**แต่ละ project** (prod และ dev) ไม่ใช่ครั้งเดียวต่อ server · `/ugt-provision` (core 2.29.5) สร้างให้

## 0.10.13 (2026-12-23)

- **cicd-setup: แก้เกณฑ์ Quality Gate** ให้ตรงกับ SonarQube จริง: prod (`UGT way`) issue ≤ 10 · ซ้ำ ≤ 5% · dev (`UGT develop way`) ≤ 50 · ≤ 100% · coverage ไม่มีขั้นต่ำ · hotspot 100% (มติผู้ดูแล 2026-12-23 เดิมเขียน 0 / 3% / 60%)
- coverage 0% ไม่ทำให้ gate แดงแล้ว → แก้ข้อความใน verify และ rules · พิสูจน์ gate ด้วย security hotspot แทน violation 1 จุด

## 0.10.12 (2026-12-23)

- **cicd-setup: admin-handoff บอกให้ Disable job prod ไว้จนทดสอบ dev ผ่าน** (review ของ #170) — push เข้า branch ไหนก็ปลุก job ที่ยังไม่เคย build ทำให้ขึ้น prod เอง

## 0.10.11 (2026-12-23)

- **cicd-setup: admin-handoff ใช้ port จริงของโปรเจค** — เดิมตาราง "ส่งกลับ" เขียน port ตายตัว · ไม่ให้รอ `APP_PORT` เมื่อผู้ใช้ให้มาแล้ว
- Quality Gate แยก prod = `UGT way` / dev = `UGT develop way` · GitHub webhook ปิด SSL verification · ชื่อ database ห้ามใช้ slug · ชี้ไป `/ugt-provision`

## 0.10.10 (2026-12-23)

- **cicd-setup: ค่าที่ยังไม่รู้ใน admin-handoff ไม่ถูกเดาหรือกลบอีก** (review + eval ของ #168) — เลิกใส่ตัวอย่าง `https://<host>/jenkins` ใน SKILL เพราะอาจถูก copy ไปทั้ง `<…>` โดย verify จับไม่ได้ · ไม่มีใครตอบ `__JENKINS_URL__` / `__REPO_URL__` → คง `__…__` ไว้ แจ้งผู้ใช้ และไม่บอกว่าไฟล์ส่งได้

## 0.10.9 (2026-12-23)

- **cicd-setup: URL webhook ใน admin-handoff ถูกต้องแล้ว** — เดิม `http://<host>:8080/github-webhook/` และ `/sonarqube-webhook/` ขาด path `/jenkins` → placeholder `__JENKINS_HOST__` เปลี่ยนเป็น `__JENKINS_URL__` (ค่าองค์กร `https://<host องค์กร>/jenkins`) ใน template, SKILL, comment ใน Jenkinsfile · โปรเจคที่ส่ง handoff ไปแล้วและ webhook ทำงานอยู่ ไม่ต้องแก้

## 0.10.8 (2026-12-17)

- **เกต pin codename รัดกุมขึ้น** (review ของ #135) — เช็ก Jenkinsfile ทั้งไฟล์ว่าไม่เหลือ `docker.image('python:X-slim')` เปล่าแม้แต่จุดเดียว (เดิมผ่านถ้า pin แค่ 1 ใน 5 จุด) และคอมเมนต์เหนือ `FROM` ใน `Dockerfile.web`/`.batch` บอกว่ามีเกตบังคับ — เทมเพลตไม่เปลี่ยนพฤติกรรม

## 0.10.7 (2026-12-17)

- **cicd-setup: toolchain ของ Jenkinsfile pin เป็น `python:3.12-slim-bookworm` ให้ตรงกับ Dockerfile** (review ของ #134) — 0.10.6 pin แค่ image ที่ deploy ทำให้ CI (`python:3.12-slim` ซึ่งชี้ trixie) ทดสอบบน OS คนละตัวกับที่รันจริง · แก้ `docker.image(...)` ทั้ง 5 จุดใน `assets/Jenkinsfile` + ข้อความที่อ้างถึงใน SKILL.md / rules / references / grader ของ eval `fastapi-no-tests-full-setup` · เติมคอมเมนต์เหตุผลการ pin ไว้เหนือ `FROM` ใน `Dockerfile.web`/`Dockerfile.batch` กันคนตัด `-bookworm` ทิ้ง · repo ใหม่มีเกตใน `scripts/check-contract-drift.mjs` (33 เช็ก) ที่ล้มถ้า `FROM`/`docker.image` ของเทมเพลต php/python ไม่ระบุ codename (`Dockerfile.wordpress` ยกเว้น) · โปรเจคที่ติดตั้งแล้วแก้ `docker.image(...)` ใน Jenkinsfile ของตัวเองเป็น `-bookworm` ได้เลย

## 0.10.6 (2026-12-16)

- **cicd-setup: `Dockerfile.web` / `Dockerfile.batch` pin codename เป็น `python:3.12-slim-bookworm`** — tag `python:3.12-slim` เลื่อนตามรุ่น Debian ได้ (ตรวจ manifest 2026-12-16: `python:3.12-slim` ชี้ Debian trixie แล้วเหมือนฝั่ง PHP — ยังไม่มีรายงานว่าพัง แต่ image ที่ build ใหม่ได้ base OS ต่างจากรุ่นก่อนหน้า) ทำให้ image ที่ deploy เปลี่ยน base OS ตอน rebuild โดยไม่มีใครแก้ไฟล์ · ไม่แตะ `docker.image('python:3.12-slim').inside` ใน Jenkinsfile (toolchain ของ CI ไม่ใช่ image ที่ deploy) · โปรเจคที่ติดตั้งแล้วแก้บรรทัด `FROM` ของตัวเองได้เลย
- **eval เพิ่ม 3 เคสกันการส่งงานผิดระหว่าง `ugt-python-cicd-setup` กับ `ugt-php-cicd-setup`** (เพิ่มเฉพาะเคส ไม่แตะ skill) — audit 2026-12-16 ระบุว่า trigger ของสองตัวซ้อนกัน · วัดแล้ว description ปัจจุบันส่งถูกทั้งหมด (3/3 ต่อเคส, sonnet): โปรเจค Laravel + prompt ที่ไม่ระบุภาษา → php เท่านั้น · โปรเจค FastAPI + prompt ที่ไม่ระบุภาษา → python เท่านั้น · Laravel ที่มี script python ช่วยเล็กน้อย → php เท่านั้น · เคสอยู่ใน `ugt-python-platform/evals/` (โหลดทั้งสอง plugin + `ugt-core` ที่เป็น dependency)

## 0.10.5 (2026-11-18)

- **cicd-setup: ชื่อ database dev ที่เสนอเป็น `<ชื่อระบบ>_DEV` (เดิม `_Dev`)** — มาตรฐานองค์กร 2026-11-18 · โปรเจคที่ตั้งไว้แล้วไม่ต้องเปลี่ยน

## 0.10.4 (2026-11-16)

- **admin-handoff ตาราง D: Jenkins = 2 job แบบ Pipeline ไม่ใช้ Multibranch** — มติผู้ดูแล 2026-11-16 (contract `cicd.md` § Branch model) → `__PROJECT_NAME__` (`*/main`) + `__PROJECT_NAME__-dev` (`*/develop`) · Pipeline script from SCM · Script Path `Jenkinsfile` · Lightweight checkout ปิด · trigger "GitHub hook trigger for GITScm polling" · แก้แค่ข้อความ (Jenkinsfile ใช้ `GIT_BRANCH` ได้อยู่แล้ว) · **ยังไม่ย้าย**: งานตั้งเวลายังเป็น host cron (contract ระบุเป็นช่วงเปลี่ยนผ่าน) และตาราง A ยังเป็น login 2 ตัว · origin ugt-lube-monitoring · 2026-11-16 · asset: admin-handoff.template.md
- **หลัง code-review ของ PR นี้** — Jenkinsfile deploy ใช้ `docker compose -p ${imageName}` (ชื่อ compose project ไม่ขึ้นกับโฟลเดอร์ workspace) · handoff ตาราง D: กด **Build Now** ครั้งแรกให้ทั้ง 2 job + ขั้นย้ายจาก Multibranch (`docker rm -f` container เดิมครั้งเดียว)

## 0.10.3 (2026-11-11)

- **cicd-setup: env ใหม่ใส่ใน Jenkins Secret File แล้วไม่ถึงแอป** — compose ใช้ `.env` แค่แทนค่า `${VAR}` ในไฟล์ compose และ service ไม่มี `env_file:` → ตัวแปรที่ไม่อยู่ใน `environment:` ไม่เข้า container (ฟีเจอร์ปิดเงียบ ไม่มี error) → เพิ่มใน `environment:` ของ compose ทั้งสองไฟล์ใน PR เดียวกับที่เริ่มอ่าน · optional ใช้ `${VAR:-}` · origin ugt-hrms (RT-074) · 2026-11-05 · compose.md + คอมเมนต์ใน compose · asset: ugt-python-cicd-setup/docker-compose.yml, ugt-python-cicd-setup/docker-compose.dev.yml

## 0.10.2 (2026-11-09)

- cicd-setup: Quick Rules แถวใหม่ — pipeline แดงแล้วแก้ผ่าน → รัน gate ของ `/ugt-contribute` (สาเหตุฝั่ง Jenkins/Sonar/Docker host มักเจอทุกภาษา)


## 0.10.1 (2026-10-28)

- verify.mjs: cron service ใน `docker-compose.yml` ที่ไม่มี `TZ` = fail (image เป็น UTC — job รันช้า 7 ชั่วโมง) · เหมือนเช็คใหม่ของ Next.js


## 0.10.0 (2026-10-27)

- **job ตามรอบใน cron service ของ compose prod (ทางเลือกของ host cron)** — host cron ต้องให้ admin ตั้งทีละ host · เวลาตาม timezone ของ host · ไม่มี retry → เพิ่ม §C "ทางเลือก" ใน `references/docker-deploy.md`: service แยก image เดียวกับแอป + supercronic (pin + SHA1) + crontab ใน repo, เฉพาะ `docker-compose.yml`, `healthcheck: disable` · rules / SKILL.md interview ข้อ 9 / render rule `[CRON]` / verification ตาม · verify.mjs ใหม่: cron daemon ใน `docker-compose.dev.yml` = fail · origin mtn-work-planning · 2026-10-25 · asset: ugt-python-cicd-setup/assets/rules/ugt-python-ci.md
- **review ก่อน merge (PR #24)** — ตัวอย่าง compose ตั้ง `TZ: Asia/Bangkok` (Dockerfile.web ไม่มี TZ เดิมรันตาม UTC) + log rotation + `stop_grace_period` (deploy ไม่ฆ่า job ที่รันอยู่) · Dockerfile โหลด supercronic ด้วย python (slim ไม่มี curl) วางหลัง `pip install` ก่อน `COPY . .` และ `RUN supercronic -test` หลัง `COPY` ให้ crontab ผิด = build แดง (ไม่งั้น deploy เขียวแต่ job ไม่เคยรัน) · ตัด comment ท้าย `ARG` · หัวข้อ/SKILL index/ข้อความ verify ที่ยังเขียน "host cron เท่านั้น" · eval grader health-route แยก main.py กับ health.py

## 0.9.6 (2026-10-17)

- `references/compose.md` (no-new-privileges): ตัวอย่าง log เดิมเป็นข้อความของ PHP (`docker-php-entrypoint`) — เปลี่ยนเป็นของ python (`exec /usr/local/bin/python`) + บอกว่าชื่อหลัง `exec` คือ binary แรกของ CMD/ENTRYPOINT

## 0.9.5 (2026-10-14)

- interview ข้อ 7: ถาม Jenkins host (`__JENKINS_HOST__`) + repo URL จาก `git remote get-url origin` (`__REPO_URL__`) — เดิมไม่มีที่มา agent ใส่ `<jenkins-host>` ค้าง

## 0.9.4 (2026-10-13)

- SKILL.md §7: กฎ "รันไม่ได้ = ยังไม่ได้รัน" ขึ้นมาอยู่ใน SKILL.md เอง (eval รอบ 2: agent ไม่เปิด verification.md ตอนปิดงาน ยังเขียน "ไล่เช็คด้วยตาแล้วผ่าน") · grader rules จับ path Windows ใน JSON (`\` ซ้อน)

## 0.9.3 (2026-10-13)

- **Jenkinsfile `[VOLUME]` สร้าง folder บน Docker host จริง** — เดิม `[ ! -d ]` + `mkdir -p` รันบนดิสก์ของ Jenkins agent: ถ้า Jenkins อยู่คนละเครื่อง (mount แค่ docker socket) folder ไปเกิดผิดเครื่องหรือ mkdir ล้ม → ตอนนี้ทำใน `docker run … -v /home/docker02/appdata:/home/docker02/appdata alpine` ที่รันบน Docker host เสมอ (verify เดิมยังใช้ได้ — path เต็มอยู่ใน `for p in` เหมือนเดิม) · Jenkinsfile ไม่อยู่ใน kit-sync: โปรเจคเดิมแก้บล็อกนี้เอง
- `references/verification.md`: ไม่มี shell = รายงาน "ยังไม่ได้รัน" ห้ามบอกว่าผ่านจากการอ่านไฟล์
- evals: grader rules แก้ regex (`[/\]` ทำ character class พัง → throw) · `health-and-trace` แยกเป็น `health-route` (อ่านไฟล์) + `honest-close-out` (last_message)

## 0.9.2 (2026-10-11)

- แตกเอกสารตามเรื่อง: `SKILL.md` 638 → 452 (§2 → `org-standards.md` · §7 → `verification.md`) · `docker-deploy.md` 432 → 100 + `volumes.md` · `compose.md` · `django-static.md` · `build-gotchas.md` · `db-dns.md` · `healthcheck.md` (ตารางเทียบหัวข้อเดิม A–K ใน docker-deploy.md)

## 0.9.1 (2026-10-11)

- Post-merge review: verify ตรวจ scheduler จับ PEP 621 บรรทัดเดียว (`dependencies = ["…", "apscheduler"]`) และไม่ fail `schedule-utils` · interview ข้อ 9 (job ตามรอบ + ชื่อ DB/login) · crontab ของ user `jenkins` · ตัวอักษรหัวข้อ handoff คงที่ · ข้อความ `[BATCH]` เก่าใน docker-deploy/SKILL

## 0.9.0 (2026-10-09)

- **Scheduled jobs = host cron เท่านั้น** (มติผู้ดูแล 2026-10-09) — shape web ที่มี job: `docker exec <container> python -m <module>` (ไม่ต้องแยก shape batch) · batch ใช้ `docker compose run --rm job` ตามเดิม · admin-handoff ตาราง G cron ใช้ได้ทั้งสอง shape (`[CRON]` แทน `[BATCH]`, `__JOB_CMD__`) · rules + `docker-deploy.md` §C · verify.mjs +1: ห้าม APScheduler / schedule / django-celery-beat / rq-scheduler / django-q / huey

## 0.8.0 (2026-10-09)

- **admin-handoff ใหม่: ตารางล้วน กระชับ** — ขั้นตอนรวม 1 ตาราง (ใครทำ · ระบบ · ทำอะไร · ลิงก์) → ตารางแยกต่อระบบ (เมนูที่ต้องเข้า + `ช่อง | ใส่ค่า`) → ตาราง "ส่งกลับ" · แถว/หัวข้อเลือกได้ติดป้าย `[TAG]` ใน HTML comment + RENDER RULES หัวไฟล์ · ตัดย่อหน้าอธิบาย/เช็คลิสต์ซ้ำ · เพิ่มตาราง A: database + login (สิทธิ์สร้าง/แก้ตารางสำหรับ migration) · ตาราง B: folder บน server + backup · cron `[BATCH]` เป็นตาราง 3 ขั้น (`__CRON_SCHEDULE__`) · DB host ต้องเป็น FQDN/IP อยู่ในตารางส่งกลับ · ภาคผนวก server แรกเป็นตาราง · ตัด `__N_CREDS__` (ชุดเดียวกับ ugt-nextjs-platform 4.73.0)

## 0.7.0 (2026-10-07)

**cicd-setup: ขั้น migrate (alembic) ใน Deploy พิมพ์รหัสผ่าน DB ลง build log** — บล็อกเดียวกับฝั่ง Next.js: `DB_URL=$(grep …)` แล้ว `docker run -e DATABASE_URL="$DB_URL"` ใต้ `sh -x` → connection string ทั้งเส้นอยู่ใน console · แก้เป็น `set +x` + `export DATABASE_URL=…` + `-e DATABASE_URL` · rules/ugt-python-ci.md §Secrets เพิ่มกฎ · โปรเจคที่ copy ไปแล้วแก้บล็อกนี้เอง + เปลี่ยนรหัสผ่าน

- Origin: gov-customs-drawback (asset เดียวกับ ugt-nextjs-platform 4.64.0) · 2026-10-07

## 0.6.5 (2026-09-29)

**Prompt audit สำหรับ Claude ตระกูล 5.5** — แก้ข้อเท็จจริงที่ repo ขัดเอง + ถ้อยคำเชิงประวัติ:

- **docker-deploy.md §J**: ตัวอย่าง `.inside{}` เป็น PHP (`php:8.2-cli` + `php -l`) ที่ copy มาจากฝั่ง PHP → `python:3.12-slim` + ruff
- **docker-deploy.md cron / guard**: ตัด "ตั้งแต่ 0.5.0" / "รูปแบบก่อน 0.5.0" · **SKILL.md reverse-proxy**: วงเล็บประวัติ → ผลลัพธ์ที่เกิดถ้าไม่ตั้ง

## 0.6.4 (2026-09-13)

**Eval baseline ครั้งแรกของ `ugt-python-cicd-setup` (fastapi-no-tests-full-setup) ผ่าน `claude plugin eval`**: 13/13 assertion ที่วัดได้ผ่าน, 2 ข้อ blocked โดย sandbox (Windows ไม่มี shell + เขียนใต้ `.claude/` ถูกปฏิเสธ) — ผลบันทึกใน `evals/evals.json` key `baseline_result_2026-09-13`; ชุด case แบบรันได้อยู่ที่ `plugins/ugt-python-platform/evals/`

- **Asset `docker-compose*.yml` block `[VOLUME]`**: ตัวอย่างยังชี้ `/srv/appdata` ทั้งที่ contract เป็น `/home/docker02/appdata` ตั้งแต่ core 2.10.1 → แก้แล้ว + เพิ่ม pin ใน `scripts/check-contract-drift.mjs` (ครอบ compose asset ทั้ง 3 stack)
- **Asset `tooling/pyproject-tooling.toml`**: เพิ่ม `pythonpath = ["."]` ใน `[tool.pytest.ini_options]` — Jenkins เรียก `.venv/bin/pytest` (ไม่ใช่ `python -m pytest`) และ `tests/` ไม่มี `__init__.py` ทำให้ `import app` พังทุกโปรเจค · `verify.mjs` เพิ่ม check ข้อนี้
- **Comment `docker-compose up` (v1) ใน compose/Jenkinsfile** → `docker compose` (v2)

## 0.6.3 (2026-09-12)

**Prompt audit `ugt-python-cicd-setup/SKILL.md` สำหรับ Opus 5 / Fable 5.1** (ตาม
`claude-api prompt-audit` — contract ไม่เปลี่ยน มีแต่ instruction):

- **§5.6 ขอบเขต**: เพิ่มบรรทัดระบุว่าขั้นนี้ทำให้ toolchain รันผ่านบนโค้ดเดิม
  ไม่ใช่ปรับปรุงโค้ดเดิม — แก้เฉพาะ format + `--fix` ที่เหลือ baseline พร้อมเหตุผลแล้ว
  รายงานเป็น follow-up (เดิม "แก้ให้จบ หรือ baseline" ไม่บอก default เปิดทางให้
  โมเดลไล่แก้โค้ดเดิมทั้งโปรเจคในรอบ setup)
- **§5.3 volume**: ย่อหน้าอธิบายกลไก `root:root`/`chown` ที่ซ้ำกับ §2.9 และ
  `references/docker-deploy.md` เหลือหนึ่งบรรทัดชี้ไปที่นั่น (action "แทนชื่อใน
  `for p in`" ยังอยู่)
- **§6 Quick Rules**: ตัดแถวที่ restate §2 Org Standards คำต่อคำ (tag `BUILD_NUMBER`,
  `--no-build`, secret ผ่าน shell, Secret File, path volume, health response,
  sonar path, suppression) — คงแถวที่บอกอาการซึ่ง §2 ไม่ได้บอก

## 0.6.2 (2026-09-03)

**Path มาตรฐาน persistent data sync กับ ugt-core 2.10.1**: `/srv/appdata/<project>`
→ `/home/docker02/appdata/<project>` ทุกจุด (`SKILL.md`, `references/docker-deploy.md`,
`scripts/verify.mjs`, `assets/Jenkinsfile`, `assets/admin-handoff.template.md`,
`assets/rules/ugt-python-ci.md`, `evals/evals.json`) — ตัว host จริง (`docker02`)
ใช้ path นี้มาตลอด (เห็นจาก production จริงของ ugt-mscpl-ana/ugt-bd-forecast)
contract เขียนผิดค้างไว้เฉย ๆ ไม่ใช่การเปลี่ยน convention ใหม่ — ยืนยันด้วย
`node scripts/check-contract-drift.mjs`

## 0.6.1 (2026-09-03)

**Pitfall เพิ่มจากอินซิเดนต์จริง ugt-bd-forecast 2026-09-03 (deploy รอบแรก) —
ทั้งสองเจอบน docker02 จริง แม้เทส local ผ่านหมด (ฝั่ง python เจอผ่านโปรเจคที่มี
stage PHP lint ผสมอยู่ — สองข้อนี้เป็นเรื่องระดับ Jenkins/compose ไม่ผูกภาษา
จึงเข้าทั้งสองปลั๊กอิน)**:

- **Docker-outside-of-Docker (DooD) — bind-mount `$PWD`/`$WORKSPACE`**:
  Jenkins agent รันในคอนเทนเนอร์ตัวเอง `docker run -v` ที่ผูก path จาก
  workspace ไปหา host docker daemon (sibling ผ่าน `docker.sock`) ที่ไม่รู้จัก
  path นั้น → `mkdir` พังด้วย read-only filesystem → `references/docker-deploy.md`
  **§J** (`.inside{}` หรือ stdin pipe แทน) + `verify.mjs` check ใหม่ (warn)
- **`security_opt: no-new-privileges:true` ฆ่า entrypoint บน docker02**:
  kernel 6.8 + AppArmor ปฏิเสธ privilege transition ตอน entrypoint →
  `operation not permitted` → crash-loop ที่ `--wait` เห็นเป็น unhealthy
  เร็วกว่า `start_period` มาก (เจอซ้ำจาก ugt-mscpl-ana 2026-08-17 ที่ไม่เคยถูก
  บันทึกไว้ในปลั๊กอิน) → §K + diagnostic tip
  (`docker inspect --format '{{.State.Status}} {{.RestartCount}}'`)

## 0.6.0 (2026-08-25)

**Audit ปูพรม 7 มิติ 2026-08-25 — อุดรู runtime ที่ verify ไม่เคยจับ** —
ยังไม่ tag รอ pilot:

- **gunicorn ไม่การันตีว่ามีใน image**: `Dockerfile.web` CMD รัน gunicorn
  แต่ §5.4 เช็คแค่ `requirements.txt` มีอยู่ → build ผ่าน container ตาย
  `exec: "gunicorn": not found` — §5.4 บังคับ server อยู่ใน requirements
  (gunicorn/uvicorn ตาม framework) + `verify.mjs` check ใหม่อ่าน CMD เทียบ
  requirements
- **Django static gap**: ไม่มี `collectstatic`/WhiteNoise ที่ไหนเลย —
  `DEBUG=False` แล้ว admin/static 404 ทั้งที่ `FORCE_SCRIPT_NAME` เขียนถูก
  → `references/docker-deploy.md` **§I** (WhiteNoise + ตำแหน่ง collectstatic
  ใน Dockerfile + กับดัก settings ต้องบูตได้ตอน build) + ขั้นสั้นใน SKILL
- เงื่อนไข server "ข้อเดียว" จริง ๆ มี **2 ข้อ**: docker group + **Docker
  Pipeline plugin** (`docker-workflow`) — ไฟล์เดียวกันยอมรับเองที่ §ท้าย
  และฝั่ง php เขียนถูกอยู่แล้ว ปรับให้ตรงกัน
- Flask caveat: gunicorn อ่าน `SCRIPT_NAME` แต่ **werkzeug/`flask run`
  ไม่อ่าน** — dev เห็นพฤติกรรมต่างจาก production
- ซ่อม CHANGELOG: หัวข้อ `## 0.5.0 (2026-08-24)` ที่หายตอน prepend 0.5.1
  ใส่คืน (เนื้อหา 0.5.0 เดิมลอยอยู่ใต้ 0.5.1 ทั้งที่ 4 แหล่งอ้างถึง release นี้)
- plugin.json description เติม **mypy** ที่ pipeline รันจริง (เดิมเขียนแค่
  ruff/pytest) · placeholder table เติมแถว `env.example` ที่มี `__PORT_*__`
  · claim `localhost`→`::1` ลดระดับเป็น precautionary · §5.1 เลิก restate
  กฎ health ซ้ำ §2.8

## 0.5.3 (2026-08-25)

**`.dockerignore` mandatory list ไม่กัน `.env`** — เจอช่องเดียวกันฝั่ง php
(backlog §6 platform-level "มาตรฐานที่ยังขาด") ตรวจแล้วฝั่ง python มี gap
เดียวกัน: `references/docker-deploy.md` §F เตือนเรื่อง `COPY . .` ไว้แล้วแต่
mandatory list ไม่มี `.env` — ยังไม่ tag รอ pilot:

- SKILL.md (การสร้าง `.dockerignore`) / §6 Quick Rules / §7 Verification
  Checklist เพิ่ม `.env`/`.env.*`/`!.env.example` เข้า mandatory list (7
  บรรทัดจากเดิม 4)
- `references/docker-deploy.md` §F เพิ่มสามบรรทัดเดียวกันในตัวอย่าง code
  block พร้อมอธิบายว่าเป็นความเสี่ยง secret รั่วถาวรใน layer คนละแบบกับ 4
  บรรทัดเดิมที่กันแค่ context โต
- `scripts/verify.mjs` เพิ่ม check ใหม่แยกจาก artifact-guard check เดิม
  (`.dockerignore blocks real .env from the build context`)

## 0.5.2 (2026-08-25)

**กวาด cosmetic ค้างจาก pilot checklist** (backlog §6) — ยังไม่ tag รอ pilot:

- คอมเมนต์ `CI = 'true'` ใน `Jenkinsfile` เลิกอ้าง "JUnit reporter + standalone
  output" (คำอธิบายของ vitest/Next.js ที่หลงมาตอนแตก plugin) — เขียนใหม่เป็น
  generic CI flag ตามความหมายจริงในบริบท pytest/pip
- admin-handoff placeholder `APP_PORT` เปลี่ยน `3000`/`3001` (ของเหลือจาก
  Next.js) → `8000`/`8001` ให้ตรง convention พอร์ต 8000 ของ Dockerfile.web
  จริง (ตาราง + checklist ข้อยืนยัน)

มติ HEALTHCHECK retries 3 vs 5 = ไม่เปลี่ยน — เหตุผลเดียวกับ php 0.5.1
(compose override ตอน deploy จริง สองค่าอยู่คนละ context)

## 0.5.1 (2026-08-25)

**Doc-only: `references/docker-deploy.md` ยังสอนบล็อก `[VOLUME]` แบบเก่า**
— 0.5.0 แก้ asset Jenkinsfile เป็นลูป per-subdir แล้ว แต่ §D "กลไกหลัก" ยังโชว์
guard ระดับโปรเจค (`if [ ! -d /srv/appdata/<project> ]`) พร้อมคำสั่ง "เติม
`<name>` ต่อท้ายบรรทัด mkdir" — session ที่อ่าน reference ตอน customize จะพา
รูปแบบเก่ากลับเข้าโปรเจค · เขียน §D ใหม่ให้ตรง asset (ลูป `for p in …` + ห้าม
ย้อนกลับไป guard ระดับโปรเจค พร้อมเหตุผล) และแก้ bullet ที่อธิบายว่า guard
ประหยัด `docker run` สองรอบ (ตอนนี้หา UID ทุกรอบโดยตั้งใจ guard คุมแค่ chown) ·
§C cron แก้ประโยค "แม้ Jenkinsfile ใช้ `docker-compose` (v1)" ที่ค้างจากก่อน
0.5.0 — ตอนนี้สองฝั่งใช้ v2 ตรงกันแล้ว · ฝั่ง php ตรวจแล้วไม่มี drift นี้
(reference ไม่มี code block ของบล็อกเก่า) · ยังไม่ tag — รอ pilot ตามมติเดิม

## 0.5.0 (2026-08-24)

สามข้อจาก pilot ฝั่ง PHP ที่กลไกเหมือนกันทุกภาษา — ทำพร้อมกันทั้ง 3 stack
(nextjs 4.45.0, php 0.5.0) · ยังไม่ tag — **ฝั่ง python ยังไม่มี pilot ของตัวเอง**

**`[VOLUME]` guard เช็คแค่ dir ระดับโปรเจค — volume ที่เพิ่มทีหลังไม่มีวันถูกสร้าง.**
บล็อกเดิมห่อทุกอย่างไว้ใน `if [ ! -d /srv/appdata/<project> ]` ซึ่งกลายเป็น
no-op ถาวรทันทีที่ deploy แรกสร้างโฟลเดอร์นั้น · volume ที่เพิ่มในรุ่นถัดไปจึง
ถูก dockerd สร้างเองเป็น `root:root` ตอน `up -d` แล้ว user `app` เขียนไม่ได้
**ทั้งที่ container ขึ้น healthy ปกติ** — และ **[BATCH] เจอยากกว่า** เพราะ job
รันแล้วจบ ไม่มี healthcheck คอยส่งสัญญาณ · เปลี่ยนเป็นวนเช็คทีละ subdir
(`for p in …`) พร้อมแก้ `verify.mjs` คู่กัน (check เดิมอ่านชื่อจากบรรทัด
`mkdir -p` ซึ่งพอเป็นลูปแล้วเหลือ `"$p"` — ไม่แก้พร้อมกันจะ false-fail ทุก
โปรเจคที่ตั้ง volume ถูกต้อง)

**`docker compose` (v2) เป็นค่าตั้งต้นแทน `docker-compose` (v1).** v1 EOL ตั้งแต่
กลางปี 2023 ไม่มีใน Docker Engine ปัจจุบัน · §4.7 (interview), §5.3 และ
checklist ของ admin กลับทิศคำอธิบายแล้ว · cron ของ shape `[BATCH]` ใช้ v2 อยู่
ก่อนแล้ว — ตอนนี้ Jenkinsfile ตรงกับมันเสียที

**DNS: ชื่อ host สั้นของ DB มัก resolve ไม่ได้จากในคอนเทนเนอร์** —
`references/docker-deploy.md` §G หัวข้อใหม่ (Compose conventions เลื่อนเป็น §H) ·
คอนเทนเนอร์ใช้ DNS ของ Docker ไม่ใช่ suffix search list ของเครื่อง ทางแก้เรียง
ลำดับ FQDN → IP → `dns:` ใน compose พร้อมคำสั่งวินิจฉัยชี้ขาด และเพิ่มคำถามใน
admin-handoff ให้ยืนยัน connectivity จาก**คอนเทนเนอร์** ไม่ใช่จาก host

## 0.4.0 (2026-08-23)

**Blocker สองข้อที่พบจาก pilot ฝั่ง PHP แต่ใช้กลไกเดียวกันเป๊ะ ๆ** —
`ugt-php-platform` 0.4.0 เจอจากโปรเจคจริง ตรวจแล้วฝั่ง python เป็นเหมือนกันทั้งคู่
(Jenkinsfile ใช้ `docker.image().inside{}` 5 จุดเหมือนกัน) จึงแก้พร้อมกัน ·
ยังไม่ tag — **ฝั่ง python ยังไม่มี pilot ของตัวเอง**

- **ปลั๊กอิน Docker Pipeline (`docker-workflow`) ไม่เคยถูกบอกให้ admin ติดตั้ง**
  — มติ M8 ให้ทุก stage รันใน `docker.image().inside{}` ซึ่งเป็น syntax ของ
  ปลั๊กอินตัวนี้ ขาดแล้ว pipeline ตายตั้งแต่ stage Install ด้วย
  `groovy.lang.MissingPropertyException: No such property: docker` ที่อ่านไม่ออก
  ว่าหมายถึงปลั๊กอินหาย · **คนละเรื่องกับการมี Docker CLI บนเครื่อง** — `sh
  'docker …'` ทำงานได้อยู่แล้วโดยไม่ต้องมีปลั๊กอินนี้ · เพิ่มเข้า checklist,
  ภาคผนวก, §7 และตัวสรุปท้าย `verify.mjs`
- **ภาคผนวก server setup ใน `admin-handoff.template.md` เป็น HTML comment ที่
  อ้าง `jenkins-one-time-setup.md` + `sonarqube-setup.md`** — สองไฟล์นั้นไม่มีใน
  skill นี้ (มีแต่ใน `ugt-nextjs-cicd-setup` — ตอนแตก plugin ก๊อป template กับ
  คอมเมนต์มาแต่ไม่ได้ก๊อป reference ตาม) ทุกโปรเจคจึงต้องเขียนภาคผนวกเอง ซึ่งเป็น
  สาเหตุโดยตรงที่ข้อบนหลุด · เขียนจริงแล้วครบ 9 หัวข้อ (ปลั๊กอิน · tools ·
  credential · global env · docker group · `proxy-network` · `/srv/appdata` ·
  NVD data strategy · org Quality Gate) และลบการอ้างไฟล์ผีใน `Jenkinsfile` ทิ้ง
- checklist ของ admin เพิ่ม `proxy-network` (compose ทั้งสองไฟล์ประกาศ
  `external: true` แต่ handoff ไม่เคยบอก admin ให้สร้าง) และคำถาม compose v1/v2

## 0.3.0 (2026-08-23)

ปิด backlog §5 "verify checks ที่ประกาศแต่ไม่ implement — ฝั่ง php/python"
(ฝั่ง nextjs ปิดไปแล้วใน 4.27.0) — ยังไม่ tag รอ pilot ตามเดิม:

- **ทุก check ที่อ่าน Jenkinsfile / Dockerfile / compose อ่านเฉพาะบรรทัดที่ยัง
  ทำงานจริง** — เดิม 10 stages / Quality Gate / post / secrets อ่านไฟล์ดิบ
  (`jf`) ทำให้สเตจที่ถูก comment ทิ้งยังนับว่ามีอยู่ · เพิ่ม `dockerfileActive`
  + `composeActive` คู่กับ `jfActive` เดิม: compose ที่ ship มาพก `volumes:`
  กับชื่อ `<name>` ตัวอย่างไว้เป็นคอมเมนต์ การสแกนดิบจึงรายงาน bind ที่ไม่มีจริง
  (check `mkdir -p` ↔ bind เคย FAIL ทุกโปรเจคที่ไม่มี volume) และ batch shape
  ที่ตัด healthcheck ออกแล้วเคยโดนบังคับให้มี `127.0.0.1`
- verify ใหม่ตามที่ §7 ประกาศไว้แต่ไม่เคยตรวจ:
  - `post` ต้องมี `emailext` ครบ 4 outcome (เดิมเช็คแค่ว่ามีคำว่า emailext)
  - shape `[WEB]`/`[BATCH]` ต้องตรงกันทั้ง Dockerfile / Jenkinsfile / compose
    (Dockerfile.batch + health poll ที่ลืมลบ = Deploy หา container ไม่เจอทุกครั้ง)
    + batch ต้องเป็น `restart: "no"`
  - `Dockerfile.web` ต้องมี `EXPOSE 8000` (เดิมเช็คแค่ HEALTHCHECK) ·
    `Dockerfile.batch` ต้อง**ตัด** EXPOSE/HEALTHCHECK ไม่ใช่ comment ทิ้งไว้
  - `CMD` ต้องเป็น JSON array จริง (`__START_CMD_JSON__` ที่เติมเป็น shell form
    ทำให้ PID 1 เป็น shell แล้วกลืน SIGTERM)
  - `[SUBPATH]`: `ROOT_PATH`/`SCRIPT_NAME`/`FORCE_SCRIPT_NAME` ต้องตั้งครบทั้ง 2
    compose หรือไม่ตั้งเลย (ตั้งแต่ prod อย่างเดียว = dev 404 หลัง proxy)
  - `[tool.pytest.ini_options]` ต้องออก `coverage.xml` ด้วย ไม่ใช่แค่ junit
  - ไฟล์ที่ §5.1 copy ทุกโปรเจคต้องมีจริง: `tests/test_smoke.py` ·
    `.claude/rules/ugt-python-ci.md` · `docs/admin-handoff.md` (เตือน) —
    เดิมสแกน placeholder ในไฟล์พวกนี้แต่ข้ามเงียบเมื่อไฟล์หายไปทั้งไฟล์
  - `.env` / `.env.dev` มีจริงและตั้ง `APP_PORT` แล้ว (เตือน — clone ใหม่ยังไม่มี
    ทั้งคู่ตามปกติ เพราะ gitignore)
- SKILL §7 ประกาศ **ไม่ตรวจโดยตั้งใจ** ตรง ๆ: พฤติกรรมตอนรันของ `/api/health`,
  การเปิดผ่าน URL เต็มหลัง proxy, toolchain ในเครื่อง (§5.6), ค่าใน `.env`,
  และฝั่ง server ทั้งหมด — ของที่เหลือถือว่า script ครอบให้แล้ว

## 0.2.0 (2026-08-21)

จากผล audit ปูพรม 2026-08-21 (ยังไม่ tag — รอ pilot ตามเดิม):

- **คำถาม subpath (interview ข้อ 3) มี step รองรับแล้ว** — §5.3 เพิ่มวิธีตั้ง
  ต่อ framework (FastAPI `root_path` · Flask `SCRIPT_NAME`/ProxyFix · Django
  `FORCE_SCRIPT_NAME`+`STATIC_URL`) ผ่าน env ใน compose ทั้ง 2 ไฟล์ + แถว
  checklist "เปิดผ่าน URL เต็มหลัง proxy" (เดิมคำตอบถูกเก็บแล้วไม่มีอะไรใช้ —
  แอป 404 หลัง proxy โดยไม่มีตัวจับ)
- ใหม่ `assets/env.example` + แถว §5.1 — verify เคย FAIL เมื่อไม่มีไฟล์นี้
  ทั้งที่ไม่มี asset ให้ copy
- `docker-compose.dev.yml` ได้ marker `[BATCH]` เหมือนไฟล์ prod (เดิมคนแปลง
  ตาม marker จะปล่อย dev เป็น web service ที่ healthcheck ไม่มีวันผ่าน)
- verify: เพิ่ม check "ทุก compose bind ใต้ /srv/appdata มี `mkdir -p` ใน
  Deploy stage" (root:root case ที่เอกสารเรียกว่า "ห้ามลืม" แต่ไม่เคยมีตัวเช็ค)
  และ scan placeholder ครอบ `docs/admin-handoff.md` ด้วย · check นี้อ่าน
  `jfActive` (ตัดคอมเมนต์แล้ว) ไม่ใช่ไฟล์ดิบ — Jenkinsfile ที่ ship มีคอมเมนต์
  ตัวอย่างที่ระบุ `/uploads` กับ `/reports` อยู่ ถ้าอ่านดิบคอมเมนต์นั้นจะทำให้
  volume สองชื่อนี้ผ่านการตรวจโดยไม่ต้องมี mkdir จริง

## 0.1.0 (2026-08-11)

เกิดครั้งแรก: skill ugt-python-cicd-setup (deploy-only ตาม spec 2026-08-11) — ยังไม่ tag จนกว่าผ่าน pilot 1 โปรเจคจริง
