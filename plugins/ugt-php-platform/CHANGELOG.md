# Changelog — ugt-php-platform

## 0.9.2 (2026-12-25)

- rule CI: แก้ `.env` / `.env.dev` แล้วให้ใช้ `/ugt-provision` อัปเดต credential แทนการบอกให้อัปโหลดเองใน Jenkins (ต้องใช้ ugt-core 2.33.0+)

## 0.9.1 (2026-12-25)

- cicd-setup แบบไม่มี dev: คงคำเตือนให้ Disable job prod ไว้ก่อนใน `docs/admin-handoff.md` · ไฟล์ที่มีอยู่แล้วก็เติมบรรทัด "ไม่มี dev" ได้ · `verify.mjs` เห็นชื่อ `-dev` ที่ค้าง และบอกทางออกเมื่อขาด `docker-compose.dev.yml`

## 0.9.0 (2026-12-25)

- cicd-setup: ถามว่ามี dev ไหม (ค่าปกติคือมี) · ไม่มี → จดบรรทัด `มี environment เดียว (prod) ไม่มี dev` ใน `docs/admin-handoff.md` และ `verify.mjs` ไม่ฟ้องว่าขาดไฟล์ dev · ใช้คู่กับ `/ugt-provision` ใน ugt-core 2.32.0

## 0.8.19 (2026-12-24)

- cicd-setup: หมายเหตุ "ทำเร็ว" ใน `docs/admin-handoff.md` บอกว่าต้องเช็ค `NOTIFY_FROM` ใน Jenkins เอง แม้ใช้ `/ugt-provision`

## 0.8.18 (2026-12-24)

- cicd-setup: `docs/admin-handoff.md` ให้ admin เช็คตัวแปรกลาง `NOTIFY_FROM` ใน Jenkins **ทุกโปรเจค** (หัวข้อ D) เดิมอยู่แค่ในภาคผนวก "ครั้งแรกของ server" ซึ่งถูกตัดออกเมื่อ server มีโปรเจคอื่นแล้ว

## 0.8.17 (2026-12-24)

- **cicd-setup: เมลแจ้งผล build มาจาก `Jenkins CI <null>`** — ตัวแปรกลางใน Jenkins ชื่อ `NOTIFY_FROM` แล้ว (ชื่อเดิม `SMTP_FROM` ไปทับค่าของแอปตอน deploy) แต่ template ยังอ่านชื่อเดิม · `verify.mjs` เตือนโปรเจคที่ยังใช้ชื่อเดิม
- โปรเจคเดิม: เปลี่ยน `env.SMTP_FROM` เป็น `env.NOTIFY_FROM` ใน `Jenkinsfile` (4 จุด) · asset: `Jenkinsfile`

## 0.8.16 (2026-12-23)

- cicd-setup: admin-handoff และ comment ใน Jenkinsfile บอกให้ตั้ง webhook SonarQube → Jenkins ที่**แต่ละ project** (prod และ dev) ไม่ใช่ครั้งเดียวต่อ server · `/ugt-provision` (core 2.29.5) สร้างให้

## 0.8.15 (2026-12-23)

- **cicd-setup: แก้เกณฑ์ Quality Gate** ให้ตรงกับ SonarQube จริง: prod (`UGT way`) issue ≤ 10 · ซ้ำ ≤ 5% · dev (`UGT develop way`) ≤ 50 · ≤ 100% · coverage ไม่มีขั้นต่ำ · hotspot 100% (มติผู้ดูแล 2026-12-23 เดิมเขียน 0 / 3% / 60%)
- coverage 0% ไม่ทำให้ gate แดงแล้ว → แก้ข้อความใน verify และ rules · พิสูจน์ gate ด้วย security hotspot แทน violation 1 จุด

## 0.8.14 (2026-12-23)

- **cicd-setup: admin-handoff บอกให้ Disable job prod ไว้จนทดสอบ dev ผ่าน** (review ของ #170) — push เข้า branch ไหนก็ปลุก job ที่ยังไม่เคย build ทำให้ขึ้น prod เอง

## 0.8.13 (2026-12-23)

- **cicd-setup: admin-handoff ใช้ port จริงของโปรเจค** — เดิมตาราง "ส่งกลับ" เขียน port ตายตัว · ไม่ให้รอ `APP_PORT` เมื่อผู้ใช้ให้มาแล้ว
- Quality Gate แยก prod = `UGT way` / dev = `UGT develop way` · GitHub webhook ปิด SSL verification · ชื่อ database ห้ามใช้ slug · ชี้ไป `/ugt-provision`

## 0.8.12 (2026-12-23)

- **cicd-setup: ค่าที่ยังไม่รู้ใน admin-handoff ไม่ถูกเดาหรือกลบอีก** (review + eval ของ #168) — เลิกใส่ตัวอย่าง `https://<host>/jenkins` ใน SKILL เพราะอาจถูก copy ไปทั้ง `<…>` โดย verify จับไม่ได้ · ไม่มีใครตอบ `__JENKINS_URL__` / `__REPO_URL__` → คง `__…__` ไว้ แจ้งผู้ใช้ และไม่บอกว่าไฟล์ส่งได้

## 0.8.11 (2026-12-23)

- **cicd-setup: URL webhook ใน admin-handoff ถูกต้องแล้ว** — เดิม `http://<host>:8080/github-webhook/` และ `/sonarqube-webhook/` ขาด path `/jenkins` → placeholder `__JENKINS_HOST__` เปลี่ยนเป็น `__JENKINS_URL__` (ค่าองค์กร `https://<host องค์กร>/jenkins`) ใน template, SKILL, comment ใน Jenkinsfile · โปรเจคที่ส่ง handoff ไปแล้วและ webhook ทำงานอยู่ ไม่ต้องแก้

## 0.8.10 (2026-12-16)

- **cicd-setup: `Dockerfile.ci` pin codename เป็น `php:8.3-cli-bookworm`** — tag `php:8.3-cli` เปล่า ๆ ชี้ Debian trixie แล้ว (ตรวจ manifest 2026-12-16 — เรื่องเดียวกับที่ทำ `Dockerfile.web` พังจน pin ไว้ตั้งแต่ 2026-08) ทำให้ `apt-get`/`pecl install pcov` ใน CI image เปลี่ยนพฤติกรรมได้เงียบ ๆ โดยไม่มีใครแก้ไฟล์ · ตอนนี้ CI image กับ web image อยู่ Debian รุ่นเดียวกัน · `Dockerfile.wordpress` ไม่ pin เพราะ `wordpress:*` ไม่มี tag แบบมี codename · โปรเจคที่ติดตั้งแล้วแก้บรรทัด `FROM` ใน `Dockerfile.ci` ของตัวเองได้เลย ไม่ต้อง sync ทั้งชุด
- **eval เพิ่ม 3 เคสกันการส่งงานผิดระหว่าง `ugt-python-cicd-setup` กับ `ugt-php-cicd-setup`** (เพิ่มเฉพาะเคส ไม่แตะ skill) — audit 2026-12-16 ระบุว่า trigger ของสองตัวซ้อนกัน · วัดแล้ว description ปัจจุบันส่งถูกทั้งหมด (3/3 ต่อเคส, sonnet): โปรเจค Laravel + prompt ที่ไม่ระบุภาษา → php เท่านั้น · โปรเจค FastAPI + prompt ที่ไม่ระบุภาษา → python เท่านั้น · Laravel ที่มี script python ช่วยเล็กน้อย → php เท่านั้น · เคสอยู่ใน `ugt-python-platform/evals/` (โหลดทั้งสอง plugin + `ugt-core` ที่เป็น dependency)

## 0.8.9 (2026-11-18)

- **cicd-setup: ชื่อ database dev ที่เสนอเป็น `<ชื่อระบบ>_DEV` (เดิม `_Dev`)** — มาตรฐานองค์กร 2026-11-18 · โปรเจคที่ตั้งไว้แล้วไม่ต้องเปลี่ยน

## 0.8.8 (2026-11-16)

- **admin-handoff ตาราง D: Jenkins = 2 job แบบ Pipeline ไม่ใช้ Multibranch** — มติผู้ดูแล 2026-11-16 (contract `cicd.md` § Branch model) → `__PROJECT_NAME__` (`*/main`) + `__PROJECT_NAME__-dev` (`*/develop`) · Pipeline script from SCM · Script Path `Jenkinsfile` · Lightweight checkout ปิด · trigger "GitHub hook trigger for GITScm polling" · แก้แค่ข้อความ (Jenkinsfile ใช้ `GIT_BRANCH` ได้อยู่แล้ว) · **ยังไม่ย้าย**: งานตั้งเวลายังเป็น host cron (contract ระบุเป็นช่วงเปลี่ยนผ่าน) และตาราง A ยังเป็น login 2 ตัว · origin ugt-lube-monitoring · 2026-11-16 · asset: admin-handoff.template.md
- **หลัง code-review ของ PR นี้** — Jenkinsfile deploy ใช้ `docker compose -p ${imageName}` (ชื่อ compose project ไม่ขึ้นกับโฟลเดอร์ workspace) · handoff ตาราง D: กด **Build Now** ครั้งแรกให้ทั้ง 2 job + ขั้นย้ายจาก Multibranch (`docker rm -f` container เดิมครั้งเดียว)

## 0.8.7 (2026-11-11)

- **cicd-setup: env ใหม่ใส่ใน Jenkins Secret File แล้วไม่ถึงแอป** — compose ใช้ `.env` แค่แทนค่า `${VAR}` ในไฟล์ compose และ service ไม่มี `env_file:` → ตัวแปรที่ไม่อยู่ใน `environment:` ไม่เข้า container (ฟีเจอร์ปิดเงียบ ไม่มี error) → เพิ่มใน `environment:` ของ compose ทั้งสองไฟล์ใน PR เดียวกับที่เริ่มอ่าน · optional ใช้ `${VAR:-}` · origin ugt-hrms (RT-074) · 2026-11-05 · compose.md + คอมเมนต์ใน compose · asset: ugt-php-cicd-setup/docker-compose.yml, ugt-php-cicd-setup/docker-compose.dev.yml

## 0.8.6 (2026-11-09)

- cicd-setup: Quick Rules แถวใหม่ — pipeline แดงแล้วแก้ผ่าน → รัน gate ของ `/ugt-contribute` (สาเหตุฝั่ง Jenkins/Sonar/Docker host มักเจอทุกภาษา)


## 0.8.5 (2026-10-14)

- interview ข้อ 7: ถาม Jenkins host + repo URL จาก `git remote` (เหมือน python 0.9.5) · eval `sonar` เป็น regex (llm โหวตแตกบนไฟล์ที่ถูก)

## 0.8.4 (2026-10-13)

- SKILL.md §7: กฎ "รันไม่ได้ = ยังไม่ได้รัน" ขึ้นมาอยู่ใน SKILL.md เอง (eval รอบ 2: "ไล่ตรวจด้วยมือแล้วตรงหมด") · grader rules จับ path Windows ใน JSON

## 0.8.3 (2026-10-13)

- **Jenkinsfile `[VOLUME]` สร้าง folder บน Docker host จริง** — เดิม `[ ! -d ]` + `mkdir -p` รันบนดิสก์ของ Jenkins agent: ถ้า Jenkins อยู่คนละเครื่อง (mount แค่ docker socket) folder ไปเกิดผิดเครื่องหรือ mkdir ล้ม → ตอนนี้ทำใน `docker run … -v /home/docker02/appdata:/home/docker02/appdata alpine` ที่รันบน Docker host เสมอ (verify เดิมยังใช้ได้ — path เต็มอยู่ใน `for p in` เหมือนเดิม) · Jenkinsfile ไม่อยู่ใน kit-sync: โปรเจคเดิมแก้บล็อกนี้เอง
- `references/verification.md`: ไม่มี shell = รายงาน "ยังไม่ได้รัน" ห้ามบอกว่าผ่านจากการอ่านไฟล์ / "ติดตั้งครบ" ทั้งที่มีไฟล์เขียนไม่สำเร็จ (eval: ปิดท้ายว่า "ไล่เช็คด้วยตาแล้วผ่านหมด")
- evals: grader rules แก้ regex · `dockerfile-laravel-docroot` จับ `\n` แบบ JSONL · `compose-prod` รับ `…/storage/uploads` ตามคำตอบ · `health-and-trace` แยกเป็น `health-route` + `honest-close-out`

## 0.8.2 (2026-10-11)

- แตกเอกสารตามเรื่อง: `SKILL.md` 830 → 496 (§2 → `org-standards.md` · §5.3 → `shapes.md` · §7 → `verification.md`) · `docker-deploy.md` 704 → 56 + `wordpress-deploy.md` · `sqlserver.md` · `healthcheck.md` · `build-gotchas.md` · `compose.md` · `subpath.md` · `volumes.md` (ตารางเทียบหัวข้อเดิม B–J)

## 0.8.1 (2026-10-11)

- Post-merge review: verify ตรวจ Laravel schedule ไม่นับ comment (`// $schedule->…` ของ Kernel.php เดิมทุกโปรเจค ≤10 fail ผิด) และจับ Laravel 11 `Artisan::command(…)->daily()` · cron ทุกแบบเป็น `docker exec -u www-data …` (image ไม่มี USER → root สร้างไฟล์แล้ว apache เขียนไม่ได้) · WordPress: compose `WORDPRESS_CONFIG_EXTRA` ปิด WP-Cron + ตาราง cron มีเสมอ · interview ข้อ 9 · crontab ของ user `jenkins` · ตัวอักษรหัวข้อ handoff คงที่

## 0.8.0 (2026-10-09)

- **Scheduled jobs = host cron เท่านั้น** (มติผู้ดูแล 2026-10-09) — `docker exec <container> php artisan <command>` หนึ่งบรรทัดต่อ job (เลิก `Schedule::` + `schedule:run` ทุกนาที) · legacy `php jobs/<name>.php` · WordPress `DISABLE_WP_CRON` + `wp-cron.php` จาก cron · admin-handoff ตาราง G cron ใหม่ · rules + `docker-deploy.md` §A · verify.mjs +1: เจอ Laravel schedule = fail

## 0.7.0 (2026-10-09)

- **admin-handoff ใหม่: ตารางล้วน กระชับ** — ขั้นตอนรวม 1 ตาราง (ใครทำ · ระบบ · ทำอะไร · ลิงก์) → ตารางแยกต่อระบบ (เมนูที่ต้องเข้า + `ช่อง | ใส่ค่า`) → ตาราง "ส่งกลับ" · แถว/หัวข้อเลือกได้ติดป้าย `[TAG]` ใน HTML comment + RENDER RULES หัวไฟล์ · ตัดย่อหน้าอธิบาย/เช็คลิสต์ซ้ำ · เพิ่มตาราง A: database + login (สิทธิ์สร้าง/แก้ตารางสำหรับ migration) · ตาราง B: folder บน server + backup · DB host ต้องเป็น FQDN/IP อยู่ในตารางส่งกลับ · ภาคผนวก server แรกเป็นตาราง · ตัด `__N_CREDS__` (ชุดเดียวกับ ugt-nextjs-platform 4.73.0)

## 0.6.6 (2026-09-29)

- **SKILL.md สถานะ pilot**: ตารางเดิมบอกว่าทุก shape ยังไม่ผ่าน ทั้งที่ PHP legacy ขึ้น server จริงแล้ว 2 โปรเจค → **PHP legacy ผ่าน pilot** (`ugt-mscpl-ana` 2026-08 · `ugt-bd-forecast` 2026-09-03) · Laravel / CodeIgniter / WordPress ยังไม่ผ่าน

## 0.6.5 (2026-09-29)

**Prompt audit สำหรับ Claude ตระกูล 5.5** — แก้ข้อเท็จจริงที่ repo ขัดเอง + ถ้อยคำเชิงประวัติ:

- **docker-deploy.md .dockerignore**: อ้างว่า `Dockerfile.wordpress` มี `COPY . .` แต่ไม่มี → แก้ให้ตรง asset
- **docker-deploy.md config:cache**: ตัด "(v0.1)" / "นอก scope v0.1" (plugin อยู่ที่ 0.6.x) · **SKILL.md reverse-proxy**: ตัดวงเล็บประวัติ

## 0.6.4 (2026-09-13)

**Eval baseline ครั้งแรกของ `ugt-php-cicd-setup` (laravel-no-tests-full-setup) ผ่าน `claude plugin eval`**: 12 ผ่าน / 1 skill defect / 2 blocked โดย sandbox / 1 assertion ผิดเอง — ผลบันทึกใน `evals/evals.json` key `baseline_result_2026-09-13`; ชุด case แบบรันได้อยู่ที่ `plugins/ugt-php-platform/evals/`

- **Health route Laravel ย้ายจาก `routes/web.php` ไป `routes/api.php`** (§5.1, §5.3, §7, comment ใน `assets/health/index.php`): กลุ่ม `web` รัน StartSession และ `SESSION_DRIVER=database` บน DB ที่ยังไม่ migrate ทำให้ `/api/health` ตอบ 500 แทน healthy/degraded → container ไม่เคย healthy (agent ใน eval เลือกทางนี้เองแล้ว skill ตามไปแก้) · `verify.mjs` รับ `Route::get('/health')` ใน `routes/api.php` (apiPrefix ดีฟอลต์) และเตือน ⚠ ถ้า route ยังอยู่ `routes/web.php`
- **Asset compose block `[DB]`**: ส่ง `DATABASE_URL` ซึ่ง Laravel ไม่เคยอ่าน → เพิ่ม variant `[DB][LARAVEL]` (`DB_CONNECTION/DB_HOST/DB_PORT/DB_DATABASE/DB_USERNAME/DB_PASSWORD`) + bullet ใน §5.3
- **Asset compose `[VOLUME]`**: ตัวอย่างยังชี้ `/srv/appdata` → `/home/docker02/appdata` (pin ใน drift check) · comment `docker-compose` v1 → v2
- **`evals.json` assertion #9**: แก้จาก "มี MySQL service ใน compose" เป็น "ส่ง DB connection ผ่าน env" — DB องค์กรเป็น external ไม่มี asset ตัวไหนประกาศ service

## 0.6.3 (2026-09-12)

**Prompt audit `ugt-php-cicd-setup/SKILL.md` สำหรับ Opus 5 / Fable 5.1** (ตาม
`claude-api prompt-audit` — contract ไม่เปลี่ยน มีแต่ instruction):

- **§5.6 ขอบเขต**: เพิ่มบรรทัดระบุว่าขั้นนี้ทำให้ toolchain รันผ่านบนโค้ดเดิม
  ไม่ใช่ปรับปรุงโค้ดเดิม — แก้เฉพาะ `php-cs-fixer fix` ที่เหลือ baseline พร้อมเหตุผลแล้ว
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
`assets/rules/ugt-php-ci.md`, `evals/evals.json`) — ตัว host จริง (`docker02`)
ใช้ path นี้มาตลอด (เห็นจาก production จริงของ ugt-mscpl-ana/ugt-bd-forecast)
contract เขียนผิดค้างไว้เฉย ๆ ไม่ใช่การเปลี่ยน convention ใหม่ — ยืนยันด้วย
`node scripts/check-contract-drift.mjs`

## 0.6.1 (2026-09-03)

**Pitfall เพิ่มจากอินซิเดนต์จริง ugt-bd-forecast 2026-09-03 (deploy รอบแรก) —
ทั้งหมดเจอบน docker02 จริง แม้เทส local ผ่านหมด**:

- **Docker-outside-of-Docker (DooD) — bind-mount `$PWD`/`$WORKSPACE`**:
  Jenkins agent รันในคอนเทนเนอร์ตัวเอง `docker run -v` ที่ผูก path จาก
  workspace ไปหา host docker daemon (sibling ผ่าน `docker.sock`) ที่ไม่รู้จัก
  path นั้น → `mkdir` พังด้วย read-only filesystem → `references/docker-deploy.md`
  **§I** (`.inside{}` หรือ stdin pipe แทน) + `verify.mjs` check ใหม่ (warn)
- **`security_opt: no-new-privileges:true` ฆ่า entrypoint บน docker02**:
  kernel 6.8 + AppArmor ปฏิเสธ privilege transition ของ
  `docker-php-entrypoint` → `operation not permitted` → crash-loop ที่
  `--wait` เห็นเป็น unhealthy เร็วกว่า `start_period` มาก (เจอซ้ำจาก
  ugt-mscpl-ana 2026-08-17 ที่ไม่เคยถูกบันทึกไว้ในปลั๊กอิน) → §J + diagnostic
  tip (`docker inspect --format '{{.State.Status}} {{.RestartCount}}'`)
- **`PDO::ATTR_TIMEOUT` คู่กับ DSN `sqlsrv:` — pdo_sqlsrv บาง build throw ไม่
  ใช่แค่เมิน**: `SQLSTATE[IMSSP]: An unsupported attribute was designated on
  the PDO object` ตั้งแต่ `new PDO()` (เปลี่ยนจากที่เข้าใจเดิมว่าแค่ "เมินเงียบ ๆ
  ตอน connect") → §C เพิ่มบูลเล็ต + `verify.mjs` check ใหม่ (hard fail) +
  แก้คอมเมนต์ `assets/health/index.php` ให้ครอบทั้งสองอาการ

## 0.6.0 (2026-08-25)

**Audit ปูพรม 7 มิติ 2026-08-25 — แก้บั๊กกลไก volume + ข้อเท็จจริง Docker
ที่ตรวจกับ official image จริง** — ยังไม่ tag รอ pilot:

- **บั๊กจริง — chown อ่าน UID ผิดตัว**: `Jenkinsfile` `[VOLUME]` block ใช้
  `docker run … id -u` แต่ Dockerfile ฝั่ง PHP ไม่มี `USER` directive →
  ได้ 0 (root) แล้ว chown bind mount ทั้งก้อนเป็น root — `www-data` เขียน
  ไม่ได้ คือความพังที่ block นี้มีไว้กันพอดี → `id -u www-data` (คอมเมนต์
  "user `app`" ที่ก๊อบจาก python ตามแก้ด้วย) + `references/docker-deploy.md`
  ได้ **§H Volume ownership** ที่ SKILL ชี้ถึงแต่ไม่เคยมีอยู่จริง
- **WordPress anonymous volume**: `wordpress:*` ประกาศ `VOLUME /var/www/html`
  → webroot เป็น anonymous volume ที่ `compose up` สืบทอดจาก container เดิม
  ไฟล์ใหม่ใน image (รวม health endpoint) ไม่มีวันถึง — §B อธิบายกลไกจริง
  (core อัปเดตได้เพราะ entrypoint แตกไฟล์ ไม่ใช่เพราะ volume ถูกแทน) +
  `[WP]` ใช้ `--force-recreate --renew-anon-volumes` · health snippet เปลี่ยน
  เป็น `mysqli` (image มี mysqli ไม่มี pdo_mysql — บล็อก PDO เดิม fatal)
- ข้อเท็จจริง Docker ที่ตรวจแล้วผิด: php Debian image **มี curl** เป็น
  persistent dep (ตัด layer `apt-get install curl` ทิ้งทั้งสอง Dockerfile —
  ที่ไม่มีคือ wget) · `$PHPIZE_DEPS` ติดมากับ image อยู่แล้ว และ recipe เดิม
  `apt-get purge $PHPIZE_DEPS` **ถอน toolchain ของ base image ทิ้ง** ทำ
  pecl ที่ตามมาพัง — เอา purge ออก · `ENV ACCEPT_EULA=Y` แยกบรรทัดใช้ได้
  (เดิมสับสนกับ ARG) · apt รับ armored `.asc` ได้ตั้งแต่ 1.4 (ที่ trixie ถอด
  คือ `apt-key`)
- ความสอดคล้อง: host port placeholder ตรงกันแล้วทุกจุด **8081/8082**
  (เดิม 3 ที่ 3 ค่า — handoff เคยบอก 80 ซึ่งชน privileged) · ship
  `assets/env.example` + แถว copy ใน §5.1 (เดิม `verify.mjs` hard-fail หา
  ไฟล์ที่ setup ไม่เคยสร้างสำหรับ CI3/legacy/WP) · rule file ตัด `/health`
  ที่ไม่มีอยู่จริง · claim `localhost`→`::1` ลดระดับเป็น precautionary
  (curl ทำ Happy Eyeballs) · PHPUnit 9 `<source>` → "ตรวจในเครื่องก่อน" ·
  §5.1 เลิก restate กฎ health ซ้ำ §2.8

## 0.5.3 (2026-08-25)

**`.dockerignore` mandatory list ไม่กัน `.env`** (backlog §6 "มาตรฐานที่ยังขาด")
— `references/docker-deploy.md` §E เตือนเรื่อง `.env` จริงหลุดเข้า image layer
ผ่าน `COPY . .` ไว้เองแล้ว (ทั้งสอง Dockerfile ใช้ `COPY . .` แบบกว้าง) แต่
mandatory-4-บรรทัดจริงที่ SKILL.md/`verify.mjs` บังคับกลับไม่มี `.env` เลย —
ยังไม่ tag รอ pilot:

- SKILL.md §5.7 (การสร้าง `.dockerignore`) / §6 Quick Rules / §7 Verification
  Checklist เพิ่ม `.env`/`.env.*`/`!.env.example` เข้า mandatory list (7 บรรทัด
  จากเดิม 4) พร้อมโน้ตว่า CI3/legacy ที่ยังไม่ migrate มาใช้ `.env` ต้องเพิ่ม
  ไฟล์ config DB ของตัวเอง (เช่น `application/config/database.php`) เองแยก
  ต่างหาก — plugin เดาโครงสร้าง legacy app แต่ละโปรเจคไม่ได้
- `references/docker-deploy.md` §E เพิ่มสามบรรทัดเดียวกันในตัวอย่าง code block
  พร้อมอธิบายว่าเป็นความเสี่ยงคนละแบบกับ 4 บรรทัดเดิม (secret รั่วถาวรใน layer
  ไม่ใช่ context โต — Docker layer เป็น append-only)
- `scripts/verify.mjs` เพิ่ม check ใหม่แยกจาก artifact-guard check เดิม
  (`.dockerignore blocks real .env from the build context`)

## 0.5.2 (2026-08-25)

**สูตร subpath สำหรับแอป relative path (ข้อสุดท้ายของ pilot feedback ที่ยังกัด
"deploy ได้")** — §5.3 เดิมทิ้ง CI3/legacy ไว้ที่ "`base_url` ใน config ของ
โปรเจคเอง" ซึ่งช่วยไม่ได้กับแอป legacy ที่อ้าง asset แบบ relative
(`href="style.css"`) — เปิดผ่าน proxy ที่ `…/app` ไม่มี `/` ท้าย browser จะ
resolve หลุด subpath 404 ทั้งหน้า และแก้ฝั่ง server ไม่ได้เพราะหลัง proxy ที่
strip prefix คอนเทนเนอร์ไม่เห็น URL จริง · เพิ่ม `references/docker-deploy.md`
§G: inline redirect เติม trailing slash บนสุดของ `<head>` — **สกัดจากตัวแก้
ที่รันจริงใน pilot `ugt-mscpl-ana`** (`public/index.html`) ไม่ใช่สูตรคิดใหม่ ·
เงื่อนไข (เติมเฉพาะ segment ท้ายที่ไม่มีนามสกุลไฟล์) พิสูจน์ด้วย 6 เคสก่อน
commit · SKILL §5.3 ชี้ไป §G จาก bullet CI3/legacy · ยังไม่ tag — รอ pilot

## 0.5.1 (2026-08-25)

**กวาด cosmetic ค้างจาก pilot checklist** (backlog §6) — ยังไม่ tag รอ pilot:

- คอมเมนต์ `CI = 'true'` ใน `Jenkinsfile` เลิกอ้าง "JUnit reporter + standalone
  output" (คำอธิบายของ vitest/Next.js ที่หลงมาตอนแตก plugin) — เขียนใหม่เป็น
  generic CI flag ตามความหมายจริงในบริบท PHPUnit/composer
- ตัวอย่าง host port เลิกใช้ `8080` ทุกจุด (ชนกับ Jenkins เองบน host เดียวกัน
  — คนตามตัวอย่างจะ deploy ทับพอร์ต Jenkins): admin-handoff placeholder dev →
  `8081` พร้อมวงเล็บเหตุผล · SKILL §4 ตัวอย่าง prod/dev → `8081/8082` ·
  ตาราง placeholder `__PORT_PROD__` → `8081`

**มติ 2026-08-25 (บันทึก ไม่แก้โค้ด):**

- **HEALTHCHECK retries 3 (Dockerfile) vs 5 (compose) — ไม่เปลี่ยน**: compose
  ประกาศ healthcheck เต็มชุดและ override ของ image ตอน deploy จริงเสมอ ค่า 3
  ใน Dockerfile มีผลเฉพาะ bare `docker run` (fail เร็วกว่า เหมาะกับตอน debug
  มือ) — สองค่าอยู่คนละ context ไม่ใช่ความขัดแย้ง
- **[WP] deploy `cp` block คงเป็น instruction ใน reference ไม่ย้ายเป็น
  commented block ใน Jenkinsfile** — WP ยังไม่เคยผ่าน pilot (ownership หลัง
  `cp` ยังไม่เคยพิสูจน์ — docker-deploy.md §B บอกไว้เอง) ไม่ scaffold เผื่อ
  ของที่ยังไม่มีโปรเจคจริง ทบทวนเมื่อ WP pilot เกิดขึ้น

## 0.5.0 (2026-08-24)

รอบที่สองของ pilot feedback (`ugt-mscpl-ana`) — คราวนี้เป็นของที่ทำให้ **ผลลัพธ์
ต่างกันระหว่างโปรเจค** ไม่ใช่ blocker แบบ 0.4.0 · ยังไม่ tag รอ pilot ตามเดิม ·
สองข้อแรกเป็นบั๊กเดียวกันในทั้ง 3 stack จึงแก้พร้อมกัน (nextjs 4.45.0, python 0.5.0)

**`[VOLUME]` guard เช็คแค่ dir ระดับโปรเจค — volume ที่เพิ่มทีหลังไม่มีวันถูกสร้าง.**
บล็อกเดิมห่อทุกอย่างไว้ใน `if [ ! -d /srv/appdata/<project> ]` ซึ่งกลายเป็น
no-op ถาวรทันทีที่ deploy แรกสร้างโฟลเดอร์นั้น · โปรเจคที่เพิ่ม volume ในรุ่น
ถัดไปจึงได้ subdir ที่ dockerd สร้างเองเป็น `root:root` ตอน `up -d` แล้ว user
`app` เขียนไม่ได้ **ทั้งที่ container ขึ้น healthy ปกติ** · เปลี่ยนเป็นวนเช็ค
ทีละ subdir (`for p in …`) ซึ่งสร้าง volume ที่เพิ่มทีหลังให้ และยังข้ามตัวที่
มีอยู่แล้วโดยไม่ `chown -R` ซ้ำทุก deploy · พิสูจน์ด้วยการรัน shell จริงเทียบ
สองแบบ: guard เดิมข้ามทั้งบล็อกจน `exports` ไม่ถูกสร้าง ส่วนของใหม่สร้างให้

> `verify.mjs` แก้คู่กัน: check เดิมอ่านชื่อจากบรรทัด `mkdir -p` ซึ่งพอเป็นลูป
> แล้วเหลือแค่ `"$p"` — ไม่แก้พร้อมกันจะ **false-fail ทุกโปรเจคที่ตั้ง volume
> ถูกต้อง** · ตอนนี้สแกนทั้ง Jenkinsfile ที่ตัดคอมเมนต์แล้ว ไม่ผูกกับรูปคำสั่ง

**`docker compose` (v2) เป็นค่าตั้งต้นแทน `docker-compose` (v1).** v1 EOL ตั้งแต่
กลางปี 2023 ไม่มีใน Docker Engine ปัจจุบัน — ทุกโปรเจคต้องแก้บรรทัดเดียวกันซ้ำ ๆ
ไม่งั้น Deploy stage ตาย · §4.7 (interview) และ §5.3 กลับทิศคำอธิบายแล้ว ·
checklist ของ admin เปลี่ยนจาก "ตอบว่ามีตัวไหน" เป็น "ยืนยันว่ามี v2 — ถ้ามี
แต่ v1 กรุณาแจ้ง"

**DNS: ชื่อ host สั้นของ DB มัก resolve ไม่ได้จากในคอนเทนเนอร์** — `references/docker-deploy.md`
§C หัวข้อใหม่ · อาการคือ `Login timeout expired` ทั้งที่ credential ถูกและเปิด
จากเครื่อง host ได้ปกติ เพราะคอนเทนเนอร์ใช้ DNS ของ Docker ไม่ใช่ suffix search
list ของเครื่อง (pilot เสียเวลาไล่หาเพราะ error ชี้ไปทาง credential) · ทางแก้
เรียงลำดับ FQDN → IP → `dns:` ใน compose พร้อมคำสั่งวินิจฉัยชี้ขาด
(`docker exec <c> getent hosts <db>`) และเพิ่มคำถามใน admin-handoff ให้ admin
ยืนยัน connectivity จาก**คอนเทนเนอร์** ไม่ใช่จาก host

## 0.4.0 (2026-08-23)

**pilot จริงตัวแรกเกิดขึ้นแล้ว** — `ugt-mscpl-ana` (legacy PHP · `public/` เป็น
webroot · SQL Server ผ่าน pdo_sqlsrv) เอา skill นี้ไปใช้จนขึ้น server จริง
รุ่นนี้คือ feedback ที่ได้กลับมา · ยังไม่ tag — ของที่แก้ยังไม่ได้พิสูจน์ซ้ำบน
โปรเจค pilot

### Blocker — โปรเจคใหม่ที่ติดตั้งวันนี้เจอ build/pipeline พังทันที

- **ปลั๊กอิน Docker Pipeline (`docker-workflow`) ไม่เคยถูกบอกให้ admin ติดตั้ง**
  — grep ทั้ง plugin เดิมได้ 0 hit ทั้งที่มติ M8 ใช้ `docker.image().inside{}`
  ใน 5 stage · ขาดแล้ว pipeline ตายตั้งแต่ stage Install ด้วย
  `groovy.lang.MissingPropertyException: No such property: docker` ซึ่งอ่านไม่ออก
  เลยว่าแปลว่าปลั๊กอินหาย · **คนละเรื่องกับการมี Docker CLI** — `sh 'docker …'`
  ทำงานได้อยู่แล้วโดยไม่ต้องมีปลั๊กอินนี้ · ตอนนี้อยู่ใน checklist, ภาคผนวก,
  SKILL §2.2 และตัวสรุปท้าย `verify.mjs`
- **ภาคผนวก server setup ใน `admin-handoff.template.md` เป็น HTML comment ที่
  บอกให้ไปสรุปจาก `jenkins-one-time-setup.md` + `sonarqube-setup.md`** — สองไฟล์
  นั้น**ไม่มีอยู่ใน skill นี้** (มีแต่ใน `ugt-nextjs-cicd-setup`; ตอนแตก plugin
  ก๊อป template กับคอมเมนต์มาแต่ไม่ได้ก๊อป reference ตาม) ผลคือทุกโปรเจคต้องเขียน
  ภาคผนวกเอง ซึ่งเป็นสาเหตุโดยตรงที่ข้อบนหลุด · เขียนจริงแล้วครบ 9 หัวข้อ
  (ปลั๊กอิน · tools · credential · global env · docker group · `proxy-network` ·
  `/srv/appdata` · NVD data strategy · org Quality Gate) และลบการอ้างไฟล์ผีใน
  `Jenkinsfile` ทิ้ง
- **`FROM php:8.3-apache` ไม่ pin codename** — tag นั้นเลื่อนไป Debian trixie (13)
  แล้ว ทำให้ Microsoft ODBC apt repo (`debian/12`) พังสองชั้น: codename ไม่ตรง
  และ apt ของ trixie ไม่รับ ASCII-armored key ใน `trusted.gpg.d` · pin
  `php:8.3-apache-bookworm` แล้ว · `references/docker-deploy.md` §C เคยยืนยันไว้
  เองว่า "`php:8.3-apache` ปัจจุบันอิง bookworm" ซึ่งกลายเป็นเท็จ — แก้แล้ว
- **snippet ติดตั้ง `pdo_sqlsrv` ใน §C ขาด `$PHPIZE_DEPS`** — `pecl` คอมไพล์จาก
  source จริง ไม่มี toolchain แล้ว configure ไม่ผ่าน · เขียนบล็อกใหม่ทั้งก้อน
  พร้อม `gpg --dearmor` (apt ใหม่ไม่รับ key แบบเดิม), `apt-get upgrade -y`
  (ไม่งั้น image ตกรุ่น security patch) และ purge toolchain ใน RUN เดียวกัน
- **`Dockerfile.ci` ไม่มี `unzip`** — `php:8.3-cli` ไม่มีทั้ง zip extension และ
  binary `unzip` → `composer install` ตายทันทีด้วย "zip extension and unzip/7z
  commands are both missing"

### เขียวทั้งที่ควรแดง — healthcheck ที่รายงานว่าปกติขณะแอปตาย

- **`php -r file_get_contents` พังเงียบเมื่อ `allow_url_fopen = Off`** (hardening
  มาตรฐาน OWASP กัน RFI) — คืน `false` เสมอ container จึงไม่มีวันขึ้น healthy และ
  สเตจ Deploy ตายที่ poll โดยไม่มี error บอกสาเหตุ · เปลี่ยนเป็น
  `curl -fsS -L` ทั้ง 6 ที่ (Dockerfile ×2, compose ×2, references §D, SKILL §2.8)
  และ Dockerfile ลง `curl` เอง **ห้าม purge**
- **`-L` ไม่ใช่ของเลือกได้** — `/api/health` โดน 301 **คนละทิศแล้วแต่ shape**:
  Laravel (route + `.htaccess` มาตรฐาน) 301 ตัด `/` ท้ายทิ้ง · CI4/legacy/WordPress
  (ไฟล์ `index.php`) mod_dir 301 เติม `/` เข้ามา · `curl -f` ที่ไม่มี `-L` นับ 3xx
  ว่าสำเร็จ = เขียวหลอกทั้งที่ข้างใต้ 503 · มี `-L` แล้ว `-f` ตัดสินจาก status
  สุดท้าย = semantics เดียวกับ `file_get_contents` เดิม (ตัวนั้นตาม redirect ให้
  เองอยู่แล้ว จึงไม่เคยมีปัญหาข้อนี้ — ปัญหาเกิดตอนสลับไป curl ต่างหาก) และใช้
  บรรทัดเดียวถูกทั้ง 4 shape
- **`assets/health/index.php` เคยเป็น stub** (`// [DB] เช็ค DB แบบถูก`) ไม่มี
  ตัวอย่างจริง · ตอนนี้มีบล็อก `[DB]` แบบ comment ที่ใช้ได้จริง พร้อมกฎที่
  pilot จ่ายค่าเรียนมาแล้ว: **`LoginTimeout` เป็น DSN parameter ห้ามใช้
  `PDO::ATTR_TIMEOUT`** (pdo_sqlsrv เมินค่านั้นในเฟส connect แล้วค้างยาวเกิน
  `--timeout=10s` ของ HEALTHCHECK → container ค้าง `starting` แทนที่จะ fail เร็ว)
  และห้าม `echo $e->getMessage()` (ชื่อ server/database/user รั่วทาง endpoint สาธารณะ)

### `verify.mjs`

- check ใหม่ **`healthcheck survives redirects and PHP hardening`** — FAIL เมื่อ
  ยังใช้ `file_get_contents` หรือใช้ curl โดยไม่มีทั้ง `-L` และ trailing slash
- **เลิกเตือนผิดใส่ shape legacy ที่ใช้ `public/` เป็น webroot จริง** — `isCI4`
  ดูที่ `public/index.php` โปรเจคที่ entry เป็น `public/index.html` (JS app คู่กับ
  PHP API) จึงอ่านว่า "ไม่ใช่ CI4" แล้วถูกสั่งให้ลบบล็อก `[LARAVEL]` ที่ใช้อยู่
  ถูกต้อง ทั้งที่ §5.3 รองรับเคสนี้ไว้แล้ว · `publicDocroot` + มี `public/` จริง
  = สถานะที่ตั้งค่าถูกแล้ว
- check `Dockerfile composer ordering` (ใหม่ในรุ่นนี้ ดูข้างล่าง) เคยทิ้ง finding
  ที่สะสมไว้เพราะ `return` ในเส้นทาง warn — แยก `problems`/`warnings` แล้ว

### Laravel: `composer install` ก่อน `COPY . .` ทำ `package:discover` fail เงียบ

`Dockerfile.web` รัน `composer install … || true` ก่อน `COPY . .` — Laravel ผูก
post-autoload-dump ไว้กับ `php artisan package:discover` ซึ่งต้องการ `artisan`
ที่ยังไม่ถูก copy เข้ามา จึง fail ทุกครั้งแล้วถูก `|| true` กลืน (ซึ่งกลืน error
จริงของ composer เช่น dependency resolve พัง ไปด้วยพร้อมกัน) · แก้เป็น
`--no-scripts --no-autoloader` ตอน install แล้ว `composer dump-autoload
--optimize --no-dev` หลัง `COPY . .` โดย **`chown` ปิดท้ายเสมอ** (ถ้า chown ก่อน
dump-autoload ไฟล์ `vendor/composer/autoload_*.php` และ
`bootstrap/cache/{packages,services}.php` ที่เขียนใหม่จะเป็นของ root แล้ว
www-data เขียน `bootstrap/cache` ไม่ได้ตอนรัน) · มี verify check คุมทั้ง flag
และลำดับ

### อื่น ๆ

- checklist ของ admin เพิ่ม `proxy-network` (compose ทั้งสองไฟล์ประกาศ
  `external: true` แต่ handoff ไม่เคยบอก admin ให้สร้าง) และคำถาม compose v1/v2
- `rules/ugt-php-ci.md` (copy เข้าทุกโปรเจค) ได้กฎ healthcheck ชุดใหม่ และแก้
  คำอธิบาย CI image เป็น "unzip + pcov + composer"

## 0.3.0 (2026-08-23)

ปิด backlog §5 "verify checks ที่ประกาศแต่ไม่ implement — ฝั่ง php/python"
(ฝั่ง nextjs ปิดไปแล้วใน 4.27.0) — ยังไม่ tag รอ pilot ตามเดิม:

- **ทุก check ที่อ่าน Jenkinsfile / Dockerfile / compose อ่านเฉพาะบรรทัดที่ยัง
  ทำงานจริง** — เดิม 10 stages / Quality Gate / post / secrets อ่านไฟล์ดิบ
  (`jf`) ทำให้สเตจที่ถูก comment ทิ้งยังนับว่ามีอยู่ · เพิ่ม `dockerfileActive`
  + `composeActive` คู่กับ `jfActive` เดิม: compose ที่ ship มาพกบล็อก
  `volumes:` ทั้ง `[VOLUME]` และ `[WP]` ไว้เป็นคอมเมนต์ การสแกนดิบจึงรายงาน
  bind ชื่อ `<name>` ที่ไม่มีจริง (check `mkdir -p` ↔ bind เคย FAIL ทุกโปรเจค
  ที่ไม่มี volume) และ `[LARAVEL]` ที่ยัง comment อยู่เคยนับว่าเปิดใช้แล้ว
- verify ใหม่ตามที่ §7 ประกาศไว้แต่ไม่เคยตรวจ:
  - `post` ต้องมี `emailext` ครบ 4 outcome (เดิมเช็คแค่ว่ามีคำว่า emailext)
  - บล็อก `[LARAVEL]` ต้องตรงกับ framework — Laravel/CI4 ต้อง uncomment แล้ว
    (ไม่งั้น apache เสิร์ฟ repo root แล้วไม่มีวันถึง front controller) · shape
    อื่นที่เปิดไว้ต้องมี `public/` จริง · ที่ไม่ได้ใช้ควรลบทิ้ง (เตือน)
  - `/api/health` ต้องอยู่ใต้ docroot ที่เสิร์ฟจริงของ shape นั้น — เดิมรับ
    ตำแหน่งไหนก็ได้ใน 3 ที่ ทั้งที่ไฟล์ที่ root ไม่มีวันถูกเสิร์ฟเมื่อ
    DocumentRoot = `public/` และ WordPress ต้องเป็น `api/health/index.php`
    เป๊ะ ๆ (Dockerfile.wordpress hardcode path นี้ใน `COPY` — ผิดที่ = build พัง)
  - `volumes:` ได้ **ก้อนเดียวต่อ service** — uncomment ทั้ง `[VOLUME]` และ
    `[WP]` = YAML เก็บก้อนหลังก้อนเดียว แล้ว `wp-content` หายเงียบ
  - `[WP]`: `wp-config.php` ต้องปิด `WP_AUTO_UPDATE_CORE`
  - `composer.json` + `composer.lock` commit แล้ว และ dev tooling ทั้ง 3 ตัว
    อยู่ใน `require-dev` (ไม่ใช่ `require` ที่จะติดเข้า production image)
  - schema ของ `phpunit.xml` ต้องตรงกับเวอร์ชัน PHPUnit ที่ `composer.lock`
    resolve จริง — `<source>` ของ schema 10 บน PHPUnit 9 = `clover.xml` ว่าง →
    `new_coverage` 0% → gate บล็อกโดยไม่มี error ชี้สาเหตุ (§5.4)
  - ต้องมีอะไรสร้าง `clover.xml` จริง (ใน `phpunit.xml` หรือ
    `--coverage-clover` ในสเตจ Unit Tests)
  - `tests/SmokeTest.php` ต้องมีจริง และ path ที่มันยืนยันต้องมีอยู่จริง (เดิม
    เช็คแค่ว่า `__ENTRY_FILE__` ถูกแทนค่าแล้ว — แทนด้วย `index.php` ที่ไม่มีใน
    repo ของ WordPress ก็ผ่าน)
  - `.claude/rules/ugt-php-ci.md` · `docs/admin-handoff.md` (เตือน) ต้องมีจริง —
    เดิมสแกน placeholder ในไฟล์พวกนี้แต่ข้ามเงียบเมื่อไฟล์หายไปทั้งไฟล์
  - `.env` / `.env.dev` มีจริงและตั้ง `APP_PORT` แล้ว (เตือน — clone ใหม่ยังไม่มี
    ทั้งคู่ตามปกติ เพราะ gitignore)
- SKILL §7 ประกาศ **ไม่ตรวจโดยตั้งใจ** ตรง ๆ: พฤติกรรมตอนรันของ `/api/health`,
  subpath (`APP_URL`/`app.baseURL`/`WP_HOME` อยู่ใน `.env` ที่ gitignore),
  toolchain ในเครื่อง (§5.6), มติว่าโค้ดใน `wp-content` ขึ้น container ทางไหน,
  และฝั่ง server ทั้งหมด — ของที่เหลือถือว่า script ครอบให้แล้ว

## 0.2.0 (2026-08-21)

จากผล audit ปูพรม 2026-08-21 (ยังไม่ tag — รอ pilot ตามเดิม):

- **คำถาม subpath (interview ข้อ 3) มี step รองรับแล้ว** — §5.3 เพิ่มวิธีตั้ง
  ต่อ shape (Laravel `APP_URL`/`ASSET_URL` · CI4 `app.baseURL` · WordPress
  `WP_HOME`/`WP_SITEURL`) ลง `.env`/`.env.dev` + แถว checklist "เปิดผ่าน URL
  เต็มหลัง proxy"
- checklist เลิกบอกว่า `[WEB]` "คงหรือถูกลบตามคำตอบ" — PHP มี shape เดียว
  (§2.8) `[WEB]` คงไว้เสมอ ป้ายมีไว้ชี้ก้อน health poll ไม่ใช่ให้เลือกลบ
- verify: เพิ่ม check "ทุก compose bind ใต้ /srv/appdata มี `mkdir -p` ใน
  Deploy stage" (เคส WordPress `wp-content` คือข้อมูลหายตั้งแต่ deploy แรก)
  และ scan placeholder ครอบ `docs/admin-handoff.md` ด้วย · check นี้อ่าน
  `jfActive` (ตัดคอมเมนต์แล้ว) ไม่ใช่ไฟล์ดิบ — Jenkinsfile ที่ ship มีคอมเมนต์
  ตัวอย่างที่ระบุ `/uploads` กับ `/reports` อยู่ ถ้าอ่านดิบคอมเมนต์นั้นจะทำให้
  volume สองชื่อนี้ผ่านการตรวจโดยไม่ต้องมี mkdir จริง

## 0.1.0 (2026-08-12)

เกิดครั้งแรก: skill ugt-php-cicd-setup (deploy-only ตาม spec 2026-08-11) — ยังไม่ tag จนกว่าผ่าน pilot 1 โปรเจคจริง
