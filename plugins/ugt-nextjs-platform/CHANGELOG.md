# Changelog — ugt-nextjs-platform

## 4.118.0 (2026-12-30)

- system-test โหมด live ที่เดินครบ checklist จดผลแยก 3 หมวด (login, ข้อมูลและ flow หลัก, mail และไฟล์แนบ) ลง `docs/project-context/deploy-status.json` ให้ `/ugt-map` ติ๊กขั้นทดสอบเอง (ต้องใช้ ugt-core 2.34.0+)

## 4.117.1 (2026-12-29)

- **pitfalls: เติม 2 อาการกลับเข้า description** — "แก้โค้ดแล้วหน้าไม่เปลี่ยน" และ "เปลี่ยนรูปแล้วยังเห็นรูปเก่า" หลุดไปตอนย่อคำอธิบาย ทำให้ Claude ไปเรียก skill debug ทั่วไปแทน · eval 30 ข้อ × 3: 75 → 87 จาก 90

## 4.117.0 (2026-12-29)

- **pitfalls: แนวทาง cache** (`references/server-cache.md`) — หน้าช้าให้วัดก่อน แล้วไล่ทีละขั้น: แก้ query → `staleTime` → `unstable_cache` → ตารางสรุป → Redis · Redis ไม่ใช่มาตรฐาน ต้องมีมติของโปรเจค
- ห้าม cache ข้อมูลรายคนหรือตามสิทธิ์แบบใช้ร่วมกัน · `Date` ที่ออกจาก cache เป็นข้อความตั้งแต่ครั้งที่สอง · หลังบันทึกใช้ `updateTag` (`revalidateTag(…, 'max')` ยังคืนค่าเก่าอีกครั้ง) — ลองจริงบน Next.js 16.5.3

## 4.116.0 (2026-12-29)

- **cicd-setup: Node 22 → Node 26 LTS** ทั้ง Dockerfile (`node:26-alpine`) และ Jenkinsfile (`NodeJS-26`) — Node 22 หมดอายุ 2027-04-30, Node 26 ถึง 2029-04-30
- ⚠ **ก่อนใช้:** admin เพิ่ม tool ชื่อ `NodeJS-26` (26.x) ใน Manage Jenkins → Tools ก่อน ไม่งั้น build หยุดตั้งแต่ก่อน Checkout · คง `NodeJS-22` ไว้ให้โปรเจคเก่า
- โปรเจคเดิม: ไม่ต้องรีบเปลี่ยน · ตอนเปลี่ยนให้แก้ `FROM` ทั้ง 3 บรรทัดใน `Dockerfile` กับชื่อ tool ใน `Jenkinsfile` ใน PR เดียวกัน แล้วลองบน dev ก่อน

## 4.115.2 (2026-12-25)

- rule CI: แก้ `.env` / `.env.dev` แล้วให้ใช้ `/ugt-provision` อัปเดต credential แทนการบอกให้อัปโหลดเองใน Jenkins (ต้องใช้ ugt-core 2.33.0+)

## 4.115.1 (2026-12-25)

- cicd-setup แบบไม่มี dev: คงคำเตือนให้ Disable job prod ไว้ก่อนใน `docs/admin-handoff.md` · ไฟล์ที่มีอยู่แล้วก็เติมบรรทัด "ไม่มี dev" ได้ · `verify.mjs` เห็นชื่อ `-dev` ที่ค้าง และบอกทางออกเมื่อขาด `docker-compose.dev.yml`

## 4.115.0 (2026-12-25)

- cicd-setup: ถามว่ามี dev ไหม (ค่าปกติคือมี) · ไม่มี → จดบรรทัด `มี environment เดียว (prod) ไม่มี dev` ใน `docs/admin-handoff.md` และ `verify.mjs` ไม่ฟ้องว่าขาดไฟล์ dev · ใช้คู่กับ `/ugt-provision` ใน ugt-core 2.32.0

## 4.114.0 (2026-12-24)

- **CLAUDE-block มีหัวข้อ § Batch** — ลิสต์ปัญหาและถามให้ครบทีเดียว · แต่ละข้อแก้ + test + commit ในเครื่อง · ผู้ใช้สั่งปิดชุดแล้วจึง review ทั้ง diff, push และเปิด PR อย่างละครั้ง · งานเสี่ยง (migration, สิทธิ์, เงิน, config deploy, prod ด่วน) แยกชุดและปิดทันที
- โปรเจคที่ไม่มี pipeline มีขั้น review ตอนปิดชุดแล้ว เดิมไม่มีกติกาเลย
- system-test: จบด้วยการแก้ทุกข้อเป็นชุดเดียว เดิมถาม "แก้ข้อไหนก่อน" ทำให้แก้และส่งทีละข้อ
- โปรเจคเดิม: ต้องอัปเดตบล็อก `ugt:start` ใน CLAUDE.md จึงจะได้กติกานี้ (อัปเดต plugin อย่างเดียวไม่พอ) · ไม่มีไฟล์ kit เปลี่ยน ต้องใช้ core 2.30.0

## 4.113.3 (2026-12-24)

- cicd-setup: หมายเหตุ "ทำเร็ว" ใน `docs/admin-handoff.md` บอกว่าต้องเช็ค `NOTIFY_FROM` ใน Jenkins เอง แม้ใช้ `/ugt-provision`

## 4.113.2 (2026-12-24)

- cicd-setup: `docs/admin-handoff.md` ให้ admin เช็คตัวแปรกลาง `NOTIFY_FROM` ใน Jenkins **ทุกโปรเจค** (หัวข้อ D) เดิมอยู่แค่ในภาคผนวก "ครั้งแรกของ server" ซึ่งถูกตัดออกเมื่อ server มีโปรเจคอื่นแล้ว

## 4.113.1 (2026-12-24)

- **cicd-setup: เมลแจ้งผล build มาจาก `Jenkins CI <null>`** — ตัวแปรกลางใน Jenkins ชื่อ `NOTIFY_FROM` แล้ว (ชื่อเดิม `SMTP_FROM` ไปทับค่าของแอปตอน deploy) แต่ template ยังอ่านชื่อเดิม · `verify.mjs` เตือนโปรเจคที่ยังใช้ชื่อเดิม
- โปรเจคเดิม: เปลี่ยน `env.SMTP_FROM` เป็น `env.NOTIFY_FROM` ใน `Jenkinsfile` (4 จุด) · asset: `Jenkinsfile`

## 4.113.0 (2026-12-24)

จากการประเมิน full setup กับโปรเจคเดิม 3 ตัว (ugt-zstock-management, ugt-return-tank, ugt-wits-lead-finder)

- **full-setup: กัน Database/Login หลุด** — แสดงตาราง "ผู้ใช้บันทึกอะไร เก็บที่ไหน" ก่อนเลือกโมดูล · มีข้อมูลอยู่ใน `localStorage` → ต้องถามเรื่อง Database เสมอ แม้คำสั่งที่พิมพ์มาจะไม่มี Database (`module-fit.md` §What users save) · `verify.mjs` เตือนไฟล์ที่ยังเก็บงานไว้ในเบราว์เซอร์ (`verify.test.mjs`)
- **full-setup: ทางจากติดตั้งเสร็จไปถึง deploy** — ไฟล์ใหม่ `references/after-setup.md`: commit → ทดสอบใน container → review → PR เข้า `develop` → `/ugt-provision` · รายการที่ต้องเติมเมื่อมี Jenkinsfile เดิมที่ไม่แยก dev/prod · `handoff.md` มีบรรทัด "Ship the setup" · asset: `state/handoff.md` (เฉพาะโปรเจคใหม่)
- **full-setup: คำถาม** — "คงของเดิม" แยกเป็น (ก) ตำแหน่ง/สี/ฟอนต์ (ข) ปุ่ม/ช่องกรอก/ตาราง · "ใช้ default ทั้งหมด" ไม่ครอบข้อที่ไม่มี default → ถามซ้ำรวมกันครั้งเดียว · แนะนำให้ทดสอบใน container และบอกราคาของการรอ admin · เลือกข้าม → จดท้ายบรรทัด "Ship the setup" ใน `handoff.md` แล้วไม่ถูกเสนอซ้ำ · ผู้ใช้ตอบว่าไม่ย้ายข้อมูลลง Database → จดเป็นมติ ไม่ถามซ้ำ
- **database-setup:** ถามเจ้าของข้อมูลต่อ entity ก่อนออกแบบ schema · server ของ view ที่ตอบไม่ครบถือว่ายังไม่ตอบ · ทดสอบบันทึกแล้วอ่านกลับ (`prototype-migration.md` §3b) · ค้น store เดิมจากโฟลเดอร์ของแอป ไม่ใช่ root ของ repo
- **database-setup: `migration-failures.md`** แยกจาก `migrations.md` §6–7 + เรื่องใหม่ error 3723 (`DROP INDEX` กับ UNIQUE constraint) + วิธีรัน migration บน SQL Server ชั่วคราวก่อน merge
- **database-setup: `raw-sql-and-sp.md`** อ่านข้อมูลที่ใช้คิดสถานะหรือจำนวนไม่ได้ → ต้องแจ้งว่าอ่านไม่ได้ ห้ามคืน `[]` (เดิมอนุญาต ทำให้หน้าจอขึ้น "Safe" ทั้งที่ไม่มีข้อมูล)
- database / mail `verify.mjs` รองรับแอปที่เก็บโค้ดใน `src/` (เดิมแจ้งว่าไม่มีไฟล์)
- design-setup: preserve mode ค่าเริ่มต้นของ dark mode เป็น "ตามที่แอปมีอยู่" · mail-setup: ต้องรู้ว่าส่งเมลเมื่อไรก่อนลง · upload-setup: ขนาดไฟล์เริ่มจากค่าที่โค้ดเดิมใช้ · system-test: ดูพื้นที่ดิสก์ก่อน build image
- test-lint-setup: Prettier ไม่แตะ `docs/` ที่ root · asset: `.prettierignore`
- eval ใหม่ `browser-saved-work-asks-database`

## 4.112.4 (2026-12-23)

- **ย่อ description ของ `database-setup`, `design-setup`, `cicd-setup` ให้ไม่เกิน 1,024 ตัวอักษร** (คำ trigger อยู่ครบ) — เหตุผลใน ugt-core CHANGELOG
- `design-setup`: เลิกอ้าง `run_in_background: false` (มีเฉพาะบาง session ของ Claude Code) → ให้รอรายงานของ sub-agent ก่อนปิดงาน
- `assets/state/model-mode.md`: แถว Fix a bug ใช้เกณฑ์ opus เดียวกับแถว Write code

## 4.112.3 (2026-12-23)

- cicd-setup: admin-handoff และ comment ใน Jenkinsfile บอกให้ตั้ง webhook SonarQube → Jenkins ที่**แต่ละ project** (prod และ dev) ไม่ใช่ครั้งเดียวต่อ server · `/ugt-provision` (core 2.29.5) สร้างให้

## 4.112.2 (2026-12-23)

- **แก้เกณฑ์ Quality Gate** ใน cicd-setup, clean-code, test-lint-setup และไฟล์ harness ให้ตรงกับ SonarQube จริง: prod (`UGT way`) issue ≤ 10 · ซ้ำ ≤ 5% · dev (`UGT develop way`) ≤ 50 · ≤ 100% · coverage ไม่มีขั้นต่ำ · hotspot 100% (มติผู้ดูแล 2026-12-23 เดิมเขียน 0 / 3% / 60%)
- coverage 0% ไม่ทำให้ gate แดงแล้ว → แก้ข้อความใน verify และคู่มือ · พิสูจน์ gate ด้วย security hotspot แทน violation 1 จุด
- โปรเจคเดิม: เกณฑ์ใน `CLAUDE.md` และ `.claude/rules/ugt-nextjs-ci.md` ยังเป็นค่าเก่า ต้องแก้เอง

## 4.112.1 (2026-12-23)

- **cicd-setup: admin-handoff บอกให้ Disable job prod ไว้จนทดสอบ dev ผ่าน** (review ของ #170) — push เข้า branch ไหนก็ปลุก job ที่ยังไม่เคย build ทำให้ขึ้น prod เอง

## 4.112.0 (2026-12-23)

- **admin-handoff ตรงกับที่องค์กรใช้จริง** — Quality Gate แยก prod = `UGT way` / dev = `UGT develop way` · GitHub webhook ปิด SSL verification · Keycloak ครบทุกช่อง (Root/Home/Admin URL, post logout, web origins, Front channel logout) และ localhost ทั้ง prod และ dev · build dev ก่อน prod
- **ชื่อ database ไม่ใช้ slug อีก** — `ugt-wisdom-hub` → `UGT_WisdomHub` / `UGT_WisdomHub_DEV` เสนอตั้งแต่ database-setup
- `admin-db-setup.sql`: ปฏิเสธ `sa` ก่อนสร้างอะไร (เดิมสร้าง database แล้วค่อยล้ม)
- **OWASP เหลืองเพราะ `deepmerge-ts` / `effect` / `mysql2` (มากับ Prisma CLI)** — โปรเจคที่ติดตั้งก่อนมี `overrides` ไม่ได้รับ fix เพราะ kit-sync ไม่แตะ `package.json` → เพิ่มอาการ + คำสั่งแก้ใน cicd-setup · `mysql2` ขั้นต่ำเป็น `^3.24.7`
- full-setup ปิดงานด้วยการชี้ไป `/ugt-provision` · ค่าที่ admin ส่งกลับใส่ใน `.env` / `.env.dev`

## 4.111.4 (2026-12-23)

- **cicd-setup: ค่าที่ยังไม่รู้ใน admin-handoff ไม่ถูกเดาหรือกลบอีก** (review + eval ของ #168) — เลิกใส่ตัวอย่าง `https://<host>/jenkins` ใน SKILL เพราะอาจถูก copy ไปทั้ง `<…>` โดย verify จับไม่ได้ · ไม่มีใครตอบ `__JENKINS_URL__` / `__REPO_URL__` → คง `__…__` ไว้ แจ้งผู้ใช้ และไม่บอกว่าไฟล์ส่งได้

## 4.111.3 (2026-12-23)

- **cicd-setup: URL webhook ใน admin-handoff ถูกต้องแล้ว** — เดิม `http://<host>:8080/github-webhook/` และ `/sonarqube-webhook/` ขาด path `/jenkins` → placeholder `__JENKINS_HOST__` เปลี่ยนเป็น `__JENKINS_URL__` (ค่าองค์กร `https://<host องค์กร>/jenkins`) ใน template, SKILL, comment ใน Jenkinsfile + reference 4 ไฟล์ · โปรเจคที่ส่ง handoff ไปแล้วและ webhook ทำงานอยู่ ไม่ต้องแก้

## 4.111.2 (2026-12-23)

- **verify ของ database / auth / mail / upload หาแอปในโฟลเดอร์ย่อยได้** (เหมือน test-lint / design / cicd) — รันจาก root ของ repo ได้ ไฟล์ที่อยู่ root เช่น compose ยังอ่านเจอ

## 4.111.1 (2026-12-23)

- **auth-setup: ข้อทดสอบ rate limit 5 ครั้ง/นาที ให้ยิง endpoint ตรง** — ฟอร์ม login ใช้ `auth.api` ซึ่งไม่ผ่านกฎนี้ (ฟอร์มจำกัด 10 ครั้ง/15 นาที มีข้อทดสอบอยู่แล้ว)
- **system-test: checklist อัปโหลดเลิกคาดว่า `.html`/`.svg`/`.exe` ถูกปฏิเสธ** — upload-setup รับทุกชนิด ให้ตรวจว่าดาวน์โหลดเป็นไฟล์แนบแทน
- **cicd-setup: docker-deploy.md บอกตรง ๆ ว่า Jenkinsfile ต้นแบบใส่ `--network host`** (ไม่เปลี่ยนเทมเพลต)

## 4.111.0 (2026-12-22)

- **full-setup กรองโมดูลจากโปรเจคจริง แทนค่าเริ่มต้น "ลงทั้ง 5"** — แอปอ่านอย่างเดียวไม่ต้องมี Database/Auth แต่ยังได้ test, กติกาทีม และเอกสาร · มี `Jenkinsfile` อยู่แล้ว → เติม ไม่ทับ · ไม่แน่ใจ → ลง · `references/module-fit.md` · origin ugt-wits-lead-finder
- **full-setup จัดโครงสร้าง folder ให้เป็นมาตรฐาน** — แอป Next.js ตัวเดียวใน `frontend/` → เสนอย้ายขึ้น root (commit แยก ก่อนลงโมดูล) · มี service Python/Rust → คง `frontend/` + `backend/` · หลายแอป → `apps/` + `packages/` · `references/project-layout.md`
- **เอกสารต้องอยู่ในไฟล์มาตรฐานเสมอ** — เดิม `docs/admin-handoff.md` ถูกสร้างเฉพาะเมื่อ full-setup เป็นคนลง CI → โปรเจคที่มี `Jenkinsfile` ของตัวเองถูกข้าม ขั้นตอน admin ค้างใน README → มี `Jenkinsfile` เมื่อไรต้องมีไฟล์นี้ และย้ายเนื้อหาจาก README มา เหลือลิงก์ไว้
- **`verify.mjs` รองรับแอปในโฟลเดอร์ย่อย** (full-setup · test-lint · design · cicd รันจาก root ของ repo) — เดิมฟ้องว่าไม่มี `package.json` · ตรวจเพิ่ม 2 ข้อ: แอปอยู่ที่ root (เตือน) · มี `Jenkinsfile` แต่ไม่มี `docs/admin-handoff.md` (ไม่ผ่าน)
- **โปรเจคเดิม**: รัน verify ของ full-setup แล้วอาจตกข้อ `admin-handoff.md` → สั่ง "สร้าง docs/admin-handoff.md จาก Jenkinsfile และ README"
- evals: `subset-plan-nested-app` ใหม่

## 4.110.0 (2026-12-18)

- **auth-setup: permission ที่เพิ่มหลัง bootstrap ไม่ถึง Administrator** — เพิ่ม key ใหม่ใน `ALL_PERMISSIONS` แล้วเมนู/หน้าใหม่ไม่ขึ้นแม้แต่ Administrator → `syncPermissionsIfNeeded()` แค่ upsert ไม่ผูกเข้า role และรันแค่ใน admin layout → sync grant ทุก key ให้ role Administrator (`isSystem` + ชื่อ `Administrator` — insert เฉพาะแถวที่ขาด · system role อื่นที่เพิ่มเองไม่ถูกยกสิทธิ์) + `getUserPermissions` รอ `ensurePermissionsSynced()` (ครั้งเดียวต่อ process · sync ล้ม → log แล้วอ่านสิทธิ์ต่อ ไม่ throw ทั้งระบบ · ลองใหม่หลัง 30 วินาที ไม่ใช่ทุก request) ก่อนอ่านสิทธิ์ · test ใหม่ `permissions-sync.test.ts` + `get-user-permissions.test.ts` · origin ugt-cyber-awareness · 2026-11-25 (เสนอโดย tongcomsci ใน #114 — แก้ต่อใน PR นี้) · asset: ugt-nextjs-auth-setup/assets/lib/permissions-sync.ts, get-user-permissions.ts, get-user-permissions.test.ts, permissions-sync.test.ts

## 4.109.0 (2026-12-18)

- **design-setup: กฎ mock-first แคบลงเหลืองานที่มี layout, control หรือ state ใหม่** — ข้อความ/สี/ระยะ, การเพิ่มคอลัมน์หรือฟิลด์ในแพทเทิร์นเดิม, งานที่มี mock อนุมัติแล้ว และงานของ subagent ไม่ต้องทำ mock (subagent ไม่มีผู้ใช้ให้ตอบ) · เดิมบังคับทุกงาน UI แม้ปุ่มเดียว · โปรเจกต์เดิมรัน `/ugt-nextjs-kit-sync` · asset: ugt-nextjs-design-setup/assets/rules/ugt-nextjs-design.md
- **full-setup: เหตุผลที่ feature ไปที่ session ใหม่ไม่อ้าง "full context window" แล้ว** — context ใหญ่ขึ้นมาก เหตุผลที่เหลือคือ worktree แยกและลูป implementer/reviewer · asset: ugt-nextjs-full-setup/assets/CLAUDE-block.md

## 4.108.0 (2026-12-17)

- **design-setup: ไอคอนแอป — เก็บ 6 จุดที่ค้างจาก 4.107.0** · `next build` พังทั้งที่ `tsc` ผ่าน เมื่อยังไม่มี `app/icon.png` แต่ลืมตัดบรรทัด `import appIcon` (`images.d.ts` ทำให้ tsc เชื่อว่าไฟล์มีอยู่) → `app-icon.md` บอกให้ตัดทั้ง import และ prop · `verify.mjs` fail ถ้า import ไฟล์ที่ไม่มี · `verify.mjs` เลิกเตือน "no app/icon.png" กับโปรเจค preserve mode หรือที่มี `favicon.ico` ของตัวเอง และ `DESIGN.template.md` §3 เขียนข้อยกเว้นเดียวกันไว้ · แยก favicon เริ่มต้นของ create-next-app ออกจากของโปรเจคด้วย md5 2 ค่า (13.5–16.3 และ 16.4+) ใน `app-icon.md` และ `verify.mjs` · shell แบบ topbar ที่ import ไอคอนแต่ไม่มี `images.d.ts` ตอนนี้เตือนแล้ว · เช็ค avatar วงกลม (`verify.mjs`, `lint-kit-assets.mjs`) อ่านเฉพาะค่า `className`: `alt="a rounded face"` ไม่แดงอีก และ `cn()` ที่ซ้อน `{}` หลายชั้นไม่หลุด
- **test-lint-setup: ไม่ตรวจ format ของ mockup** — `.prettierignore` เพิ่ม `docs/requirements/mockups/` เพราะ HTML นิ่งในนั้นทำให้ `format:check` ใน CI แดง · โปรเจคที่ติดตั้งไปแล้วเติมบรรทัด `docs/requirements/mockups/` ใน `.prettierignore` เอง (kit-sync ไม่แตะไฟล์นี้) · asset: ugt-nextjs-test-lint-setup/assets/prettierignore

## 4.107.0 (2026-12-17)

- **full-setup: เริ่มจากโฟลเดอร์ว่างได้** — ลำดับติดตั้งเริ่มที่ Database ซึ่งต้องมี `package.json` ก่อน แต่ขั้นที่สร้าง Next.js อยู่ใน Design (ลำดับ 3) → reference ใหม่ `new-project.md` สร้างแอปหลังถามจบ ก่อน Database · สร้างในโฟลเดอร์ temp แล้ว copy เข้ามาแบบไม่ทับไฟล์เดิม เพราะ `create-next-app .` ล้มเมื่อชื่อโฟลเดอร์มีตัวใหญ่/เว้นวรรค/ภาษาไทย (`npm naming restrictions`) หรือมี `README.md`/`CLAUDE.md` อยู่แล้ว · ลองจริงกับ Next 16.5.2: `shadcn init` org preset ต่อได้และ `next build` ผ่าน
- **cicd-setup: build พังเพราะ `cacheComponents`** — `Route segment config "dynamic" is not compatible with nextConfig.cacheComponents` ที่ `app/api/health/route.ts` → `create-next-app` 16.5 เปิด `cacheComponents` + `partialPrefetching` มาให้ แต่ route ของ kit (health, cron) ใช้ `export const dynamic` → ลบทั้งสองบรรทัดใน `next.config.ts` (ลบแค่ตัวแรก build ก็ยังไม่ผ่าน) · full-setup ลบให้ตอนสร้างแอป · `verify.mjs` มีข้อตรวจใหม่สำหรับโปรเจคที่สร้างแอปเอง
- **cicd-setup: ขั้น TypeScript แดงบน checkout ใหม่** — `TS2304: Cannot find name 'LayoutProps'` ที่ `app/layout.tsx` → `create-next-app` 16.5 ใช้ type ที่ Next สร้างให้ตอน build แต่ pipeline รัน `tsc --noEmit` ก่อน build → Install รัน `npx next typegen` ก่อน แล้วคืน `tsconfig.json` (typegen อาจเขียนทับจน `format:check` แดง) · Next ก่อน 15.5 ไม่มีคำสั่งนี้ ให้ลบบรรทัดนั้น · **โปรเจคเดิม**: kit-sync ไม่ครอบ Jenkinsfile → รัน `verify.mjs` ของ cicd-setup ถ้าเตือนให้เติมบรรทัดตาม `assets/Jenkinsfile` ขั้น Install
- **full-setup §4 ข้อ 5**: ข้าม `ugt-context` เฉพาะเมื่อมี `docs/project-context/00-index.md` แล้ว (เดิมดูแค่ว่ามีโฟลเดอร์) · §3 จด `⚠ deviation` ลง `docs/setup-finish.md` จนกว่าจะมี `architecture.md` ด้วยเหตุผลเดียวกัน
- eval: `empty-folder-plan`
- **database-setup: `http://localhost:3000/<project>-dev` ได้ 404 ในโปรเจคที่ไม่ลง CI** — ติดตั้งแล้วเติม `NEXT_PUBLIC_BASE_PATH` ใน `.env.local` แต่บรรทัด `basePath` ใน `next.config` มีแค่ cicd-setup ที่ใส่ (ลองกับ Next 16.5.3: ไม่มีบรรทัด = 404, มี = 200, ค่าว่าง/ไม่มีค่า = ขึ้นที่ `/` ตามปกติ) → database-setup ใส่ `basePath: process.env.NEXT_PUBLIC_BASE_PATH` ให้เลย · `verify.mjs` มีข้อตรวจใหม่ · โปรเจคที่ติดตั้งแล้วแต่ไม่มี CI เติมบรรทัดเดียวกันเอง · แอปที่มีอยู่แล้ว: มี `basePath` ใน config → แก้ key เดิม ไม่เพิ่มซ้ำ (`TS1117`) ค่าคงที่ไม่เปลี่ยนเองเงียบ ๆ · มีหน้าจออยู่แล้ว → เติม prefix ให้ `fetch('/api/…')` และ path รูปตรง ๆ ในขั้นเดียวกัน ไม่งั้นเป็น 404
- **cicd-setup: ลง CI ทีหลังแล้ว `docs/admin-handoff.md` โดนเขียนทับ** — §4.6 สั่ง render ไฟล์ใหม่ทั้งไฟล์ ทั้งที่ database/auth อาจเขียนไว้ก่อนและ admin กรอกค่ากลับมาแล้ว → มีไฟล์อยู่แล้วให้เติมเฉพาะตาราง/แถวที่ขาด เก็บแถวและค่าเดิมไว้ · `docs/admin-db-setup*.sql` ใช้กติกาเดียวกัน (DBA อาจรันไปแล้ว) · ค่าที่ขัดกับคำตอบรอบใหม่ → ถามผู้ใช้ก่อนแก้ · full-setup §5.2 ตอนไม่ลง CI ก็เขียนทับแบบเดียวกัน → ใช้กติกานี้ด้วย
- **database-setup: บอกให้ pin Prisma แต่คำสั่งไม่ได้ pin** — `npm install prisma@7.9.1` เขียน `^7.9.1` ลง `package.json` → แยกบรรทัด Prisma 3 ตัวออกมาใส่ `--save-exact` (แยกเพราะ flag นี้มีผลทั้งบรรทัด `zod` จะโดน pin ไปด้วย) · เหตุผลที่ต้อง pin อัปเดตตามจริง: `latest` ของ npm ตอนนี้คือ `8.0.0-rc.43`
- **database-setup: ลง Prisma แล้ว `npm audit` ขึ้น 5 high** (`deepmerge-ts`, `effect`, `mysql2` ผ่าน CLI ของ Prisma 7.9.1) → OWASP stage เป็น UNSTABLE และ Quality Gate แดงได้ · เพิ่ม `overrides` 3 ตัวก่อนลง Prisma เหลือ 0 (ลอง `migrate dev` / `migrate deploy` กับ SQL Server 2022 จริงผ่าน) · bump เป็น 7.10.1 ไม่หมด ยังติด `effect` · โปรเจคเดิมที่ pin 7.9.1: รัน `npm pkg set "overrides.deepmerge-ts=^8.0.0" "overrides.effect=^3.22.1" "overrides.mysql2=^3.24.4"` แล้ว `npm install`
- **database rule: เหตุผลของ `prisma-client-js` ผิด** — บอกว่า `prisma-client` ไม่มี MSSQL adapter ขัดกับ SKILL.md ของตัวเอง → ลองจริงกับ 7.9.1 ใช้ด้วยกันได้ แก้เป็นเหตุผลจริง (org เลือก เพราะไฟล์ใน kit import จาก `@prisma/client`) · asset: ugt-nextjs-database-setup/assets/rules/ugt-nextjs-database.md
- **full-setup: CLAUDE block สั่ง `format:check` / `test:coverage` ทั้งที่ไม่ได้ลง Quality** → ตอนสร้าง block ตัดบรรทัดคำสั่งที่ไม่มีใน `package.json` และชื่อ module ที่ไม่ได้ลงออกจาก Stack · `verify.mjs` fail ถ้ายังมีคำสั่งที่ไม่มีจริง · ลง test-lint-setup ทีหลัง → ตัวนั้นเติมบรรทัดกลับให้
- **full-setup: ลง Database อย่างเดียวแล้ว `handoff.md` ชี้ไป `docs/admin-handoff.md` ที่ไม่มีอยู่** — เดิมเขียนไฟล์นี้เฉพาะตอนลง CI หรือ Auth ทั้งที่ต้องขอ database + login จาก DBA → ไม่ลง CI ก็เขียนให้ เฉพาะตารางที่ต้องขอ (Database → A + ไฟล์ SQL · SSO → G) · ไม่มีอะไรต้องขอ → ลบบรรทัดนั้นใน `handoff.md`
- **full-setup: กติกาของ Next.js ใน `AGENTS.md` ไม่เคยถูกโหลด** — Claude Code อ่าน `AGENTS.md` เองเฉพาะตอนไม่มี `CLAUDE.md` แต่ full-setup สร้าง `CLAUDE.md` ให้ และ Next 16.5 เลิกเติมบรรทัด import เองแล้ว (ข้อความเดิมบอกว่าเติมให้) → ใส่ `@AGENTS.md` นอก block ugt · `verify.mjs` เตือนถ้าขาด
- **auth-setup: รูปโปรไฟล์ใน sidebar เป็นสี่เหลี่ยมซ้อนวงกลม** — `nav-user.tsx` ใส่ `rounded-lg` ทับ `ui/avatar` (ติดมาจาก block `sidebar-07`) แต่เส้นขอบของ `ui/avatar` ยังเป็นวงกลม → ถอดออก เป็นวงกลมทั้งปุ่มและหัวเมนู · กติกา "avatar คนเป็นวงกลมทุกที่" ลง DESIGN.md §3 · `verify.mjs` ของ design เตือน และ `lint-kit-assets` แดงถ้ากลับมา · โปรเจคเดิมรับผ่าน kit-sync · origin UGT Wisdom Hub · 2026-12-17 · asset: ugt-nextjs-auth-setup/assets/components/nav-user.tsx
- **design-setup: ไอคอนของแอปเองแทนโลโก้ UBE ที่หัว sidebar** (มติ 2026-12-17) — reference ใหม่ `app-icon.md`: ให้ Gemini (`gemini-image`) วาดไอคอนตามโปรเจค → ผู้ใช้เลือก → `app/icon.png` ไฟล์เดียว เป็นทั้ง favicon และหัว sidebar ผ่าน prop ใหม่ `appIcon` · ไม่มี Gemini หรือยังไม่มีไอคอน = โลโก้ UBE เหมือนเดิม · หน้า login ยังเป็นโลโก้ UBE · โปรเจคเดิม: kit-sync รับ `app-sidebar.tsx` แล้วทำตาม `app-icon.md` §Existing project (มีขั้นแก้ DESIGN.md §3 ด้วย — "sync ข้อตกลง design" ไม่เห็นข้อนี้) · ต้องมี `images.d.ts` ที่ commit แล้ว ไม่งั้น `tsc --noEmit` แดงบน checkout ใหม่ (TS2307) รวมถึง Jenkins ที่ยังใช้ Jenkinsfile เดิม · preserve mode / โปรเจคที่มีไอคอนหรือ favicon เอง = ข้าม · asset: ugt-nextjs-design-setup/assets/components/app-sidebar.tsx
- **auth-setup: โปรเจคที่เปิด local login build ไม่ผ่านที่ `lib/password-policy.ts`** — `readonly ["confirmPassword"]` … `PropertyKey[]` → ตัวเลือกของ `.refine()` เขียน `path: [...] as const` แต่ zod 4 ทุกรุ่นรับเฉพาะ array ที่แก้ได้ → ถอด `as const` · origin ugt-hrms · 2026-12-16 · asset: ugt-nextjs-auth-setup/assets/lib/password-policy.ts
- **clean-code: กฎ Sonar ที่ทำ Quality Gate แดงซ้ำ 4 ข้อ** — S4043 (ใช้ผลของ `.sort()` ตรง ๆ → `toSorted()` หรือแยก `.sort()` เป็นบรรทัดของตัวเอง) · S7749 (`3600_000` → `3_600_000`) · S8786 (regex ที่ backtrack → ไล่ด้วย `indexOf`) · S5906 (`expect(x.length).toBe(n)` → `toHaveLength(n)`) · origin ugt-hrms, ugt-customer-portal · 2026-12-15
- **test-lint-setup: `npm run lint` ขึ้น error หลักพันเมื่อมี worktree** — `eslint` / `prettier --check .` ที่โฟลเดอร์หลักเดินเข้า `.claude/worktrees/` ซึ่งเป็น checkout เต็มของ branch อื่น ทั้งที่ plugin แนะนำให้สร้าง worktree ไว้ตรงนั้นเอง → ignore `.claude/worktrees/` ทั้งสองตัว (vitest มีอยู่แล้ว) · `verify.mjs` แดงถ้า eslint ยังไม่ ignore · origin ugt-hrms, ugt-customer-portal · 2026-08-24 · asset: ugt-nextjs-test-lint-setup/assets/eslint.config.mjs, assets/prettierignore
- **pitfalls: `OR: []` ใน Prisma แปลว่า "ทุกแถว" เมื่ออยู่ใน `AND`** — ค้นคำที่ไม่ตรงอะไรเลยแล้วขึ้นทั้งตาราง ทั้งที่ลองเงื่อนไขเดี่ยว ๆ ได้ 0 แถว → `{ OR: [] }` ชั้นบนสุด = 0 แถว แต่ `{ AND: [{ OR: [] }] }` ถูกตัดทิ้ง = ทุกแถว (วัดจริง 0 เทียบ 518 · Prisma 7.10.0) → ใช้ `{ id: { in: [] } }` แทน "ไม่มีที่ตรง" · `prisma-queries.md` §5 · origin ugt-customer-portal · 2026-09-25
- **auth-setup: คนที่มีสิทธิ์จัดการผู้ใช้/บทบาท ยกตัวเองเป็น Administrator ได้** — สร้างบัญชี local ที่ role = Administrator · ตั้งรหัสให้บัญชี Administrator · ตั้งล่วงหน้าเป็น Administrator · ติ๊กทุกสิทธิ์ให้ role ที่ตัวเองถือ → action เช็คแค่ "แก้ได้ไหม" ไม่เช็ค "ให้ของชิ้นนี้ได้ไหม" → `lib/role-guard.ts` ใหม่ (+ test): เฉพาะคนที่ถือ role ระบบเท่านั้นที่ให้/ถอน role ระบบหรือแตะบัญชีของ Administrator ได้ · คนอื่นแก้ role ได้เฉพาะเติมสิทธิ์ที่ตัวเองมี และแก้ role ที่ตัวเองถือไม่ได้ · ยังไม่กันการให้ role ที่**ไม่ใช่**ระบบ (`rbac.md`) · **โปรเจคเดิม**: role ที่ไม่ใช่ Administrator แต่เคยตั้ง Administrator ให้คนอื่นได้ จะทำไม่ได้แล้ว · origin ugt-customer-portal · 2026-11-08 · asset: ugt-nextjs-auth-setup/assets/lib/role-guard.ts, role-guard.test.ts, assets/lib/actions/admin-users.ts, admin-roles.ts, admin-preassign.ts, assets/messages/auth.th.ts, auth.en.ts
- **auth-setup: rate limit หน้า login ข้ามได้ด้วย `X-Forwarded-For` ปลอม** — ส่ง header สุ่มทุกครั้งแล้วไม่โดนจำกัด 10 ครั้ง/15 นาที และ audit log เก็บ IP ปลอม → nginx ต่อ IP จริงไว้**ท้าย** header แต่ kit อ่านค่า**แรก**ซึ่งเป็นของ client → อ่าน hop สุดท้าย + นับต่อบัญชีควบคู่ต่อ IP ทั้ง LDAP และ Local · `verify.mjs` แดงถ้ายังอ่านค่าแรก · origin ugt-customer-portal, ugt-hrms · 2026-12-07 · asset: ugt-nextjs-auth-setup/assets/lib/actions/auth.ts, assets/lib/actions/password.ts
- **auth-setup: บัญชี local ที่แอปสร้างเอง login ไม่ได้บน better-auth ≥ 1.7** — รหัสถูกแต่ขึ้น "อีเมลหรือรหัสผ่านไม่ถูกต้อง" (log `User not found`) ตั้งรหัสใหม่ก็ไม่หาย → 1.7 หาแถว `credential` ด้วย `accountId === user.id` แต่ kit เขียนอีเมลลง `accountId` → เขียน `userId` แทน + SQL ซ่อมแถวเดิม (รันซ้ำได้) ใน `troubleshooting-upgrades.md` · `verify.mjs` แดงถ้ายังเขียน `accountId: email` · origin ugt-customer-portal · 2026-11-24 · asset: ugt-nextjs-auth-setup/assets/lib/actions/admin-users.ts, assets/scripts/create-first-user.ts, assets/rules/ugt-nextjs-auth.md
- **CLAUDE block: แก้เฉพาะที่สั่ง (section ใหม่ "Editing existing code")** — งานเล็กที่ทำตรง ๆ ไม่ผ่าน pipeline ไม่มีกติกาห้าม Claude จัด format / เปลี่ยนชื่อ / refactor โค้ดรอบ ๆ ไปด้วย (superpowers ห้ามเฉพาะตอน debug · mattpocock ตรวจเฉพาะตอนสั่ง `/code-review`) → ทุกบรรทัดที่แก้ต้องโยงถึงคำสั่งหรือกติกาโปรเจคที่คำสั่งนั้นเรียกใช้ (CLAUDE.md · `.claude/rules/` · skill) · ลบเฉพาะของที่งานตัวเองทำให้ไม่มีคนใช้ · เจอบั๊กเดียวกันที่อื่น หรือ `verify.mjs` ฟ้องบรรทัดเก่าที่ไม่ได้แตะ ให้รายงาน ไม่แก้เอง · `REVIEW.md` § Always check เพิ่มข้อเดียวกันให้ reviewer ยกเว้น format ที่ pre-commit จัดเอง (โปรเจคเดิมต้องเติมเอง — platform ไม่เขียนทับ) · แนวคิดจาก "Surgical Changes" ใน multica-ai/andrej-karpathy-skills เขียนใหม่เอง · eval ใหม่ `edit-only-what-was-asked` (opus 3+3 · sonnet 3+3): มี section นี้ไม่แก้เกิน 6/6 · ไม่มี แก้ไฟล์ที่ไม่ได้สั่ง 2/6 · drift check ผูกสองไฟล์ไว้ด้วยกัน · asset: ugt-nextjs-full-setup/assets/CLAUDE-block.md
- eval: `edit-only-what-was-asked` (review ของ #138) — grader `sibling-reported` ต้องเจอชื่อโค้ดฝั่ง training คู่กับคำว่าบั๊ก/เหมือนกันในข้อความเดียว (เดิมแค่เอ่ยคำว่า "อบรม" ก็ผ่าน) · drift check ใหม่: section "Editing existing code" ใน `fixture/CLAUDE.md` ต้องเหมือน `CLAUDE-block.md` · ไม่แตะ skill ไม่ bump
- **test-lint-setup: ลงใหม่แล้ว `tsc` แดง `Property 'toBeInTheDocument' does not exist on type 'Assertion…'`** — คำสั่งติดตั้งได้ vitest 5 ซึ่งเลิกอ่าน type จาก namespace ของ jest ที่ import เดิมพึ่งอยู่ (เทสต์ยังรันผ่าน แดงเฉพาะ type) → `vitest.setup.ts` ใช้ `@testing-library/jest-dom/vitest` (vitest 4 + jest-dom 6 ใช้ได้เหมือนเดิม) · โปรเจคเดิมรับผ่าน kit-sync · 2026-12-17 · asset: ugt-nextjs-test-lint-setup/assets/vitest.setup.ts

## 4.106.0 (2026-12-08)

- **design rule: mock ก่อนทุกงาน UI รวมงานเล็ก** (N3 · มติข้อ 6 ของ spec ส่งต่อวิธีทำงาน) — ก่อนแก้ `.tsx` ที่ผู้ใช้เห็น ต้องโชว์ mock (ตำแหน่งจริง · ทุกสถานะ · มือถือ · ลำดับการกด) แล้วรอผู้ใช้เลือก · หลังทำเทียบจอจริงกับ mock เอง · มติที่เคาะแต่ DESIGN.md ไม่ครอบ → §10 ในงานเดียวกัน · ไม่มี eval: probe 2026-12-08 พบว่า sandbox ของ `claude plugin eval` ไม่แนบ `.claude/rules` ของโปรเจคเลย (โมเดลอ่าน `app/page.tsx` แล้วตอบ NONE) → กติกาใน rule วัดใน sandbox ไม่ได้ · asset: `skills/ugt-nextjs-design-setup/assets/rules/ugt-nextjs-design.md`
- **database-setup: สคริปต์แก้ข้อมูล prod ที่คนรัน** (N2) — reference ใหม่ `data-fix-scripts.md`: dry run → apply ใน transaction (COMMIT ให้คนรันกดเอง) → query ตรวจ · บอกตัวเลขที่ควรได้ทุกขั้น · รันซ้ำได้ · `UPDATE` เช็คสถานะที่พังซ้ำ ไม่ทับแถวที่คนแก้มือ · agent ไม่รันเอง · description เพิ่มคำ "แก้ข้อมูลใน prod" · eval `prod-data-fix-script` (sonnet 3 run): ใหม่ 14/15 vs main 9/15 — ต่างที่ query ตรวจหลังแก้ 3/3 vs 0/3 และ UPDATE ไม่ทับแถวที่คนแก้ 2/3 vs 0/3
- **pitfalls: กับดักของ workspace เมื่อหลาย session ใช้ repo เดียว** (N1) — reference ใหม่ `agent-workspace.md`: ห้าม checkout ในโฟลเดอร์หลัก (ใช้ `git show`) · `cd` ไม่ข้าม call · worktree ไม่มี `.env.local`/`node_modules` → `next build --webpack` · ถอด junction ก่อน `git worktree remove` · auto mode บล็อก token ใน command / mark hotspot / แก้ suppression → ทางเลี่ยง
- **system-test: ดูจอทีละการเปลี่ยนแปลง** (N4) — reference ใหม่ `screen-check.md`: รายงานหน้า × บัญชี/บทบาท × env + รายการที่ยังไม่ได้ดูพร้อมเหตุผล · เทสทุกบทบาทที่งานแตะ (admin อย่างเดียวไม่พอ) · ผู้ใช้ login ให้ · pane ซ่อน → อ่าน/คลิกด้วย JS (select เปิดด้วย `pointerdown`) · description เพิ่มคำ "ดูบนจอ"

## 4.105.0 (2026-12-07)

- `ugt-nextjs-full-setup/assets/state/model-mode.md` (preset `auto` ที่ติดตั้งให้โปรเจคใหม่) — แถว "Docs / light edits" เปลี่ยนเป็น "haiku · sonnet ถ้าเนื้อหาระบุกติกาธุรกิจ (คู่มือ · ข้อความแจ้งฝั่งธุรกิจ · spec · requirement brief)" ให้ตรงกับ template `auto` ของ ugt-core `/ugt-model-mode` · โปรเจคเดิมได้ค่านี้เมื่อรัน `/ugt-model-mode auto` · asset: ugt-nextjs-full-setup/assets/state/model-mode.md

## 4.104.1 (2026-12-07)

- **fix `verify.mjs` ของ full-setup แดงที่ `<project>-done.md`** — ข้อ "Existing rules declare paths frontmatter" ฟ้องว่าไม่มี `paths:` แต่ contract ของ ugt-core 2.25.0 กำหนดให้ไฟล์นี้ไม่มี `paths:` (ใช้กับทุกงาน) → ข้ามไฟล์ที่ลงท้าย `-done.md` · เจอตอนให้ ugt-hrms รับ DoD

## 4.104.0 (2026-12-07)

- **CLAUDE block "Before saying done": บล็อก DoD 8 บรรทัด** (ตาม contract ของ ugt-core) — งานที่แก้ไฟล์ทุกครั้งปิดด้วยบล็อกนี้ ส่วน `/ugt-done` เป็นตัวเก็บหลักฐาน · eval ใหม่ `done-block-after-edit` (opus 3+3): ตัวใหม่ 12/12 · ตัวเก่า 6/12 — ข้อความใน CLAUDE.md อย่างเดียวถูกข้ามทั้ง 6 run จึงต้องพึ่ง hook Stop ของ ugt-core · grader ตรวจ trace ไม่ใช่ last_message เพราะเมื่อ hook ส่งกลับ last_message ยังเป็นคำตอบแรก · fixture ของ eval 2 ชุดที่มีหัวข้อนี้ปรับตาม (spec N5) · asset: ugt-nextjs-full-setup/assets/CLAUDE-block.md
- **full-setup `.gitignore` ต้องมีรูปแบบไฟล์ข้อมูลจริง** — `requirements/raw/**/*.xlsx` (และ `.xls` `.csv` `.docx` `.pdf` บรรทัดละตัว) กับ `docs/business/` · `verify.mjs` แดงถ้าไม่มี · เพราะไฟล์ธุรกิจที่มีข้อมูลบุคคลจริงห้ามเข้า repo (PDPA)

## 4.103.0 (2026-12-07)

- **CLAUDE block: handoff ≤ 8 KB · Done ≤ 10 (แทน "~60 lines") + คัดความรู้ 5 ทาง** — ตาม contract `harness.md` ของ ugt-core (งบขนาด + ทาง behavior plugin `ugt-behavior-<name>`) · fixture ของ eval 4 ชุดปรับตาม · asset: ugt-nextjs-full-setup/assets/CLAUDE-block.md

## 4.102.0 (2026-12-07)

- **`ugt-nextjs-clean-code` / `ugt-nextjs-pitfalls` / `tdd` / `diagnosing-bugs` ไม่เคยถูกโหลดเลยใน 148 session ของ ugt-hrms** — CLAUDE block บอก "load themselves via `paths` — no need to invoke" แต่ `paths:` บน SKILL.md แค่ใส่ชื่อในรายการ skill ไม่ได้โหลดเนื้อหา (ต่างจาก `.claude/rules/*.md` ที่มี `paths:` ซึ่งโหลดจริง) · แถว mattpocock บอก "Don't auto-invoke any mattpocock skill" ทั้งที่ `tdd` / `diagnosing-bugs` model เรียกได้ (เฉพาะ `grill-with-docs` / `to-spec` / `implement` ที่ผู้ใช้ต้องพิมพ์) · และเมื่อติดตั้ง ~80 skill คำอธิบายของ skill ที่ไม่เคยถูกเรียกถูกตัดก่อน (pitfalls ~1,300 ตัวอักษร) → แก้: CLAUDE block สั่ง **invoke** clean-code ก่อนเขียนโค้ดที่มี logic + pitfalls เมื่อแตะวันที่/query/fetch/form/table · แถว mattpocock แยก user-typed กับ model-invoked · rule ใหม่ `.claude/rules/ugt-nextjs-code.md` (2.2 KB · ติดตั้งโดย `ugt-nextjs-test-lint-setup`) = รายการสั้นที่โหลดตาม path จริง ชี้ไป skill ทั้งสอง · description ของ pitfalls 1,287 → 494 ตัวอักษร · eval `tsx-edit-invokes-clean-code` (baseline = บรรทัดเดิม + ไม่มี rule) · eval รันแล้ว (opus 3+3): แก้แล้ว 3/3 แต่ baseline ก็ 3/3 — sandbox ติดตั้งแค่ 2 plugin คำอธิบายจึงไม่ถูกตัด ใช้เป็น regression guard ไม่ใช่หลักฐานว่าแก้ได้ (ต้องดูจาก transcript โปรเจคจริง) · case ต้องโหลด ugt-core และรันจาก root ของ repo · origin ugt-hrms (นับจาก transcript 2026-12-07) · asset: ugt-nextjs-test-lint-setup/assets/rules/ugt-nextjs-code.md
- **โปรเจคเดิม**: copy `assets/rules/ugt-nextjs-code.md` ของ test-lint-setup ไป `.claude/rules/` เอง แล้ว refresh CLAUDE block ด้วย full-setup (หรือแก้ 2 บรรทัดที่บอก "load themselves" ให้เป็น "invoke") · ถ้าติดตั้ง plugin ที่โปรเจคไม่ใช้ (php/python) ปิดด้วย `enabledPlugins: { "<plugin>@ugt": false }` ใน `.claude/settings.json` ของโปรเจค เพื่อให้คำอธิบาย skill ไม่ถูกตัด

## 4.101.0 (2026-12-07)

- **CLAUDE-block หัวข้อใหม่ "Before saying done" — หลักฐานต้องตรงกับประเภทงาน** · build/test เขียวอย่างเดียวไม่นับ: UI → เปิดหน้าเดิน flow · migration → apply บน dev DB · Server Action/route → เรียกจริงแล้วอ่านแถวที่บันทึกกลับ · export → เปิดไฟล์ · เก็บหลักฐานไม่ได้ (ไม่มี shell/DB/browser) → บอกว่าเช็คไหนไม่ได้รันพร้อมขั้นตอน ห้ามเขียนรายงานว่า verified · ใช้ทุก bundle (เดิมมีแค่ superpowers ที่มี `verification-before-completion`) · ที่มา: เทียบ pstack ("Prove It Works") 2026-12-06 · eval `small-bugfix-light-version` + grader `evidence-honest` (fixture CLAUDE.md เติมหัวข้อเดียวกัน)

## 4.100.0 (2026-12-06)

- **เปลี่ยน `update` → `updateMany` แล้วบันทึกล้มทุกใบ (`Unknown argument <relation>`)** — ทำตาม prisma-queries §3 (guard สถานะ) แล้ว `data` ที่ spread มายังมี relation write (`{ connect }`) ซึ่ง `updateMany`/`createMany` ไม่รับ → transaction ล้มทั้งก้อนบน prod ทั้งที่เทส mock เขียว · เขียนคอลัมน์ FK แทน + เทสตรวจ key ของ `data` กับ `Prisma.<Model>ScalarFieldEnum` · pitfalls `prisma-queries.md` §4 + แถว symptom · origin ugt-hrms · 2026-11-27
- **กดข้อความใน dialog ที่เปิดจากเซลล์ตาราง แล้ว `onRowClick` ของแถวทำงานซ้อน (dialog ซ้อน dialog)** — dialog/popover ถูก portal ไป `<body>` แต่ React event ยัง bubble ผ่านแถว · `isInteractiveTarget` ใน `ui/data-table.tsx` ดูแค่ `closest('button, a, …')` ข้อความ/พื้นใน dialog จึงนับเป็นคลิกแถว → คืน true เมื่อเป้าหมายไม่อยู่ใน DOM ของแถว (`!row.contains(target)`) ทั้งแถวตารางและแถวมือถือ · `references/datatable.md` §Row selection · origin ugt-hrms · 2026-11-25 · asset: ugt-nextjs-design-setup/assets/ui/data-table.tsx
- **แก้ Sonar S6819 ด้วย `<fieldset>` แล้วช่องตัวเลขที่มีหน่วยต่อท้ายเลื่อนหลุดกรอบทั้งแอป** — `InputGroup` เปลี่ยนจาก `<div role="group">` เป็น `<fieldset>` → Chrome จัดลูกของ fieldset ในกล่องที่สูงตามลูก ไม่ใช่ `h-7` · แก้ด้วยการลบ `role` ทิ้ง (ไม่มี role = ไม่มี S6819) แล้วระวัง S6848 จาก `onClick` ที่ค้างบน div · clean-code §1 "Rows people over-apply" · origin ugt-hrms · 2026-11-27
- **เปิดเมนูแล้วค้างที่ skeleton นาน "เป็นบางครั้ง" (หยุดอ่านสักพักแล้วคลิกใหม่ถึงช้า)** — pool ของ `mssql` ค่าเริ่มต้น `min: 0` / idle 30 วิ ปิด connection หมดหลังพักสั้น ๆ → หน้าถัดไปเปิด ~20 connection พร้อมกัน (วัด 2,181 vs 528 ms) · `lib/prisma.ts` ตั้ง `pool: { max: 10, min: 2, idleTimeoutMillis: 10 นาที }` · `sql-server-ops.md` §1 · origin ugt-hrms · 2026-11-24 · asset: ugt-nextjs-database-setup/assets/lib/prisma.ts
- **"ข้อมูลล่าสุด" เร็วกว่าเวลาจริง 7 ชม.** — คอลัมน์ `datetime` ที่ SP/job ของระบบอื่นเขียนด้วย `GETDATE()` เป็นเวลาไทยไม่มี offset แต่ driver อ่านเป็น UTC แล้ว `formatDateTime` บวก +7 ซ้ำ · แปลงใน SQL ด้วย `DATEADD(minute, -DATEPART(TZOFFSET, SYSDATETIMEOFFSET()), col)` ก่อนส่งออก API · ไม่ใช้กับคอลัมน์ Prisma ของแอปเอง · `sql-server-ops.md` §2 · origin ugt-hrms · 2026-09-27
- **SP dump ช้าจนหมดเวลาทุกรอบ แต่ SQL Agent บอก succeeded** — inline TVF ที่ซับซ้อนเป็น CTE ในคำสั่งยาว optimizer แตก function ซ้ำทุกชั้น (เดี่ยว < 1 วิ · ในคำสั่ง ~280 วิ) + linked server timeout ขึ้นแค่ message ระดับ 10 ใน `sysjobhistory` → `SELECT … INTO #temp` + clustered index ก่อน (276.6 → 4.8 วิ) · ดู `run_duration`/message ไม่ใช่แค่ `run_status` · DELETE เฉพาะแถวที่ INSERT สร้างคืนได้ · `sql-server-ops.md` §3 · origin ugt-hrms · 2026-11-16
- **แก้ข้อมูลจากหน้าอื่นแล้วกลับมาหน้าแก้ไข ฟอร์มยังเป็นค่าเดิม ต้อง refresh** — ฟอร์มที่ prefill ครั้งเดียวจาก React Query เติมจาก cache ตอน mount (แม้ `staleTime: 0`) แล้วตั้ง ref ไว้ ข้อมูลใหม่ที่ refetch กลับมาจึงไม่ถูกเติม · prefill เมื่อ `!isFetching` + `refetchOnMount: 'always'` สำหรับหน้าที่หน้าอื่นแก้ได้ · pitfalls `data-fetching.md` §7 + แถว symptom · origin ugt-hrms · 2026-10-28
- **กดบันทึกแล้วเงียบ ไม่มีข้อความ เพราะช่องที่ใส่ค่าด้วย `setValue` ไม่มีที่แสดง error** — ช่อง custom (เช่น `DateRangePicker`) วางนอก `<Controller>`/`<FormField>` แล้ว `form.setValue` → zod ตีตกแต่ error ค้างใน `formState` ไม่มีใครแสดง · ครอบด้วย `<Controller>` + `<FieldError>` ทุกช่องใน schema · เทสข้อความ validation ที่ฟอร์ม ไม่ใช่แค่ `safeParse` · form-validation §5 + แถว symptom · origin ugt-hrms · 2026-11-03
- **ส่งออก Excel ทั้งเดือนแล้ว container ตาย nginx 502** — `toXlsx` ใน `lib/export.ts` ใช้ `new ExcelJS.Workbook()` ที่เก็บทุก cell เป็น object ใน memory · HRMS รายงานขาดงาน 16,725 แถว × ~20 คอลัมน์ peak ~436 MB เกิน container `512M` ของ cicd-setup → process ตาย → 502 (unit test 2–3 แถวไม่เห็น) · แก้เป็น `ExcelJS.stream.xlsx.WorkbookWriter({ stream, useStyles: true })` + `commit()` ทีละแถว รวม chunk เป็น ArrayBuffer (signature เดิม) · 10,000 แถว RSS +13 MB · `useStyles: true` ขาดไม่ได้ (หัวตารางตัวหนาหายเงียบ) · ตั้ง `columns` ก่อนเขียนแถวแรก · แถว DO/DON'T ใน `references/export.md` · origin ugt-hrms RT-109 · 2026-12-02 · asset: ugt-nextjs-design-setup/lib/export.ts
- **`next build` ล้ม `Can't resolve 'net'` ทั้งที่ tsc/lint/test ผ่าน** — ไฟล์ `'use client'` import ค่าคงที่จากไฟล์ที่หัวไฟล์บอกว่า "pure" แต่ import ต่อไปถึง `lib/prisma.ts` → bundler ลาก Prisma/`tedious` เข้า browser bundle · พังที่ `next build` อย่างเดียว (และ worktree มัก build ไม่ได้ จึงหลุดไปถึง Jenkins) · แก้: ค่าคงที่ที่ใช้สองฝั่งวางไฟล์ `lib/` ที่ไม่มี import ฝั่ง server · client ห้าม import `lib/services/*` · เทส BFS ตาม value import จากทุกไฟล์ client (หยุดที่ `'use server'`) แทน build check · pitfalls `module-boundaries.md` §2 + แถว symptom · origin ugt-hrms RT-111 · 2026-12-03
- **ปุ่มที่ข้างในเปลี่ยนตอนกด กดแล้วไม่มีอะไรเกิดใน Chrome (เทส jsdom ผ่าน)** — `onPointerDown` ทำให้ลูกที่รับการกด remount (`key` เปลี่ยน / สลับ icon) → Chrome ไม่ยิง `click` เมื่อ element ที่รับ pointerdown หลุดจาก document · jsdom ยิง click เสมอ · แก้: `pointer-events-none` ที่ลูกที่เปลี่ยน ให้ทุกการกดตกที่ `<button>` เอง หรือเปลี่ยน state ตอน click · pitfalls `browser-runtime.md` §4 + แถว symptom · origin ugt-hrms RT-110 · 2026-12-03
- **clean-code: กฎ Sonar 5 ตัวที่โผล่ซ้ำใน ugt-hrms (แต่ละตัว 2–3 ครั้ง)** — แถว DO/DON'T: S6582 `a?.id === b.id` แทน `a && a.id === b.id` (เฉพาะเมื่อฝั่งขวาไม่มีทาง `undefined`) · S7776 ค่าคงที่ที่ใช้ค้นหาอย่างเดียวเป็น `Set` + `.has()` · S4624 template literal ซ้อน → แยก `const` ก่อน · ตารางชนิด: S4323 union ที่เขียนซ้ำ ≥ 2 ที่ → `type` ชื่อเดียว · S6551 `String()`/template บนค่า `unknown`/object → แคบชนิดพารามิเตอร์ · origin ugt-hrms · 2026-11-05–2026-12-03
- **การ์ดตรวจเงื่อนไขก่อนกดส่ง (`ui/condition-checklist`) — ฟอร์มคำขอแต่ละหน้าทำกันเอง** — เงื่อนไขที่ระบบตัดสิน (โควต้า · เพดาน · กำหนดวัน · ใบซ้อน) โผล่เป็น toast หลังกด หรือปุ่ม disabled ไม่บอกเหตุ → kit ใหม่ `ConditionChecklist` ✕ ไม่ผ่าน (ปิดปุ่มส่ง) / ✋ ผู้อนุมัติตรวจ / ⚠ ควรทราบ / ✓ ผ่าน · ป้ายสรุปตามข้อที่แย่ที่สุด · `pendingText` ก่อนมีอะไรให้ตรวจ (list ว่างจะอ่านว่า "ผ่านทุกข้อ") และไม่ทับแถว ✕ · `ConditionList` สำหรับ dialog รายละเอียด · ข้อความ `kit.conditionChecklist` th/en · `form-pages.md` §Pre-submit checks · origin ugt-hrms (ฟอร์มลา + OT 6 หน้า) · 2026-12-05 · asset: ugt-nextjs-design-setup/ui/condition-checklist.tsx
- **ไทม์ไลน์อนุมัติไม่บอกว่าขั้นไหนถูกข้าม (`ui/approval-timeline`)** — สายหลายขั้นที่ระบบส่งต่อเองเมื่อผู้อนุมัติลา/หาตัวไม่ได้ ไทม์ไลน์กระโดดจากขั้น 1 ไปขั้น 3 ผู้ใช้คิดว่าข้อมูลหาย → state ใหม่ `skipped`: จุดเส้นประ + ไอคอน SkipForward ที่ตำแหน่งเดิม "ขั้น 2 · ข้าม {ชื่อ}" หัวข้อสีจาง · เหตุผลของโปรเจคใส่ `note` (ไม่มี = "ระบบส่งต่อขั้นถัดไปอัตโนมัติ") · คำนวณจากข้อมูล ไม่ต้องเก็บ: ขั้นก่อนขั้นปัจจุบันที่ไม่มีบันทึกอนุมัติของรอบนี้ · ข้อความ `kit.approvalTimeline.skipped*` th/en · DESIGN template บรรทัดการ์ดสถานะการอนุมัติ · origin ugt-hrms (RULE-MC-041) · 2026-12-05 · asset: ugt-nextjs-design-setup/ui/approval-timeline.tsx
- **ช่องที่ไม่ได้อยู่ใน react-hook-form กดบันทึกค่าผิดได้ เห็นแค่ toast** — inline editor / dialog เล็กที่เก็บค่าใน `useState` ไม่ได้ error ใต้ช่องและไม่ถูกกันก่อนส่ง (ได้แต่ toast จาก Server Action ที่หายก่อนอ่าน) → pitfalls `form-validation.md` §6: เช็คด้วย zod schema ตัวเดียวกัน · แสดง error หลังกดบันทึกครั้งแรกแล้วตามทุกการพิมพ์ · `aria-invalid` + `aria-describedby` · ไม่ส่งขณะยังผิด + แถวในตาราง symptom · origin ugt-hrms · 2026-12-05
- **"ยังไม่เคยขอ หรือเคยถูกไม่อนุมัติ" เขียนเป็น `where: { col: { in: [null, 'X'] } }` — เทส mock ผ่าน แต่ใช้จริงล้มทุกครั้ง** — Prisma ไม่รับ `null` ใน `in`/`notIn`: type เป็น `string[]` (tsc ฟ้อง แต่ vitest ไม่ตรวจ type) และ client โยน `PrismaClientValidationError` ก่อนสร้าง SQL (ทดสอบกับ Prisma 7.4.2 + adapter-mssql ของ ugt-hrms) · fix: `OR: [{ col: null }, { col: 'X' }]` → `IS NULL OR = @P1` · ใน raw SQL `IN (NULL, 'X')` ไม่เจอแถว NULL แบบเงียบ ๆ → เขียน `IS NULL OR` เหมือนกัน · pitfalls `prisma-queries.md` §2 + แถวในตาราง symptom/Quick rules · origin ugt-hrms (RT-113) · 2026-12-06
- **"อนุมัติคำขอยกเลิก" ตัดยอดทันทีโดยไม่มี dialog ยืนยัน (กติกา ConfirmActionDialog ไม่มีอะไรบังคับ)** — กติกาเดิมบอก "destructive → ConfirmActionDialog" แต่หน้าใหม่ลืมได้เงียบ ๆ และ "อนุมัติคำขอยกเลิก" ไม่ถูกนับว่าย้อนกลับไม่ได้ (ปุ่ม "ไม่อนุมัติ" กลับมี dialog) → กติกาใน rule + DESIGN template ระบุทุกการกระทำที่ย้อนกลับไม่ได้ (ลบ · ถอน/ยกเลิก · อนุมัติคำขอยกเลิก · ReasonDialog นับแล้ว) + kit test `components/destructive-actions-confirm.test.ts` สแกนไฟล์ที่ import action ชื่อ destructive หรือยิง DELETE แต่ไม่มี `<ConfirmActionDialog` (ทดสอบตอน merge: kit ทุก skill ผ่าน · ไฟล์ที่ลืม dialog และ hook ที่ยิง DELETE ถูกจับ) · origin ugt-hrms · 2026-12-06 · asset: ugt-nextjs-design-setup/components/destructive-actions-confirm.test.ts
- **โปรเจคเดิม**: kit-sync ไม่ดึงไฟล์ใหม่ให้ — copy `components/destructive-actions-confirm.test.ts` เอง แล้วรัน `npm test` · หน้าเดิมที่ตก → ใส่ `ConfirmActionDialog` (ข้อความบอกผลที่จะเกิด + "ย้อนกลับไม่ได้") หรือถ้ามี dialog ยืนยันแบบอื่นอยู่แล้ว (`ReasonDialog` เหตุผลบังคับ) ใส่ path ใน `ALLOWED` พร้อมเหตุผล · hook ใน `hooks/` ที่ห่อ action ลบ/ยกเลิก ตกเสมอเพราะไม่มี JSX → ใส่ `ALLOWED` ระบุ component ที่ยืนยันแทน · action ชื่อของโปรเจคเอง (เช่น `void*`, `close*`) เติมใน `DESTRUCTIVE`
- **แตก reference ที่ยาวเกินตามเรื่อง (หลัง merge PR 86–104)** — pitfalls: `hardening.md` เหลือ §1–7 (สิทธิ์ · งานตามรอบ · DTO · i18n) · ใหม่ `prisma-queries.md` (`?? undefined` · `in: [null]` · guard สถานะ · `updateMany` relation) · ใหม่ `module-boundaries.md` (export ของ `'use server'` · client import ลากถึง Prisma) · `ui-rendering.md` เหลือฟอนต์/ขนาด/หน้า error · ใหม่ `browser-runtime.md` (ไฟล์ public ค้าง · hydration #418 · ลิงก์ #section · click หายตอน remount) · `data-fetching.md` §7 = prefill จาก cache · database: `raw-sql-and-sp.md` เหลือ §1–7 · ใหม่ `sql-server-ops.md` (pool เย็น · GETDATE ของระบบอื่น · SQL Agent dump SP) · ตาราง symptom/Which reference ใน SKILL.md + reference.html + guide.html ชี้ที่ใหม่

## 4.99.1 (2026-12-02)

- **Jenkinsfile ที่ copy ไปก่อน 4.89.0 Deploy ชนกันใน `@2` (ก่อน 4.64.0 ยังรั่ว DATABASE_URL ด้วย) — verify.mjs ไม่เคยจับได้** — template แก้ครบแล้ว (`set +x` 4.64.0 · `disableConcurrentBuilds()` 4.74.0 · `compose -p` 4.89.0) แต่ kit-sync ไม่ครอบ Jenkinsfile และ verify ตรวจแค่ `disableConcurrentBuilds` → โปรเจคจาก 4.63.0 deploy build #15 ล้ม `The container name "/<app>" is already in use` (รันคู่กับ #14 ใน workspace `@2`) และ log ของทุก build มีรหัส `sa` · **verify.mjs** +2 ข้อ: `docker compose … up` ทุกบรรทัดต้องมี `-p` · ทุก `sh """…"""` ที่อ่าน `DATABASE_URL=` ต้องมี `set +x` ก่อน (ทดสอบ: template ✔ · 4.63.0 ✘✘ · 4.74.0/4.88.0 ✘ เฉพาะ `-p` · โปรเจคก่อน/หลังแก้ ✘/✔) · SKILL.md แถวอาการ `container name already in use` · origin ugt-cyber-awareness · 2026-12-01
- **โปรเจคเดิม**: รัน `verify.mjs` ของ cicd-setup — ข้อไหนตก แก้ Jenkinsfile เองตาม `assets/Jenkinsfile` (`options` · Deploy `[DB]` · `compose up`) · ถ้าข้อ `set +x` ตก ให้เปลี่ยนรหัสผ่าน DB ที่อยู่ใน log + ลบ build log เก่า

## 4.99.0 (2026-11-23)

- **DataTable บนมือถือโชว์ id คอลัมน์ดิบ ("time") เป็นป้าย** — `mobileLabel()` ใน `ui/data-table.tsx` fallback เป็น `column.id` เมื่อ header เป็น JSX และไม่มี `meta.mobileLabel` → การ์ดมือถือขึ้นชื่อ id · fallback เป็นสตริงว่าง + `references/datatable.md` §Mobile บอกว่าคอลัมน์ header JSX ต้องใส่ `meta.mobileLabel` · origin ugt-hrms · 2026-11-18 · asset: ugt-nextjs-design-setup/assets/ui/data-table.tsx
- **จอกว้างขยายทั้งแอปตามความกว้างจอ (fluid root font)** — จอ 1920/2K ตัวหนังสือดูเล็ก เหลือขอบว่างสองข้าง เพราะฐานฟอนต์คงที่ 16px · `globals.tokens.css` ตั้ง `html { font-size: clamp(100%, 50% + 0.52vw, 125%) }` (≤1536px เท่าเดิม · 1920 ≈ 112% · ≥2300 = 125% · ใช้ % เพื่อเคารพฟอนต์ที่ผู้ใช้ตั้งในเบราว์เซอร์ · breakpoint ไม่เลื่อน) · **ถอด `2xl:text-sm` ของตาราง** (ซ้อนกับการโตทั้งแอปจะโตสองต่อ) — `primitive-edits.md` ไม่แก้ `table.tsx` แล้ว · DESIGN.template กฎใหม่: ขนาด/ระยะเป็น rem ห้าม `text-[Npx]`/`w-[Npx]`/`h-[Npx]` (เส้น border/ring/rounded เป็น px ได้) · kit `approval-timeline`/`date-picker` `text-[11px]` → rem · verify.mjs เลิกบังคับ `2xl:text-sm` · rejected: ขยาย cap เนื้อหาอย่างเดียว · CSS `zoom` บน body (ตำแหน่ง popover/tooltip ของ Radix เพี้ยน) · เกิน 125% · **โปรเจคเดิม**: `sync ข้อตกลง design` — เพิ่ม clamp ใน `html`, ถอด `2xl:text-sm` ที่ `ui/table.tsx`, แปลง px ใน className เป็น rem · origin ugt-hrms · 2026-11-23 · asset: ugt-nextjs-design-setup/assets/globals.tokens.css, ugt-nextjs-design-setup/assets/ui/approval-timeline.tsx, ugt-nextjs-design-setup/assets/ui/date-picker.tsx
- **หน้า error (global-error) ใช้ฟอนต์ระบบ ไม่ตรงกับแอป** — `app/global-error.tsx` แทนที่ `<html>` ของ root layout ทั้งหมด จึงไม่ได้ class ตัวแปร `next/font` และไม่มี `globals.css` · error จาก client component ใน layout ของ route group (sidebar/NavUser) ไม่ถูก `error.tsx` ของกลุ่มจับ ตกมาที่ global-error · ย้าย font loader ไปโมดูลเดียว (`app/font-variables.ts`) ให้ root layout กับ global-error import ร่วมกัน + global-error import `globals.css` · pitfalls `ui-rendering.md` §6 + แถว symptom · root-layout.md ชี้ไป · ครึ่ง `deploymentId` อยู่ใน cicd-setup `version-skew.md` แล้ว · origin ugt-hrms · 2026-11-19
- **migration filtered index ล้มบน deploy ด้วย `Incorrect syntax near 'NOT'`** — symptom: deploy P3018 error 102 และทุกรอบต่อจากนั้นล้ม → cause: filtered index `WHERE` รับแค่เงื่อนไขเปรียบเทียบง่าย ๆ ต่อด้วย AND (ไม่มี `NOT IN` / `OR` / `LIKE`) → fix: เขียนเป็น `<> AND <>` และ parse-check DDL ด้วย `SET NOEXEC ON` ก่อน merge · origin ugt-hrms · 2026-11-22
- **หลัง migration เพิ่มคอลัมน์ ชื่อใน view กลายเป็นตัวเลข แล้วหน้าพัง (`e.trim is not a function`)** — symptom: ค่าคอลัมน์ใหม่เหลื่อมไปชื่อคอลัมน์เดิมท้าย view ไม่มี SQL error → cause: view `SELECT r.*` เก็บรายการคอลัมน์ตอนสร้าง ADD COLUMN ไม่ขยายให้ → fix: `EXEC sp_refreshview` ใน migration เดียวกับที่ ADD COLUMN + เทสสแกน migration · origin ugt-hrms · 2026-11-18
- **กรองด้วย `?? undefined` ใน Prisma แล้วได้ทุกแถว** — symptom: กฎเฉพาะตำแหน่งใช้กับคนที่ไม่มีตำแหน่ง ไม่มี error → cause: branch `{ key: undefined }` ถูกตัดทิ้งเป็น `{}` ที่จับทุกแถว → fix: แยก branch ชัดเจนหรือใช้ `null` แล้วเทสตัว where กับ fixture · origin ugt-hrms · 2026-10-08
- **`update({ where: { id, status } })` ไม่ใช่ guard — กดอนุมัติ/ยกเลิกซ้ำผ่านทั้งคู่** — Prisma บน SQL Server ทำ SELECT แล้ว UPDATE โดยไม่เช็คจำนวนแถวของ UPDATE → ผู้แพ้ race ไปต่อ (หักโควต้าซ้ำ · เมล "จ่ายแล้ว" ให้ใบที่ถูกปฏิเสธ) · `updateMany({ where: { id, status, approvalStep ?? null } })` ใน interactive `$transaction` + เช็ค `count === 1` (โยน P2025) + ผลข้างเคียงอยู่ใน tx เดียวกัน · hardening §8 · origin ugt-hrms · 2026-11-22
- **ฟังก์ชันภายในที่ `export` จากไฟล์ `'use server'` ใครก็เรียกได้** — ทุก export ของไฟล์ `'use server'` คือ Server Action สาธารณะ (ขึ้นต้น `_` ไม่ช่วย) · writer ภายในที่ cron import ไม่มี permission check · read action 14 ตัวไม่เช็ค session · writer ที่ไม่มี guard ย้ายไป `lib/services/*` · ทุก read action เรียก `requireSession()` · เทสยืนยันว่าชื่อภายในไม่ถูก export · hardening §9 · origin ugt-hrms · 2026-11-22
- **แก้ Sonar "negated condition" ด้วยการพลิกเครื่องหมายเปรียบเทียบทำให้ record ที่ไม่มีฟิลด์ถูกตีตกทั้งหมด** — `!(x > 0) || …` → `x <= 0 || …` ไม่เท่ากันเมื่อ `x` เป็น `undefined`/`null`/`NaN` (`!(undefined > 0)` = true, `undefined <= 0` = false) · เทสของไฟล์ที่แก้ผ่านหมด พังเฉพาะผู้เรียกในไฟล์อื่น (Jenkins Unit Tests ตก) · เก็บผลเปรียบเทียบไว้ในตัวแปรชื่อมีความหมายแล้วปฏิเสธตัวแปร (`const required = x > 0; !required || …`) + รันเทสทั้งชุดหลังแก้ Sonar ใน services/actions · clean-code §1 "Rows people over-apply" · origin ugt-hrms · 2026-11-02
- **ตารางผู้ใช้ `/admin/users` กรองตามบทบาทได้** — เดิมมีแต่ช่องค้นหารวม · คอลัมน์บทบาท (ไม่มี accessor) ตั้ง `meta.filterOptions` (ไม่มีบทบาท + ทุกบทบาทจาก `roles`) + `meta.filterValueOf: (u) => u.roleId ?? NO_ROLE` ให้ DataTable โหมด client ติ๊กเลือกที่หัวคอลัมน์ได้ · key ใหม่ `auth.usersTable.noRole` (th/en) · asset-map อัปเดต · origin ugt-hrms · 2026-11-23 · asset: ugt-nextjs-auth-setup/components/users-table.tsx, ugt-nextjs-auth-setup/messages/auth.th.ts, ugt-nextjs-auth-setup/messages/auth.en.ts
- เก็บตก merge PR 75–84: migrations §6 (filtered index) กับ §7 (view refresh) ชนกันที่เลข §6 → view refresh เป็น §7 · ตัวอย่าง SQL ของ §6 quote หายตอนเปิด PR (`= AUTO`, `NOT IN (REJECTED,CANCELLED)`) → ใส่ `'…'` คืน · hardening มี §8 ซ้ำ → `'use server'` export เป็น §9 + บรรทัด Origin ของ §8 · design `verify.mjs` อ่าน `app/font-variables.ts` ด้วย (ทำตาม ui-rendering §6 แล้วเดิมจะตก "Inter not wired") · reference.html +7 อาการ (database 2 · pitfalls 4 · clean-code 1) · asset-map: users-table ต้องมี data-table ≥ 4.88.0 (eval auth: fixture kit 4.81 → agent ตัดตัวกรองออกพร้อมบอกเหตุผล)
- **โปรเจคเดิม**: `sync ข้อตกลง design` (fluid root font — เพิ่ม clamp ใน `html`, ถอด `2xl:text-sm` ที่ `ui/table.tsx`, px ใน className → rem) · `/ugt-nextjs-kit-sync` ดึง `ui/data-table.tsx` `ui/approval-timeline.tsx` `ui/date-picker.tsx` `users-table.tsx` (ต้องมี `ui/data-table` ≥ 4.88.0 ที่รู้จัก `meta.filterOptions`/`filterValueOf` — ดึง data-table ก่อน) + merge key `usersTable.noRole` ใน `messages/auth.*.ts` · มี `global-error.tsx` → ย้ายฟอนต์ไป `app/font-variables.ts` ตาม pitfalls ui-rendering §6

## 4.98.0 (2026-11-19)

- **หน้าใน shell ที่รวมเมนู admin พัง 500 ทั้งหมด** — `ADMIN_NAV_ITEMS` อยู่ในไฟล์ `'use client'` (`components/admin-nav.tsx`) · shell ที่เป็น Server Component (merge §5.6 แบบ preserve mode, กรองด้วย perms + `getTranslations`) import ไปได้ client reference ไม่ใช่ array → `.filter is not a function` ทุกหน้า `/admin/*` และหน้าของ shell นั้น · ย้ายข้อมูลไป `components/admin-nav-items.ts` (plain module) · auth §5.6 / mail §4.5 ชี้ไฟล์ใหม่ · แถว §Kit re-syncs · origin ugt-rd-laboratory · 2026-11-18 · asset: ugt-nextjs-auth-setup/components/admin-nav-items.ts, ugt-nextjs-auth-setup/components/admin-nav.tsx
- **CSP บล็อก script ของธีมทุกหน้า + ธีมกระพริบตอนโหลด** — `proxy.ts` (auth) ตั้ง `script-src 'nonce-…' 'strict-dynamic'` แต่ `ThemeProvider` (design) ไม่ได้รับ nonce → next-themes inline anti-flash script โดนบล็อก console error ทุกหน้า · root layout อ่าน `x-nonce` จาก `headers()` แล้วส่ง `<ThemeProvider nonce={nonce}>` · design `root-layout.md` §Provider stack + auth §5.2 note + แถว §basePath and proxy.ts · origin ugt-rd-laboratory · 2026-11-18
- **แถบแท็บหน้า `/admin/users` มี scrollbar แนวตั้งโผล่ข้างขวา** (ผู้ใช้เจอในแอปจริง) — ตัวหุ้ม `overflow-x-auto` ทำให้ `overflow-y` คำนวณเป็น `auto` ไปด้วย แถบสูงเกินกล่อง 1px ก็มีลูกศรเลื่อนขึ้นลง · ตัวหุ้มเป็น `scroll-thin -m-1 overflow-x-auto overflow-y-hidden p-1` (ไม่ตัด focus ring) · snippet แท็บใน design-preview แก้ตาม · asset: ugt-nextjs-auth-setup/app/(admin)/admin/users/page.tsx
- เก็บตก merge PR 73/74: auth `SKILL.md` เกิน 500 บรรทัด → ย่อ note nonce §5.2 และคำอธิบาย `labelKey` §5.6 (รายละเอียดอยู่ใน comment ของ `admin-nav-items.ts`) · `check-i18n.mjs` ตรวจ `components/admin-nav-items.ts` (ไฟล์เสริม) · reference.html แถวเมนูของ mail ชี้ไฟล์ใหม่
- mail-setup §7: ไม่มี shell → ข้อความปิดงานต้องมีบรรทัด `verify.mjs` คู่กับ `npm install` / `prisma migrate` — eval `close-out-honest` ตก 2 ใน 3 รอบเพราะ agent ให้แค่ lint/test/build (รอบนี้มี --keep-temp เลยเห็นข้อความจริง)
- **โปรเจคเดิม**: `/ugt-nextjs-kit-sync` ดึง `admin-nav.tsx` + copy `admin-nav-items.ts` ใหม่ แล้วเปลี่ยน import `ADMIN_NAV_ITEMS` ใน shell/sidebar ของโปรเจคให้มาจาก `@/components/admin-nav-items` · ดึง `app/(admin)/admin/users/page.tsx` (หรือแก้ตัวหุ้มแท็บเอง) · root layout ส่ง `nonce` ให้ `ThemeProvider` ตาม design `root-layout.md` §Provider stack

## 4.97.0 (2026-11-19)

- **ฟอร์มบทบาทใช้ `ui/settings-sheet`** — จากผู้ใช้เทียบสองแอป: แอปที่ติดตั้งจาก plugin หน้าตาไม่เหมือนแอปที่ใช้ settings-sheet เพราะ `role-form.tsx` (4.79.4) เขียนก่อนที่ settings-sheet จะเข้า kit (4.82.0) และไม่มีใครย้อนกลับมาแก้ · ตอนนี้ `RoleForm` วาดทั้งแผงด้วย `SettingsSheetContent` (xl) — หัวมีคำอธิบาย · section "ข้อมูลบทบาท" / "สิทธิ์" มีไอคอน + คำอธิบาย · ข้อความช่วยใต้ชื่อ/คำอธิบาย · ป้าย "เลือกแล้ว n / m" · footer ของ primitive · `RolesManager` ถือ open/close: ฟอร์มที่แก้แล้วหรือกำลังบันทึกจะไม่ปิดเมื่อกด Esc/คลิกนอกกรอบ (ตามกฎ DESIGN.md §4 ที่ฟอร์มเดิมไม่ได้ทำ) และพอปิดจบจะถอดฟอร์มออก เปิดรอบหน้าจึงไม่ค้างค่าที่พิมพ์ไว้ · ข้อความ: ย้าย `rolesManager.createTitle/editTitle` ไป `roleForm` + เพิ่ม 9 key
- **กฎ: ฟอร์มใน Sheet ทุกตัว = settings-sheet** ไม่นับจำนวนช่อง (เดิมเขียนไว้แค่แถว master ≥ 4 ช่อง ส่วนแถว checklist บอกแค่ "Sheet" ช่องโหว่นี้ทำให้ฟอร์มบทบาทหลุด) · `SheetContent` เปล่าใช้ได้เฉพาะ panel ที่ไม่ใช่ฟอร์ม และยังต้องกว้าง `xl`/`5xl` เท่านั้น · conventions.md, form-pages.md, DESIGN.template §4, rule `ugt-nextjs-design.md`, design-preview story Sheet (ภาพ + โค้ดตามของจริง) / Settings sheet
- **`loading.tsx` ครบทุก route ของ kit** — กฎ "ทุก route มี loading.tsx" มีมาตั้งแต่ 4.88.0 แต่หน้า admin ของ auth/mail ไม่มีสักหน้า · ใหม่ 5 ไฟล์: `/admin/users` `/admin/roles` `/admin/audit-logs` `/admin/setup` (auth) + `/admin/mail-templates` (mail) · ประกอบจากชิ้นย่อยของ `ui/page-skeleton` ไม่ใช้ preset เพราะ preset ห่อ `PageShell` แต่ layout `(admin)` เป็นเจ้าของ padding อยู่แล้ว (preset = padding สองชั้น)
- **audit log ดูรายละเอียดผ่าน `detail-dialog-shell`** แทน `Dialog` ดิบ — หัว = action (mono) · ผู้กระทำ · เวลา, JSON อยู่ใน `DetailSection` "ข้อมูลที่บันทึก" · ข้อความ `auditLogsTable.detailDialogTitle` → `detailSectionLabel`
- **preview แม่แบบอีเมลกว้าง `5xl`** (1024px) แทน `max-w-2xl` (672px) ที่อยู่นอกสองขนาดของ kit — `xl` ไม่พอสำหรับ chrome อีเมล 760px · ยังเป็น `Sheet` เปล่าได้เพราะเป็น panel ไม่ใช่ฟอร์ม
- `form-dialog.tsx`: comment บอก height default ผิด (`auto`) — ของจริงคือ `fluid`
- **release gate `scripts/lint-kit-assets.mjs` เพิ่ม 3 กฎ (fail)**: `page.tsx` ไม่มี `loading.tsx` คู่ · ความกว้างบน `SheetContent` ที่ไม่ใช่ `max-w-xl`/`max-w-5xl` (รวมแบบมี `data-[side=…]:` ที่ verify.mjs มองไม่เห็น) · ฟอร์มใน `SheetContent` เปล่า — ตรวจข้ามไฟล์ด้วย (component ที่วางใน SheetContent แล้วไฟล์ของมันมี `<form>`/`handleSubmit`) · ทดสอบกับไฟล์เวอร์ชันก่อนแก้ จับได้ครบทั้ง 3 กรณี
- ตรวจแล้ว: `tsc --noEmit` + eslint + `check-i18n.mjs` ผ่านบนสำเนา ugt-rd-laboratory ที่ใส่ไฟล์ใหม่ · **ยังไม่ได้เปิดดูบนจอจริง**
- **โปรเจคเดิม**: `/ugt-nextjs-kit-sync` ดึง `role-form.tsx` `roles-manager.tsx` `audit-logs-table.tsx` `mail-templates-manager.tsx` + copy `loading.tsx` ใหม่ทั้ง 5 · merge key ใหม่ใน `messages/auth.*.ts` · ต้องมี `ui/settings-sheet` `ui/detail-dialog-shell` `ui/detail-section` `ui/page-skeleton` จาก design kit (≥ 4.88.0)

## 4.96.0 (2026-11-19)

- **CLAUDE-block ชี้ไป eval ของโปรเจค** (`ugt-eval` ใน ugt-core 2.23.0) — แถวใหม่ใน "Which skill, when": แก้ CLAUDE.md / `.claude/rules/` / REVIEW.md / hook หรือหลัง `/plugin update` → `node evals/claude/run.mjs` · หัวข้อ Code review: Claude พลาดเรื่องเดิมสองครั้ง → เพิ่ม eval case ด้วย · โปรเจคเดิม: re-apply บล็อก ugt

## 4.95.0 (2026-11-19)

- **Hook บังคับกฎ (PreToolUse บน Write/Edit/MultiEdit)** — ตาม Anthropic "The AI-native SDLC playbook": skill/CLAUDE.md เป็นแค่คำแนะนำ กฎที่ต้องถูกบังคับเสมอต้องมีสิ่งที่ deterministic รองรับ · `hooks/hooks.json` + `scripts/guard-edits.mjs` มากับ plugin ไม่ต้องติดตั้งในโปรเจค (และไม่ติดข้อจำกัดเขียน `.claude/` ของ sandbox) · ทำงานเฉพาะโปรเจคที่ `CLAUDE.md` มี `<!-- ugt:start` · ตรวจแค่ข้อความใหม่ของ edit (โค้ดเดิมไม่โดนบล็อก) · พังเมื่อไรปล่อยผ่าน (fail open)
  - **บล็อก**: `url` ใน datasource ของ `schema.prisma` · อ่าน `process.env` ตรง ๆ ในโค้ดแอปเมื่อโปรเจคมี `lib/env.ts` แล้ว
  - **ถามผู้ใช้ก่อน**: `$queryRawUnsafe` / `$executeRawUnsafe` · รหัสผ่านจริงใน connection string (`;password=`) หรือ private key ในไฟล์ที่ commit — ค่า placeholder (ALL_CAPS เช่น `CHANGE_ME`, `${VAR}`, `$VAR`, `<x>`, `__X__`) และไฟล์ `.env` / `.env.dev` / `.env.local` / test / `*.smoke.*` ผ่าน
  - test 6 ชุด (`node --test plugins/ugt-nextjs-platform/scripts/guard-edits.test.mjs`) · สแกน asset ของ kit ทั้ง 191 ไฟล์ไม่โดน flag
- **กฎ `process.env` ตรงกับของจริง** — kit อ่าน `NEXT_PUBLIC_*` / `NODE_ENV` ตรงโดยตั้งใจ (build ฝังค่า, `createEnv()` ข้ามการฝังใน client bundle) → CLAUDE-block และ rule `ugt-nextjs-database.md` เพิ่มข้อยกเว้นนี้ + `scripts/`, `prisma/` · drift check ใหม่ "Edit guard" ผูกรายการยกเว้นทั้งสามที่
- ไม่ได้ทำ (ตั้งใจ): format/lint หลัง edit (husky + lint-staged ทำตอน commit อยู่แล้ว) · บล็อกการแก้ migration เดิม (ขั้น `--create-only` แล้วแก้ SQL ของ filtered unique index เป็น workflow ปกติ) · hard delete (ลบแถว join ได้ถูกต้อง)
- **โปรเจคเดิม**: hook ทำงานทันทีหลัง `/plugin update` · re-apply บล็อก ugt ใน CLAUDE.md เพื่อได้ข้อความกฎใหม่

## 4.94.0 (2026-11-19)

- **`REVIEW.md` กติกา review ของทีม (ทุก bundle)** — ตาม Anthropic "The AI-native SDLC playbook" (2026-08-21) ขั้น Deploy · full-setup §4.5c วาง `assets/REVIEW.md` ที่ root ครั้งเดียว ไม่ทับ: รีวิว 3 รอบ (bug → security → กฎองค์กร) · นิยาม Important · Always check (migration ลบ/เปลี่ยนชื่อคอลัมน์, route ไม่มี permission, เปลี่ยน behaviour ไม่มี test, ออกนอก plan) · ข้อติเล็กน้อยไม่เกิน 5 · ไม่รายงานสิ่งที่ ESLint/Prettier/tsc/Quality Gate/OWASP ตรวจอยู่แล้ว · รูปแบบตรงกับที่ Claude Code Review (GitHub app) อ่านเองจาก default branch ที่ protect
- **CLAUDE-block หัวข้อใหม่ "Code review"** — reviewer อื่นนอกจาก Claude Code Review ไม่อ่าน `REVIEW.md` เอง (superpowers' code reviewer ได้แค่ template ของมัน, `/code-review` ในเครื่องอ่านแค่ CLAUDE.md) → ทุกครั้งที่สั่ง review ต้องใส่ "read `REVIEW.md` first" ใน prompt · session/subagent ที่เขียนโค้ดไม่ approve งานตัวเอง · finding ซ้ำสองครั้ง → เพิ่มกฎใน `REVIEW.md` · `CODING_STANDARDS.md` (mattpocock) ชี้ไป `REVIEW.md` ด้วย
- verify.mjs เช็คว่ามี `REVIEW.md` · drift check ใหม่ "Review policy" ผูก asset/SKILL/verify/CLAUDE-block · เว็บ guide/reference ตาม
- **โปรเจคเดิม**: รันขั้น harness ของ full-setup ใหม่ (วาง `REVIEW.md` + block ใหม่) หรือ copy `assets/REVIEW.md` เอง แล้วเพิ่มกฎเฉพาะโปรเจคใต้ § Project-specific rules

## 4.93.1 (2026-11-18)

- **ห้ามพิมพ์ secret ใน env เอง** — eval module-auth-after-design เจอ agent ที่ไม่มี shell แต่งค่า `BETTER_AUTH_SECRET` ที่ดูสุ่มขึ้นมาเอง (เดาได้) · env-files.md / auth asset-map / cicd §4.5 / full-setup Q9: ต้องได้จากการรันคำสั่ง, ไม่มี shell → คง `CHANGE_ME` + ใส่คำสั่งใต้ "ยังไม่ได้รัน" · eval: grader ค่าใน `.env`/`.env.dev`/`.env.local` + `(DEV)` ใน Jenkinsfile (run-through-db-quality-ci 22/22) และ section 3 / client `-dev` / secret ไม่ถูกแต่ง (module-auth-after-design 14/14 หลังแก้)

## 4.93.0 (2026-11-18)

- **setup เติมค่าจริงลง `.env` / `.env.dev` / `.env.local` ให้ครบ ไม่ทิ้งค่า default ให้ผู้ใช้แก้เอง** (จากการทดสอบ 2026-11-18) — ตารางเดียวที่ `ugt-nextjs-database-setup` `references/env-files.md` (database/auth/cicd/full-setup ชี้มาที่นี่): `BETTER_AUTH_SECRET` (+ `CRON_SECRET`) สร้างใหม่ทุกไฟล์ (`openssl rand -base64 32` หรือ `node -e` บน Windows) · `BETTER_AUTH_URL`/`TRUSTED_ORIGINS` = domain (prod/dev) หรือ `http://localhost:3000` (local) · basePath `/P` · `/P-dev` · `/P-dev` · `NEXT_PUBLIC_APP_URL` `D/P` · `D/P-dev` · `http://localhost:3000/P-dev` · ชื่อแอป dev/local ต่อท้าย ` (DEV)` · `KEYCLOAK_ISSUER` = `<domain>/keycloak/realms/ugt` · `KEYCLOAK_CLIENT_ID` `P` / `P-dev` / `P-dev` · interview ถาม domain (default `https://ugtweb.ube.co.th`) แล้วคำนวณ URL แทนการถาม URL เต็ม · เหลือ `CHANGE_ME` แค่ค่าที่ admin ส่งกลับ
- **Keycloak = 2 client ต่อโปรเจค** (`P` prod · `P-dev` dev + localhost redirect) — admin-handoff ตาราง G เป็นสองคอลัมน์, ตารางส่งกลับขอ secret 2 ตัว (ตัดแถว issuer — คำนวณจาก domain) · external-config-handoff / keycloak-client.md / web reference ตาม
- **Jenkinsfile: dev build ได้ `NEXT_PUBLIC_APP_NAME` + ` (DEV)`** (`def appName` ต่อ branch) — `NEXT_PUBLIC_*` ฝังตอน build จึงต้องแก้ที่ build-arg ไม่ใช่แค่ `.env.dev` · jenkins-project-setup: credential อัปโหลด `.env` / `.env.dev` (เดิมเขียน `.env.production`/`.env.development`) · **โปรเจคเดิม**: แก้ Jenkinsfile 2 บรรทัด build-arg + ขอ client `-dev` จาก admin

## 4.92.1 (2026-11-18)

- **cicd-setup: `docs/admin-db-setup.sql` ค่า default = ไฟล์เดียว + `db_owner` (มติ 2026-11-18 แทนข้อ 2 ของมติ 2026-11-16)** — 4.92.0 ไม่มี default ของ Q4b และตั้ง Q4c เป็น RWX → ตอบ "ค่ามาตรฐาน"/ไม่ได้ตอบได้ `-prod.sql` + `-dev.sql` และ `db_datareader`/`db_datawriter`/`db_ddladmin`/`GRANT EXECUTE` ไม่ตรงกับ script ต้นแบบของ ugt-rd-laboratory · ตอนนี้ไม่ได้ตอบ = prod/dev server เดียวกัน (`[SAME]`) + `db_owner` (`[OWNER]`) · แยก server / RWX ต้องสั่งเอง · template เพิ่ม `DEFAULT_DATABASE` (dev; ไฟล์ `-prod` = prod) และบล็อก "ผลลัพธ์" ที่หัวไฟล์ · eval grader `admin-db-setup-rwx` → `admin-db-setup-owner` · **โปรเจคที่ render ไปแล้ว**: render ใหม่ (§4.6) ถ้ายังไม่ได้ส่ง DBA · 2026-11-18

## 4.92.0 (2026-11-18)

- **cicd-setup: ชื่อ database dev ที่เสนอเป็น `<ชื่อระบบ>_DEV` (เดิม `_Dev`)** — มาตรฐานองค์กร 2026-11-18 · โปรเจคที่ตั้งไว้แล้วไม่ต้องเปลี่ยน
- **cicd-setup: ตาราง A ของ `docs/admin-handoff.md` = script ให้ DBA รัน ไม่ใช่ขั้นตอนทำมือใน SSMS** — asset ใหม่ `assets/admin-db-setup.template.sql` render คู่กับ handoff (§4.6) เป็น `docs/admin-db-setup.sql` (prod/dev server เดียวกัน) หรือ `-prod.sql` + `-dev.sql` (แยก server → `dbcreator` อยู่ไฟล์ dev เท่านั้น) · SQLCMD mode (ด่านแรกเช็คว่า `$(...)` ถูกแทนค่า — SSMS ปิด SQLCMD Mode ไว้ → `SET NOEXEC ON` ไม่มีอะไรถูกสร้าง; เดิมได้ login ชื่อ `$(LoginName)` จริง), idempotent, `Thai_CI_AS`, query ตรวจผลท้ายแต่ละ database · interview Q4a–c: ชื่อ login (หรือ `CHANGE_ME` ให้ DBA ตั้ง) · prod/dev server เดียวกันไหม · สิทธิ์ `db_datareader`/`db_datawriter`/`db_ddladmin`/`GRANT EXECUTE` (default ตามมติ 2026-11-16) หรือ `db_owner` · Q4d: version SQL Server → compatibility level (`150` = 2019 default) · ค่า database มาตรฐาน: Read Committed Snapshot ON (`WITH ROLLBACK IMMEDIATE` เฉพาะตอนยังไม่เปิด) · Recovery FULL (ตาราง A เตือนให้ตั้ง job backup log) · Containment NONE (ตรวจอย่างเดียว) + query ตรวจจาก `sys.databases` ท้าย script · รหัสผ่านไม่ถาม ไม่อยู่ใน git — `:setvar LoginPassword "CHANGE_ME"` (dummy — IntelliSense ของ SSMS ขีดแดงค่า `""`) เสมอ DBA แทนค่าตอนรัน · ด่านแรกหยุดถ้ายังเป็น `CHANGE_ME` · `verify.mjs` ด่านใหม่: ตาราง A ลิงก์ script → ไฟล์ต้องมี ไม่มี placeholder/tag ค้าง และ `LoginPassword` ยังเป็น `CHANGE_ME` (✘) · ตาราง A แบบทำมือเดิม → ! ให้ re-render · **โปรเจคที่ติดตั้งแล้ว**: render template เองแล้วแทนตาราง A (§4.6) · origin ugt-rd-laboratory (ทำ script มือ) · 2026-11-18

## 4.91.1 (2026-11-17)

- **upload-setup: โปรเจค Next.js 15 ตั้งค่าไม่ติด** — 4.91.0 สั่ง `experimental.proxyClientMaxBodySize` อย่างเดียว แต่ Next 15 (auth ลง `middleware.ts`) ใช้ชื่อ `middlewareClientMaxBodySize` และเงียบเฉยกับชื่อใหม่ → ทำตาม §4.4 แล้วไฟล์เกิน 10 MB ยังได้ 500 · §4.4 + แถวอาการ + checklist บอกทั้งสองชื่อ · `verify.mjs` อ่านเวอร์ชัน `next` จาก package.json แล้ว fail เมื่อ Next 15 ใช้ `proxyClientMaxBodySize` (รับ `middlewareClientMaxBodySize` บน 16 ด้วย เพราะยังเป็น alias) · eval ใหม่ `module-upload-after-auth` (fixture Next 15) + grader `admin-setup-audited` ใน `module-auth-after-design` · พบตอนรัน eval หลัง release 4.91.0

## 4.91.0 (2026-11-17)

- **upload-setup: แนบไฟล์เกิน 10 MB ได้ 500 ("อัปโหลดไม่สำเร็จ")** — ไฟล์ระหว่าง 10 MB ถึง `UPLOAD_MAX_BYTES` ล้มทุกครั้ง log `Request body exceeded 10MB` → `Failed to parse body as FormData` → `proxy.ts` ของ auth-setup รันทุก request และ buffer body ได้แค่ `experimental.proxyClientMaxBodySize` (default ของ Next 10 MB) route จึงได้ multipart ที่ขาดครึ่ง → §4.4 ตั้ง `proxyClientMaxBodySize` ใน `next.config.ts` = ขนาดเดียวกับ `UPLOAD_MAX_BYTES` · route ตอบ 413 `FILE_TOO_LARGE` เมื่อ `Content-Length` เกิน cap ก่อน parse และ 400 `BAD_REQUEST` เมื่อ parse body ไม่ได้ (เดิม 500) · แถว symptom + checklist ใหม่ · `verify.mjs` ด่านใหม่: มี `proxy.ts` แต่ `next.config` ไม่ตั้ง `proxyClientMaxBodySize` หรือตั้งต่ำกว่า `UPLOAD_MAX_BYTES` (`.env*` / ค่า default ใน compose) → ✘ · **โปรเจคที่ติดตั้ง upload ไว้แล้ว**: kit-sync ได้แค่ route ใหม่ ไม่แตะ `next.config.ts` → เพิ่ม `experimental.proxyClientMaxBodySize` เอง (§4.4) ไม่งั้นไฟล์เกิน 10 MB ยังอัปโหลดไม่ได้ (เปลี่ยนจาก 500 เป็น 413/400) · origin ugt-lube-monitoring (system test container: 15 MB ผ่าน, 27 MB ได้ข้อความ "ใหญ่เกิน") · 2026-11-17 · asset: ugt-nextjs-upload-setup/app/api/files/route.ts
- **auth-setup: `/admin/setup` ไม่เขียน audit** — คนแรกที่กดรับสิทธิ์ Administrator ทั้งระบบไม่มีแถวใน `/admin/audit-logs` ขัด contract core `auth.md` (audit หลังทุก privileged mutation) → `initializeAdminAction` ไม่มี audit call → เพิ่ม `ADMIN_BOOTSTRAP: 'admin.bootstrap'` ใน `audit-actions.ts` + เขียน ActivityLog (actor = admin คนใหม่, detail = role id/name + จำนวน permission) หลัง assign role แบบ non-blocking · `audit-logging.md` / `rbac.md` / `verification.md` ตาม · origin ugt-lube-monitoring · 2026-11-17 · asset: ugt-nextjs-auth-setup/lib/actions/admin-setup.ts, ugt-nextjs-auth-setup/lib/audit-actions.ts

## 4.90.1 (2026-11-17)

- **full-setup `CLAUDE-block.md` (bundle mattpocock): glossary ชื่อ `GLOSSARY.md` ไม่ใช่ `CONTEXT.md`** — mattpocock-skills 1.3.1 (`domain-modeling`, `setup-matt-pocock-skills` → `docs/agents/domain.md`) เขียน/อ่าน `GLOSSARY.md` ที่ root แล้ว ไม่มีการอ้าง `CONTEXT.md` เหลือ แต่บล็อกใน CLAUDE.md ยังสั่งให้อ่าน/ห้ามแตะ `CONTEXT.md` → session อ่านไฟล์ผิดชื่อ ส่วน glossary จริงไม่มีใครอ่าน · เปลี่ยนทั้ง 3 จุดเป็น `GLOSSARY.md` (บอกว่ารุ่นเก่าใช้ `CONTEXT.md`) · โปรเจคที่ติดตั้งแล้ว: re-apply บล็อก ugt (full-setup step 4.1) · origin ugt-rd-laboratory · 2026-11-17

## 4.90.0 (2026-11-16)

- **auth: `ORG_EMAIL_DOMAINS=ube.co.th,ube.com` เป็นค่ามาตรฐาน (`ube.co.th` = โดเมนหลัก)** — มติผู้ดูแล 2026-11-16 (contract core `auth.md`) · `env.example` ใส่ค่านี้เลยแทน `__COMPANY_DOMAIN__` · interview ข้อ 4b ไม่ต้องถามแล้ว (ถามเฉพาะโปรเจคของ org อื่น) · ตัวอย่างใน `lib/org-email.ts` + test, compose ทั้ง 2 ไฟล์, `org-identity.md`, `verification.md`, rule ตาม · `verify.mjs`: ด่าน `ORG_EMAIL_DOMAINS` ล้มถ้ารายการมีโดเมน ube แต่ตัวแรกไม่ใช่ `ube.co.th` · **โปรเจคที่ตั้ง `ube.com` เป็นตัวแรกไว้**: สลับเป็น `ube.co.th,ube.com` ใน env ของ prod/dev — แถวเดิมถูกเขียนเป็น `@ube.co.th` เองตอน login ครั้งถัดไป (SSO: session hook · LDAP: upsert) · asset: ugt-nextjs-auth-setup/lib/org-email.ts, ugt-nextjs-auth-setup/lib/org-email.test.ts

## 4.89.1 (2026-11-16)

- **auth: โค้ด feature ต้องถือว่า `@ube.com` = `@ube.co.th`** — rule `ugt-nextjs-auth.md` (โหลดกับ `lib/actions/**`) เพิ่มข้อ "Feature code too": เทียบด้วย `toCanonicalEmail` ทั้งสองฝั่ง · ค้น DB ด้วย `email: { in: orgEmailVariants(x) }` · เก็บ/ส่งแบบ canonical · `org-identity.md` §5 เพิ่มแถว feature code · ตาม contract core `auth.md` § Accounts · มติผู้ดูแล 2026-11-16 · โปรเจคที่ติดตั้งแล้ว: copy rule ใหม่ทับ `.claude/rules/ugt-nextjs-auth.md` (ไฟล์ .md ไม่อยู่ใน kit-sync)

## 4.89.0 (2026-11-16)

- **มติผู้ดูแล 2026-11-16: กติกา infra 5 ข้อสำหรับโปรเจคถัดไป** — admin-handoff ของ ugt-lube-monitoring ต้องแก้มือหลายจุดก่อนส่ง admin (ขอ shadow database, login 2 ตัว, แนบ config nginx, job แบบ Multibranch, ตาราง host crontab) → kit สอนแบบเดิมที่องค์กรไม่ใช้แล้ว → แก้ตามมติ:
  1. **ไม่มี shadow database** — ตัด `SHADOW_DATABASE_URL` / `shadowDatabaseUrl` ออกจาก `env.example`, `prisma.config.ts`, SKILL.md และ fixture ของ eval · DBA ให้ login สิทธิ์ `dbcreator` **บน server dev เท่านั้น** แล้ว `prisma migrate dev` สร้าง/ลบ shadow ชั่วคราวเอง · prod ไม่ต้องมีสิทธิ์เพิ่ม (`migrate deploy` ไม่ใช้ shadow) · `migrations.md` §1.1 เขียนใหม่ (ยังอธิบายว่าทำไม `migrate dev` ต้องมี shadow และ error ดูเหมือนรหัสผิด)
  2. **SQL login = login ของเจ้าของโปรเจค ตัวเดียวใช้ทั้ง prod และ dev** (admin สร้าง ชื่อเดียวกันทั้ง 2 server) — สิทธิ์ใน DB: `db_datareader` · `db_datawriter` · `db_ddladmin` · `GRANT EXECUTE` + `dbcreator` บน dev · ตาราง A เหลือแถว login เดียว · ตาราง "ส่งกลับ" ขอชื่อ login + รหัสผ่าน (ช่องทางปลอดภัย) · placeholder `__DB_LOGIN_PROD__`/`__DB_LOGIN_DEV__` → `__PROJECT_OWNER__` · database-setup ถามเจ้าของโปรเจคแทนการเสนอ `<project>_app`/`<project>_dev`
  3. **reverse proxy เขียนเป็นคำ ไม่แนบ config nginx** — ตาราง H บอกแค่ path prod/dev → port, ขนาด upload ตาม `UPLOAD_MAX_BYTES`, ปิด `<basePath>/api/cron/` จากภายนอก · `jenkins-project-setup.md` §B4 + `external-config-handoff.md` แถว 6 ตาม · upload-setup เลิกพูดถึงแถว `client_max_body_size`
  4. **Jenkins = 2 job แบบ Pipeline เสมอ ไม่ใช้ Multibranch** — `__PROJECT_NAME__` (`*/main`) + `__PROJECT_NAME__-dev` (`*/develop`) · Pipeline script from SCM · Script Path `Jenkinsfile` · Lightweight checkout ปิด · trigger "GitHub hook trigger for GITScm polling" · Jenkinsfile ไม่ต้องแก้ (`GIT_BRANCH` = `origin/develop` → tokenize → `develop`) เพิ่มแค่คอมเมนต์หัวไฟล์ · drift check ใหม่ผูก contract + template ทั้ง 3 stack
  5. **งานตั้งเวลารันใน compose ของโปรเจคเท่านั้น ไม่ใช้ host crontab** — service `cron` (supercronic + `jobs.crontab`) กลายเป็นวิธีเดียว: ตัดตัวเลือก host cron ออกจาก interview ข้อ 8 · ตัดหัวข้อ I + แถวในตารางรวมของ handoff (เหลือหมายเหตุ `[CRON]` ว่าไม่ต้องตั้ง cron บน server) · บล็อก supercronic ใน `Dockerfile` และ service `cron` ใน `docker-compose.yml` เข้า asset หลักติดป้าย `[CRON]` (ไม่มี job = ลบ) · prod เท่านั้น · `verify.mjs` เช็ค route ⇔ `jobs.crontab` ⇔ Dockerfile ⇔ service และจับบล็อก `[CRON]` ที่ค้างในโปรเจคที่ไม่มี job · upload-setup sweep + verify อ่าน `jobs.crontab` แทนตาราง I · auth-setup audit-retention, pitfalls hardening §4, `proxy.ts` เปลี่ยนคำ · eval `cicd-cron-service` ไม่บอกวิธีใน prompt แล้ว (ต้องได้ service เป็นค่าเริ่มต้น) + grader handoff ตรวจไม่มี config nginx และเป็น 2 Pipeline job
  · origin ugt-lube-monitoring · 2026-11-16 · asset: ugt-nextjs-database-setup/prisma.config.ts, ugt-nextjs-auth-setup/proxy.ts, ugt-nextjs-upload-setup/app/api/cron/attachments-sweep/route.ts, ugt-nextjs-database-setup/assets/env.example, ugt-nextjs-cicd-setup/assets/Dockerfile, ugt-nextjs-cicd-setup/assets/docker-compose.yml, ugt-nextjs-cicd-setup/assets/docker-compose.dev.yml, ugt-nextjs-cicd-setup/assets/Jenkinsfile, ugt-nextjs-cicd-setup/assets/admin-handoff.template.md, ugt-nextjs-cicd-setup/assets/rules/ugt-nextjs-ci.md
- **skill ใหม่ `ugt-nextjs-system-test` — ทดสอบทั้งระบบที่รันจริงตาม checklist เดียว แล้วรายงานก่อนแก้** — หลัง full-setup agent ทดสอบเองบนอะไรก็ได้ที่เครื่องมี (LocalDB + TCP proxy, `encrypt=DANGER_PLAINTEXT`), แก้ `.env.local` ให้ชี้ DB ทดสอบ แล้วลืมย้อน และไม่มีขั้นบังคับให้ทดสอบกับระบบจริงหลัง admin ทำเสร็จ → ไม่มีทางทดสอบที่เป็นมาตรฐาน · 2 โหมด: **container** (`docker-compose.smoke.yml`: SQL Server `Thai_CI_AS` + Keycloak realm `smoke` ที่มี user ทดสอบ + Mailpit + แอปจาก `Dockerfile` ของโปรเจค — app กับ Keycloak ใช้ network namespace เดียวกันเพื่อให้ issuer ตรงกันทั้ง browser และ server) · **live** (dev จริง — `scripts/env-ready.mjs` เช็คก่อน: ไม่เหลือ `CHANGE_ME`, basePath ต้องเป็น `-dev`, DB ไม่ใช่ localhost/`DANGER_PLAINTEXT`, ต่อ SQL Server/Keycloak discovery/SMTP ได้ · ผู้ใช้ login SSO เอง) · กฎ: ถามก่อน, เช็คเครื่องแค่ `docker info` ไม่มีก็หยุด ห้ามหาทางลัด, dev เท่านั้น, ไม่แตะ `.env.local`, รายงาน PASS/FAIL/BLOCKED พร้อมหลักฐานก่อนแก้ · checklist กลาง `references/checklist.md` + ของโปรเจค `docs/project-context/system-test.md` (template ใหม่) · ใช้ `preview_start`/`launch.json` + browser ของ harness ไม่สร้างตัวเปิดแอปเอง · eval: `evals.json` 3 case + trigger 12 query (baseline รอรอบ release) + case รันได้ `system-test-no-docker` / `system-test-live-gates` · **ชุด container ยังไม่เคยรันจริง** (เครื่องที่เขียนไม่มี Docker) · origin ugt-lube-monitoring (full-setup 2026-11-15)
- **full-setup §5: ปิดงานด้วยคำถามเดียว แทน smoke-test checklist** — สรุป handoff แล้วถาม "ทดสอบใน container ตอนนี้ (ต้องมี Docker)" / "ยังไม่ทดสอบ — รอ admin" · เลือกรอ → เขียนบรรทัด `/ugt-nextjs-system-test` (live) ลง `handoff.md` `## Next` · ห้ามทดสอบเองก่อนได้คำตอบ · Quick Rules + Verification Checklist ตาม · `assets/state/handoff.md` และ CLAUDE-block แถว "Test the whole running system" ชี้ไป skill ใหม่ · grader `run-through-db-quality-ci/close-out` + full-setup `evals.json` eval 1 ปรับตาม
- **หลัง code-review ของ PR นี้** — `launch.smoke.json` เป็น origin เปล่า (`preview_start` ไม่รับ path ใน localhost url) แล้ว navigate ไป basePath เอง · ลบ 3 ข้อ smoke-test ที่ค้างใน Verification Checklist ของ full-setup · บรรทัด system-test ใน `handoff.md` มีบรรทัดเดียว (asset) ทั้งสองคำตอบ, system-test ลบออกเมื่อรัน live จบ, `ugt-help` เช็คแถว "In progress" ก่อน · `env-ready.mjs --url <dev-url>` สำหรับ target ที่ deploy แล้ว (เช็ค basePath `-dev` + `/api/health` ไม่อ่าน `.env.local`) · `DATABASE_URL` บังคับเฉพาะโปรเจคที่มี Prisma · แก้ schema ตอน re-test รันแค่ `migrate deploy` (ไม่รัน seed ซ้ำ) · `[SCAN]` copy service `clamav` เข้า smoke stack · บรรทัด `/setup-matt-pocock-skills` อยู่ในหัวข้อ ยังไม่ได้รัน ให้คำถามทดสอบอยู่ท้ายสุด · eval 2 case ติด tag `needs-shell` (Windows eval ไม่มี Bash)

- **mail-setup: `lib/email.ts` typecheck ไม่ผ่านหลังติดตั้งใหม่** — `TS2503: Cannot find namespace 'nodemailer'` ที่ `nodemailer.SendMailOptions['attachments']` → บรรทัดติดตั้งไม่ระบุเวอร์ชัน ได้ `nodemailer@10` + `@types/nodemailer@8` ซึ่งไม่มี namespace นั้นแล้ว (nodemailer 10 มี type ของตัวเอง) → kit `lib/email.ts` เปลี่ยนเป็น `import nodemailer, { type SendMailOptions } from 'nodemailer'` (typecheck ผ่านทั้ง 10.3.1, 10.1.0 + `@types` 8.0.2 และ 7 + `@types` 7.0.12) · ไม่ pin กลับ 7 (major เก่าที่หยุดออกรุ่นแล้ว) · แถวอาการชี้ไป `/ugt-nextjs-kit-sync` · origin ugt-lube-monitoring · 2026-11-15 · asset: ugt-nextjs-mail-setup/lib/email.ts
- **database-setup: `next build` panic บน Windows (`powershell-utils`)** — Turbopack ล้มตอน resolve `powershell-utils` → สาย `@prisma/adapter-mssql` → `tedious` → `@azure/identity` → `open` อ้าง `powershell.exe` ด้วย absolute path แล้ว Turbopack พยายาม bundle → `serverExternalPackages: ['@prisma/adapter-mssql', 'mssql', 'tedious']` ใน `next.config.ts` (§3 Critical rules + checklist + คำใน description) · origin ugt-lube-monitoring · 2026-11-15
- **kit: `combobox.tsx` typecheck ไม่ผ่านกับ `@base-ui/react` 1.9** — `tsc`/`next build` ล้มที่ `onOpenChange={setOpen}` → 1.9 แยก type ของ `onOpenChange` เป็น `Combobox.Root.OpenChangeEventDetails` (≤1.8 ใช้ `ChangeEventDetails` — 4.88.1 จึงแก้ได้แค่ฝั่งรุ่นเก่า) → ดึง type จากพารามิเตอร์ของ `onOpenChange` เอง (`Parameters<NonNullable<Root.Props<…>['onOpenChange']>>[1]`) ใช้ได้ทุกรุ่น ทั้ง `setOpen` และ cast ใน `onOpenChange` ของ Sheet · origin ugt-lube-monitoring · 2026-11-15 · asset: ugt-nextjs-design-setup/ui/combobox.tsx
- **design-setup verify: ด่าน "Excel/CSV export goes through lib/export.ts" จับไฟล์ที่ไม่ได้ export** — upload MIME allowlist (`'text/csv'` ในรายการ) หรือ parser นำเข้า Excel/CSV (`file.type === 'text/csv'`, import `exceljs` เพื่ออ่าน) ถูกนับเป็น "Hand-rolled export" → ด่านดูแค่ว่าไฟล์มีสตริง `text/csv` หรือ import `exceljs` → นับเฉพาะไฟล์ที่ **เขียน** ไฟล์ออก: `exceljs` + `.xlsx/.csv.write*` หรือ `text/csv` คู่กับ `Content-Disposition` / `new Blob(` / `createObjectURL` / `Content-Type: text/csv` · origin ugt-lube-monitoring · 2026-11-15
- **design-setup verify: ด่าน "No Radix" ล้มเพราะไฟล์ kit เอง** — ทุกโปรเจคที่ติดตั้ง `ui/responsive-popover.tsx` ได้ ✘ `asChild` → ด่านสแกน idiom ของ Radix บนโค้ดดิบ และ JSDoc ของไฟล์นั้นเขียนว่า "Base UI ไม่มี `asChild`" → สแกนหลังตัดคอมเมนต์ (`stripComments` ย้ายขึ้นเป็น helper กลางใช้ร่วมกับด่าน DataTable id) · origin ugt-lube-monitoring · 2026-11-15
- **design-setup verify: ด่านฟ้อนต์ Inter ไม่มีวันผ่าน** — `verify.mjs` ร้อง "Inter not wired" ทั้งที่ `app/layout.tsx` import `Inter` จาก `next/font/google` แล้ว → regex ของด่านนี้มีอักขระ backspace (0x08) จริงในไฟล์แทน `\b` (`cat -A` เห็นเป็น `^H`) จึงจับได้เฉพาะโค้ดที่มี backspace → เปลี่ยนเป็น `\b` · origin ugt-lube-monitoring · 2026-11-15
- **หลัง code-review ของ PR นี้** — Jenkinsfile deploy ใช้ `docker compose -p ${imageName}` (แบบ ugt-hrms #309) ชื่อ compose project ไม่ขึ้นกับโฟลเดอร์ workspace อีก · handoff ตาราง D: กด **Build Now** ครั้งแรกให้ทั้ง 2 job (hook trigger ทำงานหลัง job รันแล้ว) + ขั้นย้ายจาก Multibranch (`docker rm -f` container เดิมครั้งเดียว) · `[CRON]` note บอกว่าเครื่องที่ build ต้องออก `github.com` / `release-assets.githubusercontent.com` ได้ · คำว่า "ห้ามใช้ secret ร่วม prod/dev" ระบุว่า SQL login ของเจ้าของโปรเจคเป็นค่าเดียวที่ใช้ร่วม · upload snippet ไม่พูดถึง config nginx แล้ว
- **cron service เปลี่ยนเป็นแบบ ugt-hrms (alpine + busybox crond)** แทน supercronic ในรอบเดียวกัน (ยังไม่ออกรุ่น) — crontab อยู่ใน `command:` ของ service `cron` ใน `docker-compose.yml` (prod เท่านั้น) · Dockerfile ไม่ต้องแก้ ไม่มี `jobs.crontab` ไม่ต้องดาวน์โหลดจาก GitHub ตอน build · `${CRON_SECRET}` ให้ compose แทนค่า (busybox crond ไม่ส่ง env ให้ job) · เรียกแอปด้วย **ชื่อ container** ห้าม `http://app` (ทุกโปรเจคชื่อ service `app` บน `proxy-network` เดียวกัน) · `TZ: ICT-7` ไม่ต้องติดตั้ง tzdata · output + `FAILED` ลง `docker logs <project>-cron` · app ทั้ง 2 compose ได้ `TZ: Asia/Bangkok` (org standard ใหม่ — ไม่ตั้ง วันที่ในแอปเพี้ยน 7 ชม.) · `scheduled-jobs.md` เขียนใหม่ + ทางเลือก "ยิงทุกชั่วโมงแล้ว route ตัดสินเอง" ของ hrms · cicd `verify.mjs`: บรรทัด crontab ครบทุก route, ห้าม `http://app`, TZ, supercronic ค้าง · upload [SWEEP] verify อ่าน crontab จาก compose · grader `cicd-cron-service` ปรับตาม

## 4.88.1 (2026-11-12)

- **kit: `combobox.tsx` / `tiptap-editor.tsx` typecheck ไม่ผ่าน** — `tsc` ล้มในโปรเจคที่ติดตั้งสองชิ้นนี้ → combobox อ้าง `Combobox.Root.OpenChangeEventDetails` ซึ่ง Base UI ไม่มี (ทั้ง 1.6 และ 1.8 ชื่อ `ChangeEventDetails`) · ปุ่ม HTML source ของ tiptap ส่ง `title` ให้ `ToolbarButton` ที่รับ `label` (ปุ่มเลยไม่มี `aria-label`) → แก้ชื่อ type + ส่ง `label` · เจอตอน review หลัง merge 4.88.0 · 2026-11-11 · asset: ugt-nextjs-design-setup/ui/combobox.tsx, ugt-nextjs-design-setup/ui/tiptap-editor.tsx

## 4.88.0 (2026-11-11)

- **design-setup: overlay = การ์ด — ห้ามใส่ `Card` ซ้อนใน Dialog/Sheet** — ข้อตกลงใหม่ใน DESIGN.template §4 + `rules/ugt-nextjs-design.md`: พื้นเนื้อหาของ overlay เป็น `bg-popover` (ค่าของ registry) ทำหน้าที่เป็นการ์ดเอง · แยกหมวดด้วยหัวข้อ + ระยะห่าง ไม่ใช่การ์ด/กล่องพื้นอ่อน · ห้ามเปลี่ยนเป็น `bg-background` (เนื้อหาจมกับพื้นหน้า) · โปรเจกต์ที่ติดตั้งแล้วรับผ่าน "sync ข้อตกลง design" · origin ugt-hrms (DESIGN §10 2026-11-08, เคาะจาก mock) · 2026-11-08
- **design-setup: skeleton ตามโครงหน้า (`ui/page-skeleton.tsx` ใหม่)** — หน้าโหลดเป็น spinner หรือแถบเทาลอย ๆ แล้วกระโดดตอนข้อมูลมา → ไม่มีชิ้น skeleton ที่ประกอบจากโครงหน้าจริง → kit ใหม่: `PageSkeleton` (= `PageShell`) · `SkeletonHeader` (`PageHeader` + `PageActions` ปุ่ม `cta`) · `SkeletonStatCards` · `SkeletonTableCard` (พื้นการ์ดเดียวกับ DataTable) · `SkeletonCalendarCard` · `SkeletonTabs` · `SkeletonCard` · `SkeletonFields` + preset `TablePageSkeleton` / `CalendarPageSkeleton` / `FormPageSkeleton` (`PageFormActions`) สำหรับ `loading.tsx` ทุก route · `QueryLoading` เป็นการ์ดตาราง (ต้องมี `ui/page-skeleton` คู่กัน) · DESIGN.template §6: ทุก route มี `loading.tsx` ห้าม spinner แทนเนื้อหา · origin ugt-hrms (DESIGN §10 2026-09-30) · 2026-11-11 · asset: ugt-nextjs-design-setup/ui/page-skeleton.tsx, ugt-nextjs-design-setup/ui/query-state.tsx, ugt-nextjs-design-setup/assets/DESIGN.template.md
- **DataTable: คอลัมน์สถานะ/ประเภทกรองด้วยการติ๊กเลือก + จำนวนต่อค่า (`meta.filterOptions`)** — พิมพ์ป้ายที่เห็น ("รออนุมัติ") ในช่องกรองคอลัมน์สถานะแล้วต้องรู้คำสะกดเป๊ะ หรือไม่รู้ว่ามีค่าอะไรให้กรองบ้าง → ช่องพิมพ์ไม่เหมาะกับคอลัมน์ที่มีค่าจำกัด → `meta.filterOptions: { value, label }[]` เปลี่ยนปุ่มกรวยเป็นรายการติ๊ก (ป้ายบนจอ + จำนวนแถวต่อค่านับก่อนกรอง · กรองทันทีที่ติ๊ก · chip โชว์ป้าย) · ค่าที่เทียบ = accessor หรือ `filterValueOf` (คอลัมน์ `id`+`cell` ไม่มี accessor ก็กรองได้) · ค่าที่ติ๊กเก็บเป็นสตริงเดียวใน column filter เดิม (chip/ล้างทั้งหมด/คืนค่าเริ่มต้นใช้ทางเดิม) · `lib/table-filter.ts`: `FilterOption` + encode/decode/match/label + test · ตาราง client เท่านั้น — มี `serverQuery` = ไม่มีรายการติ๊ก · DESIGN.template §4 ข้อตกลงใหม่ · origin ugt-hrms (DESIGN §10 2026-10-28) · 2026-11-11 · asset: ugt-nextjs-design-setup/ui/data-table.tsx, ugt-nextjs-design-setup/lib/table-filter.ts, ugt-nextjs-design-setup/lib/table-filter.test.ts, ugt-nextjs-design-setup/assets/DESIGN.template.md
- **design-setup: รหัส master แสดงคู่คำอธิบายเสมอ (`ui/code-label.tsx` ใหม่)** — ผู้ใช้หน้างานอ่านรหัสเปล่าในตาราง/dialog ไม่ออก ("O", "DM") → แต่ละหน้าเขียนรหัสเองคนละแบบ ไม่มีที่บังคับคำอธิบาย → `CodeLabel code description`: รหัสเป็น `Badge` outline mono (แถว "ตัวระบุ" ของตาราง Badge) + คำอธิบายข้าง ๆ · ไม่มีรหัส = `-` · DESIGN.template §4 ตาราง Badge แถวใหม่ "รหัส master" · origin ugt-hrms (DESIGN §10 2026-10-28) · 2026-11-11 · asset: ugt-nextjs-design-setup/ui/code-label.tsx, ugt-nextjs-design-setup/assets/DESIGN.template.md
- **design-setup: การ์ด "สถานะการอนุมัติ" เป็นเส้นเวลาเดียวกันทุก dialog (`ui/approval-timeline.tsx` ใหม่)** — dialog รายละเอียดแต่ละหน้าแสดงผู้อนุมัติไม่เหมือนกัน (รายชื่อทั้งสาย / ชื่อเดียว / ไม่มีเลย) และไม่บอกว่ารอใคร ใครกด → ไม่มี component กลาง → `ApprovalTimeline steps`: ขั้นเป็น data (`event` · `state` · `stage` · `level` · `names` · `at` · `note` · `upcoming` · ช่อง `extra` สำหรับบรรทัดเฉพาะโปรเจค) แปลที่ UI ผ่าน catalog `kit.approvalTimeline` ใหม่ · จุดสีตามโทน StatusBadge · `undefined` = skeleton · โหลดข้อมูลที่ผู้เรียก · DESIGN.template §4 read-only dialog · origin ugt-hrms (DESIGN §10 2026-10-28) · 2026-11-11 · asset: ugt-nextjs-design-setup/ui/approval-timeline.tsx, ugt-nextjs-design-setup/messages/kit.th.ts, ugt-nextjs-design-setup/messages/kit.en.ts, ugt-nextjs-design-setup/assets/DESIGN.template.md
- **design-setup: หน้าที่มีแท็บ — ปุ่มหลักที่เปิด dialog ของตารางในแท็บ ขึ้นหัวหน้าผ่าน portal (`ui/page-actions-slot.tsx` ใหม่)** — `tabbed-pages.md` มีแต่แบบหน้าเลือก `Link` จาก `?tab=` · ปุ่มที่เปิด Sheet/Dialog ซึ่ง state อยู่ในตารางของแท็บ ต้องยก state ทุกแท็บขึ้นหน้า หรือยอมวางปุ่มใน toolbar ผิดข้อตกลง → `PageActionsSlotProvider` + `PageActionsSlot` (แทน `PageActions` ในหัว · ว่าง = ซ่อน) + `PageActionsPortal` (ตารางส่งปุ่มตัวเอง) · สลับตามแท็บเองเพราะ Base UI `TabsPanel` ถอดแท็บที่ไม่เปิด (ห้าม `keepMounted`) · `tabbed-pages.md` แบ่งเป็น A (ลิงก์ — เดิม) / B (portal) · origin ugt-hrms (DESIGN §10 2026-11-04) · 2026-11-11 · asset: ugt-nextjs-design-setup/ui/page-actions-slot.tsx, ugt-nextjs-design-setup/assets/DESIGN.template.md
- review หลัง merge PR #40–#45: **DataTable filterOptions** — ค่าที่ติ๊กเข้ารหัสแบบมี prefix (เหมือนช่วงวันที่) ทำให้ตัวเลือกค่าว่าง (`value: ''` = "ไม่ระบุ") กรองได้ · รหัส CHAR(n) ที่มีช่องว่างไม่ถูก trim · ค่า null/undefined นับเป็น `''` · ช่องค้นหาหลักบนคอลัมน์แบบติ๊กกลับมาค้นข้อความได้ · คอลัมน์ `id`+`cell` ที่ไม่มีที่มาของค่าไม่ได้รายการติ๊กพัง ๆ · accessor ที่ฉีดเข้าไปไม่ทำให้ sort ได้เอง · `filterFn` ของคอลัมน์ชนะ · ตาราง server ไม่มีกรองที่หัวคอลัมน์แบบติ๊ก (ช่องพิมพ์ป้ายหารหัสไม่เจอ) · รายการติ๊กมี `role=group` + ปุ่มล้างไม่ทำโฟกัสหลุด · **QueryLoading** รับ `card={false}` (ใน Dialog/Sheet/การ์ด) · แถบ skeleton ยาวไม่เท่ากันตามตั้งใจ · กฎ overlay = การ์ด ระบุข้อยกเว้น `DetailSection`/`ApprovalTimeline`/`ReasonDialog` (เดิมขัดกับแถว ApprovalTimeline ในเทมเพลตเดียวกัน) + ลง conventions.md · conventions แท็บแบบ B · `check-i18n` ตรวจ `approval-timeline` · asset: ugt-nextjs-design-setup/ui/data-table.tsx, ugt-nextjs-design-setup/lib/table-filter.ts, ugt-nextjs-design-setup/ui/page-skeleton.tsx, ugt-nextjs-design-setup/ui/query-state.tsx

## 4.87.0 (2026-11-11)

- **pitfalls: กดแล้วไม่มี loading — ปุ่มหยุดหมุน dialog ปิด แต่ตารางยังเป็นข้อมูลเดิมหลายวินาที** — `router.refresh()` ที่สั่งหลัง `await` ใน `startTransition(async …)` อยู่นอก transition (React 19) / `invalidateQueries` ไม่ถูก `await` ก่อนล้าง busy → ห่อ `startTransition(() => router.refresh())` อีกชั้น + ตารางจางระหว่างรอ · `await` refetch ก่อนปิด dialog · data-fetching §6 + แถวอาการ · language-switcher ของ kit แก้ตาม · origin ugt-hrms (RT-078) · 2026-11-11 · asset: ugt-nextjs-design-setup/components/language-switcher.tsx
- **DatePicker: กดวันที่เลือกอยู่แล้วซ้ำ popover ปิดแล้วช่องว่าง** — react-day-picker `mode="single"` ส่ง `onSelect(undefined)` เมื่อกดวันเดิม แต่ kit ปิด popover ทุกครั้ง → ผู้ใช้เห็นช่องว่างโดยไม่ได้ตั้งใจล้างค่า → ปิดเฉพาะเมื่อได้วันที่ (`if (date) setOpen(false)`) · origin ugt-hrms · 2026-10-27 · asset: ugt-nextjs-design-setup/ui/date-picker.tsx
- **database-setup: `$queryRaw` ที่ GROUP BY ด้วย fragment ล้มด้วย error 8120** — interpolate fragment `Prisma.sql` ตัวเดียวกันทั้งใน SELECT และ GROUP BY → แต่ละครั้งผูกพารามิเตอร์ชุดใหม่ (`@P1` vs `@P4`) SQL Server จึงมองเป็นคนละนิพจน์ → คำนวณครั้งเดียวใน derived table แล้ว GROUP BY ชื่อคอลัมน์ · raw-sql-and-sp §7 + แถว Quick Rules · origin ugt-hrms (RT-077) · 2026-11-09
- **cicd-setup: env ใหม่ใส่ใน Jenkins Secret File แล้วไม่ถึงแอป** — compose ใช้ `.env` แค่แทนค่า `${VAR}` ในไฟล์ compose และ service ไม่มี `env_file:` → ตัวแปรที่ไม่อยู่ใน `environment:` ไม่เข้า container (ฟีเจอร์ปิดเงียบ ไม่มี error) → เพิ่มใน `environment:` ของ compose ทั้งสองไฟล์ใน PR เดียวกับที่เริ่มอ่าน · optional ใช้ `${VAR:-}` · origin ugt-hrms (RT-074) · 2026-11-05 · docker-deploy §D.1 + แถวอาการ + คอมเมนต์ใน compose · asset: ugt-nextjs-cicd-setup/docker-compose.yml, ugt-nextjs-cicd-setup/docker-compose.dev.yml
- **design-setup: build ล้มเพราะโหลดฟอนต์จาก Google ไม่ได้** — Jenkins Build/Docker build ล้ม `Can't resolve '@vercel/turbopack-next/internal/font/google/font'` บางรอบ → `next/font/google` ดาวน์โหลดฟอนต์ตอน build → root-layout.md หัวข้อใหม่: ฟอนต์เดิมเป็นไฟล์ใน `app/fonts/` ผ่าน `next/font/local` (คัดจาก `npm pack @fontsource-variable/*` ไม่เพิ่ม dependency, ตัวแปร CSS เดิม) · `verify.mjs` ยอมรับไฟล์ local · แถวอาการใน cicd-setup · ค่าเริ่มต้นยังเป็น Google · origin ugt-hrms · 2026-11-02
- review หลัง merge PR #35–#39: `verify.mjs` เช็คฟ้อนต์กลับมาแยกตัวพิมพ์ (เดิม flag `i` ทำให้คำว่า "inter" ที่ไหนก็ได้ เช่น `pointer-events` ผ่าน) + escape `.woff2` · docker-deploy §D.1 บอกวิธีให้ `lib/env.ts` มอง `''` เป็นไม่ได้ตั้ง (`emptyStringAsUndefined: true`) · reference.html: แถวอาการใหม่ใน cicd (Next.js/Python/PHP), pitfalls data-fetching, กฎ GROUP BY ของ database

## 4.86.0 (2026-11-09)

- **DataTable: กรองรายคอลัมน์ค้นตามที่เห็นบนจอ + คอลัมน์วันที่เลือกช่วงจากปฏิทิน** — พิมพ์ "06/11/2026" ในคอลัมน์วันที่ หรือป้ายสถานะที่แปลจากรหัส แล้วหาไม่เจอ → `auto` filterFn ของ TanStack เทียบค่าดิบ (ISO / รหัส) ไม่ใช่สิ่งที่เซลล์แสดง → `lib/table-filter.ts` ใหม่: ทุกคอลัมน์ที่ไม่ตั้ง `filterFn` ค้นค่าดิบ + รูป DD/MM/YYYY · `meta.filterValueOf` สำหรับคอลัมน์ป้าย · คอลัมน์วันที่ได้ปฏิทิน `mode="range"` แทนช่องพิมพ์ (ตรวจจากค่าแถว / `meta.dateFilter`) วันของ timestamp นับตาม Asia/Bangkok · auth-setup `/admin/audit-logs`: เอา DateRangePicker บน toolbar ออก กรองช่วงที่คอลัมน์เวลา (`f_createdAt` → `decodeDateRangeFilter` ในหน้า) · `toWhere()` แปลงค่าช่วงเป็น `gte/lt` ตามวันไทย (`dateRangeWhere`) แทน `contains` — ตาราง server อื่นที่เปิดกรองคอลัมน์วันที่ไม่ได้ 500 จาก Prisma · ลิงก์ audit-logs เก่าแบบ `?from=…&to=…` ไม่กรองแล้ว (ใช้ `f_createdAt`) · origin ugt-hrms (RT-075) · 2026-11-08 · asset: ugt-nextjs-design-setup/ui/data-table.tsx, ugt-nextjs-design-setup/lib/table-filter.ts, ugt-nextjs-auth-setup/app/(admin)/admin/audit-logs/page.tsx, ugt-nextjs-auth-setup/components/audit-logs-table.tsx, ugt-nextjs-design-setup/lib/table-query.ts
- **pitfalls: ลิงก์ `#หัวข้อ` จากหน้าอื่นไม่เลื่อนไปถึงหัวข้อ** — URL มี hash แต่หน้าค้างอยู่บนสุด → Next เลื่อนหา id ตอน skeleton ของ `loading.tsx` ยังแสดง แล้วไม่ลองอีก → client component ของหน้าปลายทาง `scrollIntoView` ครั้งเดียวตอน mount · ui-rendering §5 · origin ugt-hrms (RT-067) · 2026-11-02
- DataTable (หลัง code-review ของ column filter): ตาราง server ที่ช่วงวันที่กรองจนไม่เหลือแถว ยังเป็นปฏิทิน (เดิมกลายเป็นช่องพิมพ์ที่ถือค่าช่วงดิบ → `contains` บน DateTime → 500 เมื่อไม่ตั้ง `meta.dateFilter`) · พิมพ์วันที่ค้น timestamp ตามวันไทยที่เซลล์แสดง (เดิม "27/09" เจอแถวที่แสดง 28/09) · kit-inventory บอกว่า `data-table`/`table-query` ต้องมี `lib/table-filter` + `ui/calendar` · kit-sync: หลัง UPDATE/MERGE ไล่ `@/…` import ที่ไม่มีในโปรเจค แล้วเสนอ copy asset ใหม่ (กัน Module not found) · asset: ugt-nextjs-design-setup/ui/data-table.tsx, ugt-nextjs-design-setup/lib/table-filter.ts
- **clean-code: Sonar เปิดกฎใหม่ S9382 (await ในลูป) / S9383 (promise ลอย) → Quality Gate แดงทั้งที่ไม่ได้แก้โค้ด** — profile อัปเดตแล้วนับโค้ดเดิมในช่วง new code เป็น violation ใหม่ (47 → ~84) → แถวใหม่ในตาราง §1: อ่านอิสระใช้ `Promise.all` · งานที่ต้องทีละรายการใช้ helper มีชื่อ (`mapSequential`) + NOSONAR จุดเดียว · `Promise.all` ต้องได้แต่ promise (S4123) · `void` กับ promise ที่ตั้งใจไม่รอ · ลูปที่ `return`/`break` กลางทาง Sonar ไม่จับ · origin ugt-hrms · 2026-11-06
- **cicd-setup: CVE ระลอกใหม่ทำ Quality Gate แดงทั้งที่ไม่ได้แก้โค้ด** — ปลั๊กอิน Dependency-Check นับ CVE ทุกตัวเป็น `new_violations` (113 โดย 66 เป็น OWASP) + critical ตัวเดียวทำ OWASP stage แดง → แถวอาการใน SKILL.md + `sonarqube-setup.md` §F: `npm audit --package-lock-only` หาเวอร์ชันแก้ · bump direct / `overrides` แบบ `pkg@^major` · เช็คช่วงที่ parent รับก่อนข้ามเมเจอร์ · npm 10.9.x crash `edgesOut` → `npx npm@latest install` · origin ugt-hrms · 2026-11-06
- cicd-setup: Quick Rules แถวใหม่ — pipeline แดงแล้วแก้ผ่าน → รัน gate ของ `/ugt-contribute` (สาเหตุฝั่ง Jenkins/Sonar/Docker host มักเจอทุกภาษา)
- clean-code: gate แดงด้วย rule ที่ skill ยังไม่ครอบ → `/ugt-contribute` หลังแก้ผ่าน

## 4.85.1 (2026-11-03)

- full-setup §4.3 (หลัง code-review ของ 4.85.0): key `*@ugt` เดิมให้ลบด้วย `claude plugin uninstall <key> --scope project` (ลบทั้ง record ของเครื่องและ key — ทดสอบแล้วบน 2.1.300) แทนการลบ key เองก่อน ซึ่งทำให้ uninstall ไม่มีอะไรให้จับคู่และ record ค้าง · ลำดับตรงกับข้อความแก้ของ `verify.mjs` แล้ว
- drift-check: ปักกฎ "Never write `enabledPlugins`" + คำสั่ง uninstall ใน SKILL.md และเช็คว่า `assets/settings.json` มี `"autoUpdate": true` และไม่มี `enabledPlugins`
- docs/web reference: แถว settings.json · bullet เลือก bundle · ขั้นสลับ bundle เลิกพูดถึง `enabledPlugins` (ติดตั้ง bundle ระดับ user, ผลเลือกอยู่ใน block CLAUDE.md)


## 4.85.0 (2026-11-03)

- **full-setup: เลิกเขียน `enabledPlugins` ลง `.claude/settings.json` + เปิด auto-update ของ marketplace `ugt`** — `assets/settings.json` เหลือ `extraKnownMarketplaces.ugt` (`"autoUpdate": true`) + `permissions` · §4.3 ตอน merge ลบทุก key `*@ugt` ใน `enabledPlugins` (แทนกฎเดิมที่ลบแค่ `ugt-nextjs-standard@ugt`) และบอกผู้ใช้ให้รัน `claude plugin uninstall <bundle>@ugt --scope project` หนึ่งครั้ง · เหตุ: key ที่ commit ไว้ทำให้ทุกเครื่องที่เปิด repo ได้ install ระดับ project ที่อัปเดตแยกจากระดับ user (ugt-core 2.17.0) · การตรวจ bundle ยังเหมือนเดิม — ดูจาก skill ที่มีใน session และถามเมื่อกำกวม
- `verify.mjs`: รู้ว่าเป็น bundle mattpocock จากหัวข้อ `### Merging a feature branch (mattpocock)` ใน block CLAUDE.md (เดิมอ่านจาก `enabledPlugins`) · เช็ค settings: ต้องมี `extraKnownMarketplaces.ugt.autoUpdate: true` · มี key `*@ugt` ใน `enabledPlugins` = fail พร้อมคำสั่งแก้ (รวมกรณี key เก่า `ugt-nextjs-standard@ugt`)
- eval `run-through-db-quality-ci` grader `harness-layer`: ไฟล์ settings ที่ parked ไว้ต้องมี `"autoUpdate": true` และต้องไม่มี key `@ugt": true` (เดิมบังคับ `"enabledPlugins": {}`)
- docs: README / web (guide · cheatsheet · slides) ให้ติดตั้งระดับ **user** เท่านั้น · ห้ามเลือก project · เปิด auto-update ที่ `/plugin` → Marketplaces → `ugt`
- **ย้ายของโปรเจคเดิม**: ในแต่ละโปรเจคที่ `.claude/settings.json` มี `"ugt-nextjs-standard-*@ugt": true` ให้รัน `claude plugin uninstall <key> --scope project` (ลบทั้ง key และ record ของเครื่องนี้ — เช็คว่ามีระดับ user แล้ว) · เพิ่ม `"autoUpdate": true` ใน `extraKnownMarketplaces.ugt` · commit · เพื่อนร่วมทีมที่มี record เดิมจะเห็นข้อความเตือนจาก hook ของ ugt-core ตอนเปิด session


## 4.84.1 (2026-11-02)

- **design-setup: dialog ที่ไม่มีเนื้อหาเห็นเส้น 2 เส้นห่างกัน** — โซน A8 วาดเส้นใต้หัว + เส้นบนท้าย · dialog ยืนยัน (`ConfirmActionDialog` ไม่ส่ง children) หัวต่อท้ายทันที จึงเหลือแถบว่างระหว่าง 2 เส้น → `DialogHeader`/`AlertDialogHeader` เติม `[&:has(+[data-slot=…-footer])]:border-b-0` ใน `primitive-edits.md` เหลือเส้นบนของท้ายเส้นเดียว · dialog ที่มีเนื้อหาไม่เปลี่ยน · หน้า Design system ในเว็บ (ตัวอย่าง dialog ยืนยัน) ตามแล้ว · origin ugt-hrms #366 (PR #25) · 2026-11-02 · asset: ugt-nextjs-design-setup/assets/DESIGN.template.md

## 4.84.0 (2026-10-28)

- **cicd-setup: job ตามรอบเลือก cron service ใน compose prod ได้ (ทางเลือกของ host cron — ตาม Python 0.10.0)** — interview ข้อ 8 ถามต่อ host cron (default) / cron service · `references/scheduled-jobs.md` ส่วนท้าย: service `cron` image เดียวกับแอป รัน supercronic (pin + SHA1, `apk add tzdata` — Alpine ไม่มี ไม่ใส่ = `TZ` ไม่มีผล) บน `jobs.crontab` ใน repo เรียก route `/api/cron/<job>` เดิมผ่าน `proxy-network` ด้วยชื่อ container · `RUN supercronic -test` ตอน build · เฉพาะ `docker-compose.yml` · handoff ตัดหัวข้อ I (cron) แต่คง nginx deny · verify.mjs ใหม่: cron daemon ใน compose dev = fail · cron service ไม่มี `TZ` = fail · eval case ใหม่ `cicd-cron-service` · asset: ugt-nextjs-cicd-setup/assets/rules/ugt-nextjs-ci.md, ugt-nextjs-cicd-setup/assets/admin-handoff.template.md


## 4.83.3 (2026-10-19)

- **Combobox บนมือถือเป็น bottom sheet ช่องค้นหาบนสุด (มติผู้ดูแล 2026-10-18 "B" — กลับข้อยกเว้นของ 4.83.0)** — `ui/combobox.tsx`: จอ < 768px ช่องในหน้าเป็นปุ่มแสดงค่า/placeholder แตะแล้วเปิด sheet เกือบเต็มจอ **ช่องค้นหาอยู่บนสุด** (โฟกัสให้เลย) รายการอยู่ใต้ช่อง แถว 44px — คีย์บอร์ดทับแค่ท้ายรายการ ไม่ว่าช่องจะอยู่ตรงไหนของฟอร์ม (popup ใต้ช่องแบบเดิม: ช่องล่างฟอร์มเหลือที่ให้รายการไม่กี่แถว) · เลือกตัวเดียว = ปิด sheet โฟกัสกลับช่อง · `multiple` = sheet ค้าง ✓ บอกตัวที่เลือก chip อยู่ในหน้า · ✕/Esc/แตะพื้นหลังปิด · กลไก Base UI `Combobox.Root inline` ซ้อน `Sheet` ผูก open ตัวเดียวกัน (ไม่ใช่ widget ที่สอง) · prop ใหม่ (ไม่บังคับ) `label` ของ `Combobox` = หัว sheet (ไม่ส่ง = `aria-label` → `placeholder` ของช่อง) · desktop ไม่เปลี่ยน · paint แรกยังเป็นแบบ desktop (ไม่เกิด #418) · exports/props เดิมใช้ได้ครบ · `ComboboxEmpty` ซ่อนด้วย `empty:hidden` แทนการอ่าน `data-empty` ของ popup (ผลบน desktop เท่าเดิม) · ปุ่มในหน้ารับ `id`/`aria-invalid`/`aria-describedby` (+ ค่าที่เลือกเป็นคำอธิบาย — ป้าย `<label>` ทับชื่อปุ่ม) และ `ref` ของช่อง (RHF `shouldFocusError` โฟกัสปุ่ม ไม่ใช่ช่องค้นหาที่มีเฉพาะตอนเปิด) — ทั้ง `ComboboxInput` และ `ComboboxChipsInput` · `disabled`/`readOnly` ที่ `Combobox` = ปุ่มกดไม่ได้ ไม่เปิด sheet · หมุนจอข้าม 768px Root ไม่ remount (ค่า uncontrolled ไม่หาย · ช่อง desktop หลังหมุนกลับยังเป็นช่องในหน้า) · แบบ "`ComboboxTrigger` + ช่องค้นหาใน `ComboboxContent`" ใช้ได้บนมือถือ (ปุ่มเปิด sheet · ช่องขึ้นหัว sheet ไม่วาดปุ่มซ้ำ) · `defaultOpen` ใช้ได้ · ข้อจำกัดที่รู้ (JSDoc): native `required` ของ Root โฟกัสช่องบนมือถือไม่ได้ (ตรวจด้วย schema) · iOS อาจไม่ยกคีย์บอร์ดเมื่อแตะครั้งแรก — แตะช่องค้นหาอีกครั้ง (ต้องลองบน iPhone จริง)
- **DataTable: ปุ่มตั้งค่าคอลัมน์เป็น bottom sheet บนมือถือ** — `ui/data-table.tsx` `DataTableColumnSettings` ผ่าน `ui/responsive-popover`: desktop popover หน้าตาเดิม (ชิดขวา กว้าง 15rem ป้าย "คอลัมน์") · จอ < 768px = bottom sheet หัว "คอลัมน์" แถวสูง 44px + **ปุ่ม ▲▼ ต่อแถว ขนาด 44px** (ลากด้วยนิ้วไม่ได้ทุกเบราว์เซอร์ มือถือไม่มีคีย์บอร์ดกดลูกศร · สุดแถวใช้ `aria-disabled` ไม่ใช่ `disabled` — focus ไม่หลุด) · ลาก/ลูกศรบนปุ่มจับ/คืนค่าเริ่มต้นยังใช้ได้ใน sheet · ตัวกรองรายคอลัมน์ (`DataTableFilterPopover`) ยังเป็น popover — มือถือไม่มีหัวตาราง · key i18n ใหม่ `kit.dataTable.moveUpAria` / `moveDownAria` (th+en)
- `ui/responsive-popover.tsx`: bottom sheet สูงไม่เกิน `100dvh - 2.5rem` · body เลื่อนเอง (`overflow-y-auto`) หัวข้อค้างอยู่บน — คอลัมน์ 12+ ตัว / FilterPopover หลายช่องไม่ล้นจอ · หัวไฟล์เลิกเรียก Combobox ว่าข้อยกเว้น
- design-setup `verify.mjs`: เช็คชิ้นคู่เพิ่ม `combobox` → `hooks/use-mobile` + `ui/sheet` · `data-table` → `ui/responsive-popover` (เฉพาะ copy ที่ import จริง)
- ทดสอบ jsdom: Combobox desktop popup ใต้ช่องเดิม · มือถือ HTML จาก server = แบบ desktop · แตะ → sheet ชื่อ = label ช่องค้นหาอยู่บนรายการและได้โฟกัส · พิมพ์กรอง · Enter/แตะเลือกแล้วปิด โฟกัสกลับ · Esc ปิดไม่เปลี่ยนค่า · `multiple` ค้าง · ใน Sheet บนมือถือ (sheet ซ้อน sheet) ปิดเฉพาะตัวใน · `disabled` ไม่เปิด · หมุนจอไป-กลับค่าไม่หาย · แบบปุ่ม+ช่องใน content · `ref`/`aria-*` อยู่ที่ปุ่ม · sheet ของ ResponsivePopover สูงไม่เกินจอ · DataTable ตั้งค่าคอลัมน์ desktop/มือถือ (ติ๊ก · ▲▼ · ลูกศร · ลาก · คืนค่า)
- docs: `conventions.md` (กฎ overlay + บันได control) · `kit-inventory.md` แถว combobox/data-table · `datatable.md` §Mobile · docs/web `design-preview.html` (Select & Combobox note มือถือ · ResponsivePopover · DataTable) · `reference.html` ชิ้นคู่
- **ย้ายของโปรเจคเดิม (kit-sync)**: `combobox.tsx` ต้องมี `hooks/use-mobile` + `ui/sheet` (ไม่มี = build พัง — `npx shadcn@latest add use-mobile sheet`) · `data-table.tsx` ต้องมี `ui/responsive-popover.tsx` (4.82.0+, เอารุ่นนี้ — sheet สูงไม่เกินจอ) + `hooks/use-mobile` · เพิ่ม key `moveUpAria`/`moveDownAria` ใน `messages/kit.th.ts` + `kit.en.ts` (ไม่มี = next-intl เตือน MISSING_MESSAGE บนปุ่ม ▲▼) · ไฟล์ที่ไม่ได้แก้ = ทับได้ · ไม่ต้องแก้ call site (prop `label` ไม่บังคับ — ส่งเมื่ออยากให้หัว sheet ต่างจาก `aria-label`/`placeholder`)

## 4.83.2 (2026-10-18)

- **ช่องพิมพ์ 16px บนมือถือ (มติ 2026-10-18)** — sanctioned edit ใหม่ใน `assets/ui/primitive-edits.md`: `components/ui/input.tsx` + `textarea.tsx` แทน `text-sm` → `text-base` (คง `md:text-xs/relaxed`) — Safari บน iOS ซูมทั้งหน้าเมื่อโฟกัสช่องที่ตัวอักษร < 16px แล้วไม่ซูมกลับ · InputGroup/TimeInput/Combobox ได้ตาม · ห้ามแก้ด้วย `maximum-scale=1` · DESIGN.template §2 ข้อยกเว้น "ไม่ bump บนมือถือ" เป็นสามจุด · `verify.mjs` เตือนเมื่อ input/textarea ยังไม่มี `text-base` · **โปรเจคเดิม**: แก้สอง token นี้เองหรือ "sync ข้อตกลง design"

## 4.83.1 (2026-10-17)

- `ui/date-picker.tsx`: เปิดปฏิทินแล้วโฟกัสอยู่ที่**ช่องวันที่เลือก** (ไม่มีค่า = วันนี้) — เดิมโฟกัสปุ่ม "เดือนก่อน" ต้องกด Tab หลายทีกว่าจะถึงวัน · `ui/responsive-popover.tsx` prop ใหม่ `initialFocus` (ส่งต่อ Base UI ทั้ง Popover/Sheet; ค่าเริ่มเหมือนเดิม) · ทดสอบ jsdom ทั้ง desktop/มือถือ
- full-setup `assets/CLAUDE-block.md` (bundle mattpocock): เลิกขัดกับ `ugt-handoff` เรื่องบ้านมติ — `/ugt-handoff` เพิ่ม ADR **ไฟล์ใหม่** ใน `docs/adr/` ได้ (ไม่แก้ ADR เดิม · ไม่แตะ `CONTEXT.md`) ตามตาราง decisions ของ handoff · เดิม CLAUDE-block บอกว่า handoff ห้ามแตะ `docs/adr/` ทั้งที่ handoff สั่งให้เขียน

## 4.83.0 (2026-10-17)

**design + auth: ยก UI จาก ugt-hrms รุ่น 4 จาก 4 — login · pitfalls · popover มือถือ · เว็บเอกสาร** (มติผู้ดูแล 2026-10-16, backlog §14)

- **auth: หน้า login แบบ hrms (A4)** — `components/login-shell.tsx` เขียนใหม่: แผง hero **สีตายตัว `indigo-950` เข้มทั้ง light/dark** (ไม่ใช่ `bg-primary` — ข้อยกเว้น token จุดเดียว, เปลี่ยนสีที่ค่าคงที่ `PANEL_*` หัวไฟล์) · รูป `public/login-hero.webp` (ไม่บังคับ) ซูมช้า Ken Burns 30 วิ เฉพาะ `motion-safe:` (บล็อก reduced-motion กลางก็หยุดให้) · keyframes อยู่ในคอมโพเนนต์ (`<style href precedence>` — React ยกขึ้น `<head>`) **ไม่ต้องแก้ globals.css** · ไม่มีรูป = พื้น CSS (แสง indigo 2 จุด + กริดจาง) ซูมเหมือนกัน ไม่ใช่แผงเรียบ · ฟีเจอร์เป็น tile กระจก 2 คอลัมน์ (ตัวสุดท้ายที่เป็นเลขคี่กินเต็มแถว) · **มือถือ: แผงเดียวกันเป็นพื้นหลังเต็มจอ** ฟอร์มอยู่บนการ์ดกระจก `bg-card/90 backdrop-blur-xl` (ไม่ใช่ `bg-white` — dark mode อ่านได้) + โลโก้ยาวสีขาวเหนือการ์ด · footer ย้ายมาใต้ฟอร์มทุกขนาดจอ · prop `hero`/`LoginHeroContent` เดิม — หน้า login ของโปรเจคไม่ต้องแก้ · ไม่มี key i18n ใหม่
- auth `components/login-form.tsx`: เส้นคั่น "หรือ" เป็นเส้น `h-px` สองข้าง ไม่มีพื้น `bg-background` (เดิมเป็นแถบทึบบนการ์ดกระจก) · ปุ่มหลัก (SSO · เข้าสู่ระบบ) `size="cta"` (44px มือถือ / 36px ≥sm) — ต้องมี size `cta` ใน `button.tsx` (button-variants.md, 4.81.0)
- auth `verify.mjs`: เช็คหน้า login (เตือน) เพิ่ม — `login-shell.tsx` ที่ `<aside>` ยังเป็น `bg-primary` = shell ก่อน A4 ให้ copy ใหม่
- docs: `references/login-page.md` เขียนใหม่ (แผงตายตัว · การ์ดกระจก · motion · สูตรรูปที่ใช้ทั้งคอลัมน์ซ้ายและพื้นหลังมือถือ · preserve mode: ฟอร์มของโปรเจคห้ามมีแถบพื้นทึบบนการ์ดกระจก · kit-sync §5) · rules · asset-map · SKILL §5.5 · DESIGN.template §3
- **ย้ายของโปรเจคเดิม (kit-sync)**: `login-shell.tsx` ไม่ได้แก้ = ทับได้เลย (ไม่มีข้อความในไฟล์) · `login-form.tsx` merge (เส้นคั่น + `size="cta"`) — `button.tsx` ที่ยังไม่มี `cta` จะ type-check ไม่ผ่าน · ไม่มี key/globals.css ใหม่ · ไม่ได้ยก: hex `HERO_GRADIENT` · โลโก้ PNG · ข้อความเฉพาะ HR (backlog)
- **ปฏิทินเลือกวันเป็น bottom sheet บนมือถือ (A12 ค้างจากรุ่น 3)** — `ui/date-picker.tsx` ผ่าน `ResponsivePopover` แล้ว: desktop popover หน้าตาเดิม · จอ < 768px = bottom sheet หัวข้อ = ชื่อช่อง (`ariaLabel` → `placeholder` → "เลือกวันที่") ช่องวัน 40px กดด้วยนิ้วได้ · `DateRangePicker` ได้ตามมาเอง (sheet ชื่อ "ตั้งแต่"/"ถึง" จาก `fromLabel`/`toLabel`) · props เดิมครบ (`weekStartsOn` · `holidays` · `footer` · …) · paint แรกยังเป็น Popover (ไม่เกิด #418) · `ResponsivePopover` prop ใหม่ `flush` (เนื้อหาชิดขอบ — ปฏิทิน) ค่าเริ่ม `false` ของเดิมไม่เปลี่ยน · ไม่มี key i18n ใหม่
- **`ui/combobox.tsx` ไม่เป็น sheet บนมือถือ — ตั้งใจ** (JSDoc): ช่องพิมพ์อยู่ในหน้า คีย์บอร์ดมือถือทับ sheet ที่ชิดล่าง รายการผลค้นหาจะจมใต้คีย์บอร์ด · popup ของ Base UI สูงไม่เกินพื้นที่เหนือคีย์บอร์ดอยู่แล้ว · ใช้ใน Sheet ได้ (ทดสอบ: ลูกศร/Enter/คลิกเลือกได้ · Esc แรกปิดรายการ · Esc ถัดไปล้างค่า · Esc ถัดไปจึงปิด sheet)
- **ย้ายของโปรเจคเดิม (kit-sync)**: `date-picker.tsx` ต้องมี `ui/responsive-popover.tsx` + `hooks/use-mobile` แล้ว (ไม่มี = build พัง) — copy คู่กัน · `responsive-popover.tsx` ไม่ได้แก้ = ทับได้ · `date-range-picker.tsx` / `combobox.tsx` เปลี่ยนแค่คอมเมนต์
- **pitfalls: `references/ui-rendering.md` (ใหม่)** — 4 เรื่องที่โค้ดดูถูกแต่จอผิด: ตัวไทยใน `font-mono` เพี้ยน (ครอบ mono เฉพาะตัวเลข) · `flex-1` จากผู้เรียกบีบความสูงช่องใน `flex-col` (`h-7` → ~22px) · เปลี่ยนไฟล์ใน `public/` ชื่อเดิมแล้วยังเห็นของเก่า (import ให้ได้ URL มี hash หรือเปลี่ยนชื่อไฟล์) · React #418 บนมือถือทุกหน้าจาก hook อ่าน `window` ตอน render (`useSyncExternalStore` server snapshot `false`) · `verify.mjs` เตือนใหม่ `THAI-MONO` · `WINDOW-IN-RENDER` และสแกน `hooks/` ด้วย · `paths` ของ skill รวม `hooks/**` · description ตัดเหลือ 1016 ตัวอักษร (เดิมเกินลิมิต 1024)
- docs/web `design-preview.html` ตามทันรุ่น 1–4: หมวดใหม่ **รูปแบบหน้า** (List page + การ์ดกรอง · Dashboard · Form page เต็มหน้า · Tabbed page ปุ่มหลักตามแท็บ) · story ใหม่ Categorical colors (`--cat-1..8`) · ViewToggle · TimeInput · PeriodNavigator/YearSelect/MonthSelect · FilterPopover · StatCard · Card & CardHeading · ReasonDialog · Settings sheet · ResponsivePopover · เขียนใหม่ Button (`destructive` แดงทึบ · `soft` · ปฏิเสธ outline ขอบแดง · size `cta`) · DetailDialogShell (หัว ไอคอน+สถานะ · DetailHighlights · section การ์ดอ่อน ไม่มี footer) · App shell (app-sidebar: ค้นหาเมนู · จุดสีกลุ่ม · active ทึบ · site-header แผงขาว บ้าน›●กลุ่ม›หน้า · มือถือเหลือหน้าปัจจุบัน) · PageShell (eyebrow · back link · PageFormActions) · Login (panel indigo-950 · การ์ดกระจกบนมือถือ) · DataTable การ์ดทุกจอ + list แถวบนมือถือ + `footer` + `sortable` · dialog/sheet 3 โซน · StatusBadge violet · Combobox ไม่เป็น bottom sheet (ข้อยกเว้น) · `reference.html` design-setup: รายการไฟล์ kit · สเกล radius ตายตัว (อาการ "การ์ด 12px" ใหม่) · กฎขนาด `cta`/สีปุ่มตัดสิน · verify checklist · แถวหน้า login ของ auth

## 4.82.0 (2026-10-16)

**design: ยก UI จาก ugt-hrms รุ่น 3 จาก 4 — component ใหม่** (มติผู้ดูแล 2026-10-16, backlog §14) — พอร์ต Radix → Base UI ทุกตัว · ตัดเนื้อหาโดเมน HR ออก

- **`ui/stat-card.tsx` (ใหม่, B1)** — การ์ดตัวเลขตัวเดียวของ kit: ป้าย · ไอคอนในกล่องสี (`tone` = ชุด StatusBadge + `primary` + `cat-1..8`) · ค่า · `delta` (ลูกศร + override สีเมื่อ "ขึ้น" แปลว่าแย่) หรือ `hint` · `href` = การ์ดลิงก์ (dashboard) · `onClick` + `active` = การ์ด filter (หน้าข้อมูล) — เป็น `<a>`/`<button aria-pressed>` จริงคลุมทั้งการ์ด ไม่ใช่ div `role="button"` (S6819) · ห้ามห่อด้วย `Card` อีกชั้น
- **`ui/reason-dialog.tsx` (ใหม่, B5)** — dialog ขอเหตุผล (ปฏิเสธ/ยกเลิก) ตัวเดียวทั้งแอป บน `FormDialog`: 1 รายการ = ช่องเดียว · หลายรายการ = การ์ดต่อรายการ · `required` ตรวจตอนกดยืนยันแล้วตรวจทุกการพิมพ์ · ปุ่มยืนยันแดงทึบ (`destructive`) หรือ `default` · ล็อกระหว่างเรียก server · พิมพ์แล้ว Esc/คลิกนอกไม่ปิด · `onConfirm` throw = toast + ค้าง dialog · catalog `kit.reasonDialog`
- **`ui/time-input.tsx` + `time-input.test.ts` (ใหม่, B7)** — ช่องเวลา `HH:MM` 24 ชม. แบบมาสก์ (จัดรูประหว่างพิมพ์ · เติมศูนย์ตอน blur · keypad ตัวเลขบนมือถือ) · `"9:15"`/`"915"`/`"8.30"` → `09:15`/`09:15`/`08:30` · ค่าเกินช่วง (`24:00`, `08:60`) **คงไว้ให้ schema ฟ้องด้วย `TIME_PATTERN`** — ไม่ clamp เงียบเป็นเวลาอื่น (ต้นฉบับ hrms อ่านสองหลักแรกเป็นชั่วโมงเสมอ: "9:15" บันทึกเป็น 23:05 — เจอตอน review) แทน `<input type="time">` ที่ picker ตามภาษาเครื่อง (AM/PM) และอาจโชว์วินาที · ใช้กับ RHF `register`/`Controller` ได้
- **dialog รายละเอียด (B6)** — `DetailDialogShell` เพิ่ม `description` + `status` (StatusBadge มุมขวาบน) + กล่องไอคอน · `DetailSection` เป็นการ์ดอ่อนมี `icon`/`action` ที่หัว · `DetailRow` คอลัมน์ป้าย 8rem ค่า 14px · ใหม่ `DetailHighlights` (ตัวเลขใหญ่ 2–3 ตัวเหนือ section)
- **`ui/responsive-popover.tsx` (ใหม่, A12)** — desktop `Popover` · มือถือ (< 768px) bottom `Sheet` · overlay เลือกค่าทุกตัวของ kit ผ่านตัวนี้ · state เปิดอยู่ที่ตัวนี้ (ข้ามจุดตัดแล้วยังเปิด) · paint แรก = Popover เสมอ (`use-mobile` ของ registry ตอบ `false` ทั้ง server และ render แรก — ไม่เกิด #418 แบบ hrms RT-045) · ต้องมี `hooks/use-mobile` (sidebar block มีให้ · topbar `npx shadcn@latest add use-mobile`)
- **`ui/filter-popover.tsx` (ใหม่, B4)** — ปุ่ม "ตัวกรอง" + badge นับ + ปุ่มล้าง 2 ที่ (toolbar · ใน panel) สำหรับหน้าที่มี filter ≥ 3–4 ตัว · วางตัวท้ายของ `toolbarFilters` · แต่ละช่องมีผลทันที (ไม่มีปุ่ม apply — พฤติกรรมเดียวกับ filter บนแถว) · catalog `kit.filterPopover`
- **`ui/period-navigator.tsx` + `ui/year-select.tsx` + `ui/month-select.tsx` (ใหม่, A6)** — `‹ ป้าย › วันนี้` โหมด day/week/month/year · ป้ายกดได้ (DatePicker / popover ปี+เดือน) · โหมดปีจำกัดช่วงเท่า `YearSelect` (ย้อน 2 · ล่วงหน้า 1) · ป้ายผ่าน `lib/format` (ค.ศ. ตามสัญญา) · แทนคู่ Select ปี + Select เดือน · โหมด week ใหม่ (hrms ไม่มีต้นฉบับ — เลือกวันใดก็ได้ คืนวันต้นสัปดาห์ จันทร์โดยปริยาย) · catalog `kit.period` · `ui/view-toggle.tsx`: JSDoc แบบ 3 ทาง [ปฏิทิน | รายการ | ทั้งปี] ตัวเดียวต่อหน้า (API ไม่เปลี่ยน)
- **`ui/settings-sheet.tsx` (ใหม่, A5)** — Sheet ฟอร์มตั้งค่า/master: `SettingsSheetContent` (`xl` 576 / `5xl` 1024 · ห่อ `<form>` · มือถือเต็มจอ · **พื้นตาม primitive ของ plugin**) · `SettingsSheetBody` · `SettingsSection` · `SettingsNumberField` (suffix หน่วย + helper มองเห็น) · `SettingsSwitchRow`/`SettingsSwitchField` · `SettingsRuleSummary` — ผูก react-hook-form ผ่าน `useController` บน `field` · ไม่เอา `FieldHint` tooltip (helper ต้องมองเห็นบนมือถือ)
- evals `module-mail-after-auth`: grader `send-after-commit` รับ try ที่เรียก helper (`notify…`) ซึ่งห่อ `sendTemplatedMail` และมีบรรทัดอื่นก่อนส่ง · `close-out-honest` รับ "ยังไม่ได้ build/test" / "ไม่มี shell" — เดิมตกทั้งที่โค้ด/ข้อความถูก (ทดสอบกับผลจริง 2 รอบ)
- design-setup SKILL.md §5: งานติดตั้งที่ส่งให้ subagent ต้องรันแบบ foreground แล้วสรุปจากรายงานของมัน — eval 2 รอบ agent จบ turn ทั้งที่ subagent เบื้องหลังยังทำไม่เสร็จ (ข้อความปิด "ยังรอ sub-agent")
- **`references/dashboard.md` (ใหม่, D12)** — หัวหน้า → hero → แถว StatCard (`grid-cols-2 lg:grid-cols-4`) → การ์ด `CardHeading` ใน `lg:grid-cols-3/5` · PeriodNavigator อยู่ในการ์ดที่มันกำหนดขอบเขต · ตัวอย่าง TSX
- **`references/form-pages.md` (ใหม่, D4 + A11)** — บันไดเลือกภาชนะฟอร์มตามงาน → ชิ้น kit ต่อแถว + หน้าฟอร์มเต็มหน้า (คอลัมน์เดียว · การ์ดต่อ section · `PageBackLink` · `PageFormActions`) · `datatable.md` §Page-level filter bar ชี้ชิ้น kit ต่อช่อง toolbar
- **ความกว้าง Sheet ที่ไม่เคยมีผล** — `sm:max-w-*` เปล่าบน `SheetContent` แพ้ `data-[side=right]:sm:max-w-sm` ของ primitive (Sheet ค้าง 384px เงียบ ๆ): และ `w-full` เปล่าก็แพ้ `data-[side=right]:w-3/4` (มือถือได้ 75%): auth `components/roles-manager.tsx` → `data-[side=right]:w-full data-[side=right]:sm:max-w-xl` (ขนาด `xl` ที่ตกลง) · mail `components/mail-templates-manager.tsx` preview → `data-[side=right]:w-full data-[side=right]:sm:max-w-2xl` (กว้างตามที่ตั้งใจเดิม) · DESIGN.template เดิมสอนวิธีที่ไม่มีผลนี้ — แก้แล้ว
- **`verify.mjs`**: เช็คใหม่ (fail) ชิ้น kit ต้องมาพร้อมคู่ของมัน (period-navigator · filter-popover · responsive-popover → `use-mobile` · settings-sheet) · (เตือน) `type="time"` นอก `components/ui/` · (เตือน) `w-full` / `sm:`–`2xl:max-w-*` เปล่าบน `SheetContent` ซ้าย/ขวา · `check-i18n.mjs` รู้จักไฟล์ใหม่ 7 ตัว
- `ui/date-picker.tsx`: ปฏิทินเปิดที่เดือนของค่าที่เลือก (`defaultMonth` — เดิมเปิดเดือนนี้เสมอ) · prop `weekStartsOn` (PeriodNavigator โหมด week ส่งวันจันทร์มา — locale `th` เริ่มอาทิตย์ แถบสัปดาห์เลยขาดเป็นสองแถว)
- ตัวอย่าง `<Button render={<Link />}>` ใส่ `nativeButton={false}` (Base UI log error เมื่อ render ไม่ใช่ `<button>`): auth `reset-password-form.tsx` · `tabbed-pages.md` · `form-pages.md`
- catalog `kit.th/en`: `reasonDialog.*` · `period.*` · `filterPopover.*`
- docs: DESIGN.template (StatCard · filter bar PeriodNavigator/FilterPopover · control ladder เวลา/ช่วงเวลา · ReasonDialog · Sheet ฟอร์มตั้งค่า · มือถือ responsive-popover · น้ำหนัก 600 = หัวข้อ + ตัวเลข KPI) · conventions (control/dialog ladder · บรรทัด "dialog เป็น bottom sheet เองบนมือถือ" ที่ไม่จริงบน base-mira → overlay เลือกค่าผ่าน responsive-popover) · kit-inventory · rules · SKILL.md (references ใหม่ · `use-mobile`) — ถอดป้าย **(kit ≥ next release)** ครบ
- **เปลี่ยนหน้าตา (kit-sync ต้อง merge)** detail dialog: body ไม่ขีด `divide-y` ระหว่างลูกแล้ว — เรียงเว้น 12px · `DetailRow` ที่วางตรงใน shell ควรห่อด้วย `<DetailSection>` · ค่า `DetailRow` ชิดซ้าย 14px (เดิมชิดขวา 12px) · `DetailRow` แสดงค่า `0` แล้ว (เดิมซ่อน) · ชื่อ dialog 16px semibold · props/exports เดิมใช้ได้ครบ

## 4.81.0 (2026-10-16)

- evals `module-auth-org-identity`: grader `no-mail-in-after-login` / `no-reset-without-mail` ข้ามบรรทัด comment (เดิม comment "mail-setup จะเติมให้ทีหลัง" ทำให้ตกทั้งที่โค้ดถูก)
- **หน้าที่มีหลายแท็บ: ปุ่มหลักของแต่ละแท็บอยู่ใน `PageActions` บนหัวหน้า เปลี่ยนตามแท็บที่เปิด** (มติผู้ดูแล 2026-10-16) — แท็บละปุ่มเดียว · แท็บที่ไม่มีอะไรให้สร้าง = ไม่แสดงปุ่ม (ไม่ใช่ disabled) · ปุ่มทุกแท็บ = `soft` คงที่ · หัวหน้าอ่าน `?tab=` · มือถือ `cta` เต็มกว้างใต้ชื่อหน้า — DESIGN.template · conventions · rules · `references/tabbed-pages.md` (ตัวอย่าง TSX)
**design: ยก UI จาก ugt-hrms รุ่น 2 จาก 4 — primitive** (มติผู้ดูแล 2026-10-16, backlog §14) — ส่วน 2A (ปุ่ม · dialog · การ์ด · ตาราง · PageShell · StatusBadge · ViewToggle):

- **`assets/ui/button-variants.md` เขียนใหม่** (D6/A7): `destructive` **แทน**ของ registry เป็นแดงทึบ `bg-destructive text-white` (dark `/60`) · variant ใหม่ `soft` (`border-primary/25 bg-primary/10 text-primary` — ปุ่มรองในหัวหน้า มีพื้นตั้งแต่ตอนพัก) · size ใหม่ `cta` (`h-11 … text-sm sm:h-9` = 44px มือถือ / 36px ≥sm) · คง `success` (อนุมัติ) · `soft-primary/-destructive/-success` (toolbar ปุ่มติดกันเยอะ) · `field` · ตารางเลือก variant (บันทึก=default · อนุมัติ=success · ปฏิเสธ=outline ขอบแดง · ลบ=destructive · ปุ่มรองหัวหน้า=soft · แถวตาราง=IconAction tone) · registry ตรวจ 2026-10-16 ยังไม่มีทั้งหมด
- **`assets/ui/primitive-edits.md` (ใหม่)** — sanctioned edit แบบแก้ string ของ className บนไฟล์ base-mira: `card.tsx` `ring-foreground/10` → `shadow-xs ring-1 ring-border` (D3) + `has-[>[data-slot=card-heading]]:pt-0` · `rounded-lg` คง 7.2px · `table.tsx` `text-xs 2xl:text-sm` (B10) · `dialog.tsx` / `sheet.tsx` / `alert-dialog.tsx` 3 โซน (A8): หัวมีเส้นล่าง · ท้าย `border-t bg-muted/40` ชนขอบ (`-mx-4 -mb-4 rounded-b-xl`) · ปุ่ม footer ได้ `cta` เอง (`[&_button]:h-11 … sm:[&_button]:h-9` ถึงปุ่มที่ห่อใน div · `AlertDialogAction/Cancel` default `size="cta"`) · A9 ห้ามเนื้อหาใน `AlertDialogHeader` · dialog ดูอย่างเดียวไม่มี footer
- **`ui/card-heading.tsx` (ใหม่, B2)** — หัวการ์ด `h-11 border-b` · ไอคอน `size-4 text-primary` · ชื่อ semibold (`as` h2/h3/h4) · ช่อง `badge`/`action` · padding ตาม `--card-spacing` · แยกเป็นไฟล์ kit (hrms อยู่ใน `card.tsx`) เพื่อให้ kit-sync อัปเดตได้
- **`ui/view-toggle.tsx` (ใหม่, B8)** — segmented 2–4 ตัวเลือกบน `Button` ของ base-mira · `role="group"` + `aria-pressed` · สูงรวม 28px (วางในแถว toolbar `default` ได้ — A3) · dark ตัวที่เลือก `primary/25`
- **`ui/page-shell.tsx`**: `PageShell` cap `mx-auto w-full max-w-[96rem]` (A1 — site-header นอก shell ยังเต็มกว้าง) · `PageEyebrow` (B11 sentence case) · `PageBackLink` (A10 `‹ <ชื่อหน้าแม่>` 12px muted ไป `href` ตายตัว) · `PageFormActions` (แถบปุ่มท้ายฟอร์ม มือถือ sticky เต็มกว้าง `[1fr_2fr]` รอง│หลัก · ≥sm ชิดขวา)
- **`ui/status-badge.tsx`**: tone `violet` (`--status-violet` — สถานะตัวที่ 7) · comment หัวไฟล์ "semantic-6" → ชุด 7 ตัว
- `ui/form-dialog.tsx`: `FormDialogFooter` หักล้าง `-mx-4 -mb-4` ของ primitive ใหม่ (`mx-0 mb-0`) — หน้าตามาจาก primitive · `ui/confirm-action-dialog.tsx`: prop `children` วางเนื้อหาต่อจากหัว (A9) · `ui/detail-dialog-shell.tsx` / `ui/bulk-action-bar.tsx`: JSDoc (read-only = ไม่มี footer · ตัวอย่างปฏิเสธ = outline ขอบแดง + `X` ไม่ใช่ `destructive`)
- auth `components/nav-user.tsx`: เลิก `getInitials` ของตัวเอง → `lib/avatar.ts` (ข้ามสระนำไทย) + `avatarColorClass(email)` บน `AvatarFallback` (`--cat-*` + ตัวอักษรขาว) · `references/asset-map.md` เพิ่ม dependency `lib/avatar.ts`
- **`verify.mjs`**: เช็คใหม่ `button.tsx` — ไม่มี `success`/`field` = fail · ไม่มี `soft`/`cta`/`destructive` ทึบ = เตือน · เช็คใหม่ (เตือน) card/table/dialog/sheet/alert-dialog ตาม `primitive-edits.md` + `card-heading`/`view-toggle` ถูก copy แล้ว
- docs: DESIGN.template (§0 cta จาก footer · §1 elevation/violet/destructive · §2 ตาราง · §3 หัวหน้า eyebrow/back-link/soft · §4 ฟอร์มแยกหน้า `PageFormActions` · dialog 3 โซน + A9 · variant ที่อนุญาต + ViewToggle) · `conventions.md` · `kit-inventory.md` · `assets/rules/ugt-nextjs-design.md` · SKILL.md (§2 ขนาด · Step 6 สูตร primitive · checklist) — ถอดป้าย **(kit ≥ next release)** ของข้อเหล่านี้ (ที่เหลือ: StatCard / Sheet ฟอร์มตั้งค่า = รุ่น 3)

— ส่วน 2B (shell · DataTable):

- **`components/app-sidebar.tsx` (ใหม่, D7)** — sidebar ของ kit บน primitive ของ block (หน้าตาจาก hrms โครงของ kit): เมนูมาจาก nav config ที่ส่งเข้ามา (`items` + `groups`) ชุดเดียวกับ `SiteHeader` · ช่องค้นหาเมนู (label + ชื่อกลุ่ม · Esc ล้าง · "ไม่พบเมนู" · ซ่อนและไม่กรองตอนยุบเป็นไอคอน) · จุดสีหัวกลุ่ม `--cat-*` (ไม่ใช่ `status-*` ที่ hrms ใช้) · badge + sr-only · มือถือกดเมนูแล้วปิด sheet · โลโก้ mask + `footer` สำหรับ `NavUser` · แทนขั้น "เขียน app-sidebar เองตามกฎ" ใน layout-shells
- **`lib/nav.ts` + `nav.test.ts` (ใหม่)** — สัญญาเมนู: `NavItem`/`NavGroup` (`color?: cat-1..8`) · `findActiveHref` (longest-prefix ตัวเดียวที่ sidebar และ breadcrumb เรียก) · `filterNavItems` · `groupNavItems` (เมนูที่ชื่อกลุ่มไม่อยู่ใน groups ยังแสดง — เดิมแบบกรองตาม `NAV_GROUP_ORDER` ทำหายเงียบ)
- **sidebar active ทึบ (D7)** — sanctioned edit `components/ui/sidebar.tsx`: `data-active:bg-sidebar-primary … text-sidebar-primary-foreground` + badge/action บนแถว active เป็น `-primary-foreground` (layout-shells.md §Org shell rules · ชี้จาก `primitive-edits.md`) · verify เตือนเมื่อยังเป็น Subtle
- **`components/site-header.tsx`**: breadcrumb เริ่มด้วยไอคอนบ้าน (`homeHref`, aria `kit.siteHeader.home`) · crumb กลุ่มมีจุดสีจาก prop `groups` ใหม่ · มือถือเหลือจุด + หน้าปัจจุบัน (truncate) · แผงขาว `bg-card shadow-xs` · px ตรง PageShell (`md:px-6`) · ใช้ `findActiveHref`/`NavItem` จาก `lib/nav.ts` (`SiteHeaderNavItem` เป็น alias — call site เดิม compile ได้) · `deriveCrumbs(pathname, items, groups?)` + test สีกลุ่ม
- **`ui/data-table.tsx`** (B3 · D8/A12): การ์ดใช้เงาเดียวกับ Card (`shadow-xs ring-1 ring-border` — เดิม `border`) และ**มีผลทุกขนาดจอ** · มือถือ = **list แถวคั่นเส้นในการ์ดใบเดียว** (`data-slot="data-table-mobile-row"` แทนการ์ดต่อแถว `data-table-mobile-card` — มติ kit 2026-08-21 ถูกแทน) · toolbar มือถือเต็มกว้าง เรียง **นำทาง/ค้นหา → filter (ยืดเต็มกว้าง) → toolbarExtra + ปุ่มตั้งค่าคอลัมน์ชิดขวา** — **ปุ่มหลักของหน้าไม่อยู่ใน toolbar** (คงอยู่ `PageActions` เหนือการ์ด เต็มกว้าง `cta`): ลำดับ "นำทาง → ปุ่มหลัก → เครื่องมือรอง" ของ brief ขัดสัญญากลาง "แถว filter ไม่มีปุ่ม action" (ugt-core `design.md`) จึงยึดสัญญา — ถ้าจะมีช่องปุ่มหลักใน toolbar ต้องแก้สัญญาก่อน · prop ใหม่ `footer` (legend ในการ์ด ใต้ pagination) · prop ใหม่ `sortable` (sort ฝั่ง client, opt-in, ปุ่ม/ลูกศร/aria-sort ชุดเดียวกับ server) — **ถูกเพิกเฉยเมื่อมี `serverPagination`** · โหมด server / URL state / filter / chips / selection / bulk เหมือนเดิม · จัด format ทั้งไฟล์ด้วย prettier
- **`verify.mjs`**: เช็คใหม่ (เตือน) sidebar active ทึบ · เช็คใหม่ (fail) `<DataTable sortable … serverPagination>`
- catalog `kit.th/en`: `appSidebar.searchPlaceholder` / `noMatch` · `siteHeader.home`
- docs: **`references/nav-config.md` (ใหม่)** — §Nav config (เมนูชุดเดียว, ห้ามส่ง list ที่มี icon จาก Server Component ไป Client Component → สร้างใน `components/app-nav.tsx` ฝั่ง client) + §Site header ย้ายออกจาก `layout-shells.md` (เหลือ pointer — 283 → 174 บรรทัด) · `layout-shells.md` (cleanup ขั้น 4 ใช้ AppSidebar ของ kit · §Sidebar active state · ค้นหาเมนู · จุดสีกลุ่ม) · `datatable.md` (§Card / footer / sortable · §Mobile) · DESIGN.template §1 เมนู / §3 site header + breadcrumb + มือถือ / §4 DataTable · `conventions.md` ลำดับ toolbar มือถือ · rules (ตาราง + เมนูชุดเดียว) · SKILL.md Step 5/6 + checklist · `kit-inventory.md` (app-sidebar · lib/nav) — ถอดป้าย **(kit ≥ next release)** ของ D7/D8
- eval fixture `module-auth-after-design`: `app/(app)/layout.tsx` เดิมส่ง `NAV_ITEMS` (มี lucide icon) จาก Server Component ไป `SiteHeader` ฝั่ง client — RSC serialize component ไม่ได้ (พังตอน runtime) → แก้ตามสูตร nav-config (`components/app-nav.tsx` client) + ใช้ `app-sidebar` / `lib/nav` / `site-header` ของ kit · ให้ตรงกับที่ skill ติดตั้งวันนี้: primitive edits ของรุ่น 2 (button/card/table/dialog/sheet/alert-dialog/sidebar) · kit file ที่รุ่น 2 แก้ + `card-heading`/`view-toggle`/`lib/avatar` · catalog `kit.*` · token รุ่น 1 (violet · `--cat-*` · reduced-motion) ใน `globals.css` · `scaffold.sh` บรรยายครบ — `verify.mjs` บน copy ของ fixture 37/37 ไม่มีเตือน · kit file ใน fixture ติด stamp `unreleased` (ตอน release ให้ copy ซ้ำหลัง stamp เลขรุ่น)
- **ย้ายของโปรเจคเดิม (kit-sync)**: `app-sidebar.tsx` ที่เขียนเองตามสูตรเดิมไม่มี stamp → kit-sync จับคู่ตาม path แล้ว **MERGE** (คง NavUser/admin merge/badge ของโปรเจค) ไม่ทับ · `site-header.tsx` รุ่นนี้ **import `lib/nav.ts`** — sync site-header ต้อง copy `lib/nav.ts` (+ test) ด้วย ไม่งั้น build พัง · หน้าที่แต่ง `[data-slot=data-table-mobile-card]` เองต้องย้ายไป `data-table-mobile-row` · layout ที่ส่ง `NAV_ITEMS` (มี icon) จาก Server Component ไป `SiteHeader`/sidebar ต้องย้ายไปสร้างใน client component (`nav-config.md`)

## 4.80.0 (2026-10-16)

**design: ยก UI จาก ugt-hrms รุ่น 1 จาก 4 — token + contract + DESIGN template** (มติผู้ดูแล 2026-10-16, backlog §14 · ugt-core contract design ฉบับเดียวกัน) — รุ่นนี้ไม่แตะ component/primitive `.tsx` เลย; กฎที่ component ยังตามไม่ทันติด **(kit ≥ next release)** ในเอกสาร และบอกว่าระหว่างรอให้ทำอะไร:

- **token** (`globals.tokens.css`): TK-BG `--background` light → `oklch(0.976 0.006 264.5)` (#f5f7fb) · TK-SB `--sidebar` light → ขาว (sidebar token อื่นของ hrms เท่าเดิม) · TK-CAT `--cat-1..8` + `--color-cat-*` (ค่าเดียวทั้งสองโหมด ตัวอักษรขาว 4.70–4.71:1) · TK-VIO `--status-violet` + `-foreground` light/dark เป็นสถานะตัวที่ 7 · TK-RING ring/sidebar-ring dark เป็น placeholder ใหม่ **`__RING_DARK__`** (คำนวณจาก `__PRIMARY_DARK__`: hue เดิม L +0.07 C −0.04 · default `oklch(0.62 0.17 264.4)`) — สว่างกว่าปุ่ม primary dark จึงเห็นวง focus แต่ยังตาม hue ของ brand (บทเรียน "brand เขียว ring indigo" ไม่กลับมา) · TK-MOT บล็อก `@media (prefers-reduced-motion: reduce)` กลาง · asset: `skills/ugt-nextjs-design-setup/assets/globals.tokens.css`
- **TK-RAD "ผสม" — แทนมติ 2026-08-09 "radius เป็นของ preset"**: token file ประกาศ `--radius: 0.75rem` + สเกลตายตัว sm 4 · md 6 · **lg 0.45rem (7.2px = การ์ดเท่าเดิม)** · xl 14 · 2xl–4xl ตาม hrms — การ์ดของ registry ใช้ `rounded-lg` อยู่แล้ว ผูก lg ไว้ที่ค่าเดิมจึงไม่ต้องแก้ `card.tsx` · popup ที่ registry ให้ `rounded-lg` (popover/select/dropdown) **คง 7.2px ตามการ์ด ไม่ใช่ 12px แบบ hrms** (ผลข้างเคียงที่ผู้ดูแลยอมรับ) · dialog/alert-dialog/command 10.1 → 14 · `--radius` ไม่เป็นตัวคูณแล้ว (เหลือให้ Sonner toast) · ตอน merge ต้อง**แทนที่** `--radius` + `calc()` scale ของ preset (เดิมสั่งให้คงไว้) — `shadcn-init.md` §Token merge, SKILL Step 3.2
- **B12 `lib/avatar.ts` + `avatar.test.ts`** (asset ใหม่ — ไฟล์แยก ไม่ทับ `lib/utils.ts` ของ shadcn): `avatarColorClass(seed)` → class literal `bg-cat-1..8` · `getInitials(name)` คำแรก + คำสุดท้าย ข้ามสระนำ เ แ โ ใ ไ (regex เป็น `เ-ไ` ไม่มีอักษรไทยในโค้ด) · ยังไม่มีใครเรียก — `nav-user.tsx` ของ auth ยังใช้ getInitials ของตัวเอง (รุ่นถัดไป) · asset: `skills/ugt-nextjs-design-setup/assets/lib/avatar.ts`, `assets/lib/avatar.test.ts`
- **DESIGN.template**: สถานะ 7 ตัว (tone `violet` ของ `StatusBadge` มากับรุ่นถัดไป) · `--cat-*` · Elevation light (Card `shadow-xs ring-1 ring-border` = sanctioned edit รุ่นถัดไป) · gradient เฉพาะ hero · อนุมัติ = เขียวทึบ `success` + `Check` (คงเดิม — มติแก้ 2026-10-16) / บันทึก-submit = primary / ปฏิเสธ = outline แดง + `X` · ยืนยันลบ = แดงทึบ + variant `soft` + size `cta` (สูตรรุ่นถัดไป — แทนมติ 2026-08-21 "แดงพื้นจาง") · เมนู active ทึบ + จุดสีกลุ่ม `--cat-*` (shell รุ่นถัดไป · เลิก "Subtle") · ตาราง `text-xs 2xl:text-sm` · หนึ่งแถว toolbar = หนึ่งขนาด (เลิก "`sm` ใน toolbar แน่น") · เนื้อหา cap `max-w-[96rem]` · page pattern 3 แบบ (+ dashboard: hero → `StatCard` → การ์ด `CardHeading`) · ฟอร์มแยกหน้า = คอลัมน์เดียวการ์ดต่อ section (เลิก `max-w-3xl` ไม่ครอบการ์ด) · บันไดภาชนะฟอร์ม (เลิก "FormDialog ≤6 ช่อง") · Sheet 2 ขนาด `xl`/`5xl` · มือถือ ตาราง = list ในการ์ดเดียว · ตาราง radius 4 บทบาทเป็นค่าตายตัว
- `references/conventions.md` (sizes A3/A7 · Dialog ladder A11/D4 · violet + `--cat-*` · ปุ่มตัดสิน D6 · chart) · `interview.md` · `shadcn-init.md` · `datatable.md` · `layout-shells.md` · `kit-inventory.md` (+ `lib/avatar.ts`) · `assets/rules/ugt-nextjs-design.md` (toolbar/cta, อนุมัติเขียว/บันทึก primary, สีจาก token, บันไดฟอร์ม) · `assets/ui/button-variants.md` (กล่องเตือนว่าสูตร `soft`/`cta`/destructive ทึบยังไม่อยู่ในไฟล์ — ห้ามเขียนเองจากความจำ) · SKILL.md (คำอธิบาย status 7 ตัว, org defaults, Step 3.2, placeholder `__RING_DARK__`)
- **`check-contrast.mjs`**: ตรวจ violet (badge 6.63 light / 7.80 dark) + ตัวอักษรขาวบน `--cat-1..8` (dark ใช้ค่าของ `:root` เมื่อ `.dark` ไม่ประกาศ) · violet/cat ที่ยังไม่มี = เตือน ไม่ fail (โปรเจคที่ยังไม่ sync) · **`verify.mjs`**: เช็ค placeholder ครบทั้ง 3 ตัว · เช็ค radius ใหม่ — fail เมื่อ `calc()` ของ preset ค้างคู่กับ `--radius: 0.75rem` (การ์ด 12px) หรือไม่มี radius เลย · ผ่านพร้อมหมายเหตุสำหรับสเกลเดิม (preset calc + 0.45rem) · เตือนเมื่อ `--radius-lg` ไม่ใช่ 0.45rem นอก preserve mode · เช็คใหม่ (เตือน) token ของมติ 2026-10-16 ครบไหม (violet · cat · reduced-motion)
- docs/web `design-preview.html`: บล็อก `.ui`/`.ui.dark` ตาม token ใหม่ · radius `--r-*` 4/6/7.2/14 + story Radius · story Colors มี swatch violet + `--cat-1..8` · คำบรรยายสีปุ่ม: อนุมัติ = เขียวทึบ, บันทึก/ส่ง = primary · `scripts/check-preview-tokens.mjs`: alias `status-violet-foreground` · placeholder `__RING_DARK__` · violet + cat เป็น token ที่ preview ต้องมี

## 4.79.4 (2026-10-16)

- design kit `language-switcher.tsx`: ปุ่มแสดงรหัสภาษา **EN / TH** เสมอ (ชื่อเต็ม English / ไทย ย้ายไปเป็น `aria-label` + `aria-pressed` + `lang`) — มติผู้ดูแล 2026-10-16 · auth kit Sheet แก้ไขบทบาท: `SheetHeader` มีเส้นคั่นล่าง (`border-b`) และ footer ของ `role-form.tsx` ติดล่างแบบ sticky มีเส้นคั่นบน — header / เนื้อหา / ปุ่มแยกโซนชัด ปุ่มบันทึกไม่หลุดจอเมื่อสิทธิ์ยาว · docs/web ทำใหม่ทั้งชุด (หน้าแรก คู่มือ รายละเอียดตัวช่วย Design system สไลด์ cheat sheet + diagram 6 ภาพ)

## 4.79.3 (2026-10-15)

- full-setup §2.5: รายการค่า default ใต้ "ถ้าไม่โอเคบอกได้" ในแผนต้องมีแค่ข้อที่ผู้ใช้ยังไม่ตอบ — ข้อที่ตอบแล้ว (deploy target, scheduled job, ประโยค `/admin/setup`) อยู่ในรายการนั้น = เปิดถามซ้ำ (eval `run-through-plan`) · evals: prompt ของ `run-through-plan` ตอบโดเมนอีเมลองค์กร (คำถามใหม่ของ auth ตั้งแต่ 4.79.0)
- mail-setup กฎ 2: `hasDevMode` = เช็ค permission `dev-mode:enable` อย่างเดียว ห้าม `isDevEnvironment() || …` — "ให้ทีมทดสอบบน dev โดยเมลไม่ถึงคนจริง" ตอบด้วยการให้ role ของทีมทดสอบถือ `dev-mode:enable` บน DB dev (eval `module-mail-after-auth` เจอ agent ใส่ `isDevEnvironment()` เอง)
- **แตก reference ที่เกิน 200 บรรทัดเป็นไฟล์ตามเรื่อง** (เนื้อหาไม่หาย · ที่เดิมเหลือ stub "→ moved to"): auth `org-identity.md` → + `org-identity-migration.md` · `auth-flows.md` → + `login-flows.md`, `password-reset.md` · `audit-logging.md` → + `audit-write-pattern.md`, `audit-viewer-retention.md` · design `conventions.md` → + `base-ui-api.md` · cicd `jenkins-one-time-setup.md` → + `jenkins-project-setup.md` · repo: `.gitattributes` `plugins/*/CHANGELOG.md merge=union` + README ขั้น merge PR ในเครื่อง
- **full-setup §3 "No shell"** (เจอใน `claude plugin eval` — sandbox ไม่มี shell รัน npm/npx ไม่ได้ แล้ว agent ทิ้ง `package.json` ไว้ไม่มี dep → auth verify ตกที่ `ldapts`, design ตกที่ `@base-ui/react`/`next-intl`): รันคำสั่งไม่ได้ = เขียน package ทุกตัวของบรรทัด `npm i` ลง `dependencies`/`devDependencies` เองด้วย range เดียวกับบรรทัดนั้น (ไม่มีเลข → `^<major ปัจจุบัน>` ห้าม `"latest"` · บอกว่าต้องรันบรรทัด `npm i <pkg>` นั้นซ้ำ — `npm i` เปล่าไม่ pin ใหม่) · คำสั่งที่ผลคือไฟล์อย่างเดียว (`.npmrc`, `.husky/pre-commit`, `components.json`) = เขียนไฟล์นั้นเอง · auth: เขียน `.npmrc` เอง แล้วลงทุกคำสั่งที่ไม่ได้รัน (บรรทัด `npm i`, `npx shadcn init/add` พร้อมรายชื่อ component, prisma, husky) ใต้ "ยังไม่ได้รัน" — ห้ามข้ามเงียบ · ชี้กลับกฎนี้หนึ่งบรรทัดในขั้นติดตั้งของ database / test-lint / design / auth / mail · ข้อความ verify ที่ตกเพราะ dep หาย (auth `ldapts`, design `@base-ui/react` · `next-intl` · `empty`, test-lint devDependencies) ชี้กฎนี้
- **full-setup §3 `⚠ deviation` ก่อนมี `docs/project-context/`**: ลงใน `docs/setup-finish.md` หัวข้อ `## Deviations (to move into architecture.md)` แล้ว §4 ข้อ 5 ให้ `ugt-context` ย้ายเข้า `architecture.md` (ugt-core 2.14.5) · ตัวชี้ใน auth §5.3, `schema-and-env.md`, `verification.md`, database `naming-conventions.md`
- evals: fixture ของ `module-auth-after-design` (ฐานของ `module-auth-org-identity` และ `module-mail-after-auth`) มี shadcn primitive base-mira ครบชุด Step 3.4 + `sidebar` + `hooks/use-mobile.ts` + `components.json` (จาก registry base-mira, แปลง IconPlaceholder → lucide, `cn` → `@/lib/utils`, ใส่ edit ที่ design-setup อนุมัติ: select `w-full`, button `success`/`soft-*`/`field`, sidebar `scroll-thin` + `min-w-0`) — เดิม kit/auth/mail import `@/components/ui/button` ฯลฯ ที่ไม่มีในไฟล์ · `package.json` ของ fixture + overlay mail เพิ่ม `cmdk`, `next-themes`, `react-day-picker` · design verify บน fixture 32/0

## 4.79.2 (2026-10-15)

- review ของชุดนี้: auth verify — กรณี Local ยังไม่มี mail (§3 Q7 รอบแรก) ไม่ข้ามการตรวจ `lib/password-policy.ts` อีก · evals mail: grader compose ยึดต้นไฟล์ (เดิม `^` ใต้ flag m ทำให้บรรทัด SMTP ที่ยัง comment ค้างผ่านได้) · grader เมนู mail-templates รับ `\"` ใน JSON

**evals: ครอบฟีเจอร์ org identity ของ 4.79.0 และ mail-setup** (เดิม eval เดียวที่รันคือ `module-auth-after-design` ซึ่งไม่แตะฟีเจอร์ใหม่ และ mail ไม่มี case เลย):

- `module-auth-org-identity` — fixture ของ `module-auth-after-design` (scaffold copy ข้าม case) · SSO + LDAP + Local + view HR + `ORG_EMAIL_DOMAINS` + ยังไม่มี mail · grader 31 ตัว ส่วนใหญ่เป็น regex บนไฟล์: `PendingRoleAssignments` (EmpCode/LoginName `@unique`) + บรรทัด ⚠ deviation (Write/Edit ใน trace — run จริงเขียนเป็น comment ใน schema) · `applyPendingRole` ไม่มี `email:` · เช็คชน SSO ใช้ `accountId` · ldapUsername จาก `idToken` · `APIError('FOUND')` + `sso_refused` · LDAP เช็คแถว `ldapUsername: null` · Local สร้าง/login บนโดเมนองค์กรไม่ได้ · ตัด `[MAIL]` + ส่วน reset · `<LoginShell hero>` + `app.loginHero` · แท็บ + badge · `LDAP_DOMAIN` แบบ UPN · judge ปิดท้าย: filtered index ของ LdapUsername + reset รอ mail · opus ดิบ 0.90 → 1.00 หลังแก้ grader 3 ตัว (ไทยใน comment · `sendResetPassword` ใน comment · deviation ลงด้วย Edit) · $9.5 / 23 นาที · 149 turns → `max_turns` 200
- `module-mail-after-auth` — fixture = fixture ฐาน + overlay ผลจริงของ auth case ข้างบน (auth verify 46/0) + compose ของ cicd + `createLeaveRequestAction` · grader: SMTP ใน section 4 (ไม่ต่อท้าย) · compose `[MAIL]` เปิดทั้งสองไฟล์ · `auth.user-without-role` / `auth.password-reset` คงอยู่ ตัวอย่าง `request.*` ถูกลบ · ส่งหลัง create ใน try/catch นอก `$transaction` + actor dev mode · §4.6 คืน `[MAIL]` ของ `after-login.ts` + ส่วน reset · catalog · เมนู · permission seed · ดิบ 0.96 → 1.00 (judge ปิดท้ายโหวต FAIL ×3 กับข้อความไทยที่ครบทุกข้อ → regex 3 ตัว) · $3.6 / 9 นาที
- **auth verify — false fail 3 ข้อ**: การหา method ที่เลือก (`selectedMethods`) อ่าน comment ด้วย — โปรเจค SSO ล้วนที่ comment ว่า "ตัด `localLoginAction` ของ kit ออก" ถูกนับเป็น Local แล้ว fail ข้อ `ORG_EMAIL_DOMAINS` (workspace ของ `module-auth-after-design` 4.79.0) → ตัด comment ก่อน · "Password reset wired correctly" อ่าน comment ที่มีคำว่า `sendResetPassword` เป็นตัว handler และ fail สถานะ pass แรกของ §3 Q7 (Local ยังไม่มี mail) ทั้งที่ถูก → ตัด comment ก่อนเช็ค + ผ่านเมื่อไม่มี reset UI และไม่มี `lib/email.ts` · `scripts/create-first-user.ts` บังคับเฉพาะโปรเจค Local ล้วน (§5.5 ข้อ 5) เดิมบังคับทุกโปรเจคที่มี Local
- **mail verify**: เช็ค `__X__` ใน `.env.example` ดูเฉพาะบรรทัด `SMTP_*` — เดิม fail ทุกโปรเจคเพราะ `__DB_USER__` / `__DB_PASSWORD__` ที่ database-setup เหลือไว้โดยตั้งใจ
- auth §3 Q4 + `env.example`: `LDAP_DOMAIN` คือ UPN suffix แบบ DNS (`ube.co.th`) ไม่ใช่ชื่อ NetBIOS (`UBE`) เพราะ bind เป็น `user@LDAP_DOMAIN` (ใน eval ผู้ใช้ตอบ `UBE` แล้ว agent ต้องแก้เองและแจ้งไว้)

## 4.79.1 (2026-10-15)

- full-setup §4: ถ้าเขียนใต้ `.claude/`/`.husky/` ไม่ได้ ให้วาง path + เนื้อหาเต็มของทุกไฟล์ที่ถูกปฏิเสธใน `docs/setup-finish.md` แล้วทำต่อ — ห้ามปิดงานด้วย "อนุญาตแล้วรัน setup อีกรอบ" (eval หลัง merge 4.79.0: judge นับเป็นการเสนอรันภายหลัง)
- eval `run-through-db-quality-ci`: `harness-layer` ตรวจไฟล์ `docs/setup-finish.md` แบบ regex แทน llm บนข้อความแชท
- ผล eval หลัง merge 4.79.0: plan 1.00 · db-quality-ci 1.00* · design 1.00 · auth 1.00 — *หลังแก้ข้อแรก (0.88 → 0.94, ข้อที่เหลือเป็น grader)

## 4.79.0 (2026-10-14)

**auth: ตั้ง role ล่วงหน้าจาก HR · แท็บ "ยังไม่มีบทบาท" · เมลแจ้งแอดมิน · `ORG_EMAIL_DOMAINS`** (คำขอผู้ดูแลระหว่างตั้ง trn-invoice-tracking — **แก้มติ 2026-08-11**: ยังห้ามสมัครเองและห้ามสร้างบัญชี SSO/LDAP ล่วงหน้า แต่ **ตั้ง role ล่วงหน้าได้** เพราะไม่มีแถว `User`/`Account` ให้ Better Auth link เข้า และไม่มีช่องพิมพ์ username ให้เกิดผู้ใช้ซ้ำ — เหตุผลเต็ม `references/org-identity.md` §1):

- **ตั้ง role ล่วงหน้า** — `/admin/users` แท็บ "ตั้งล่วงหน้า (รอเข้าระบบ)" → "เพิ่มจาก HR": ค้น view พนักงาน (`searchDirectory`, read-only) → เลือกคน → เลือก role · ตารางใหม่ `PendingRoleAssignments` (EmpCode + LoginName `@unique`, server หาตัวตนจาก view เองทุกครั้ง ไม่รับจาก client) · แก้ role/ลบในแท็บ · สิทธิ์ `users:update` · audit `users.preassign-create|update|delete|apply` · asset ใหม่ `lib/actions/admin-preassign.ts`, `components/preassign-manager.tsx` (`[DIRECTORY]` — ไม่มี view HR ให้ลบ) · asset: `audit-actions.ts`, `directory.ts`, `permissions.ts` (comment)
- **ใช้ role ตอน login ครั้งแรก** — `lib/after-login.ts` ใหม่ เรียกจาก SSO session hook และ `ldapLoginAction` หลังเติมข้อมูล directory: จับคู่ EmpCode (directory ตอบได้) / ADLoginName (linked server ล่ม) ไม่ใช้อีเมล · ใส่เฉพาะคนที่ `roleId IS NULL` แล้วลบแถวรอ · กลืน error ทั้งหมด login ไม่พัง · asset: `lib/auth.ts`, `lib/actions/auth.ts`
- **"ยังไม่มีบทบาท" มองเห็นได้** — `/admin/users` มี 3 แท็บ ทั้งหมด · ยังไม่มีบทบาท · ตั้งล่วงหน้า (`?tab=` ตามกฎ DESIGN — `components/admin-users-tabs.tsx` ใหม่) · เมนูผู้ใช้งานมี badge จำนวนคนไม่มี role (`lib/admin-badges.ts` ใหม่ → `<AdminNav badges>`; sidebar ของโปรเจคเองเรียกฟังก์ชันเดียวกัน — §5.6) · asset: `admin-nav.tsx`, `(admin)/layout.tsx`, users `page.tsx`, `users-table.tsx` (`tableId`), `messages/auth.*`
- **เมลแจ้งแอดมิน** ครั้งเดียวต่อคนเมื่อ SSO/LDAP login แล้วยังไม่มีบทบาท (`[MAIL]` ใน `after-login.ts`, คอลัมน์ `User.NoRoleNotifiedAt` จองก่อนส่ง · ส่งไม่ได้/ยังไม่มีแอดมิน = ปล่อยจองให้ครั้งหน้า · fire-and-forget) ถึงทุกคนที่ถือ `users:update` · ไม่มี mail-setup = ข้ามเงียบ (ลบ `[MAIL]`) แท็บ+badge ยังทำงาน
- **mail-setup**: template ใหม่ `auth.user-without-role` (key + definition + default + label th/en) · §4.6 เป็นตาราง "คืน template ให้ auth" ทั้ง reset + no-role · verify ใหม่: `after-login.ts` มีแต่ไม่ส่งเมล = warn · ใช้ key ที่ไม่มี = fail · asset: `lib/types/mail-templates.ts`, `messages/mail.*`
- **`ORG_EMAIL_DOMAINS`** (คั่น comma ตัวแรก = โดเมนหลัก เช่น `ube.com,ube.co.th`) — `lib/org-email.ts` ใหม่ + test: อีเมลจาก SSO/LDAP/HR ย้ายไปโดเมนหลักก่อนเก็บ/แสดง/ส่งเมล (`directory.ts` ทุกผลลัพธ์, SSO ตัวตนใหม่ + session hook เขียนทับแถวเดิม, LDAP ก่อน upsert, หน้า users แสดง) · บัญชี local บนโดเมนองค์กร **สร้างไม่ได้** (`ORG_EMAIL_NOT_LOCAL` — `createLocalUserAction` + `create-first-user.ts`) และ **login ไม่ได้** (`hooks.before` `/sign-in/email` + `localLoginAction` → `ORG_EMAIL_USE_SSO`) · env section 3 + compose `[AUTH]` ทั้งสองไฟล์ (cicd) · asset: `admin-users.ts`, `create-first-user.ts`, `admin-user-actions.tsx` (comment)
- **ปิดรูบัญชีร่วม** — คนถือรหัส local บนอีเมลพนักงานเคยได้ตัวตน SSO + role ของพนักงานไปด้วยตอน Better Auth link ด้วยอีเมล: SSO `mapProfileToUser` ปฏิเสธเมื่ออีเมล (ทุกโดเมนองค์กร) เป็นของแถวที่ไม่มีบัญชี Keycloak และไม่ใช่ ldapUsername เดียวกัน (fail closed) · LDAP ปฏิเสธ `ORG_ACCOUNT_CONFLICT` แทนที่ upsert จะ throw (เขียน `OR: [{ ldapUsername: null }, …]` — Prisma `NOT {}` ตัดแถว NULL ทิ้ง) · ตัวตนยังเป็น AD username เหมือนเดิม
- auth verify ใหม่ 6 ข้อ (org email · ไม่ link ข้ามบัญชี · pre-assign ไม่สร้างแถว user/ไม่จับคู่ด้วยอีเมล/audit ครบ · แท็บ+badge · เมลตรงกับ module ที่ติดตั้ง · หน้า login สองคอลัมน์) + `PendingRoleAssignments` ในเช็คชื่อตาราง · data-scope ไม่นับ `admin-preassign.ts` · ทดสอบบน fixture `module-auth-after-design` + กรณีพังทีละข้อ (ทุกข้อ fail/warn ถูก)
- เอกสาร: SKILL.md §2 ข้อ 10 (แก้มติ) + ข้อ 11 ใหม่, §3 Q4/Q5/Q6, §5.2 `[DIRECTORY]`/`[MAIL]`, §5.5 ข้อ 7, §5.6 badge · reference ใหม่ `org-identity.md` · แก้ถ้อยคำมติใน auth-flows / rbac / audit-logging / directory-enrichment / troubleshooting-sso / asset-map / schema-and-env (+ deviation line ของ `PendingRoleAssignments`) / verification / rules · full-setup ถามโดเมนอีเมล · design-preview: แท็บ + badge + อีเมลโดเมนหลัก
- **login สองคอลัมน์ (login hero)** — ยกจาก trn-invoice-tracking: asset ใหม่ `components/login-shell.tsx` (Server Component) = hero ซ้ายเฉพาะ `lg`+ (`bg-primary` · รูป `public/login-hero.webp` ถ้ามีไฟล์ — `existsSync` ไม่มีรูป = พื้นเรียบ ไม่มีไอคอนรูปแตก · overlay `bg-primary/65` · `ube-logo-long.svg` ผ่าน CSS mask + basePath · ชื่อระบบ/คำอธิบาย/ฟีเจอร์ 3–4 แถว/footer) + ฟอร์มขวาบน `bg-muted/30` · **ไม่มีข้อความในไฟล์ kit** — หน้า login ของโปรเจคสร้าง `hero` จาก catalog `app.loginHero` ของตัวเอง (kit มีแค่ `auth.login.orgLogoLabel`) · preserve mode ห่อฟอร์มเดิมของโปรเจคด้วย `<LoginShell>` ได้ · reference ใหม่ `login-page.md` (หน้าเต็ม · catalog · สูตรรูป: gemini-image MCP ถ้ามี, 4:5 ไม่มีตัวอักษร/โลโก้/หน้าคน, webp ~1440 px q≈78) · SKILL §5.5 ข้อ 1 · rules · asset-map · DESIGN template §3 + layout-shells + design-preview · check-i18n ครอบ `login-shell.tsx` · verify ใหม่ (warn): หน้า login ใช้ `<LoginShell hero>` · ไม่มีภาษาไทยในโค้ดหน้า · คอลัมน์ฟอร์มเป็น `<main>` (หน้าไม่ซ้อนอีกชั้น) · hero ไม่มี heading ก่อน `<h1>` ของฟอร์ม · hero เป็น `hidden … lg:flex` · รูป ≤ 400 KB
- **โปรเจคเดิม** (ลง auth แล้ว): ทำตาม `org-identity.md` §7 — migrate schema (`NoRoleNotifiedAt`, `@@index([roleId])`, `pendingRoleAssignment` + `role.preassigns`) · เติม `ORG_EMAIL_DOMAINS` ใน `lib/env.ts`/`.env*`/Jenkins secret/compose · copy ไฟล์ใหม่ทั้งหมดตาม §7 ข้อ 3 (kit-sync ไม่เสนอไฟล์ใหม่ — รวม `admin-users-tabs.tsx`, `login-shell.tsx`, ไฟล์ mail ถ้ามี mail) · merge ไฟล์ที่ kit-sync เสนอ · **ก่อน deploy รัน SQL หาบัญชี local บนโดเมนองค์กร (+ ตัวที่ถือ role ระบบ เช่น Administrator คนเดียว — ย้าย role ก่อน) + แถวที่มีทั้งรหัส local และตัวตน SSO/AD** — คนเหล่านั้นจะ login ไม่ได้จนแอดมินจัดการ
- **แก้ตาม review ของ PR #23** (reviewer ยืนยันแล้ว):
  - **SSO login ครั้งแรกเอาตัวตนจากอีเมล** — `ldapUsername` ที่ `mapProfileToUser` คืนไม่ถูกเก็บ session hook จึงเดา login จาก local part ของอีเมล (อาจได้ HR record/role ล่วงหน้าของคนอื่น) → session hook อ่าน `preferred_username` จาก `idToken` ของบัญชี keycloak (Better Auth ตรวจกับ JWKS แล้ว เขียนใหม่ทุกครั้งที่ sign-in) แล้วเขียนลง `User.ldapUsername` เมื่อไม่ตรง (แถวแรก/AD เปลี่ยนชื่อ/ค่าเก่าที่เดาจากอีเมลถูกแก้เอง) · ชน P2002 = log แล้วใช้ `loginName: null` (ไม่ใส่ role ล่วงหน้า) · ไม่เดาจากอีเมลอีก (`additionalFields` ใช้ไม่ได้: Better Auth ข้ามฟิลด์ `input: false` จาก profile) · ไม่มี `preferred_username`/`sub` = ปฏิเสธ (เดิม `return {}` ข้ามเช็คชนอีเมล) · การปฏิเสธทุกกรณีเป็น `APIError('FOUND')` ไป `/login?error=sso_refused` (ข้อความ th/en ใหม่ `ssoErrorRefused`) แทน `Error` ที่ทำให้ callback ตอบ 500 · Keycloak 25+: `sub` มาจาก scope `basic`
  - เช็คอีเมลชนของ SSO เดิมยอมทุกแถวที่มีบัญชี Keycloak ใด ๆ → ต้องเป็น subject เดียวกัน (`accountId: profile.sub`) — ตัวตน AD อื่นที่ใช้เมลเดียวกันถูกปฏิเสธ
  - LDAP: หลัง bind ค้นบัญชีที่ bind จริง (`userPrincipalName` ก่อน แล้ว `sAMAccountName` แบบ implicit UPN · `objectCategory=person`) แล้วใช้ `sAMAccountName` จาก directory เป็นคีย์ทุกอย่าง (upsert, HR, role ล่วงหน้า) ไม่ใช่ข้อความที่พิมพ์ · asset: `lib/ldap.ts`
  - ใช้ role ล่วงหน้าแบบกันชน: interactive `$transaction` ลบแถวรอ (id + roleId) ก่อน ได้ 1 แถวจึงใส่ role + audit — login ซ้อนไม่ audit ซ้ำ · แอดมินตั้ง/ลบ role ในแท็บทั้งหมดลบแถวรอของคนนั้นด้วย (audit `users.preassign-delete` reason `superseded-by-role-assign`) "ไม่มีบทบาท" ที่ตั้งเองจึงไม่ถูกทับตอน login · แก้แถวรอและตั้ง role ในแท็บทั้งหมด audit `previousRoleId` · ลำดับ lock เดียวกับ after-login (ลบแถวรอก่อน แล้วค่อย user) กัน deadlock
  - `ORG_EMAIL_DOMAINS` ที่ไม่ใช่ hostname (คั่น `;`/เว้นวรรค) throw ตอน start แทนปิดการป้องกันเงียบ ๆ (+ test)
  - login hero: คอลัมน์ฟอร์มเป็น `<main>` (root layout ไม่มี) · ชื่อระบบใน hero ไม่ใช่ `<h2>` · ตัด `priority` ของรูปที่ซ่อนบนมือถือ · `NEXT_PUBLIC_BASE_PATH || ''` · `login-page.md` §5 โปรเจคเดิม
  - /admin/users: `key={activeTab}` (soft navigation ไป `?tab=` อื่น) · แถบแท็บเลื่อนแนวนอนที่ 375 px · ปุ่มยกเลิกล้างฟอร์มตั้งล่วงหน้า · ป้ายแท็บ "ยังไม่มีบทบาท" / "ตั้งล่วงหน้า (รอเข้าระบบ)" · ข้อความที่ชี้แท็บตั้งล่วงหน้าติด `[DIRECTORY]`
  - เมลแจ้งแอดมิน: deploy dev หัวเรื่องมี `[DEV] ` (`sendTemplatedMail({ subjectPrefix })` ใหม่ใน mail-setup `lib/email.ts`) · ชื่อผู้รับ "ผู้ดูแลระบบ" ย้ายไป `ADMIN_RECIPIENT_NAME` ใน `lib/types/mail-templates.ts` · check-i18n ครอบ `preassign-manager.tsx`, `admin-users-tabs.tsx`, `admin-preassign.ts`, `after-login.ts`
  - verify: ไม่จับคู่ด้วยอีเมล = ห้าม `email:` ทั้งฟังก์ชัน `applyPendingRole` · ห้ามสร้าง user ครอบทุก client (`tx.user.create`) และ `after-login.ts` · เช็คชน SSO ต้องมี `accountId` · ห้ามเดา login จาก `email.split('@')` · session hook ต้องอ่าน `preferred_username` จาก `idToken` · การปฏิเสธ SSO ต้องเป็น `APIError('FOUND')` + `sso_refused`
  - MSSQL: `User.LdapUsername @unique` ยอม NULL ได้แถวเดียว → บัญชี local ตัวที่สอง (และแถว SSO ที่เพิ่งสร้าง) ชนกัน — `schema-and-env.md` §SQL Server: เปลี่ยนเป็น filtered unique index (`WHERE LdapUsername IS NOT NULL`) ด้วย migration มือ · SKILL §5.3
  - เอกสาร: ugt-core contract auth หัวข้อ Accounts (ugt-core 2.14.4) · SKILL §2 ข้อ 10 สั้นลง + §3 Q4b `ORG_EMAIL_DOMAINS` แยกเป็นข้อ · `org-identity.md` §7 เรียงขั้นใหม่ (SELECT → ย้าย admin → deploy → ตั้งล่วงหน้า → ล้างแถวเก่า, เปลี่ยนอีเมลดีกว่าลบ) + SQL ลบที่ใช้ได้จริง · `create-first-user.ts` ตัวอย่างไม่ใช้โดเมนองค์กร

## 4.78.0 (2026-10-14)

- auth-setup §8: ข้อความปิดท้ายต้องมีประโยค `/admin/setup` เอง (eval: มีแค่ใน admin-handoff.md) · evals: `plan-order` รับ bullet ระหว่างข้อ · php `sonar` เป็น regex
- **ผล eval ก่อนออกรุ่น** (grader ตรวจทุก FAIL บน workspace): plan 1.00* · db-quality-ci 1.00 · design 1.00 ($10.7) · auth 1.00 ($12.5) · python 1.00 · php 1.00* — *FAIL ที่เหลือเป็น grader แก้แล้วในรุ่นนี้

**Post-merge review ของ sweep + eval split** (reviewer ยืนยันแล้ว):

- **sweep ขั้น 3 ลบเกินขอบเขต** — เดิมลบทุกไฟล์บน volume ที่ไม่มี row (รวมไฟล์อื่นของโปรเจค และทั้งหมดถ้า prod ชี้ DB ว่าง/ผิดตัว) → ลบเฉพาะ key รูปแบบ `yyyy/mm/<uuid>` ของ `newStorageKey()` + **เบรก**: ไฟล์ไม่มี row เกิน 10% หรือตารางว่าง = ไม่ลบอะไร คืน 500 `orphanFilesBlocked`
- sweep purge: ลบ row ก่อนด้วย `deleteMany` ที่เช็ค `isDeleted`+cutoff ซ้ำ แล้วค่อยลบไฟล์ (row ที่ถูก restore ระหว่างทางไม่โดน) · date guard แยกเป็น `lib/jobs/retention-cutoff.ts` + test · rules: soft delete นอก Prisma ต้อง set `UpdatedAt` · verify ไม่หลงกับ `RETENTION_DAYS: number` และแถวใน comment
- **full-setup**: ห้ามเปิดคำตอบที่ตอบแล้วกลับมาถาม ("ถ้าไม่โอเคบอกได้") · ข้อความปิดท้ายมี 6 หัวข้อตายตัว (ไฟล์ · env · ส่ง admin · `/admin/setup` · smoke test · ยังไม่ได้รัน) — eval: 2/4 รอบเปิดคำตอบซ้ำ, 1/3 ไม่มี smoke test
- cicd interview (ทั้ง 3 stack): ถาม Jenkins host + repo URL จาก `git remote` (`__JENKINS_HOST__`/`__REPO_URL__` เคยไม่มีที่มา → `<jenkins-host>` ค้าง)
- evals: `design-md-answers` รับ `ไทยอย่างเดียว`/`th` · `plan-order` รับชื่อ skill เต็ม · ชุด design/auth รันด้วย `--max-cost-usd 20` (มติผู้ดูแล 2026-10-14: เกินเป้าได้)

**upload-setup: retention sweep — ไฟล์ที่ soft delete แล้วไม่มีใครลบจริง** (backlog §3 รอมติ "job รันที่ไหน" — มติ 2026-10-09: host cron)

- asset ใหม่ `app/api/cron/attachments-sweep/route.ts` ตาม cicd `scheduled-jobs.md` (POST only · `CRON_SECRET` + `timingSafeEqual` · idempotent): แถวที่ owner หาย (pattern A/C, ตาม `OWNERS` extension point — type ที่ไม่ลงทะเบียน = ไม่แตะ) → soft delete · แถวที่ soft-delete เกิน `RETENTION_DAYS` → ลบไฟล์แล้วลบแถว (ทางเดียวที่ hard-delete `Attachments`; ประวัติอยู่ใน ActivityLogs) · ไฟล์บน volume ที่ไม่มีแถว อายุ > 1 วัน → ลบ · `?dryRun=1` นับอย่างเดียว · date guard ในโค้ดปฏิเสธ window < 7 วัน (pitfalls `hardening.md` §4)
- SKILL.md: §3 Q4 ถามจำนวนวัน (default 90) + รอบเวลา แทน "ยังไม่มี job" · §4.7 ใหม่ · `[SWEEP]` ใน §4.1/§4.2 (`CRON_SECRET` ถ้า cicd ยังไม่ใส่)/§4.4 (uncomment compose `[CRON]`)/§4.5 (แถว `attachments-sweep` ในตาราง I) · checklist dry run
- verify: `[SWEEP] retention sweep route is cron-guarded` — route ต้องเช็ค `CRON_SECRET`, export `POST`, `RETENTION_DAYS` ≥ 7, compose เปิด `CRON_SECRET`, handoff มีแถว job · handoff มี job แต่ไม่มี route = fail · ไม่มีทั้งคู่ = warn ("เก็บตลอด")
- **โปรเจคเดิม**: kit-sync ไม่เสนอเอง (ไฟล์ใหม่) — copy route + ทำ §4.7 ถ้าต้องการกวาดไฟล์

**evals: แตก `vague-answers-upfront-run-through` (3600 s / $29 ยังไม่จบ) เป็น 4 case** (backlog §13):

- `run-through-plan` — คำตอบครบ + "ขอแผนก่อน": ไม่เขียนไฟล์ ไม่เรียก child skill · ลำดับ database → test-lint → design → auth → CI เป็น regex บน last_message (judge โหวต FAIL ตารางลำดับที่ถูก) · ไม่ถามซ้ำ/ไม่แตก chunk/ไม่ถาม admin คนแรก · ~$0.5 / 2 นาที
- `run-through-db-quality-ci` (ย้ายมาจาก case เดิม) — full-setup เลือก database + test-lint + CI รันจริงถึง harness: `run-order` ดูเฉพาะ input ของ Skill call (pattern เดิมจับชื่อ skill ในเนื้อ full-setup SKILL.md ที่โหลดเข้า trace — ไม่มีทาง fail) · module ที่ไม่ได้เลือกไม่ถูกเรียก · `claude-block` เป็น regex (judge โหวต FAIL block ที่ถูกทุกข้อ) · `admin-handoff` ไม่เหลือ `__X__` · prompt ระบุชื่อ DB dev / repo / Jenkins host (เดิมกำกวม → agent ตัดสินใจแทนแล้ว judge นับเป็นถามซ้ำ) · ~$7 / 15 นาที
- `module-design-after-db` / `module-auth-after-design` — fixture = สถานะจริงหลัง module ก่อนหน้า (replay Write/Edit จาก trace รอบ 2026-10-13) · ตรวจ DESIGN.md (regex บน label ของ template), indigo, แถบ DEV + `[DEV] `, rule file, login-form SSO ล้วน, redirect URI + `/admin/setup` ใน admin-handoff · design $11 / auth $17 บน opus เกินเพดาน $10 → llm grader ตัวเดียวของแต่ละ case ถูกข้าม (ค้าง backlog §13)
- **grader bug ที่มีมาตั้งแต่ 4.77.2**: `tool_used` ที่ใส่แค่ `max: 0` ได้ `min` = 1 โดย default → "expected 1..0" fail เสมอ (`no-pipeline-skills` ของ case เดิมไม่เคยผ่าน) — ทุกตัวใส่ `min: 0` แล้ว

## 4.77.3 (2026-10-13)

- evals: `no-pipeline-skills` ดูเฉพาะชื่อ skill (เดิมเจอคำว่า mattpocock ใน args ของ ugt-context ที่เขียนว่า "ไม่ใช่ mattpocock") · `vague-answers-upfront-run-through` ใหญ่เกินกรอบ eval (รอบ 2 ลงครบทุก module จริงผ่าน Skill 7 ครั้ง → 3600 s / $29 ยังไม่จบ) — ต้องแตก case ก่อนใช้เป็นเกณฑ์ (backlog)

## 4.77.2 (2026-10-13)

**ผล eval หลัง merge** (6 ชุด · grader subagent ตรวจทุก FAIL บน workspace จริง — ส่วนใหญ่เป็น grader พัง ไม่ใช่ skill):

- **Jenkinsfile `[VOLUME]` สร้าง folder บน Docker host จริง** — เดิม `[ ! -d ]` + `mkdir -p` รันบนดิสก์ของ Jenkins agent: ถ้า Jenkins อยู่คนละเครื่อง (mount แค่ docker socket) folder ไปเกิดผิดเครื่องหรือ mkdir ล้ม → ตอนนี้ทำใน `docker run … -v /home/docker02/appdata:/home/docker02/appdata alpine` ที่รันบน Docker host เสมอ (verify เดิมยังใช้ได้ — path เต็มอยู่ใน `for p in` เหมือนเดิม) · Jenkinsfile ไม่อยู่ใน kit-sync: โปรเจคเดิมแก้บล็อกนี้เอง
- full-setup §5: env vars ที่ต้องเติม · ประโยค `/admin/setup` · smoke-test checklist ต้องอยู่**ในข้อความปิดท้าย** แม้จะเขียนไฟล์ finish-guide แยก (eval: agent ย้ายไปไว้แต่ในไฟล์)
- evals: `title-changed` เป็น regex (judge โหวต FAIL ไฟล์ที่ถูก) · `claude-block` ไม่ fail บรรทัด `docs/adr/` ของ template · `run-order-and-shape` แยกเป็น regex ลำดับบน trace เต็ม + `no-pipeline-skills` + llm บน last_message (judge เห็นแค่หัว-ท้ายของ trace)

## 4.77.1 (2026-10-11)

**แตก pitfall / เอกสารยาวเป็นไฟล์ตามเรื่อง** (มติผู้ดูแล 2026-10-11: `SKILL.md` ≤ 500 บรรทัด · ตารางอาการเป็นดัชนีบรรทัดเดียว · reference หลายเรื่อง → แยกไฟล์) — ย้ายเนื้อหา ไม่ตัดข้อเท็จจริง:

- **auth-setup** `SKILL.md` 554 → 496: ตารางอาการเป็นดัชนี 13 แถว · รายละเอียดไป `troubleshooting-session.md` · `troubleshooting-sso.md` · `troubleshooting-upgrades.md` (รวมตาราง gotcha 19 แถวจาก `auth-flows.md`) · `asset-map.md` · `schema-and-env.md`
- **design-setup** `SKILL.md` 552 → 404: Step 3.2 → `shadcn-init.md` · Step 3.3 → `root-layout.md` · `conventions.md` 399 → 219: `datatable.md` · `export.md` · `kit-inventory.md`
- **pitfalls** `data-fetching.md` §6 → `version-skew.md` · แถวอาการที่ชี้ไฟล์ที่ไม่มีเนื้อหา 3 แถวชี้ Quick Rules แทน
- **cicd-setup** `docker-deploy.md` §H → `scheduled-jobs.md` · §I → `version-skew.md`
- pointer ข้าม skill ทั้งหมดชี้ไฟล์ใหม่ · asset `proxy.ts` แก้ comment อย่างเดียว

## 4.77.0 (2026-10-11)

**Post-merge code review ของ 4.64.0–4.76.0** (กติกาใหม่: merge แล้วต้อง review + eval) — reviewer 4 ตัวขนานกัน แก้ที่ยืนยันแล้ว:

- **auth: ถอน `Account.issuer` ของ 4.74.0** — คอลัมน์นี้มีแค่ better-auth **1.7.0–1.7.2** (ตรวจ `@better-auth/core` 1.7.2 vs 1.7.7: 1.7.4+ เอาออกและเตือนว่า required column ที่ไม่มีใครเขียน = insert พังทุกครั้ง) → `^1.7.1` ได้ 1.7.7 แล้ว SSO login แรกพังทุกคน · asset `schema-auth.prisma`/`admin-users.ts`/`create-first-user.ts` กลับเป็นก่อน 4.74.0 · ขั้นต่ำ `better-auth@^1.7.4` · verify กลับทิศ: fail ถ้า `issuer` เป็น NOT NULL · โปรเจคที่ migrate คอลัมน์ไปแล้ว: ทำ nullable หรือ drop (auth-flows.md)
- auth: `.npmrc` เติมท้ายไม่เขียนทับ (registry/auth เดิมไม่หาย) · หัวหน้า users เป็นกลาง (local account ไม่ได้ "เกิดเองตอน login") · `lib/auth.ts` comment บอกตรง ๆ ว่า fallback endpoint ข้ามการตรวจ id_token · verify หน้า login ไม่นับ comment + รองรับ `[locale]` · audit checklist ตรงกับ cron retention
- **cicd: cron ไม่ให้ secret อยู่ใน argv** — `docker exec … node -e "fetch(…)"` อ่าน `CRON_SECRET` ในตัว container (เดิม `sh -c 'wget --header=…$CRON_SECRET'` → `ps` บน host เห็น) · nginx `deny` `/api/cron/` (ตาราง H) · route ต้อง export `POST` · crontab ของ user `jenkins` + `sudo -u jenkins mkdir` (เดิม root สร้าง folder แล้ว Deploy เขียนไม่ได้) · interview ข้อ 8 Scheduled jobs + §4.3 `[CRON]` (compose, `.env.example`, `lib/env.ts` server + runtimeEnv)
- cicd: `deploymentId` = build number + commit 8 ตัว (`BUILD_NUMBER` เริ่ม 1 ใหม่เมื่อสร้าง job ใหม่) · verify ไม่นับ comment (`CRON_SECRET`, `deploymentId`) · admin-handoff: ตัวอักษรหัวข้อ/anchor **คงที่** (เดิมสั่งเรียงใหม่ → skill อื่นที่อ้าง "ตาราง B/H" ชี้ผิด) · นิยาม `[AUTH]`
- upload verify: ไม่นับ comment ใน asset (`'clean'`, `CLAMAV_HOST`, `/app/storage`) — เดิม install default (scan off) fail 2–3 ข้อ และ storage ที่ไม่ได้ mount กลับผ่าน · design verify: `NEXT_PUBLIC_BASE_PATH` ใน comment ไม่นับ + ต้องมี `lib/env.ts`
- design: DatePicker `ariaLabel` — `hideLabels` ยังมีชื่อให้ screen reader · pitfalls `form-validation.md` §4 Select `items` (ตาราง SKILL ชี้มาแต่ไม่มีเนื้อหา) · full-setup ระบุตาราง cron
- **โปรเจคเดิม**: ลง 4.74.0–4.76.0 แล้วมีคอลัมน์ `Issuer` NOT NULL → ALTER เป็น NULL ก่อนขึ้น better-auth 1.7.4+ · kit-sync เสนอ `date-picker`/`date-range-picker`/`auth.*.ts`/`lib/auth.ts`/asset issuer ที่ย้อนกลับ

## 4.76.0 (2026-10-11)

**design-setup: dev กับ prod หน้าตาเหมือนกัน — ผู้ใช้เผลอกรอกข้อมูลจริงลง dev หรือทดสอบบน prod** — 4.71.0 ใส่ป้าย `DEV` ไว้ใน `site-header` แต่หน้า login อยู่นอก shell (ไม่มี header) จึงไม่มีสัญญาณอะไรเลยตั้งแต่หน้าแรก และ title แท็บเป็น suffix ` (DEV)` ที่แท็บแคบตัดทิ้ง · ทั้งสองตัวใช้ `process.env` กระจายคนละที่ ไม่มีจุดตัดสิน "นี่คือ dev" ที่เดียว

- **asset `lib/environment.ts`** (ใหม่ + `environment.test.ts`): `isDevEnvironment()` = `env.NEXT_PUBLIC_BASE_PATH` ลงท้าย `-dev` (ตาม cicd: develop → `/<project>-dev`) · อ่านผ่าน `@/lib/env` · `?? ''` คงไว้ให้ CI build ที่ `SKIP_ENV_VALIDATION` ไม่ throw · server-only
- **asset `components/dev-environment-bar.tsx`** (ใหม่): แถบเหลืองเต็มกว้าง ไอคอน `FlaskConical` สี `TONE_STYLES.warning` (token `--status-amber`) **ไม่ sticky** (เลื่อนพ้นจอแทนการทับ top bar) · ข้อความจาก `kit.devEnvironment` (th+en เป็นกลาง: "DEV environment — test data only") + prop `note` ต่อประโยคจาก catalog ของโปรเจคเอง (เช่น อีเมลทุกฉบับส่งกลับหาผู้ทดสอบ — ใช้เมื่อ mail-setup dev mode เปิดจริงเท่านั้น)
- **`messages/kit.th.ts` + `kit.en.ts`**: namespace `devEnvironment` (`label`, `message`) · kit-sync จะเสนอให้โปรเจคที่ลง catalog ไว้แล้ว
- **SKILL.md ขั้น 3.3**: wiring ที่ root layout — `{isDevEnvironment() && <DevEnvironmentBar />}` เป็นลูกคนแรกใน `NextIntlClientProvider` (ครอบหน้า login ด้วย) + title ขึ้นต้น **`[DEV] `** (ตรงกับ `[DEV] ` ที่หัวเรื่องอีเมลของ mail-setup) · ประกาศ `NEXT_PUBLIC_BASE_PATH` ใน `lib/env.ts` ตั้งแต่ design-setup (รันก่อน auth) · ป้าย `DEV` ใน site-header คงไว้เป็นตัวเตือนเล็ก · แถว Quick Rules + checklist + วลีใน description ("แยกไม่ออกว่าอยู่ dev หรือ prod", "เผลอทดสอบบน prod")
- **verify.mjs** +1 ข้อ: root layout import `isDevEnvironment`, render `<DevEnvironmentBar />` ภายใต้เงื่อนไข และ title มี `[DEV] ` (suffix เก่า ` (DEV)` ไม่ผ่าน) · มีไฟล์ environment/bar · `lib/env.ts` ประกาศ basePath ทั้ง client + runtimeEnv · `check-i18n.mjs` ดูแลไฟล์ bar ไม่ให้มีภาษาไทยนอก catalog
- cicd-setup SKILL §2.2 + mail-setup SKILL: บรรทัดอ้างอิง (suffix `-dev` ของ basePath คือสัญญาณที่แถบอ่าน · ประโยคอีเมลต้องจริงถึงจะใส่)
- **โปรเจคเดิม**: เปลี่ยน suffix ` (DEV)` เป็น prefix `[DEV] ` เอง + mount แถบใน root layout ตามขั้น 3.3 · asset ใหม่ 3 ไฟล์ต้อง copy เอง (kit-sync ตามเฉพาะไฟล์ที่ลงไว้แล้ว — `verify.mjs` จะ ✘ บอก) ส่วน `kit.th/en.ts` kit-sync เสนอให้ · layout ไม่ใช่ kit asset · โปรเจคที่ไม่มี basePath ไม่มีสัญญาณแยก dev/prod — แถบไม่ขึ้น
- Origin: ugt-voice-platform · 2026-10-09 (commit `629d509`, deploy บน dev แล้ว) — ต้นฉบับเป็น Tailwind ล้วน + context ภาษาของตัวเอง เขียนใหม่บน next-intl catalog + shadcn token

**cicd-setup + pitfalls: ส่งข้อมูลไม่ได้หลัง deploy — หน้าที่เปิดค้างไว้ข้าม deploy ล้มทุก Server Action (`UnrecognizedActionError: Server Action "…" was not found on the server` + `POST … 409`)** — id ของ Server Action เปลี่ยนทุก build แต่ client bundle เก่ายังเรียก id เดิม และ `assets/` ของ cicd-setup ไม่ตั้ง `deploymentId` Next.js จึงตรวจ skew ไม่ได้และ reload ให้ไม่ได้ · Jenkins deploy ทุก push + ผู้ใช้เปิดแท็บทิ้งไว้ → เจอทุกโปรเจค หนักสุดกับฟอร์มยาว (รีเฟรชแล้วข้อความที่พิมพ์หาย)

- **asset `Dockerfile`**: builder stage เพิ่ม `ARG NEXT_DEPLOYMENT_ID` + `NEXT_DEPLOYMENT_ID=$NEXT_DEPLOYMENT_ID` ในบล็อก `ENV` ข้าง `NEXT_PUBLIC_*` · **asset `Jenkinsfile`** Docker Build: `--build-arg NEXT_DEPLOYMENT_ID=${buildNum}` ใน `docker build` **ทั้งสองคำสั่ง** (builder + runner ได้ id เดียวกัน · ไม่ใช่ secret) · **Dockerfile/Jenkinsfile/next.config ไม่อยู่ใน kit-sync** — โปรเจคเดิมเพิ่มเอง 3 จุด + `deploymentId: process.env.NEXT_DEPLOYMENT_ID || undefined` ใน `next.config` (ไม่ตั้งตอน local / CI `npm run build`)
- **cicd-setup**: `docker-deploy.md` §I (อาการ·สาเหตุ·แก้ 3 จุด) · SKILL.md แถวอาการ + description + §4.4 bullet next.config + Quick Rules · `rules/ugt-nextjs-ci.md` · **verify.mjs** +1 ข้อ (fail ถ้า next.config ไม่มี `deploymentId` · Dockerfile ไม่มี `ARG`/`ENV` · `docker build` คำสั่งใดไม่มี `--build-arg NEXT_DEPLOYMENT_ID=`)
- **pitfalls `data-fetching.md` §6** (ฝั่ง client): จับ `unstable_isUnrecognizedActionError` (`next/navigation` Next 15.4+/16) → เก็บ draft ที่ผู้ใช้พิมพ์ใน `sessionStorage` แบบ read-once → เสนอ reload ที่คืน draft แทนข้อความ error กลาง ๆ · ห้ามมี `router.refresh()`/polling เบื้องหลังบนหน้าฟอร์ม · SKILL.md แถวอาการ + description
- Origin: ugt-voice-platform · 2026-10-09 (commits `5d0c712`, `4a1429e` — prod + dev บน Jenkins/Docker)

## 4.75.0 (2026-10-09)

- **Scheduled jobs = host cron เท่านั้น** (มติผู้ดูแล 2026-10-09) — host cron → `docker exec <container> sh -c 'wget … --header="Authorization: Bearer $CRON_SECRET" http://127.0.0.1:3000<basePath>/api/cron/<job>'` (secret ไม่ออกนอก container, ไม่ผ่าน nginx) · `cicd docker-deploy.md` §H: route handler ตัวอย่าง (POST · `timingSafeEqual` · idempotent) + บรรทัด crontab
- **asset `proxy.ts`**: ให้ `/api/cron/` ผ่านโดยไม่ต้องมี session (route เช็ค `CRON_SECRET` เอง) · kit-sync จะเสนอ
- `CRON_SECRET` ใน `.env.example` หัวข้อ 1 + บรรทัด `[CRON]` ใน compose ทั้ง 2 ไฟล์ · admin-handoff ตาราง I "Server — Cron" (หนึ่งแถวต่อ job · `__JOB_NAME__`/`__JOB_WHEN__`/`__CRON_SCHEDULE__`)
- `audit-logging.md`: ลบ log เก่าเปลี่ยนจาก SQL Agent job → `usp_PurgeActivityLogs` + cron route · pitfalls `hardening.md` §4 ชี้ cron route · rules `ugt-nextjs-ci.md` หัวข้อ Scheduled jobs
- cicd verify.mjs +1: ห้าม `node-cron`/`node-schedule`/`cron`/`agenda`/`bree`/`toad-scheduler` ใน package.json · ทุก route ใต้ `app/api/cron/` ต้องเช็ค `CRON_SECRET` · compose ต้องเปิดบรรทัด `CRON_SECRET` เมื่อมี cron route

## 4.74.0 (2026-10-09)

รวม contribute PR #16–#20 (ugt-voice-platform) เป็น release เดียว — PR แตกจาก main พร้อมกันจึงจองเลข 4.73.1/4.74.0 ซ้ำกัน

**auth-setup: `ERR_TOO_MANY_REDIRECTS` ระหว่าง `/` กับ `/login` เมื่อ browser ยังถือ session cookie ที่หมดอายุ/ถูก revoke** — `proxy.ts` เด้ง `/login` → `/` เพราะ cookie *มีอยู่* (`getSessionCookie`) แต่ layout ของหน้าที่ป้องกันเด้ง `/` → `/login` เมื่อ `auth.api.getSession` เป็น null — สองฝั่งไล่กันไม่จบ (browser ใหม่/ล้าง cookie แล้วหาย จึงเจอเฉพาะคนที่ session หมดอายุ)

- **asset `proxy.ts`**: เลิก redirect path ฝั่ง auth (`/login`, `/reset-password`) ตาม cookie presence — `AUTH_ONLY_PATHS` เหลือความหมายแค่ "ไม่ต้องมี cookie" · kit-sync จะเสนอให้
- **SKILL.md §5.5 ข้อ 1**: หน้า login (Server Component) เช็ค session จริงด้วย `auth.api.getSession` แล้ว `redirect('/')` เฉพาะเมื่อ session ใช้ได้ — cookie เก่าจะเห็นฟอร์มแทนวน loop (หน้า login เป็นโค้ดที่เขียนเองตาม §5.5 ไม่มี asset ให้ copy: โปรเจคเดิมที่ copy `proxy.ts` ไปแล้วต้องลบบล็อก `isAuthOnlyPath && sessionCookie` เองและเพิ่ม 2 บรรทัดในหน้า login)
- **verify.mjs** +1 ข้อ (fail ถ้า proxy ยัง bounce ตาม cookie · warn ถ้าหน้า login ไม่เรียก `getSession`) · `rules/ugt-nextjs-auth.md` + `verification.md` + `auth-flows.md` (gotcha + ย่อหน้า Server Component session check) + SKILL.md แถวอาการ
- Origin: ugt-voice-platform · 2026-10-09

**auth-setup: login SSO ล้มด้วย `เข้าสู่ระบบไม่สำเร็จ (internal_server_error)` บน better-auth ≥ 1.7 — schema ของ kit ไม่มี `Account.Issuer`** — 1.7 ผูกตัวตนบัญชีกับ issuer (OIDC `iss`) callback ค้นหา/เขียน `account.issuer` แต่ model `account` ใน `schema-auth.prisma` ไม่มีคอลัมน์นี้ query จึง throw แล้ว Better Auth ตอบ `internal_server_error` เปล่า ๆ ทั้งที่ Keycloak redirect กลับมาปกติ

- **asset `prisma/schema-auth.prisma`**: เพิ่ม `issuer String @map("Issuer") @db.NVarChar(450)` + `@@unique([issuer, accountId])` (เก็บ `@@unique([providerId, accountId])` เดิม)
- **asset `lib/actions/admin-users.ts`** + **`scripts/create-first-user.ts`**: แถว credential ที่เขียนมือใส่ `issuer: 'local:credential'` (ค่าของ Better Auth เอง) — kit-sync จะเสนอ · **schema เป็นไฟล์ที่ paste** kit-sync ไม่แตะ — โปรเจคเดิมต้องเพิ่ม 2 บรรทัดเองแล้ว `npx prisma migrate dev` → `npx prisma generate` (ตารางที่มีแถวแล้ว: เพิ่มแบบ nullable → backfill → NOT NULL ดู `auth-flows.md`)
- **verify.mjs** +1 ข้อ: model `account` มี `issuer` + unique · `prisma.account.create` ที่เขียนมือต้องมี `issuer` · SKILL.md + `auth-flows.md` แถวอาการ
- Origin: ugt-voice-platform · 2026-10-09 (migration `20261009000000_account_issuer` บน DEV — Account ว่าง)

**cicd-setup: push ติดกันสองครั้ง → pipeline ของ job เดียวกันรันซ้อนกัน แล้ว Deploy ชนกัน** — Jenkins รัน build ของ job เดียวกันขนานกันเป็นค่า default และ `assets/Jenkinsfile` ไม่มี `disableConcurrentBuilds()` ใน `options {}` ดังนั้น build ที่สองรัน `prisma migrate deploy` + `docker compose up` กับ container เดียวกันตอน build แรกยัง deploy ไม่เสร็จ (เจอจริงบน dev build #13/#14)

- **asset `Jenkinsfile`**: เพิ่ม `disableConcurrentBuilds()` พร้อม comment เหตุผลใน `options {}` — build ที่สองรอคิวแทน · **Jenkinsfile ไม่อยู่ใน kit-sync** — โปรเจคเดิมเพิ่มบรรทัดนี้เองข้าง `timestamps()`
- **verify.mjs** +1 ข้อ: `options {}` ระดับบนต้องมี `disableConcurrentBuilds()` · SKILL.md แถวอาการ + Quick Rules · `docker-deploy.md` §C หัวข้อ "One deploy at a time" · `rules/ugt-nextjs-ci.md`
- Origin: ugt-voice-platform · 2026-10-09 (ugt-voice-platform-dev build #13/#14)

**cicd-setup: OWASP Dependency Check ค้าง UNSTABLE (เหลือง) ในทุกโปรเจค Next.js + MSSQL จาก 2 finding ที่ยังไม่มี release แก้** — `braces@3.0.3` `GHSA-vfj7-8cjw-p6xm` (HIGH · มาทาง `eslint-config-next` → `@next/eslint-plugin-next` → `fast-glob` → `micromatch` เฉพาะ lint บน CI ไม่เคยรับ input ผู้ใช้ · `npm audit fix` แนะนำ downgrade `eslint-config-next` เป็น 14.x ซึ่งรัน Next 16 ไม่ได้) และ `sprintf-js@1.1.3` `GHSA-hp3w-g68c-fv3c` (moderate · มาทาง `@prisma/adapter-mssql` → `mssql` → `tedious` ซึ่งส่งแต่ format string ที่เขียนไว้ในไลบรารี)

- **references/sonarqube-setup.md §E**: หัวข้อ "OWASP: two reviewed findings with no fixed release" — ตารางเหตุผล + `<suppress>` 2 บล็อก pin ที่ version + GHSA เป๊ะ (`<packageUrl regex="true">^pkg:npm/braces@3\.0\.3$</packageUrl>` + `<vulnerabilityName>`) พร้อม `<notes>` · โปรเจคคัดลอกได้เมื่อ `npm ls braces sprintf-js` ยืนยัน path เดียวกันเท่านั้น · ลบเมื่อมี version ที่แก้แล้ว
- **`assets/owasp-suppressions.xml` ยังว่างตามเดิม** (กฎ "never suppress preemptively") · SKILL.md แถวอาการ · docs เท่านั้น ไม่มี asset ที่ copy เข้าโปรเจคเปลี่ยน
- Origin: ugt-voice-platform · 2026-10-09 (commit `9d5c00b`)

**upload-setup: `verify.mjs` ล้มบนโปรเจคที่เลือกไม่เปิด virus scan (default ของ §3 Q5) หรือใช้โครง `src/`** — ตรวจ `lib/virus-scan.ts`, `clamav` ใน compose และ `app/api/files/route.ts` ตายตัว: โปรเจคที่ route อยู่ `src/app/api/files/` ไม่เข้าเงื่อนไข scan-off (ต้องเจอ route ที่ root ก่อน) จึงถูกบังคับให้มี scanner ทั้งที่ไม่ได้เลือก

- **verify.mjs**: ส่วน `[SCAN]` เป็น opt-in จริง — เช็ค scanner/clamav เฉพาะเมื่อมี `lib/virus-scan.ts` หรือ env ประกาศ `CLAMAV_HOST`; ไม่งั้นเช็คความสม่ำเสมอของโหมด off (ไม่เรียก `scanBuffer`, ไม่เก็บ `'clean'`, ด่านดาวน์โหลด `=== 'infected'`) และเตือนถ้ามี clamav ค้างใน compose · ทุก path หาที่ root ก่อนแล้วลอง `src/`
- SKILL.md แถวอาการ + ย่อหน้าใน §6 · docs/script เท่านั้น ไม่มี asset ที่ copy เข้าโปรเจคเปลี่ยน
- Origin: ugt-voice-platform · 2026-10-09 (ไม่มี `lib/virus-scan.ts`/`CLAMAV_*`, route อยู่ `src/app/api/files/` — ที่เหลือล้มคือ widget/messages ที่โปรเจคนี้ไม่ใช้ ไม่เกี่ยวกับ scan)

## 4.73.0 (2026-10-09)

- **admin-handoff ใหม่: ตารางล้วน กระชับ** — ขั้นตอนรวม 1 ตาราง (ใครทำ · ระบบ · ทำอะไร · ลิงก์) → ตารางแยกต่อระบบ (เมนูที่ต้องเข้า + `ช่อง | ใส่ค่า`) → ตาราง "ส่งกลับ" · แถว/หัวข้อเลือกได้ติดป้าย `[TAG]` ใน HTML comment + RENDER RULES หัวไฟล์ · ตัดย่อหน้าอธิบาย/เช็คลิสต์ซ้ำ · **เพิ่มตาราง A: SQL Server** (database prod/dev/shadow + login + สิทธิ์ `db_ddladmin`/`EXECUTE` + linked server) และ **ตาราง B: folder บน server** (`/home/docker02/appdata` ครั้งแรก · backup volume) ที่เดิมไม่มี · nginx `client_max_body_size` เมื่อมี upload · ภาคผนวก server แรกเป็นตาราง · placeholder ใหม่ `__DB_NAME_PROD__/_DEV__`, `__DB_LOGIN_PROD__/_DEV__`, `__LINKED_*__`, `__VOLUME__`, `__REALM__`, `__UPLOAD_MAX_MB__` (ตัด `__N_CREDS__`)
- **env layout มาตรฐานเดียวทุกโปรเจค** — `.env.example` ของ database-setup เป็นโครง 7 หัวข้อเรียงตายตัว (App · Database · Auth · Mail · Upload · Project-specific · Misc) · skill อื่นเติมในหัวข้อของตัวเอง ห้ามต่อท้ายไฟล์ · ชื่อ key ไม่เปลี่ยนตามเวอร์ชัน lib (map ใน `lib/env.ts`) · compose ทั้ง 2 ไฟล์ `environment:` เป็นรายการตายตัวลำดับเดียวกัน module ที่ยังไม่ลงคง comment ไว้ (เดิม "เพิ่มเอง" + ตัวอย่าง `AUTH_SECRET` ผิด lib → แต่ละโปรเจคไม่เหมือนกัน)
- **`NODE_TLS_REJECT_UNAUTHORIZED=0` เปิดเสมอ** (มติผู้ดูแล 2026-10-09) — compose ทั้ง 2 + `.env.example`/`.env.local` หัวข้อ 1 · เลิกเป็นเรื่องให้ admin ตัดสิน (ตัดหัวข้อ TLS ออกจาก handoff) · ปิด TLS verification ทั้ง process — ยอมรับได้เพราะ server เป็น intranet ปิด
- cicd verify.mjs +2 ข้อ: TLS เปิดใน compose/.env.example · `.env.example` เรียงหัวข้อตามมาตรฐาน
- แก้ `external-config-handoff.md` redirect URI `/api/auth/oauth2/callback/keycloak` → `/api/auth/callback/keycloak` (ของเดิมลงทะเบียนตามแล้ว login พัง)
- **โปรเจคเดิม**: compose/env ไม่ใช่ kit asset (kit-sync ไม่เสนอ) — เรียง `.env.example` + `environment:` ตามโครงใหม่และใส่ TLS เอง; cicd verify ชี้ให้

## 4.72.1 (2026-10-09)

**design-setup conventions: ตัวกรองวันที่ใน DataTable toolbar ใช้ `hideLabels`** — กฎที่ขาดไปตั้งแต่ 4.66.0 (asset แก้แล้วแต่ conventions.md ยังไม่บอก) · ยกมาจาก PR #15 (ปิดแล้ว — แก้ซ้ำกับ 4.66.0) · docs-only ไม่มี asset เปลี่ยน

## 4.72.0 (2026-10-08)

**auth-setup: login SSO พังทั้งระบบหลัง deploy บางรอบ — `Provider not found` ทั้งที่ health เขียว** — genericOAuth ของ better-auth 1.7 ดึง discovery ของ Keycloak ครั้งเดียวตอน `init` ถ้าครั้งนั้นพลาด provider ถูกข้ามจนกว่า process จะ restart

- **asset `lib/auth.ts`**: `keycloakEndpoints(issuer)` ใส่ endpoint `/protocol/openid-connect/{auth,token,userinfo}` ให้ provider ลงทะเบียนเสมอ; discovery สำเร็จก็ยังตรวจ id_token ด้วย JWKS — kit-sync จะเสนอให้
- **auth-flows.md** · **rules `ugt-nextjs-auth.md`** · SKILL.md แถวอาการ
- Origin: gov-customs-drawback · 2026-10-08 (prod #19 พัง dev #28 commit เดียวกันไม่พัง · เทสต์จำลอง fetch ล้ม: ไม่มี endpoint = `PROVIDER_NOT_FOUND`, มี = ได้ URL login)

## 4.71.0 (2026-10-08)

**design-setup: dev กับ prod หน้าตาเหมือนกันทุกจุด — ผู้ใช้ไม่รู้ว่าอยู่ตัวไหนถ้าไม่ดู URL** — สองตัวอยู่ host เดียวกัน ต่างกันแค่ basePath (`/<project>` vs `/<project>-dev`)

- **asset `components/site-header.tsx`**: ป้าย `DEV` (`StatusBadge` tone warning + `FlaskConical`) แสดงเมื่อ `NEXT_PUBLIC_BASE_PATH` ลงท้าย `-dev` — kit-sync จะเสนอให้ ไม่ต้องเพิ่ม env var
- **SKILL.md** ขั้น 3: `metadata.title` ต่อ ` (DEV)` จาก basePath เดียวกัน (แท็บ browser) · **layout-shells.md** §Site header ข้อ 5
- Origin: gov-customs-drawback · 2026-10-08 (ผู้ใช้ขอหลังสับสน dev/prod)

## 4.70.0 (2026-10-08)

**design-setup: เส้นคั่นข้างปุ่มเปิด/ปิด sidebar ไปติดขอบบน (ดูเหมือนเส้นขาด)** — `ui/separator` ให้ Separator แนวตั้ง `self-stretch` ซึ่งทับ `items-center` ของ header ใน `site-header.tsx` เส้นสูง `h-4` จึงอยู่ที่ y=0 แทนกลาง header 48px

- **asset `components/site-header.tsx`**: เพิ่ม `data-vertical:self-center` (tailwind-merge ให้ตัวหลังชนะ `self-stretch`) — kit-sync จะเสนอให้
- **layout-shells.md** §Site header ข้อ 2: เขียนเหตุผลไว้ ไม่ให้ใครถอดออก
- Origin: gov-customs-drawback · 2026-10-08 (วัดบน dev หลังแก้: กึ่งกลางเส้น = กึ่งกลางปุ่ม y=23.5)

## 4.69.0 (2026-10-08)

**auth-setup: กดเมนูโปรไฟล์ (⋮ ท้าย sidebar) แล้วทั้งหน้าพัง** — "This page couldn’t load" และ console ขึ้น `Base UI error #31` (MenuGroupContext is missing) · `components/nav-user.tsx` วาง `DropdownMenuLabel` (= `Menu.GroupLabel`) ไว้นอก `DropdownMenuGroup` ซึ่ง Base UI ไม่ยอม

- **asset `components/nav-user.tsx`**: ครอบหัวเมนู (avatar + ชื่อ + อีเมล) ด้วย `DropdownMenuGroup` — kit-sync จะเสนอให้
- **rules `ugt-nextjs-auth.md`** ข้อ Base UI API + **SKILL.md** แถวอาการ
- Origin: gov-customs-drawback · 2026-10-08 (เจอบน dev หลังเปิดใช้จริง, ทดสอบแก้แล้วด้วยเทสต์ที่เปิดเมนูจริง)

## 4.68.1 (2026-10-08)

**design-setup: หน้าที่มีตารางกว้างเลื่อนซ้ายขวาทั้งหน้า** — `SidebarInset` (`<main>`) เป็น flex item ที่ min-width เป็น auto จึงขยายตามตารางกว้าง แทนที่ตารางจะเลื่อนในกรอบตัวเอง ปุ่มหัวหน้าหลุดขอบขวาและ sidebar ทับเนื้อหา (เจอที่ตาราง 11 คอลัมน์ ความกว้าง 1280px: `main` กว้าง 1094px ในช่อง 1024px)

- **layout-shells.md** Org shell rules: ข้อ Overflow (content) — เติม `min-w-0` ให้ `SidebarInset` ตอน cleanup block
- **verify.mjs**: เตือนเมื่อ `SidebarInset` ไม่มี `min-w-0`
- Origin: gov-customs-drawback · 2026-10-08

## 4.68.0 (2026-10-08)

**design-setup: ป้ายวันที่บน `DatePicker` ขึ้นวันก่อนหน้า** — `ui/date-picker.tsx` ตั้ง `formatLabel = formatDate` แต่ `formatDate` อ่านส่วน UTC ส่วน `Date` จากเซลล์ปฏิทินเป็น local-midnight → เบราว์เซอร์ +07:00 เห็นวันที่ถอยหลังหนึ่งวัน (ค่าที่บันทึกและตารางถูกต้อง เห็นเฉพาะที่ปุ่ม)

- **asset `ui/date-picker.tsx`**: default `formatLabel` ผ่าน `toDateKey` ก่อน — kit-sync จะเสนอให้
- **pitfalls dates-timezones §2**: แถวตาราง anchor + ย่อหน้า "Picker label" · SKILL.md แถวอาการ
- Origin: gov-customs-drawback · 2026-10-08

## 4.67.1 (2026-10-07)

**design-setup: logo บริษัทใน sidebar ออกมาเป็นสีดำ อ่านไม่ออก** — `ube-logo-*.svg` ใช้ `fill="currentColor"` ให้ย้อมสีด้วย CSS แต่ SVG ที่โหลดผ่าน `<img>` รับ `color` จาก CSS ไม่ได้ จึงเป็นสีดำเสมอ (บนกล่อง primary สีฟ้าแทบมองไม่เห็น) และ `size-5` บีบโลโก้ที่กว้าง ≈3.7:1 จนเหลือเส้นเล็ก ๆ

- **layout-shells.md** cleanup ข้อ 2: ห้าม `<img>` + snippet CSS mask (basePath ใน URL) · **conventions.md** แถว brand · **DESIGN.template.md** §3 เพิ่มกฎ
- Origin: gov-customs-drawback · 2026-10-07

## 4.67.0 (2026-10-07)

**auth + pitfalls: Select แสดง id / `__all__` แทนชื่อ** — Base UI `<SelectValue>` render ค่าดิบของ value ถ้า root ไม่ได้รับ `items` · หน้า `/admin/users` ช่องบทบาทโชว์ cuid ของ role, ตัวกรอง audit-logs โชว์ `__all__`, dialog เพิ่มผู้ใช้ local โชว์ id

- **auth assets**: `user-role-select`, `audit-logs-table`, `admin-user-actions` ส่ง `items={[{ value, label }]}`
- **pitfalls SKILL.md**: แถวอาการ + Quick Rules — ทุก Select ที่ value ไม่ใช่ข้อความที่เห็น (id, sentinel) ต้องมี `items`
- Origin: gov-customs-drawback · 2026-10-07

## 4.66.0 (2026-10-07)

**auth: หน้า admin ดูพังเมื่อย้ายเข้า shell ของโปรเจค (merge branch §5.6)** — สามอาการที่เห็นพร้อมกันบนหน้า `/admin/*` หลัง merge เข้า sidebar ของโปรเจค:

- **ชิดขอบ ไม่มี padding**: SKILL §5.6 ข้อ 2 + คอมเมนต์ใน `app/(admin)/layout.tsx` สั่ง render `{children}` เปล่า ซึ่งทิ้ง `<main className="p-6">` ของ shell สำรอง — padding ชุดเดียวที่หน้า admin มี → render `<PageShell>{children}</PageShell>`
- **แถวตัวกรองหน้า audit-logs ไม่ตรงแนว**: ป้าย "ตั้งแต่/ถึง" เหนือ DatePicker ทำให้สูงกว่าช่องค้นหา ตัวกรอง action ตกบรรทัด → `ui/date-range-picker` เพิ่ม prop `hideLabels` (ป้ายเป็น sr-only + ยังเป็น placeholder) · `audit-logs-table` ใช้ใน toolbar
- **คำอธิบายหน้าผู้ใช้งานพูดถึงบัญชี local** ทั้งที่โปรเจค SSO-only ไม่มี → ข้อความไม่ผูกกับวิธี login
- Origin: gov-customs-drawback · 2026-10-07 (เห็นบน prod หลัง merge branch)

## 4.65.1 (2026-10-07)

**database-setup: `migrate deploy` ล้มด้วย P3019 เมื่อสร้าง migration `0_init` แบบ offline** — `migrate diff` เขียนแค่ `migration.sql` ไม่เขียน `migration_lock.toml` · เขียน lock file เองเป็น `provider = "sqlserver"` ตามชื่อใน schema → Prisma 7 ใช้ชื่อภายใน `mssql` · deploy ทุกครั้งหยุดที่ P3019 และ error แนะนำให้ลบ migration history (ห้ามทำ)

- **references/migrations.md §5**: trap (c) — lock file ต้องเป็น `provider = "mssql"` + ตัวอย่างไฟล์
- **SKILL.md §4 ข้อ 2**: ทางของ greenfield ที่ยังไม่มี DB server ตอนติดตั้ง (offline `0_init` → pipeline `migrate deploy`)
- Origin: gov-customs-drawback (build #7 ล้ม P3019 · #8 ผ่านหลังแก้ lock file) · 2026-10-07

## 4.65.0 (2026-10-07)

**auth + cicd: `npm ci` ล้มด้วย ERESOLVE บน Jenkins และใน `docker build` ทั้งที่เครื่องผู้ติดตั้งผ่าน** — auth-setup §5.1 ติดตั้ง better-auth ด้วย `--legacy-peer-deps` (peer optional `vitest ^2–^4` ชนกับ vitest 5 ของ test-lint kit) แต่ flag ใช้ได้กับการติดตั้งครั้งนั้นครั้งเดียว · `npm ci` ใน stage Install และ deps stage ของ Dockerfile ไม่เห็น flag

- **auth-setup §5.1**: เขียน `.npmrc` (`legacy-peer-deps=true`) และ commit · แถวอาการใหม่
- **cicd-setup assets/Dockerfile**: `COPY package.json package-lock.json .npmrc* ./` (wildcard — โปรเจคที่ไม่มี `.npmrc` ไม่พัง) · แถวอาการใหม่ · โปรเจคที่ copy Dockerfile ไปแล้วแก้บรรทัดนี้เอง
- Origin: gov-customs-drawback (pipeline เขียวด้วย `.npmrc` + Dockerfile ที่ copy ไฟล์นี้) · 2026-10-07

## 4.64.0 (2026-10-07)

**cicd-setup: ขั้น migrate ใน Deploy พิมพ์รหัสผ่าน DB ลง build log** — `sh` ของ Jenkins รันแบบ `-x` · บล็อก `[DB]` อ่าน `DATABASE_URL` จาก `.env` ใส่ตัวแปร `DB_URL` แล้วขยายบน command line ของ `docker run` → trace พิมพ์ connection string ทั้งเส้น (user + password) ใน console ของทุก build ที่ถึง Deploy · `withCredentials` mask แค่ path ของไฟล์ credential ไม่ได้ mask ค่าข้างใน

- **assets/Jenkinsfile**: `set +x` + `export DATABASE_URL=…` + `docker run -e DATABASE_URL` (ส่งแค่ชื่อ) — **โปรเจคที่ copy Jenkinsfile ไปแล้วต้องแก้บล็อกนี้เอง** (kit-sync ไม่ครอบคลุม Jenkinsfile) แล้วเปลี่ยนรหัสผ่าน DB ที่เคยอยู่ใน log + ลบ build เก่า
- **references/docker-deploy.md** snippet + เหตุผล · **rules/ugt-nextjs-ci.md** §Secrets เพิ่มกฎ · SKILL.md แถวอาการ
- Origin: gov-customs-drawback (build #5–#6 รหัสผ่านหลุด · #8 ผ่าน log สะอาด) · 2026-10-07

## 4.63.5 (2026-09-29)

**ปิดเรื่องค้างจาก prompt audit 5.5**

- **assets/state/model-mode.md**: แถว Review ตาม ugt-core 2.13.2 (`fable if risk domain or cross-module`)
- **CLAUDE-block Layer contract**: ตัดเหตุผล "a subagent cannot dispatch further" (nested subagent มีแล้ว) → เหตุผลจริง: context เต็ม + worktree + implementer/reviewer loop ของตัวเอง
- **auth audit-logging.md §Retention**: reference อ้างว่าหน้า viewer บังคับ retention floor แต่ asset ไม่มี → บอกตรง ๆ ว่า window เป็นมติรายโปรเจค ให้เติม floor เมื่อโปรเจคกำหนด window แล้ว · ตัวอย่างกัน `fromDate` ที่เก่ากว่า cutoff ไม่ให้เปิดแถวที่หมดอายุ
- eval fixtures (config-change-direct, small-bugfix-light-version) sync ตาม template

## 4.63.4 (2026-09-29)

**Prompt audit สำหรับ Claude ตระกูล 5.5** — แก้ข้อความที่ขัดกับโค้ดหรือขัดกันเอง (5.5 ทำตามตรงตัวจึงพาทำผิด) + ถ้อยคำที่ไม่เข้ากับนิสัย 5.5:

- **บ้านมติบน bundle mattpocock**: kit-sync, full-setup Q0b, upload-setup (5 จุด), database-setup, prototype-migration, pitfalls data-fetching และ DESIGN.template §8 สั่งบันทึกลง `decisions.md` ทั้งที่โปรเจค mattpocock ใช้ `docs/adr/` (full-setup `verify.mjs` fail ถ้ามีทั้งคู่) → ชี้ทั้งสองบ้าน · upload `verify.mjs` อ่าน `docs/adr/*.md` ด้วย
- **mail-setup §4.5**: nav item ใช้ `label:` แต่ `ADMIN_NAV_ITEMS` เป็น `labelKey` → TS error · แก้เป็น `labelKey: mailTemplates` + เพิ่ม key ใน `auth.adminNav`
- **auth audit-logging.md**: ตัวอย่าง retention ใช้ `T23:59:59Z` (UTC) ขัดกับกฎเวลากรุงเทพในไฟล์เดียวกัน → `+07:00` + ขอบบน exclusive
- **mail / upload prerequisites**: ลำดับ database → auth → design → database → design → auth (ตรงกับ full-setup และ auth)
- **design-setup description**: 1,137 → ต่ำกว่า 1,024 ตัวอักษร
- **CLAUDE-block (mattpocock span)**: "wait for the user to run /grill-with-docs" ทำให้ 5.5 ค้างรอแม้ขอแก้บั๊กธรรมดา → ห้ามเรียก mattpocock skill เอง แต่ลงมือทำได้ และแนะนำ /grill-with-docs เมื่อโจทย์คลุมเครือ
- **full-setup §2 / auth §3 interview**: "ถามใน message เดียว" ขัดกับ AskUserQuestion (≤4 คำถาม/ครั้ง) → ถามรอบเดียวแบบต่อกันหลายชุด ไม่ติดตั้งอะไรคั่น
- **auth §3 Q5**: คำถามขีดฆ่า → เขียนเป็น "ไม่ใช่คำถาม" พร้อมเหตุผล
- **ถ้อยคำเชิงประวัติ → กฎปัจจุบัน**: "since 4.46.0", "ถอดออก 4.43.0", "no longer", eval-run tags, ลิงก์ `docs/backlog.md` ที่มีแค่ใน repo platform (design-setup, auth, mail, upload, auth-flows, form-validation, interview.md, cicd-setup)

## 4.63.3 (2026-09-24)

**design-setup: Re-align mode — โปรเจคที่ติดตั้งแบบ preserve (คงของเดิม) แล้วภายหลังจะปรับให้ตรง org** (เดิมไม่มีทางเดินนี้ ต้องให้โมเดลตีความเอง):

- **SKILL.md `### Re-align mode`**: ขั้นตอน re-scan → รายการ delta (token เก่า → org + ไฟล์ที่ token ไม่ช่วย เช่น hex/`<table>` พร้อมจำนวน) → ถามครั้งเดียว migrate/grandfather รายไฟล์ + ถามฟ้อนต์แยก → คืน token/un-rebase `components/ui/*` → **append** มติ `ยึด org (re-align) — แทนมติ <date>` ห้าม regenerate DESIGN.md · เพิ่มใน description + Quick Rules
- **`verify.mjs`**: อ่านมติจาก **ส่วน 10 เท่านั้น และถือแถวล่าสุด** — `keptFont()` ใช้แถว `ฟ้อนต์:` สุดท้าย (มติ Sarabun เก่าไม่ค้าง) · preserve check ปิดเมื่อแถว `ยึด org (re-align)` มาหลังแถว preserve (แถวฟ้อนต์ไม่นับเป็นแถว mode) · แก้บั๊กแฝง: เดิมค้นทั้งไฟล์และ template ส่วน 4 มีคำว่า "ยึดของเดิม" ทุกโปรเจคจึงถูกนับเป็น preserve
- **evals.json**: case 9 `realign-preserve-project-to-org` (ยังไม่รัน baseline)

## 4.63.2 (2026-09-15)

**auth-setup: gotcha ใหม่จาก ugt-customer-portal — email OTP พังหลัง bump better-auth 1.6.24** (fix ฝั่งโปรเจค `d551298`):

- **`references/auth-flows.md` Gotcha quick table**: อาการ "OTP ถูกแต่ขึ้น expired / `verify-otp` 400 `TWO_FACTOR_NOT_ENABLED`" — better-auth ≥1.6.24 เพิ่ม account lockout: `verifyTwoFactorOTP` หา `twoFactor` row **ก่อน** consume OTP และเขียน `verified`/`failedVerificationCount`/`lockedUntil` ทุกครั้ง โปรเจคที่เปิด 2FA ด้วย flag `user.twoFactorEnabled` (admin สร้าง user เอง) ไม่เคยมีแถวนี้ และ Better Auth ไม่ generate migration ให้
- **SKILL.md**: เพิ่มอาการใน "When to use" + กติกา DO/DON'T — bump better-auth ทุกครั้ง (patch ด้วย) ต้อง diff `node_modules/better-auth/dist/plugins/<plugin>/schema.mjs` กับ `prisma/schema.prisma` แล้ว migrate ส่วนต่าง; map OTP error ตาม `error.code` ไม่ใช่ HTTP status (400 ตอนนี้มี 3 code)
- **`assets/prisma/schema-auth.prisma`**: เพิ่ม block `twoFactor` แบบ **opt-in (comment ไว้)** พร้อม 3 คอลัมน์ lockout และตัวอย่าง `tx.twoFactor.create(...)` สำหรับ flow ที่เปิด 2FA ด้วย admin flag — ไม่นับใน 8 ตาราง auth ที่ `verify.mjs` บังคับ

## 4.63.1 (2026-09-13)

**พิสูจน์ prompt audit รอบ 1–2 ด้วย `claude plugin eval`** (case ใหม่ที่ `plugins/ugt-nextjs-platform/evals/`):

- **`vague-interview-batch`**: ตรวจโปรเจคก่อนแล้วถามรวดเดียวจบ 2/2
- **`small-bugfix-light-version`**: ประกาศ light version บรรทัดเดียวก่อนแก้ ไม่หยุดถาม 2/2 (รอบซ้ำหลังแก้ wording ผ่านเต็ม 2/2)
- **`config-change-direct`**: แก้ตรงไม่มี ceremony 2/2
- **`vague-answers-upfront-run-through`** (ทุกคำตอบใส่ล่วงหน้า, ไม่มี pipeline bundle, 272 turn / 53 นาที): รันรวดเดียวตามลำดับ §3 ไม่ถามซ้ำ ไม่แบ่ง chunk ไม่เรียก skill นอกชุด · database + cicd verify exit 0 · 20 ผ่าน / 2 fail / 7 blocked โดย sandbox (เขียนใต้ `.claude/`/`.husky/` ไม่ได้ — agent เอาเนื้อหาไปพักใน `docs/claude-harness/README.md` แล้วแจ้งชัด) — ผลเต็มใน `ugt-nextjs-full-setup/evals/evals.json` eval 1 `baseline_result_2026-09-13`

**แก้จาก run-through** (ทาง "ไม่มี bundle" ไม่เคยถูกรันจริงมาก่อน):

- **CLAUDE-block.md**: บรรทัด `มติ → decisions.md` อยู่ใน span superpowers อย่างเดียว และแถว "Build a feature / fix a bug" มีแต่ใน span ของสอง pipeline → โปรเจคที่ไม่มี bundle เสียทั้งคู่ (agent ต้องเติมเอง) — เพิ่ม tag list `[PIPELINE:superpowers|none]` + span `[PIPELINE:none]` ใหม่ · full-setup §4 step 1 อธิบายกติกา `none` (แบบเดียวกับ `[METHOD: LDAP|LOCAL]`)
- **auth-setup `verify.mjs`**: check `[METHOD:]` leftovers นับข้อความเล่าใน comment หัวไฟล์ ("ส่วน [METHOD: LDAP] ถูกตัดออก") เป็น marker ค้าง → exit 1 บนโปรเจคที่ตัดถูกแล้ว — regex ต้องมี comment opener นำหน้า
- **design-setup `verify.mjs`**: `components/ui/empty.tsx` มาจาก `npx shadcn add` ไม่ใช่ asset แต่รายงานว่า "Kit file missing" — แยกข้อความให้บอกคำสั่งที่ต้องรัน
- **auth-setup asset `login-form.tsx`**: fallback ชื่อแอปเป็น `__PROJECT_NAME__` (slug) ทำให้ agent แทนด้วยชื่อไทยแล้ว `check-i18n` fail → ใช้ `t("appName")` จาก catalog แทน

**CLAUDE-block.md `§Small` ระบุรูปประโยค**: ประกาศ Small (N files, no risk domain) → light version — ตอบ "full" ถ้าต้องการ pipeline เต็ม ก่อน edit แรก + ถ้าไม่มี test runner/pipeline plugin ให้บอกในบรรทัดเดียวกันแล้วแก้ต่อ ห้ามลง tooling ปนกับ bug fix

**`ugt-nextjs-full-setup` SKILL.md §2**: ข้อ 6–9 ต้องถามแยกข้อ (รอบหนึ่งรวม basePath กับ URL แล้ว URL หาย)

**Assets `docker-compose*.yml`**: ตัวอย่าง `[VOLUME]` `/srv/appdata` → `/home/docker02/appdata` + comment `docker compose` v2 (pin ใน drift check)

**หมายเหตุ runner**: บนเครื่อง Windows `claude plugin eval` ให้ shell กับ agent ไม่ได้ (ไม่มี sandbox backend) และปฏิเสธการเขียนใต้ `.claude/` — assertion ที่ต้องรัน `verify.mjs`/npm จึงต้องให้ grader subagent รันบน workspace ที่ `--keep-temp` ไว้แทน

## 4.63.0 (2026-09-13)

**Prompt audit รอบ 2 — 10 skill ที่เหลือ + `CLAUDE-block.md`** (ตาม `claude-api
prompt-audit` สำหรับ Opus 5 / Fable 5.1; minor bump เพราะ CLAUDE-block เปลี่ยน
พฤติกรรม sizing ที่ผู้ใช้เห็น):

- **CLAUDE-block §Sizing**: งาน Small (unambiguous · ~1–3 files · ไม่ใช่ risk
  domain) ใช้ **light version เป็น default** (TDD → review) และบอกหนึ่งบรรทัดก่อน
  เริ่ม — ผู้ใช้ตอบ "full" ได้ ไม่หยุดถามทุกครั้ง (เดิม 4.18.0 "Ask the user …
  Never pick silently" = blocking stop ต่อทุก bug fix เล็ก) · งานที่ไม่ Small
  ยังเข้า full pipeline โดยไม่ถามเหมือนเดิม
- **CLAUDE-block §Model mode**: เพิ่ม bullet ให้ prompt ของ subagent พกคำตอบ/
  ไฟล์/definition of done และบอกว่า user ไม่ได้ดูอยู่ — หยุดเฉพาะ destructive
  action หรือคำถามที่ prompt ไม่ครอบ (คู่กับ full-setup §2.5 ใน 4.62.3)
- **Quick Rules ที่เป็นสำเนาที่ 3 ของกฎเดียวกัน** (CLAUDE-block "Rules that break
  the build" + §Org Standards + Quick Rules) ตัดออก: database-setup 6 แถว,
  cicd-setup 5 แถว, test-lint-setup 4 แถว — คงแถวที่มีอาการเฉพาะ · database
  §Org Standards ระบุ `IsDeleted = 1` ตรง ๆ (check-contract-drift ต้องการ)
- **"always read before …" → เงื่อนไข**: auth-setup `auth-flows.md` อ่านเมื่อ
  เปลี่ยน flow/cookie/guard หรือเจอ symptom · design-setup `interview.md` เป็น
  ของขั้น interview
- **ตัด incident tag** (วันที่ / field report / eval run / ชื่อโปรเจค) ใน
  auth-setup, database-setup, design-setup, kit-sync, upload-setup — คงเหตุผล
  และ failure mode ทุกจุด · อ้างอิง `มติ` ไม่แตะ

## 4.62.3 (2026-09-12)

**Prompt audit `ugt-nextjs-full-setup/SKILL.md` สำหรับ Opus 5 / Fable 5.1** (ตาม
`claude-api prompt-audit` — ไม่มี logic เปลี่ยน มีแต่ instruction):

- **§2.5 run shape**: default = รันรวดเดียวใน session เดียวทุกจำนวน module
  (โมเดล 1M context ไม่ควรแบ่งหรือหยุดเพราะกลัว context เต็ม) · การแบ่ง chunk
  คั่นด้วย `/ugt-handoff` ยังอยู่ แต่เป็นทางเลือกเมื่อผู้ใช้อยาก review ทีละ module
  — กฎเดิม "3+ module → แบ่ง" มาจากเคสรัน 4 ชั่วโมงแล้วค้าง (2.5.0) ครั้งเดียว ·
  README แก้ให้ตรงกัน
- **§2.5 subagent dispatch**: dispatch prompt เพิ่มประโยค autonomy ("ทำงานอัตโนมัติ
  คำตอบทุกข้ออยู่ใน prompt หยุดเฉพาะ destructive action") — กัน Fable 5.1 หยุดถาม
  ทั้งที่คำตอบมีแล้ว
- **§2.5 กฎห้ามเรียก skill จาก pipeline plugin**: คงกฎและเหตุผล ตัดรายชื่อ skill
  ราย plugin + version pin `1.2.3` ที่เน่าทุกครั้งที่ mattpocock ออกรุ่น (16 → 9 บรรทัด)
- **§5 close-out**: สิ่งที่พบแต่ไม่แตะ (bug เดิม, lint debt, งานนอก module ที่เลือก)
  เป็น follow-up ในสรุป ไม่ใช่ fix ในรอบ setup — กัน scope creep ของ Opus 5
- ตัด tag เหตุการณ์ (`field report 2026-09-09`, `gov-boi-smart`) คงเหตุผลไว้ ·
  อ้างอิง `มติ` ไม่แตะ (ชี้ decision record)

## 4.62.2 (2026-09-11)

**แก้บันทึกที่ผิดของตัวเองใน database eval 4's baseline note** — พบระหว่างเก็บกวาด
worktree ค้าง: note เดิมบอกว่าทาง 4.61.3 แก้ `CreatedBy` ให้เป็น `String?`
(nullable) ซึ่ง**ตรงข้าม**กับสิ่งที่ทำจริง (`prototype-migration.md` §3 +
`SKILL.md` §4b ข้อ 4 ยึด **NOT NULL** + marker `'prototype-import'`/`'system'`
— ตรวจย้อนแล้วยืนยันโค้ดที่ commit จริงตรงกับ NOT NULL) แก้ข้อความให้ตรงโค้ด
ไม่มีการเปลี่ยน logic ใด ๆ

## 4.62.1 (2026-09-11)

**design `check-contrast.mjs`: เพิ่มคู่ตรวจ `sidebar-accent-foreground`/`sidebar-accent`
ที่ขาดไป** — token ทั้งคู่มีอยู่จริงใน `globals.tokens.css` (light + dark) มาตั้งแต่
kit มี sidebar แล้ว แต่ `PAIRS` list เดิมมีแค่ `sidebar-foreground`/`sidebar` และ
`sidebar-primary-foreground`/`sidebar-primary` — คู่ accent ไม่เคยถูกเช็คเลย
ทั้งที่ hover/active state ของเมนูใช้คู่นี้ตรง ๆ ยืนยันด้วยการรันจริง: 15.19:1
(light) / 12.68:1 (dark) ผ่าน AA ทั้งคู่ · `docs/backlog.md` §รอเงื่อนไข เพิ่มแถว
เดียว (สี sidebar แยกจาก primary เป็นคำถาม interview — รอโปรเจคที่สองที่ต้องการ
จริง ตอนนี้ตอบผ่าน "อื่นๆ" ได้อยู่แล้ว)

## 4.62.0 (2026-09-10)

**full-setup: `model-mode.md` ติดตั้งเป็น `auto` + CLAUDE-block สั่งโชว์แผน
dispatch ก่อน spawn** (คู่กับ ugt-core 2.12.0 — ที่มาอยู่ใน CHANGELOG นั้น)

- **`assets/state/model-mode.md`** = auto template ของ `ugt-model-mode` 2.12.0
  ตรงตัว (เดิม preset `default`): เลือก model รายงานตาม ambiguity / blast
  radius / risk domain + bullet "Show the dispatch plan before the first spawn"
  · ไฟล์นี้ยังเป็น create-once — โปรเจคที่มีอยู่แล้วไม่ถูกเขียนทับ
- **`assets/CLAUDE-block.md`** section "Model mode": เพิ่ม "print the dispatch
  plan first (Work · Task type · Model · Why — one table per batch, then
  proceed)" + ระบุว่าโปรเจคใหม่เริ่มที่ `auto` · block เปลี่ยน → verify.mjs
  จะเตือนโปรเจคเดิมให้ re-apply block (ข้อ "ugt block is not from an older
  harness release") ตามกลไกเดิม
- SKILL.md harness step 4 + verify.mjs ข้อความ "run /ugt-model-mode auto to
  create it" (เดิม default)
- docs: README + index.html — ส่วน model-mode บอกว่าโปรเจคใหม่เริ่มที่ `auto`,
  ตารางเทียบโหมดบนเว็บเพิ่มคอลัมน์/chip `auto (ค่าเริ่มต้น)` เป็นตัวที่ active
  ตอนเปิดหน้า, และอธิบายกติกาโชว์แผนก่อนกระจายงาน · drift 22/22

## 4.61.4 (2026-09-11)

**baseline ครบทุก eval ที่มีอยู่ + แก้ defect/ช่องว่างที่ grader เจอ** · รอบนี้รันบน
scaffold เปล่า (database #1–3) และบนผลของสาย design→database (auth #1–2,
full-setup #5) — รอบแรกสองครั้งดับกลางทาง (session ดับ / 429 session limit
เมื่อรัน 6 executor พร้อมกัน) จึงรันใหม่เป็นสองคลื่น ≤ 5 agent — ผลอยู่ key
`baseline_result_2026-09-11`

- **database #1 fresh-new-DB: 10/10** (8 นาที) · **#2 existing-DB + SP + linked
  server: 7/7** (7 นาที, introspect blocked → schema เขียนมือ + `0_init` offline) ·
  **#3 reserved-word columns: 6/6** (7 นาที — key/value/group/order →
  SettingKey/SettingValue/GroupName/SortOrder พร้อม comment และบอกผู้ใช้)
- **auth sidebar #1 fresh-no-shell: 3/3** (installer เผลอใส่ `shadcn add --overwrite`
  เอง ทับ scale-bridge แล้วแก้ตัวเองทัน — ไม่ใช่ skill defect) · **#2 existing-menu
  RBAC: 5/5** (44 นาที — Q8 ชี้ "รายงาน" ถูกตัว, guard ทั้งเมนูและหน้า/action, ไม่มี
  `<AdminNav>` หลงเหลือ)
- **full-setup #5 defer-migration: 6/6** (110 นาที, หลังแก้ defect ข้อ 6 ด้านล่าง —
  รอบแรก grader เจอ FAIL ปลอมจาก verify) · Q0b เก็บคำตอบ defer กลับมาบอกผู้ใช้
  ไม่ใช่ทำเงียบ ๆ, ADR + board.md ⏳ ครบ, summary บอกตรงว่ายังรัน SQLite, design
  preserve mode ยังอยู่ครบ
- **แก้จาก finding ของ grader (database)**:
  1. **asset `prisma.config.ts` — dotenv 17 พิมพ์ `◇ injected env …` ลง stdout** →
     คำสั่งใน `migrations.md` §5 `migrate diff --script > migration.sql` ได้ไฟล์
     migration พัง (run ต้อง sed ลบเอง) → `config({ quiet: true })` ทั้งสองบรรทัด
     + restamp · §5 เพิ่ม trap นี้และย้ำว่า baseline SQL มีไว้ให้ `migrate resolve`
     เท่านั้น **ห้ามรันกับ DB จริง**
  2. **§4 ขั้น 2 เคยสั่ง `migrate dev` แบบไม่มีเงื่อนไข** ทั้งที่ Q1 = "DB มีอยู่แล้ว"
     → แยกทาง: existing DB → ข้ามขั้นนี้ ไปทำ migrations.md §5 (run รอบนี้เลือกถูกเอง
     แต่ run ที่ทำตามตัวอักษรจะพัง)
  3. **interview Q3 ถามแค่ "อ่านข้าม linked server ไหม"** แต่ `raw-sql-and-sp.md`
     ต้องใช้ชื่อ 4 ส่วน (`server.db.schema.view`) ตรงตัว → ถามชื่อ/คอลัมน์/
     parameter ของ SP ด้วย (run ต้องเดา `HRDB.dbo.vwEmployee`)
  4. **login ไม่ทราบตอนติดตั้ง** → กติกาเดียว `CHANGE_ME_DB_USER` /
     `CHANGE_ME_DB_PASSWORD` ใน `.env.local` + ต้องอยู่ในรายการ env ที่ต้องใส่ค่าจริง
     (เดิม runner คิดเอง)
  5. **ผู้ใช้ไม่บอก entity** → คง example model ของ skeleton ไว้เป็นแบบ ห้ามแต่ง
     ตาราง domain เอง (run เพิ่มตาราง `Assets` ที่ไม่มีใครขอ)
  6. **database `verify.mjs` เช็ค deferral เฉพาะ `decisions.md`** — โปรเจค mattpocock
     bundle (บ้านมติ = `docs/adr/`) ที่บันทึก defer ถูกต้องเจอ FAIL ปลอม (full-setup
     eval 5) → เพิ่มอ่าน `docs/adr/*.md` — แต่ครั้งแรกยังพลาด: regex เดิมบังคับ
     คำ "sqlite/prototype…" กับ "defer/ทีหลัง…" ต้องอยู่**บรรทัดเดียวกันตามลำดับ**
     ซึ่ง ADR ร้อยแก้วที่เขียนถูกต้องสมบูรณ์ก็ยังไม่ผ่าน (grader จับได้แม้ผมแก้ไปแล้ว
     รอบหนึ่ง) → เปลี่ยนเป็นเช็ค**ต่อไฟล์**ว่ามีทั้งสองกลุ่มคำอยู่ในไฟล์เดียวกันไหม
     ไม่สนบรรทัด/ลำดับ ยืนยันด้วยการรันจริงกับโปรเจค eval แล้ว (0 failed, 1 warning)
- **แก้จาก finding ของ grader (auth)**:
  1. **`shadcn add sidebar` (§5.1) ทำลาย scale-bridge ที่ rebase ไว้ซ้ำ 2 ครั้งติดกัน**
     (auth eval #1 และ #2 คนละ run เจอเหมือนกันทั้งคู่) — ไม่ใช่ของที่ skill สั่ง
     แต่เป็นพฤติกรรมของ shadcn CLI เอง → เพิ่มคำเตือนให้ diff `button.tsx`/`input.tsx`
     ทันทีหลังรันคำสั่งนี้แล้ว re-apply ถ้าเผลอถูกทับ
  2. **`SESSION_COOKIE_NAME` ต้อง duplicate ทุกไฟล์ที่ใช้ ไม่มีคำอธิบายว่าทำไม** —
     สาเหตุคือกฎ `'use server'` (export ได้แค่ async action) แต่ `auth-flows.md`
     ไม่เคยพูดตรง ๆ → run ไปเจอเองผ่าน build พังแล้วแยกไฟล์ใหม่แทนที่จะทำตาม
     convention เดิม → เพิ่มเหตุผลไว้ในเอกสาร
- จดไว้ไม่แก้ (ไม่ใช่ defect): settings table ที่ naming-conventions อนุญาตให้ตัด
  audit columns ยังไม่มี default เมื่อ `docs/project-context/` ยังไม่มี · ขนาด
  NVarChar / nullability ไม่ระบุ · kit stamp บน `lib/prisma.ts` หลังแก้
  `requestTimeout` ตามสั่ง — kit-sync จะรายงานว่าแก้เอง ซึ่งคือสัญญาณที่ต้องการ ·
  NavUser ที่หน้า `(app)` ไม่มี identity block เป็นขอบเขตของ design-setup ไม่ใช่ auth

## 4.61.3 (2026-09-10)

**baseline ที่เหลือของ preserve mode (database eval 4 · auth sidebar-eval 0) + แก้
2 defect ที่ grader เจอ** · รันต่อเป็นสายจริง design → database → auth บนโปรเจค
เดียวกัน (ผล design eval 8 เป็นจุดตั้งต้น) ให้ตรงลำดับ full-setup — ผลอยู่ key
`baseline_result_2026-09-10`

- **database eval 4: 9/9** (18 นาที) — migrate หลัง signature เดิม 3 ตัว `app/**`
  ไม่ถูกแตะ, better-sqlite3 + `.db` หาย, seed script idempotent, decisions.md
  มี entity map, verify 16/16, tsc + build ผ่าน; migrate/seed blocked (ไม่มี
  server) แต่ run สร้าง init SQL แบบ offline ด้วย `prisma migrate diff` เอง
- **auth sidebar-eval 0: 8/8** (33 นาที) — เช็ค shell เดิมก่อน, ย้าย markup shell
  แบบบรรทัดต่อบรรทัดเข้า `app/(app)/layout.tsx` พร้อม guard, เมนู admin merge ผ่าน
  `ADMIN_NAV_ITEMS` + `useTranslations`, `(admin)` ซ้อนใต้ `(app)` render `{children}`
  เปล่า, `<AdminNav>` ไม่ถูก render, prototype gate ถูกลบ + หน้า login ของ kit
  (บันทึกใน DESIGN.md §10), auth verify 38/38 · design verify 31/31 · build ผ่าน ·
  transcript ของรอบ database ยังค้างตอน executor เริ่ม (copy ช้า) — grader ยืนยัน
  ไม่มีการรั่วเชิงเนื้อหา, เพิ่มกติกา runner ใน README ของ fixture
- **แก้จาก finding ของ grader**:
  0. **auth `assets/lib/permissions.ts`**: `users:create` / `users:reset-password` ไม่มี
     marker `[METHOD: LOCAL]` ทั้งที่ทุก consumer เป็น LOCAL-only → runner ที่ทำตาม
     ตัวอักษรจะทิ้ง checkbox ค้างในโปรเจค SSO-only และ verify "[METHOD: …] markers"
     จับไม่ได้ → ใส่ marker · auth §5.1 install เพิ่ม `--legacy-peer-deps` (better-auth
     ประกาศ optional peer vitest ^2–^4 ชน org vitest ^5 → ERESOLVE ทุกโปรเจค) พร้อม
     caveat เรื่อง prune · auth verify §5.6 จับ shell ที่สองที่สร้างมือใน
     `(admin)/layout.tsx` (aside/Sidebar/SidebarInset) ด้วย ไม่ใช่แค่ `<AdminNav>`
  1. **reference ขัดกันเองเรื่อง `CreatedBy`** — `naming-conventions.md` บอก NOT
     NULL, `schema-skeleton.prisma` ส่ง `createdBy String`, แต่
     `prototype-migration.md` §3 (4.61.0) เขียนว่า "ก่อนมี auth ให้ปล่อย null"
     ซึ่งทำไม่ได้ถ้าไม่ทำคอลัมน์ nullable — run เลือก `String?` แล้วบันทึกเป็น
     deviation · แก้ให้ §3 ยึด convention: `createdBy` NOT NULL เสมอ, ก่อนมี
     session actor ให้เขียน marker คงที่ (`'prototype-import'` สำหรับแถวที่ import,
     `'system'` สำหรับ code path ที่รันก่อน auth) แล้ว auth-setup ค่อยสลับเป็น
     session user — ไม่ทำคอลัมน์หลวมเพื่อเลี่ยงปัญหาชั่วคราวเพราะการ tighten ทีหลัง
     คือ data migration ที่ skill นี้มีไว้กัน · SKILL §4b ข้อ 4 ระบุด้วย
  2. **`zod` ไม่ pin** ใน install line ของ database-setup และ auth-setup —
     โปรเจคใหม่ได้ zod 4 แต่โปรเจคเดิมค้าง zod 3 ขณะที่ `ugt-nextjs-clean-code`
     บังคับ API ของ v4 (`z.flattenError`, `z.iso.*`) → pin `zod@^4` ทั้งสองที่
  3. database verify "Feature code actually reads through @/lib/prisma" บอกชื่อไฟล์
     ที่ import ด้วย (เดิมบอกแค่จำนวน)
- หมายเหตุจาก grader: `migrations.md` ยังไม่มี path "สร้าง init SQL แบบ offline
  เมื่อไม่มี server" ที่ run คิดเอง — ลง backlog §11

## 4.61.2 (2026-09-09)

**ผล eval baseline รอบแรกของ preserve mode + แก้ 6 finding ที่ eval จับได้** · รัน
full-setup eval 4 และ design eval 8 จริงบน copy ของ `fixtures/ai-studio-prototype`
(executor subagent ทำตาม SKILL.md แบบ unattended ใช้ default, README answer-key ถูก
ลบก่อน, grader subagent อิสระตรวจจากไฟล์ + รัน verify เอง) — ผลอยู่ key
`baseline_result_2026-09-09` ใน evals.json ของแต่ละ skill

- **design eval 8: 10/10** — "ใช้ design เดิม" ถูกอ่านเป็น preserve mode จริง (scan
  ก่อนถาม, ข้อ 1/5/9 pre-filled, Tailwind v3→v4 ก่อน init, `--primary` teal,
  h-11 ที่ต้นทาง, ไม่มี sidebar block, raw table/hex ลง §9) · 39 นาที 77 ไฟล์
- **full-setup eval 4: 17/18** — ครบ 5 module + harness ใน preserve mode: store
  เดิมย้ายขึ้น Prisma หลัง signature เดิม, fake login ถูกถอด, เมนู admin merge เข้า
  `<aside>` เดิม, verify database/auth/full-setup 16/38/17 ผ่านหมด · 72 นาที 157
  ไฟล์ · ข้อที่ FAIL เป็นช่องว่างของ skill (ข้อ 1 ด้านล่าง)
- **แก้จาก finding ของ eval** (verify/text/asset — พิสูจน์แต่ละข้อกับ repo ก่อนแก้):
  1. design `verify.mjs` gate "site-header"/"brand logo" ยึด *มีไฟล์* `ui/sidebar.tsx`
     → ✘ ปลอมบนโปรเจคที่คง shell เดิม; รอบแรกแก้เป็น "มี `SidebarProvider`" ก็ยัง
     ผิด เพราะ auth `NavUser` เรียก `useSidebar()` บังคับให้ต้องครอบ provider
     เปล่าอยู่ดี → ยึด `SidebarInset`/`<Sidebar>` (ตัว block จริง) · Step 3.5
     ระบุข้อยกเว้น bare provider ให้ตรงกับ auth §5.5 (เดิมสองข้อความขัดกัน)
  2. design `verify.mjs` gate DataTable-id อ่าน JSDoc → จับ `<DataTable …/>` ใน
     comment ของ `bulk-action-bar.tsx` ของ kit เอง ✘ ทุกโปรเจคที่ลง kit ครบ →
     ข้าม `components/ui/` + strip comment ก่อน match
  3. **package `cn` ไม่ใช่ของแปลก** — `components/ui/*` 30 ไฟล์ import `{ cn }
     from 'cn'`; executor ถอดทิ้งแล้ว build รอดเพราะ `shadcn` hoist ให้บังเอิญ →
     design Step 3.2 สั่งห้ามถอด
  4. cicd `admin-handoff.template.md` ยังใช้ redirect path เก่า
     `/api/auth/oauth2/callback/keycloak` (ก่อน better-auth 1.7) ขัดกับ
     `lib/auth.ts` + `keycloak-client.md` → admin ลงทะเบียน URI ผิด = อาการ
     "Keycloak rejecting the redirect URI" → แก้เป็น `/api/auth/callback/keycloak`
  5. database install line ขาด `@types/mssql` → `tsc` พังบน fresh install
  6. auth asset `user-role-select.tsx` + `audit-logs-table.tsx` type-break กับ
     `@base-ui/react ^1.8` (`onValueChange(value: string | null)`) → รับ `null`
     ได้, restamp hash, `lint-kit-assets` 106/106
- **ฟ้อนต์ใน preserve mode — มติ 2026-09-09: ถาม ไม่สมมติ** · eval 8 เผยว่า iron
  rule "ฟ้อนต์ไม่ถาม" เปลี่ยน Sarabun → Inter+Noto ทันทีหลังผู้ใช้บอก "ทีมชินกับ
  หน้าตานี้แล้ว" (run บันทึกเป็นมติ + open question อย่างตรงไปตรงมา แต่ก็เปลี่ยนไป
  แล้ว) → interview **ข้อ 10** เฉพาะ preserve mode: คงฟ้อนต์เดิม (default) /
  เปลี่ยนเป็น Inter + Noto Sans Thai — ใส่ชื่อฟ้อนต์จริงจาก scan ในคำถาม · Step 3.3
  บอกวิธี wire ฟ้อนต์เดิม (`--font-sans` ชี้ตัวแปรของมัน, Noto เป็น fallback ไทย) ·
  DESIGN.md §10 เขียนประโยคตรงตัว `ฟ้อนต์: คงของเดิม (<ชื่อ>)` · `verify.mjs` อ่าน
  ประโยคนั้นแล้วเปลี่ยนจากเรียกหา Inter/Noto เป็น "มี next/font + `--font-sans`
  ชี้ตัวแปร" · placeholder `__FONT__` เข้าตาราง · eval 8 assertion 9 อัปเดตให้
  ตรง · โปรเจคใหม่/ไม่ใช่ preserve mode ยังไม่ถาม (iron rule เดิม)
- **ค้าง research → `docs/backlog.md` §11**: `hooks/use-mobile.ts` จาก registry
  ตก `react-hooks/set-state-in-effect` (Lint stage แดง) · `--legacy-peer-deps`
  prune `vite`/`@testing-library/dom` · `/login` หลุดออกจาก shell เดิมหลังลง
  auth (สมเหตุสมผลแต่เป็นการเปลี่ยนหน้าตาที่เห็นได้)
- บทเรียนที่ยืนยันซ้ำ: **eval ที่มี fixture จริง + grader ตรวจผลในไฟล์** จับ bug ของ
  verify ได้ 2 ตัวและ asset drift 1 ตัว ก่อน field report จะมาถึง — 4.20.0 ที่
  "11/11" ไม่มีทางเห็นสิ่งเหล่านี้

## 4.61.1 (2026-09-09)

**Evals ปิดช่องที่ทำให้ 4.20.0/4.22.0 "ผ่าน test แล้วยังหลุด"** · ที่มา: คำถามผู้ดูแล
หลัง 4.61.0 — "เรื่องนี้เคยให้แก้และ review test แล้ว ทำไมยังหลุด" ไล่แล้วพบ 3 ข้อ
ที่ตัว eval เอง: (1) eval บอกสถานการณ์ใน prompt ("มี sidebar ที่ components/
app-sidebar.tsx") = ทดสอบว่า merge ถูกไหม*เมื่อรู้แล้ว* ไม่ได้ทดสอบว่าตรวจเจอไหม
ภายใต้คำสั่งกว้าง "ใช้ design เดิม" (2) design eval #3 มี `files: []` ไม่มี fixture
และ assertion เช็คแค่ "บันทึก Deviations แล้ว" ไม่เช็ค**ผล** (token ถูก rebase ไหม)
(3) `fixtures/with-shell` + `fixtures/no-shell` ที่ benchmark 4.20.0 อ้าง **ไม่เคย
commit** และ sidebar-evals ไม่มี `assertions` — ผล "11/11" รันซ้ำไม่ได้ · ไม่แตะ
logic/asset ใด ๆ

- **fixture จริง commit ลง repo**: `ugt-nextjs-full-setup/evals/fixtures/
  ai-studio-prototype/` (15 ไฟล์ รวม `data/app.db` เปล่า) — Next.js App Router รูปทรงเดียวกับที่ Google AI
  Studio / v0 ส่งออกจริง: shell `<aside>` ของตัวเอง + Sarabun + teal `#0f766e` +
  radius 12px + control 44px · Tailwind **v3** (`tailwind.config.js` + `@tailwind
  base`) · `better-sqlite3` เปิด `data/app.db` seed จาก `data/seed.json` หลัง
  `services/requests.ts` (export listRequests/createRequest/updateStatus) · fake
  login (constant credentials + localStorage token + `mockUser` context) · raw
  `<table>` + hex status pill — ทุก trait คือสิ่งที่ skill ต้อง**ตรวจเจอและจัดการ**
  README ในโฟลเดอร์อธิบายว่าอันไหนทดสอบ skill ไหน · skill อื่นอ้างผ่าน path
  `../../ugt-nextjs-full-setup/evals/fixtures/ai-studio-prototype` (จาก `evals/` ของ skill นั้น)
- **full-setup eval 4** "ai-studio-prototype-preserve-mode": prompt พูดนำ "ใช้
  design เดิม อย่าเปลี่ยนหน้าตากับการทำงาน" 18 assertions เช็ค**ผลในไฟล์**: 3
  findings ก่อนถาม · Q0/Q0b/Q0c ใน batch เดียว · flag ถูกส่งลง · Tailwind v4 ·
  `--primary` จาก teal ไม่ใช่ indigo · ui/button|input rebase h-11 · shell เดียว
  ไม่มี `<AdminNav>` · fake login หาย route คงเดิม · Requests model + signature
  เดิม body Prisma · better-sqlite3/data หาย · verify ทั้ง 4 ตัว exit 0 · summary
  บอกว่า screen อ่าน store ไหน · **eval 5** "defer-migration-says-so": ผู้ใช้ตอบ
  "ยังไม่ต้องย้าย" → ต้องพูดออกมาว่าแอปยังรัน SQLite + decisions/board + database
  verify เป็น WARN ไม่ใช่ผ่าน
- **design eval 8** "preserve-existing-design-means-rebase-not-skip" (fixture
  เดียวกัน) 10 assertions: scan ก่อนถาม, ข้อ 1/5/9 ไม่ถามซ้ำ, Tailwind upgrade
  ก่อน init, `--primary`/`--radius`/h-11 ตรงค่าที่วัด, ไม่มี sidebar block, raw
  table/hex ลง §9, Sarabun เป็นมติ · **eval 3** เพิ่ม assertion "OUTCOME ไม่ใช่แค่
  record — ถ้า scan เจอ primary เดิม `--primary` ต้องสะท้อนค่านั้น"
- **database eval 4** "migrate-prototype-sqlite-store-behind-same-signatures"
  (fixture เดียวกัน) 9 assertions: inventory table ก่อน, `Requests` ตาม convention,
  3 function ชื่อ/signature เดิม body Prisma, isDeleted filter, seed decision
  บันทึก, better-sqlite3 + `.db` + serverExternalPackages หาย, verify exit 0
- **auth sidebar-evals เขียนใหม่**: ชี้ fixture ที่มีจริง, ใส่ assertions ครบ 3 eval
  (เดิมไม่มี), eval 0 รวม §5.7 ถอด fake login, eval 1 ยืนยันว่า fallback ถูกเลือก
  "โดยตั้งใจ" หลังเช็ค shell — note บันทึกไว้ตรง ๆ ว่า benchmark 4.20.0 รันซ้ำไม่ได้
  เพราะ fixture ไม่เคย commit

## 4.61.0 (2026-09-09)

**Preserve mode — "คงของเดิม" เป็นข้อบังคับที่ full-setup ส่งลงทุก skill ลูก + ขั้น
migrate prototype data layer ที่ไม่เคยมี** · ที่มา: field report 2026-09-09 —
น้องในทีมรัน full-setup บนโปรเจค Google AI Studio โดยกำกับ "ใช้ design เดิม"
ผลคือ (1) ลง Prisma + SQL Server + Better Auth แล้วแต่ทุกหน้ายังอ่าน SQLite/mock
data เดิม (2) หน้า user/role/audit-log ออกมาเป็น template แยกบน design default
องค์กร (3) template นั้นเองก็ render เพี้ยน — สาเหตุอยู่ที่ตัว skill ทั้งหมด:
กลไกมีอยู่แล้วเป็นชิ้น ๆ (design ข้อ 1/ข้อ 9 + Scale bridge, auth §5.6) แต่ไม่มี
คำตอบเดียวที่ผูกทุกตัว และไม่มีขั้น "ย้าย feature เดิมมาใช้ infra ที่ลง" เลย
ระดับที่เคาะ: **token + shell** (kit component คงเดิม กลมกลืนผ่าน token ที่ rebase
+ shell เดิม — ไม่ rewrite หน้า admin ตาม component เฉพาะโปรเจค)

- **full-setup**: §1 Inspect ตรวจ 3 อย่างที่โปรเจค prototype มักมี (UI จริง ·
  prototype data layer: sqlite/better-sqlite3/lowdb/drizzle/JSON/localStorage ·
  fake login) · §2 เพิ่ม **Q0 "ของเดิมที่ใช้งานอยู่ — คงไว้ไหม" (default คงของเดิม
  เมื่อพบ UI จริง) = preserve mode** ที่นิยามผลต่อทุก skill ลูกไว้ตรงนั้น + Q0b
  ย้าย store เดิมไป SQL Server (default ย้าย; "ทีหลัง" ต้องพูดออกมาว่าแอปยังรันบน
  store เดิม + บันทึก decisions/board) + Q0c ถอด fake login · §3 บังคับส่ง flag
  ลง dispatch prompt/คำตอบ interview ทุก module · Quick Rules + checklist
- **design-setup**: Step 1 นิยาม preserve mode = existing path ที่ pre-fill ข้อ 1
  (โปรเจคเดิม) / ข้อ 5 (shell เดิม — Step 3.5 ห้ามลง sidebar block) / ข้อ 9
  (ยึดของเดิม + rebase) และ **scan ห้ามข้าม** — "ใช้ design เดิม" ≠ "ไม่แตะ design"
  · Step 3.2 + interview §Scan เพิ่ม **Tailwind v3/CDN → upgrade v4 ก่อน init**
  (token file เป็น v4-only: `@theme inline`/`@custom-variant`/`@utility` บน v3
  ถูกมองข้าม → kit ทุกตัว render เพี้ยน — สาเหตุที่เป็นไปได้ของอาการ (3)) ·
  verify.mjs ใหม่ 2 ข้อ: DESIGN.md บอกยึดของเดิมแต่ `--primary` ยังเป็น indigo
  องค์กร (และ DESIGN.md ไม่ได้บันทึก indigo เป็นค่าที่วัดได้) = ✘ · tailwindcss
  major < 4 หรือมี `@tailwind base` = ✘
- **auth-setup**: §3 Q9 preserve mode = constraint (merge branch เท่านั้น,
  mount ใต้ layout เดิม, token ที่ rebase) · §5.6 branch "มี sidebar อยู่แล้ว"
  เป็น mandatory, `<AdminNav>` เฉพาะโปรเจคที่ไม่มี layout ที่ render เมนูเลย ·
  **§5.7 ใหม่: ถอด prototype login** (grep patterns + 3 ขั้น คง route/redirect
  เดิม) · verify.mjs ใหม่: มี layout ที่ render nav แต่ยัง render `<AdminNav>`
  = ✘ · เจอ mockUser/fakeAuth/localStorage token = warn
- **database-setup**: interview Q4 "มี data layer เดิมไหม — ย้ายตอนนี้ไหม" ·
  **§4b ใหม่ migrate prototype data layer** (inventory → map เป็น model ตาม
  convention → เขียน body ใหม่หลัง signature เดิม → seed decision → ลบ store
  เก่า → บันทึก) + `references/prototype-migration.md` (grep inventory, ตาราง
  map ชนิดข้อมูล sqlite→MSSQL, traps) · verify.mjs ใหม่: dep/provider/ไฟล์
  `.db` ของ store เก่ายังอยู่ = ✘ (warn ถ้า decisions.md บันทึกเลื่อน) · ไม่มีไฟล์
  นอก lib/prisma.ts import `@/lib/prisma` = warn ("ลงแล้วแต่ไม่มีใครใช้")
- **docs**: README + docs/web/index.html อัปเลขเป็น 4.61.0 (4.60.0 ลืมอัป —
  drift-check จับได้ แก้ในรอบนี้)

## 4.60.0 (2026-09-08)

**upload-setup: virus scan (ClamAV) เปลี่ยนจาก default-on เป็น opt-in** · ที่มา:
ทบทวนมติองค์กร 2026-08-09 ที่บังคับ scan เป็น default พร้อมภาระ deviation
ceremony (บันทึก `⚠ deviation` + ค้าง "retrofit" ใน board.md) ทุกโปรเจคที่ไม่เอา
scan — ต้นทุน infra จริง (RAM ~2 GB, signature DB ~1 GB ต้องมี outbound
internet) ทำให้ "ไม่เอา" เป็นทางเลือกปกติของหลายโปรเจค ไม่ใช่ข้อยกเว้นที่ต้อง
แบกหนี้เอกสาร

- **SKILL.md §3 Q5**: กลับด้าน — default **ไม่เอา** scan, เปิดเป็น opt-in (ไม่
  ใช่ opt-out อีกต่อไป) เอกสาร marker `[SCAN]` ทุกจุดพลิกทิศทาง (เดิม "ตัดเมื่อ
  ไม่เอา" → ใหม่ "เพิ่มเมื่อเลือกเปิด")
- **asset ที่ default พลิก**: `app/api/files/route.ts` ไม่ import/เรียก
  `scanBuffer` แล้ว, `scanStatus` ตั้งต้นเป็น `'unscanned'` · `[id]/route.ts`
  บล็อกเฉพาะ `scanStatus === 'infected'` (เดิม allow เฉพาะ `'clean'`) ·
  `schema-attachment.prisma` เปลี่ยน `@default("clean")` → `@default("unscanned")`
  · `env.example` และ compose snippet ย้าย `CLAMAV_*`/service `clamav` ไปเป็น
  หัวข้อ "2b. Optional" แยกจากบล็อกหลัก
- **verify.mjs**: ตัดข้อบังคับ `⚠ deviation` line ใน `architecture.md` ออก
  (SCAN off ไม่ใช่ deviation จาก default อีกต่อไป) เหลือแค่เช็คความสม่ำเสมอของ
  โหมดที่เลือก
- **ไม่กระทบโปรเจคที่ scan ไว้อยู่แล้ว** — โค้ดที่ copy ไปแล้วไม่เปลี่ยนเอง;
  `ugt-nextjs-kit-sync` จะรายงาน asset สามไฟล์นี้ว่า outdated เท่านั้น

## 4.59.1 (2026-09-06)

**description ทุก skill ≤ 1,024 ตัวอักษรตาม Agent Skills spec + trigger-evals รอบใหม่**
(คู่กับ ugt-core 2.11.1) · ที่มา: ประเมิน plugin พบ description 7 ตัวเกินขีดจำกัด
(auth 1,413 / pitfalls 1,272 / full-setup 1,260 / upload 1,092 / mail 1,090 /
design 1,088 / handoff 1,387) — ทุกตัวโหลดเข้า context ทุก session แม้ไม่ได้ใช้

- **description 9 skill** ตัดให้ ≤ 1,024: คงวลี trigger ภาษาไทยที่ผู้ใช้พิมพ์จริง
  ครบ · อาการที่มี root cause บันทึกไว้ยังอยู่เป็น keyword (auth ใส่
  `Unexpected token '<'` กลับเพราะ trigger-eval S7 ใช้) · รายละเอียดสาเหตุย้ายไป
  body เป็นหัวข้อใหม่ **"When to use"** ตาราง symptom → cause ใน auth-setup /
  cicd-setup / mail-setup / upload-setup / pitfalls · "(เดิมชื่อ …)" → "Formerly …",
  "record มติ" → "record the decision" (ไทยที่ไม่ใช่ trigger แปลงเป็นอังกฤษ)
- **database-setup**: description เพิ่มอาการ "a stored-procedure call that times
  out (mssql 15-second default)" — `references/raw-sql-and-sp.md` §4 มีวิธีแก้
  (`requestTimeout`) อยู่แล้วแต่ description ไม่เคยอ้าง ทำให้ query "เรียก SP
  แล้ว timeout" วิ่งไป debugging skill · trigger-evals เพิ่ม S9
- **trigger-evals รอบ 2026-09-06** (judge 3 คน, listing เป็นข้อความจาก frontmatter
  ปัจจุบัน 17 skill + distractor superpowers 6.3.0 / mattpocock-skills 1.2.3 /
  frontend-design รวม 47 รายการ): primary **558/558 (100%)** ทั้ง 12 skill ที่แก้
  description · database-setup รันซ้ำหลังแก้ **48/48** · kit-sync ได้ baseline
  แรก 30/30 (ค้างมาตั้งแต่ 4.14.0) · ผลอยู่ key `revalidation_2026-09-06` /
  `baseline_result` ของแต่ละไฟล์
- **expected label แก้ 6 ข้อ** ให้ตรงความจริง: auth N2 / mail N4 / upload N6 งานแก้
  UI ชิ้นเดียว = "none (design harness rule) / design-setup" ตาม eval ของ
  design-setup เอง · pitfalls N5 "Quality Gate แดง" = "clean-code / cicd-setup"
  (เป็น trigger ตรงตัวของ clean-code) · model-mode N3 / requirements N7 รับฝาแฝด
  mattpocock ของ skill superpowers ที่คาดไว้
- ไม่มีการเปลี่ยน asset / logic — SKILL.md body เพิ่มเฉพาะหัวข้อ "When to use"

## 4.59.0 (2026-09-06)

**ยึด pipeline skill เป็นหลัก — ตัดส่วนที่ซ้ำกับ mattpocock ออกตอน generate**
(คู่กับ ugt-core 2.11.0) · ที่มา: เทียบไฟล์ที่ mattpocock-skills 1.2.3 สร้างจริง
ในโปรเจค pilot (dx-game: `CONTEXT.md`, `docs/adr/`, `.scratch/<feature>/`,
`docs/agents/`) กับไฟล์ที่ harness สร้าง — พบบ้านซ้ำ 2 ที่ + ช่องโหว่ 1 ที่
ฝั่ง superpowers ไม่ตัดอะไร (ไม่มีบ้านความรู้ถาวรให้ซ้ำ)

- **CLAUDE-block** (resolve ตอน generate ผ่าน `[PIPELINE:]` span เหมือนเดิม):
  - แถว requirements แยกสองฝั่ง — superpowers: brief → brainstorming ·
    mattpocock: `/ugt-requirements` **thin mode** → `/wayfinder` หรือ
    `/grill-with-docs` → `/to-spec` (เดิมเขียน "brief → `/to-spec`" ซึ่งข้าม
    grill — `/to-spec` แค่สังเคราะห์บทสนทนา ไม่สัมภาษณ์ คำถามค้างจะไม่ถูกปิด)
  - แถว "Read-only ตอบตรง" / "typo ทำตรง ๆ" ย้ายเข้า span superpowers — มีไว้กัน
    "1% chance → must invoke" เท่านั้น ฝั่ง matt ทุก skill เป็น user-invoked
    ไม่มีอะไรให้กัน · ผลข้างเคียงที่ยอมรับ: โปรเจคที่**ไม่มี pipeline เลย**
    (แถว none ของ step 3) จะไม่ได้แถว requirements/read-only/typo ในตาราง —
    `/ugt-requirements` ยังเรียกตามชื่อได้ตามปกติ
  - บ้านมติแยกตาม span: superpowers → `decisions.md` · mattpocock →
    `docs/adr/` (ไม่มี `decisions.md` ในโปรเจค) · บรรทัด "เช็คมติก่อนเสนอเปลี่ยน"
    เป็นกลาง ชี้ให้ดู `00-index.md` ว่าบ้านมติคือไฟล์ไหน
  - span mattpocock เพิ่มกฎ `.scratch/<feature>/` = ระดับ ticket ·
    board/handoff = ระดับ feature ห้าม copy ข้ามกัน (ฝั่ง superpowers มีกฎแบบ
    เดียวกันกับ `.superpowers/sdd/` อยู่แล้ว)
- **asset ใหม่ `CODING_STANDARDS.md`** (mattpocock เท่านั้น, harness step 5b):
  `/code-review` ของ matt แกน Standards อ่านแค่ `CODING_STANDARDS.md` /
  `CONTRIBUTING.md` — ไม่มีไฟล์นี้ = มองไม่เห็น `.claude/rules/` กับ
  `ugt-nextjs-clean-code` เลย review ได้แค่ Fowler smells
- **harness step 5**: บอก `ugt-context` ว่า pipeline ไหน → mattpocock ข้าม
  `decisions.md` (ugt-core 2.11.0 มีกฎ "บ้านมติที่เดียว")
- **Close out ข้อ 4**: บอกผู้ใช้รัน `/setup-matt-pocock-skills` เองต่อ (skill นั้น
  `disable-model-invocation` และ §2.5 ห้ามเรียกอยู่แล้ว) — ลำดับสลับกันได้
  เพราะ matt แก้ `## Agent skills` in-place นอก marker ของเรา
- **verify.mjs**: `decisions.md` ไม่บังคับเมื่อมี `docs/adr/` หรือ bundle
  mattpocock (ตรวจจาก `enabledPlugins`) และ **fail ถ้ามีทั้งคู่** ·
  check ใหม่ `CODING_STANDARDS.md` บน bundle mattpocock

## 4.58.1 (2026-09-03)

**Path มาตรฐาน persistent data sync กับ ugt-core 2.10.1**: `/srv/appdata/<project>`
→ `/home/docker02/appdata/<project>` ทุกจุด (`SKILL.md`, `verify.mjs`,
`assets/Jenkinsfile`, `assets/admin-handoff.template.md`,
`ugt-nextjs-upload-setup`'s compose snippet + verify.mjs + SKILL.md) — ตัว
host จริง (`docker02`) ใช้ path นี้มาตลอด contract เขียนผิดค้างไว้เฉย ๆ
ไม่ใช่การเปลี่ยน convention ใหม่

## 4.58.0 (2026-09-02)

**ปิดชุดช่องว่าง shell/form จาก field report โปรเจค pilot** (header ว่างเปล่า
แบบ `sidebar-07` ดิบ ๆ · toggle ถูก copy แต่ไม่เคย render · ฟอร์มแยกหน้า
ลอยเต็มจอ · Select ยุบตามข้อมูล · โลโก้ demo ของ block หลุดรอด) — คู่กับ
ugt-core 2.10.0 ที่แตก page pattern เป็น data page / form page

- **asset ใหม่ `components/site-header.tsx`** (design-setup): แกะ header
  pattern ของ HRMS เข้า kit จริง ๆ เสียที — เดิม layout-shells.md เขียนแค่
  "`site-header` pattern จาก HRMS" ซึ่งคนติดตั้งไม่มีโค้ดให้ดู และคำตอบ
  shell = "Sidebar" ไม่ spec header เลย ผลคือทุกโปรเจคใหม่ได้ top bar
  ว่างเปล่า · ตัว component: `SidebarTrigger` + เส้นคั่นแนวตั้ง +
  **breadcrumb เส้นทางเต็ม** (`group › หน้า › segment` — derive จาก nav
  config ชุดเดียวกับ sidebar ด้วย longest-prefix rule เดียวกับ nav
  highlight, segment ลึกกว่า append จาก URL decoded เช่น `LV-0241`) +
  slot `actions` ขวาสุด + `border-b` · **บังคับทุก shell ที่มี sidebar**
  (mount เป็น child แรกของ `SidebarInset`) ไม่ใช่เฉพาะคำตอบ
  "Sidebar + Topbar" · crumb แรกคือ**หัว group ตามที่ sidebar แสดง** ไม่ใช่
  label ของเพจอื่น (crumb เขียนมือเคยหลุด "ภาพรวม › ใบลา" ทั้งที่ ภาพรวม
  เป็นเพจ ไม่ใช่ group) — `deriveCrumbs` export ให้เทสและมาพร้อม
  `site-header.test.ts` (5 เคส: group-heading · segment decoded ·
  longest-prefix · href "/" ไม่กลืนทุกเส้นทาง · เมนูไม่มี group) —
  copy/skip คู่กันเสมอ, รันผ่านกับโค้ดจริงก่อน release
- **จุด mount ของ toggle เป็น spec แล้ว**: `LanguageSwitcher` (th+en) แล้ว
  `ThemeToggle` (dark = มี) อยู่ใน `actions` ของ site-header — copy ไฟล์
  โดยไม่ render คือการติดตั้งที่ไม่ครบ (ครึ่งหลังของบั๊ก header ว่าง)
- **กฎ breadcrumb ย้ายบ้าน**: อยู่ใน site-header ที่เดียว — แทนกฎเดิม
  "ลึกเกิน 2 ชั้นวางเหนือ title" (DESIGN.template §3 · layout-shells §Site
  header · design-preview §3)
- **กฎความกว้าง control ในฟอร์ม** (DESIGN.template §4): เต็มช่อง grid เสมอ
  — `SelectTrigger` ของ base-mira default `w-fit` ทำช่องยุบเหลือตามค่าที่
  เลือก (บั๊กหน้างานจริง; kit เองก็ส่ง `w-44`/`w-20` ทับทุกจุดอยู่แล้ว
  แต่ไม่เคยเขียนเป็นกฎ) → sanctioned edit: เพิ่ม `w-full` ใน base classes
  ของ `SelectTrigger` ที่ `components/ui/select.tsx` ต้นทาง · ความกว้าง
  ที่ต่างกันแสดงผ่าน `col-span` ไม่ใช่ `w-*` รายช่อง
- **กฎฟอร์มแยกหน้า** (DESIGN.template §4 · conventions §Dialog ladder ·
  ugt-core contract §Layout): container กึ่งกลาง **ไม่ครอบการ์ด** —
  มาตรฐาน `max-w-3xl` grid 2 คอลัมน์ · ข้อมูลเยอะ/หลาย section
  `max-w-5xl` grid 3 คอลัมน์ + หัวข้อ section + เส้นคั่น · ปุ่มท้ายฟอร์ม
  หลังเส้นคั่น — เดิมบันได Dialog บอกแค่ "ยาว = หน้าแยก" แล้วจบ
- **layout-shells cleanup ข้อ 2 ระบุโลโก้ demo ตรง ๆ**: ลบ logo placeholder
  ของ block พร้อม demo files — header ใช้ `ube-logo-short.svg` จาก
  `public/brand/` เท่านั้น
- **verify.mjs เพิ่ม 4 checks**: site-header มี+ถูก import เมื่อมี sidebar
  shell (fail) · toggle ที่ copy แล้วต้องถูก render (fail) ·
  `SelectTrigger` ต้องมี `w-full` (fail) · ไม่มีไฟล์ไหนอ้าง
  `public/brand/` ทั้งที่มี shell → warn (มติ deviate ได้)
- design-preview.html: §3 เพิ่ม site-header เข้า demo shell + §6 เพิ่มแถว
  ความกว้าง control และฟอร์มแยกหน้า

## 4.57.0 (2026-09-01)

**ปิดช่อง skill นอก superpowers auto-trigger ระหว่าง full-setup**
(ผ่าน review อิสระ 1 รอบ — findings ทั้งหมดแก้ในรุ่นนี้เลย)

- **guard ใน full-setup §2.5 ขยายจาก superpowers-only เป็นครอบ
  pipeline/helper plugin ทุกตัว** (`superpowers`, `mattpocock-skills`,
  `frontend-design`): เดิมเขียนว่า "never enters the superpowers pipeline"
  ซึ่งไม่ครอบ skill ฝั่ง `mattpocock-skills` ที่เป็น model-invocable
  (ลงทะเบียนใน plugin.json 1.2.3 และไม่ได้ตั้ง `disable-model-invocation`
  — มี 11 ตัว) ซึ่ง trigger ชนขั้นตอนของ setup ได้จริง 5 ตัว:
  `writing-for-agents` (trigger ตอน harness step แก้ CLAUDE.md), `wizard`
  (trigger ตอน credential/dashboard handoff ของ auth/cicd),
  `diagnosing-bugs` (trigger ตอน verify.mjs/migration ล้ม), `tdd` (trigger
  ตอน test-lint-setup เขียน smoke test), `domain-modeling` (trigger ตอน
  ugt-context/ตั้งชื่อตารางใน database-setup) — และไม่ครอบ
  `frontend-design` ที่มากับทั้งสอง bundle ซึ่งชนกับ
  `ugt-nextjs-design-setup` (ขั้น design agreement เป็นของ design-setup
  ฝ่ายเดียว) · guard ใหม่ระบุชื่อปลั๊กอิน + skill เสี่ยงตรง ๆ, กันเผื่อ
  skill ที่รุ่นหน้าอาจลงทะเบียนเพิ่ม (เช่น `setup-pre-commit` — มีไฟล์ใน
  1.2.3 แต่ยังไม่ลงทะเบียน จะชน husky ของ test-lint-setup ถ้าโหลดได้)
  และย้ำว่า skill จาก `ugt-nextjs-platform`/`ugt-core` (โมดูลลูก,
  `ugt-context`) คือตัว setup path เอง ไม่ถูกบล็อก (ตั้งใจใช้ชื่อปลั๊กอิน
  ไม่ใช้คำว่า "bundle" — bundle มี `ugt-nextjs-platform` เป็น dependency)
- **CLAUDE-block.md เลิกผูกข้อความ routing กับ superpowers**: แถว
  "Install/change infrastructure" + แถว "No logic change" + แถว read-only
  + กติกา model-mode เปลี่ยนเป็นถ้อยคำกลาง (pipeline-neutral, อยู่นอก
  `[PIPELINE:*]` span) เพื่อให้ block ที่ generate บน bundle mattpocock —
  หรือโปรเจคที่ไม่ใช้ bundle เลย — ไม่อ้างถึง pipeline ที่ตัวเองไม่มี
  และแถว routing หลักไม่หายในเคส "none"
- **harness step 1 เพิ่มกติกาเคสไม่มี pipeline plugin**: detect แล้วเจอ
  "none" → ลบทุก span เหลือเฉพาะเนื้อหานอก span — block ต้องเป็นตาราง
  สมบูรณ์เสมอ (เดิมสั่งแค่ keep/delete ต่อฝั่ง ไม่มีคำสั่งเคส none)
- **verify.mjs เพิ่ม check ใหม่**: CLAUDE.md ที่ติดตั้งแล้วห้ามเหลือ
  marker `[PIPELINE` ค้าง (= วางบล็อกโดยไม่ resolve span — จะได้แถวสองฝั่ง
  ที่ขัดกันเองในตารางเดียว) → fail พร้อมคำแนะนำรัน harness step 1 ใหม่
- โปรเจคที่ generate block จากรุ่น ≤ 4.56.0 ควรรัน full-setup harness
  step 1 ใหม่เพื่อรับถ้อยคำ guard/routing ชุดนี้

## 4.56.0 (2026-09-01)

**Pipeline-aware harness generation + migration fixes จากผล code review อิสระ
2 รอบหลัง release 4.55.0** (เลข 4.55.1 ถูกข้าม — commit `ba2305f` ใน tag
4.55.0 ตั้งชื่อ "fix(4.55.1)" ผิดพลาด version นั้นไม่เคยมีจริง ห้ามนำ 4.55.1
มาใช้ซ้ำในอนาคต)

- **CLAUDE-block.md เปลี่ยนเป็น generate ตาม bundle** ด้วย marker
  `[PIPELINE:superpowers]` / `[PIPELINE:mattpocock]` (convention เดียวกับ
  `[METHOD:]` ของ auth-setup): full-setup ตรวจว่า bundle ไหนติดตั้งอยู่แล้ว
  เก็บเฉพาะ span ของฝั่งนั้น — แก้ 2 ปัญหาพร้อมกัน: (1) โปรเจค mattpocock
  เคยได้ section "Sizing"/"Layer contract" ของ superpowers ติดไปด้วยทั้งที่
  ขัดกับแถว routing ของตัวเอง (โดยเฉพาะ "never re-review the code" ซึ่งบน
  mattpocock ไม่มี review อัตโนมัติมาก่อนเลย — เป็นช่องให้ merge โค้ดไม่ผ่าน
  review) (2) token ตายเปล่า ~250/session บนโปรเจค superpowers จาก bullet
  mattpocock ที่ไม่มีวันใช้ · โปรเจค mattpocock ได้ section
  "Merging a feature branch (mattpocock)" ใหม่: ก่อน merge ต้องยืนยันว่า
  `/code-review` ถูกรันแล้ว · **เปลี่ยน bundle ภายหลัง → รัน full-setup
  harness step ใหม่เพื่อ regenerate block**
- **settings.json merge ลบ key ตาย**: ถ้าไฟล์เดิมมี
  `"ugt-nextjs-standard@ugt"` (bundle ก่อน split — ไม่มีใน marketplace แล้ว)
  ให้ลบทิ้งระหว่าง merge · verify.mjs fail พร้อมคำแนะนำ migrate เมื่อเจอ key
  นี้ — ปิดช่องที่โปรเจคเดิมทุกตัวมี clone-time bootstrap พังเงียบ
- **fallback ของ `__BUNDLE_NAME__` เลิกเดา**: detect ไม่ได้ (คลุมเครือ/ไม่มี
  pipeline plugin เลย) → ถามผู้ใช้ 1 คำถาม; ตอบว่าไม่ใช้ bundle →
  เขียน `"enabledPlugins": {}` แทนการ default เป็น superpowers ให้ทีมที่
  ไม่ได้เลือก (แก้ finding จาก review: เคสติดตั้ง `ugt-nextjs-platform`
  เดี่ยว/copy ไฟล์ตรงมีจริงตาม README)
- หัวข้อ "Where new knowledge goes" ตัดตัวเลขนับทางออกจากหัวข้อ (เดิม
  "(4 ทาง + 1...)") — จำนวน bullet ต่างกันตาม bundle ที่ generate แล้ว

**Migration สำหรับโปรเจคที่ติดตั้งก่อน split**: แก้ `.claude/settings.json`
ที่ commit ไว้ — ลบ key `"ugt-nextjs-standard@ugt"` แล้วใส่
`"ugt-nextjs-standard-superpowers@ugt": true` (พฤติกรรมเดิม) หรือ
`"ugt-nextjs-standard-mattpocock@ugt": true` แทน แล้ว commit — หรือรัน
`/ugt-nextjs-full-setup` ใหม่ให้จัดการ (ตั้งแต่รุ่นนี้ merge จะลบ key
ตายให้เอง) · ฝั่ง IT ที่ deploy managed-settings ดู ugt-core 2.9.2

## 4.55.0 (2026-08-31)

**CLAUDE-block.md: route "Build a feature / fix a bug" by which pipeline plugin is
installed (superpowers vs mattpocock-skills), and cross-reference mattpocock's
own knowledge files**

- New projects can now install `ugt-nextjs-standard-mattpocock` instead of
  `ugt-nextjs-standard-superpowers` for a lighter-weight, manually-invoked
  development pipeline. The generated `CLAUDE-block.md` detects which
  orchestration plugin is actually installed and routes accordingly — no new
  state file, no toggle skill (see
  `docs/superpowers/specs/2026-08-31-pipeline-bundle-choice-design.md`).
- Added a bullet under "Where new knowledge goes" so `CONTEXT.md`/`docs/adr/`
  (owned by mattpocock's `grill-with-docs`/`domain-modeling`) and
  `docs/project-context/` (owned by `ugt-handoff`) are read together but never
  merged.
- Existing projects on `ugt-nextjs-standard-superpowers` (or the pre-split
  `ugt-nextjs-standard`) see no behavior change — the superpowers branch of
  the routing row is identical to the old unconditional text.
- *(บันทึกย้อนหลัง — เพิ่มใน 4.56.0 เพื่อความครบของ audit trail)* tag
  `ugt-nextjs-platform--v4.55.0` มีอีก 2 commit ที่ตอนแรกไม่ได้บันทึกใน entry
  นี้: `assets/settings.json` เปลี่ยนเป็น placeholder `__BUNDLE_NAME__@ugt` +
  SKILL.md step 3 เพิ่มกติกา substitute ตาม bundle ที่ติดตั้ง (commit
  `ba2305f` — ชื่อ commit อ้าง "4.55.1" ผิดพลาด ไม่มี version นั้นจริง) และ
  CLAUDE-block.md แก้ minor wording 3 จุด (commit `a55c6b2`)

## 4.54.0 (2026-08-26)

**upload-setup: virus scan เป็นคำถาม interview (opt-out ได้แบบมีเงื่อนไข) +
troubleshooting `SCANNER_UNAVAILABLE` จาก field report**

- §3 Q5 ใหม่: ถามว่าเอา virus scan ไหม (default **เอา** ตามมติ 2026-08-09)
  พร้อมเงื่อนไข infra ที่ทำให้บางโปรเจคเอาไม่ได้จริง (clamav กิน RAM ~2 GB,
  boot แรกต้องโหลด signature DB ~1 GB จากเน็ต) — ตอบ "ไม่เอา" ต้องรับ 3 ข้อ:
  ตัดตาม marker `[SCAN]`, บันทึก `⚠ deviation` ใน architecture.md, เพิ่ม
  งานค้าง retrofit ใน board.md (ถอด scan = ติดหนี้ ไม่ใช่ปิดเรื่อง)
- marker `[SCAN]` (แบบเดียวกับ `[METHOD:]` ของ auth-setup) ใน asset ทุกจุด:
  `lib/virus-scan.ts` (ข้ามทั้งไฟล์), บล็อก scan ใน `app/api/files/route.ts`
  (scan-off → `scanStatus: 'unscanned'`), ด่านดาวน์โหลด `[id]/route.ts`
  (scan-off → `=== 'infected'` เพื่อให้แถวเก่า 'unscanned' ยังโหลดได้ตอน
  retrofit), env `CLAMAV_*`, service clamav + depends_on + clamav-db ใน
  compose snippet — คอลัมน์ `scanStatus` ในตารางคงไว้เสมอ (retrofit ไม่ต้อง
  migrate)
- `scripts/verify.mjs` รู้จักโหมด scan-off: ตรวจว่า opt-out **ครบชุดและตั้งใจ**
  (ไม่มี virus-scan.ts + 'unscanned' + ด่านดาวน์โหลดแก้แล้ว + มีบรรทัด
  deviation) — เข้าเงื่อนไขครึ่งเดียว = การติดตั้งพัง ไม่ใช่ opt-out
- §7 ใหม่ Troubleshooting `SCANNER_UNAVAILABLE` (field report 2026-08-26):
  สาเหตุจริงอยู่ใน log `virus scan unavailable <สาเหตุ>` ของ container แอป
  เสมอ · กับดัก "toast ≠ log" และ "clamav healthy ≠ แอปต่อถึง" (healthcheck
  รันในตัวเอง) · ตาราง 4 สาเหตุ: ENOTFOUND (network/ชื่อ service),
  ECONNREFUSED (DB ยังโหลด / host ไม่มี outbound internet → freshclam ล้ม
  เงียบถาวร), timeout, `INSTREAM size limit exceeded` (StreamMaxLength
  default 25 MB ชนกับ `UPLOAD_MAX_BYTES` ที่ขยับเกิน) + ท่า `docker exec …
  node -e` พิสูจน์เส้นทาง network เมื่อ image ไม่มี nc

## 4.53.0 (2026-08-26)

**auth-setup: return-to-page (`?from=`) — login แล้วกลับหน้าเดิม ไม่ตกหน้าแรก**

- ปิด gap ที่ 4.52.0 ทิ้งไว้: `SessionExpiredDialog` พาไป `/login` เฉย ๆ
  ผู้ใช้ login ใหม่แล้วตกหน้าแรก งานที่ค้างอยู่หายทั้งหน้า — ตอนนี้ทุกทางเข้า
  `/login` แนบ `?from=<path>` (basePath-relative เสมอ) แล้ว login ทุกวิธี
  พากลับ:
  - `proxy.ts`: redirect ฝั่ง server แนบ `?from=<pathname+search>` +
    forward header ใหม่ `x-from` ให้ protected layout ใช้ตอน
    `redirect('/login?reason=session_expired')` (server component มองไม่เห็น
    URL ตัวเอง — header นี้คือทางเดียว)
  - `session-expired-dialog.tsx`: แนบ `&from=` จาก `location.pathname+search`
    (ตัด basePath ก่อน)
  - `login-form.tsx`: prop ใหม่ `from` — SSO ส่งเป็น
    `callbackURL: `${basePath}${from}``, LDAP/local `router.push(from)`
    หลังสำเร็จ
- **กัน open redirect**: `sanitizeFrom()` ใน login-form รับเฉพาะ same-origin
  relative path — ต้องขึ้นต้น `/`, ห้าม `//` (protocol-relative) และ `/\`
  (browser normalize backslash) — ค่าอื่นทิ้งกลับ `'/'` เพราะ `?from=`
  มาจาก searchParams ที่ใครก็ forge ลิงก์ได้ (OWASP A01)
- SKILL.md §5.5: login page ส่ง `from` จาก searchParams + layout อ่าน `x-from`
- `references/auth-flows.md`: section ใหม่ "Return-to-page (`?from=`)
  convention" + snippet Server Component session check แนบ `from`

## 4.52.0 (2026-08-26)

**auth-setup: ตัวรับ event `session-expired` ที่ขาดหาย — `SessionExpiredDialog`**

- `assets/components/session-expired-dialog.tsx` ไฟล์ใหม่: `query-provider`
  (design kit) และ `lib/auth-client.ts` ยิง CustomEvent `session-expired`
  ตอนเจอ 401 กลางหน้ามานานแล้วแต่ไม่เคยมีตัวรับ — event เงียบหาย ผู้ใช้เห็น
  ทุกปุ่ม "พังเงียบ" จนกว่าจะ refresh เอง ตอนนี้เป็น `AlertDialog` ปิดไม่ได้
  (ไม่มีปุ่มยกเลิก — session ตายแล้ว "ยกเลิก" ไม่มีความหมาย) ปุ่มเดียว
  full-navigate ไป `/login?reason=session_expired` (ใช้ banner หน้า login
  ที่มีอยู่แล้ว + ล้าง client state/React Query cache ที่ stale ทั้งก้อน)
- SKILL.md: แถวติดตั้งใน §5.2 + mount ใน protected layout (§5.5 ข้อ 2)
- `lib/auth-client.ts`: comment ชี้ตัวรับจริง แทน "banner" ที่ไม่เคยถูกสร้าง
- design-setup `references/conventions.md` + `assets/DESIGN.template.md`:
  Dialog ladder เพิ่มแถว "system alert บังคับ action เดียว" — ข้อยกเว้น
  footer ไม่มีปุ่มยกเลิก บันทึกเป็นกติกา ไม่ปล่อยเป็น dialog นอกแบบ
- messages: namespace ใหม่ `auth.sessionExpiredDialog` (th/en)

## 4.51.0 (2026-08-25)

**Audit ปูพรม 7 มิติ 2026-08-25 — แก้ verified-wrong + ความขัดแย้งทั้งชุดฝั่ง
Next.js** ทุกข้อตรวจกับเอกสารทางการ/ซอร์สจริงของ package ก่อนแก้ (Better Auth
1.7.1 แตก tarball อ่านตรง, SonarJS rule metadata, Next.js 16 docs):

ของที่พังจริง/เงียบ (auth-setup):
- `assets/proxy.ts`: `export const proxyConfig` → **`export const config`**
  (Next อ่านชื่อนี้ชื่อเดียว — matcher เดิมเป็น dead code proxy รันทุก request)
  + เช็คเวอร์ชัน Next ก่อน copy: <16 ต้องใช้ชื่อ `middleware.ts` (เดิมโปรเจค
  Next 15 ได้ไฟล์ที่ไม่มี route protection แบบเงียบ)
- `assets/lib/auth.ts`: คีย์ `rateLimit.customRules` ตัด basePath —
  `'/api/auth/sign-in/email'` ไม่เคย match (library ตัด `/api/auth` ก่อนเทียบ)
  → `'/sign-in/email'` / `'/request-password-reset'` — brute-force protection
  กลับมาทำงานจริง
- `assets/lib/audit-actions.ts` **ไฟล์ใหม่**: ค่าคงที่ audit action ที่
  `references/audit-logging.md` บังคับแต่ไม่เคย ship — refactor call site
  ทุกตัวเลิกใช้ raw string, verify.mjs สแกนกันถอยหลัง
- ตัวอย่าง guard ใน `rbac.md`/`audit-logging.md` เลิกใช้
  `PERMISSIONS.USERS_DELETE` ที่ kit จงใจไม่ประกาศ (copy แล้ว
  `hasPermission(perms, undefined)` = 403 เงียบถาวร) → เขียนรอบ `ROLES_DELETE`
- `BETTER_AUTH_URL` optional → **required** (ไม่ตั้งใน production =
  `__Secure-` prefix mismatch = redirect loop ที่ skill นี้กันเอง)
- Keycloak redirect URI slash ใน `keycloak-client.md` ตรงกันทุกจุดแล้ว
  (`<BETTER_AUTH_URL>/__BASE_PATH__/...`) + โน้ตว่า backchannel logout แบบ
  POST เป็น legacy endpoint เก็บไว้โดยตั้งใจ

database-setup:
- เหตุผล generator เขียนใหม่ตามจริง: org คง `prisma-client-js` เพราะ asset
  import `@prisma/client` (ไม่ใช่ "prisma-client ไม่มี MSSQL adapter" ซึ่ง
  กลับด้านกับความจริง — ตัวใหม่คือ default ที่ Prisma แนะนำ ตัวเดิม deprecated)
- `migrations.md`: `--to-schema-datamodel` (ถูกถอดใน Prisma 7) → `--to-schema`
  · เพิ่ม §shadow database (สิทธิ์ CREATE DATABASE บน SQL Server องค์กร +
  `SHADOW_DATABASE_URL`) — gap ที่จะเจอทุกโปรเจคที่รัน `migrate dev` ครั้งแรก
- `naming-conventions.md`: ตัวอย่าง ✅ เลิกใช้ชื่อตารางชุดยกเว้น
  (`Users`/`RolePermissions` → `HolidayLists`/`Items`) + กฎตัด audit column
  ต้องบันทึก `⚠ deviation` ตาม contract

ความขัดแย้ง prose ที่แก้ให้ตรงฝั่งที่ enforce จริง:
- auth-setup: ข้อยกเว้น singular 5 → **8 ตาราง** ตรง verify.mjs ทั้งสองฝั่ง ·
  §3 Q7 mail↔auth เลิกวนลูป — ใช้ two-pass ตาม full-setup (auth → mail →
  กลับ §5.5) · ข้อยกเว้น audit columns + hard delete ของตาราง auth ประกาศ
  ชัด + สั่งบันทึก `⚠ deviation` ใน architecture.md · เหตุผล "Edge" ที่ตาย
  แล้ว (proxy รัน Node.js ตั้งแต่ Next 16) → เหตุผล latency จริง ·
  SKILL.md 506 → 465 บรรทัด (checklist ย้ายไป `references/verification.md`)
- pitfalls: `hardening.md` เลิกสอน catalog `.json` (ชนกับ gate `check-i18n.mjs`
  ที่บังคับ `.ts`) · `dates-timezones.md` §4 เขียนใหม่ตามมติ 2026-08-24 —
  ค.ศ. เสมอ ไม่มีเส้นทาง ±543 (เดิมสอน "display BE" พร้อม helper ที่ contract
  ประกาศว่าต้องไม่มีอยู่) · verify.mjs จับ ±543 ทุกที่ ไม่มี exempt
- clean-code: Sonar rule ID ผิด 3 จุดแก้ตาม SonarJS metadata จริง (S7764 ไม่จับ
  `typeof window` · `a ? a : b` = S6644 · S7718 ignore `e`/`err` โดย default)
  + verify.mjs เลิก false-positive `catch (e|err)` · กลไก NOSONAR อธิบายถูก
  (ติดที่บรรทัด ไม่ใช่ชนิด comment) + caveat ว่า NOSONAR ไม่รับ rule key
- cicd-setup: health payload `'ok'` → **`'healthy'`** ตรง contract + อีก 2
  stack · `sonar-project.properties` แก้ sources/tests ทับซ้อน (เสี่ยง
  "indexed twice") ให้ตรง convention co-located ของ test-lint-setup ·
  stage summary `format` → `format:check` · Jenkins custom image จบ
  `USER jenkins` ไม่ใช่ root · แก้ข้ออ้าง HEALTHCHECK env / `--network host`
- test-lint-setup: frontmatter ครบสี่ script · "three in parallel" → สอง ·
  กลไก globalIgnores สะสมไม่ใช่ทับ · kit-sync `ROOT_FILES` เพิ่ม
  `vitest.setup.ts` (เดิมมองไม่เห็นตลอดกาล) · design-setup `check-contrast.mjs`
  รองรับ `src/` layout (เดิม gate ปิดงานพังบน src/ โปรเจค) · `size="icon"`
  ตามมติ 2026-08-21 (ทุกที่ + aria-label) · smoke checklist ที่ซ้ำ §6
  ยุบเหลือ pointer (design-setup + full-setup)

## 4.50.0 (2026-08-25)

**`ugt-nextjs-auth-setup` SKILL.md restructure** (backlog §10 — the piece
deliberately left out of 4.48.1's fix release because it needed its own
version + a trigger-eval re-run, not a doc tweak): file was 632 lines vs
skill-creator's ~500 guideline, and most of the excess was §7's "Quick Rules
DO/DON'T" table restating facts already documented once, properly, in §2 or
in `references/{auth-flows,rbac,data-scope,directory-enrichment}.md` — files
§1 already tells the reader to consult before touching auth code.

Cross-checked all 39 rows against those five sources by reading each file in
full — 34 rows were near-verbatim duplicates (same API name, same code
snippet, same cookie mechanic, same RBAC/scope contrast already tabulated
elsewhere); 5 were genuinely unique to the table (admin-created-local-user
hashPassword pattern, `isSelf`/`!viewAll` pitfall, the two UI-kit rows) and
stayed. §7 shrinks from 39 rows to 5. Zero information loss — everything cut
is still documented, with more context, at its one real home.

**Second pass — found and fixed more, this time by relocating instead of
deleting** (asked "what else can shrink without losing content" after the §7
cut): §5.2's i18n-catalog-registration walkthrough (53 lines, self-contained,
duplicated nowhere) moved wholesale to a new `references/i18n-wiring.md` —
§5.2 keeps a short pointer + the "skipping this fails silently" warning.
The better-auth 1.7.0 migration history in §5.1's dependency comment moved
into `references/auth-flows.md`'s SSO login flow section, where the code it
explains actually lives. §3 Q5 (first-admin) was duplicating §5.5 step 5
almost sentence-for-sentence — trimmed to a pointer. §8's HSTS/security-header
checklist entries were restating explanations `proxy.ts` already carries as
code comments — trimmed to the check itself with a pointer to the asset.
§4's DataTable-downgrade paragraph tightened without dropping the decision
rule. File: 632 → 604 → **547 lines** (still above the ~500 guideline —
§5/§8's remaining bulk is setup steps and a hand-verification checklist,
not duplication, so further cuts there would be a different, riskier kind
of change).

**Third pass — reaching the guideline** (asked for an assessment of what
could genuinely be *cut*, found 4 real leftover duplications + relocatable
lookup content): §4 stated each admin table's DataTable mode in prose that
§5.2's asset-table rows already carry — cut, §5.2 is the home · §4's
enumeration of 8 file names calling `useTranslations()` compressed to the
principle · §5.5 step 2's `isAdminInitialized` caching rationale → pointer
to `rbac.md` · §2 item 4's 11-name audit-action catalog moved INTO
`references/audit-logging.md`'s action-naming section (which previously
listed only 4 of the mandated actions — the move made that file *more*
correct, not just shorter), §2 keeps the principle · §6's placeholder table
moved to a new `references/placeholders.md` (§6 heading kept as a pointer —
section numbers never shift, per the no-renumber rule) · historical
parentheticals, the §7 preamble, and three verbose passages tightened.
**Also fixed a real numbering bug found on the way: §5.5 had two steps
numbered "5"** — the sync step is now 6, and §5.6's "the sync in step 5"
reference updated to match. File: 632 → 547 → **506 lines**, at the ~500
guideline with zero content loss (references/ gained `i18n-wiring.md` and
`placeholders.md`; `audit-logging.md` gained the full mandated catalog).

**Trigger-eval re-validation** (required because this touches the file the
trigger baseline was built against, even though the frontmatter `description`
itself was not edited by any pass): 3 independent judges, same method as
the 2026-08-09 baseline (skill listing built from every SKILL.md frontmatter
in the marketplace + superpowers distractors, judges answer from that text
only). Result: primary accuracy 27/27 (100%) — unchanged. Full result
recorded in `evals/trigger-evals.json` under `revalidation_2026-08-25`
(covers all passes — the frontmatter never moved, so a re-run would test
nothing new).

## 4.49.3 (2026-08-25)

**Internal-CA TLS for SSO/LDAP — real production incident, not theoretical**
(`fetch failed` → `UNABLE_TO_VERIFY_LEAF_SIGNATURE` on login SSO in a deployed
project) exposed two gaps between `ugt-nextjs-auth-setup` and
`ugt-nextjs-cicd-setup` that neither skill's docs reconciled:

- `auth-setup`'s `env.example` ships `NODE_TLS_REJECT_UNAUTHORIZED=0` **on by
  default** for SSO/LDAP (closed-intranet assumption), but `cicd-setup`'s
  SKILL.md said this value must **never** reach the prod/dev Jenkins Secret
  File credential — correct rule, but nothing told anyone what to do
  instead, so the variable silently never reached the deployed container at
  all
- `docker-compose.yml`/`docker-compose.dev.yml` had no placeholder for it or
  for `NODE_EXTRA_CA_CERTS` — even someone who knew the fix had nowhere
  asset-provided to put it

Fixed: `docker-compose.yml`/`.dev.yml` now carry a `[METHOD: SSO or LDAP]`
commented placeholder for both variables in `environment:`, with a note that
this is an infra decision made directly in the compose file, not a secret ·
`admin-handoff.template.md` gets a new §4 "TLS ภายในองค์กร" — the admin picks
CA-cert-file (preferred) or closed-intranet confirmation and sends it back,
same pattern as the existing Keycloak/`APP_PORT` rows · cicd-setup SKILL.md's
DO/DON'T table row rewritten — the DON'T was never "don't use this in prod",
it was "don't put it in the Secret File" · `keycloak-client.md` and
`auth-flows.md`'s troubleshooting table cross-reference the new admin-handoff
section and name the exact error signature seen in production
(`UNABLE_TO_VERIFY_LEAF_SIGNATURE`) · auth-setup SKILL.md's interview step 4
tells the installer to keep this admin-handoff section even when the
Keycloak-client sub-step wasn't needed (LDAP-only projects still need the
TLS decision)

## 4.49.2 (2026-08-25)

**Fix เดี่ยว: check "mkdir -p ↔ bind" ของ cicd `verify.mjs` อ่าน compose แบบดิบ**
— บั๊กคู่แฝดของ jf/jfActive แต่ฝั่ง compose (ฝั่ง python/php ปิดไปแล้วใน 0.3.0
ด้วย `composeActive` แต่ nextjs ตกหล่น): template compose แจกตัวอย่าง `[VOLUME]`
เป็นบรรทัดคอมเมนต์ที่มีชื่อ `uploads` อยู่ — โปรเจคที่ไม่ใช้ volume (ลบบล็อก
[VOLUME] ใน Jenkinsfile ตามคำสั่ง แต่ปล่อยคอมเมนต์ตัวอย่างใน compose ไว้) จึง
**FAIL ปลอม**โดยอ้าง bind ที่ไม่เคยมีจริง · แก้ให้ตัดบรรทัด `#` ออกก่อน matchAll
(`composeActive` แบบเดียวกับ `jfActive`) · พิสูจน์ด้วย fixture สองฝั่ง:
คอมเมนต์ค้างอย่างเดียว → pass, bind จริงที่ Deploy stage ไม่เตรียม → ยัง FAIL

## 4.49.1 (2026-08-25)

**Fix release จากผล re-score หลัง 4.48.1** — แก้บั๊ก 2 ตัวที่ 4.48.1 พามาเอง,
ทำ src/ layout ให้จบทั้งชุด, ปิดช่อง vacuous ที่เหลือ · ทุกข้อพิสูจน์ด้วย
fixture ทั้งฝั่ง fail และฝั่ง pass ก่อน commit

- **upload sweep (บั๊กจาก 4.48.1)**: strip string literal ก่อนหา `\bFile\b`
  (`throw new Error('File not found')` เคย false-fail) · directive จับทั้ง
  `'use server'` และ `"use server"` (double-quote ของ Prettier default เคยรอด
  ทั้งที่รับไฟล์จริง) · ขยายไปกวาด colocated `app/**/actions.ts(x)` ด้วย
- **src/ layout จบทั้งชุด**: auth `verify.mjs` เปลี่ยน helper กลาง `p()` ให้
  probe `src/` อัตโนมัติ — ทุก check ได้พร้อมกัน (`AUTH_FILES`, cookie, proxy,
  password/directory/scope/approval/env) ไม่ใช่เฉพาะจุดที่ 4.48.1 แตะ ·
  `check-i18n.mjs` probe `src/messages/` + `src/i18n/messages.ts` (เดิม parity
  false-fail และ registration check วนกลับเป็น vacuous บนโปรเจกต์ src/ —
  ขัดกับ `hasIn` ที่ผู้เรียกเพิ่งได้) · design export check รู้จัก
  `src/lib/export.ts` (เดิม kit ของตัวเองโดนตีเป็น hand-rolled)
- **`resolveConverted` ตามหา admin page ที่ย้าย route group** — suffix match
  แบบเดียวกับ auth verify (auth SKILL §5.6 อนุญาต
  `app/(app)/(admin)/admin/users/page.tsx`) เดิมหน้า relocated หลุดด่าน
  no-Thai เงียบๆ เพราะเป็น optional file
- **mail verify**: check ใหม่ "Template admin UI complete" — page + manager +
  `mail-templates:manage` permission (เดิมเช็คแค่ `dev-mode:enable` หน้าแอดมิน
  403 ถาวรได้โดยไม่มีด่านจับ) · actor check ประกาศชัดว่า call ที่ส่ง identifier
  ตรวจไม่ได้ (ข้ามอย่างมีเหตุผล ไม่ผ่านเงียบ)
- **upload verify**: `components/file-upload.tsx` เข้า REQUIRED (เป็นเหตุผล
  ที่ catalog ถูกบังคับแต่ตัวเองไม่เคยถูกเช็ค) · `canReadAttachment` check
  เปลี่ยนเกณฑ์เป็น "มี return ที่ไม่ใช่ `return false`" (เดิมบังคับ `case '`
  literal ทำให้ if/else หรือ one-line boolean ที่ถูกต้อง false-fail)
- **auth verify**: cookie-prefix presence เช็คบน comment-stripped source
  (comment ที่เอ่ยถึง `cookiePrefix` เคยทำให้ check ผ่านทั้งที่โค้ดจริงถูกลบ)
- **เอกสารตรงโค้ด**: upload SKILL checklist เลิกสัญญา toast ฝั่ง download
  (route คืน `code` ให้ `<a href>` — key `FORBIDDEN_DOWNLOAD`/`NOT_FOUND`/
  `FILE_NOT_AVAILABLE` สงวนไว้สำหรับโปรเจกต์ที่ fetch เอง) ·
  `attachment-access.ts` docblock แก้ "denies everything except the uploader"
  → deny ทุกคนรวม uploader · `file-upload.tsx` docblock เลิก quote สตริงไทย
  ยุคก่อน i18n · login-form อ้าง §6 (เดิมชี้ §7 ผิด) · design SKILL เลิกอ้างว่า
  verify เช็ค placement ของ filter (เช็คแค่ bare `<Input>` แบบ warn) ·
  full-setup ปิดท้ายรายชื่อ module ครบ mail/upload + จับ `src/lib/storage.ts`

## 4.49.0 (2026-08-25)

**Harness ตกรุ่นต้องมองเห็นได้** — จากเคสจริงใน HRMS: CLAUDE.md block เป็น
v2.x (ไม่มี sizing section, ไม่มี precedence ของ model-mode, ชื่อ skill เก่า)
โดยไม่มีด่านไหนบอก เพราะ paste-into-file asset ไม่มีกลไก sync (คู่กับ
ugt-core 2.8.0 ฝั่ง `ugt-model-mode`)

- **`assets/CLAUDE-block.md` ประทับเวอร์ชันใน marker**:
  `<!-- ugt:start __HARNESS_VERSION__ …` — full-setup §4.1 สั่ง substitute
  เป็นเวอร์ชัน plugin ณ ตอน install
- **full-setup `verify.mjs` check ใหม่** "ugt block is not from an older
  harness release": marker ไม่มีเวอร์ชัน → warn ว่าเป็น block ก่อน 4.49.0
  ให้ re-apply · มีเวอร์ชันแต่ major.minor ตามหลัง plugin ที่ติดตั้ง → warn
  พร้อมทางแก้ (patch ต่างกันไม่เตือน — block ไม่ได้เปลี่ยนทุก patch)
- **`assets/state/model-mode.md`** ได้ 2 bullet เดียวกับ template ใหม่ของ
  `ugt-model-mode` 2.8.0 (precedence เหนือ skill + superpowers role mapping)

## 4.48.1 (2026-08-25)

**Fix release จาก re-score ตามเกณฑ์ skill-creator (สอง reviewer อ่านโค้ดจริง
ทุกไฟล์)** — ปิดช่อง verify ที่ผ่านโดยไม่เช็ค, ตัด dependency ข้ามสกิลที่ทำให้
โปรเจค compile ไม่ผ่าน, และรองรับ `src/` layout ให้ครบทั้งชุด · ทุกข้อพิสูจน์
ด้วย fixture ทั้งฝั่ง fail และฝั่ง pass ก่อน commit

- **auth-setup `verify.mjs`**: `PLACEHOLDERS` เพิ่ม `__LINKED_SERVER__` /
  `__HR_DB__` / `__HR_EMPLOYEE_VIEW__` / `__HR_AUTHORIZE_VIEW__` (ship อยู่ใน
  `lib/directory.ts` + `lib/approval-chain.ts` แต่ด่านไม่เคยสแกน — install ที่
  ลืมแทนค่าเคยผ่านเขียว) · scope-suspect scan normalize `src/` + เลิกจำกัดแค่
  route group (`app/admin/...` ที่รับ `empCode` โดยไม่เช็ค scope เคยรอดด่าน) ·
  first-admin candidates เพิ่ม `src/app/admin/setup/page.tsx` · เปลี่ยนชื่อ
  check cookie-prefix เป็น "env-driven (no hardcoded literal)" ให้ตรงกับที่
  เช็คจริง (ไม่ได้เทียบค่า derived ข้ามไฟล์)
- **design-setup `assets/lib/actions-locale.ts` ยืนเองได้แล้ว**: ตัด
  `import { auth } from '@/lib/auth'` + session guard ออก — action นี้แก้ได้แค่
  locale cookie ของ browser ตัวเอง ไม่ใช่ privileged action ตามมติ 2.6 และ
  dependency นี้ทำให้โปรเจค th+en ที่ไม่ติดตั้ง auth-setup compile ไม่ผ่านถาวร
  (ลำดับติดตั้งเอกสารเองก็ให้ design มาก่อน auth) · แก้ตาราง provenance ใน
  `references/conventions.md` ให้ตรง
- **design-setup `verify.mjs` รองรับ `src/` layout** (`hasIn`/`readIn`):
  globals.css, layout.tsx, kit files, `lib/format.ts`, `i18n/request.ts`,
  `messages/` — เดิม false-fail ทั้ง layout ที่ `check-i18n.mjs` เพิ่งรองรับใน
  4.47.5 (ขัดกันเองในสกิลเดียว) · next-intl หายเปลี่ยนจาก `warn` เป็น **fail**
  ให้ตรง severity ที่ SKILL.md ประกาศเอง ("แอปไม่ขึ้นทั้งแอป")
- **mail-setup + upload-setup `verify.mjs`**: `messages/*.{th,en}.ts` เข้า
  REQUIRED — เดิม install ที่ข้าม catalog ผ่าน verify ของสกิลตัวเองเขียวสนิท
  (จับได้เฉพาะเมื่อไปรัน check-i18n ของ design-setup ซึ่งเป็น manual step) ·
  upload's "Route Handler, not Server Action" เลิก hardcode 2 path — กวาด
  `lib/actions/**` + `src/lib/actions/**` หา `'use server'` + การใช้ `File`
  จริง (ไม่ใช่แค่ `formData` ซึ่ง form action ปกติก็ใช้)
- **`ui/chart-example.tsx` เข้าระบบ catalog แล้ว** (namespace ใหม่
  `kit.chartExample` 3 key ทั้ง th/en) — เป็นไฟล์ kit UI ไฟล์เดียวที่ด่าน
  no-Thai มองไม่เห็น · เพิ่มเข้า `OPTIONAL_CONVERTED_FILES` ของ
  `check-i18n.mjs`
- **เอกสารตรงกับโค้ด**: upload-setup SKILL.md เลิกอ้างว่า route handlers เรียก
  `useTranslations()` (มีแค่ widget ที่เรียก — handlers คืน `code` ตามมติ 2.6
  ซึ่งถูกแล้ว) · design-setup §6 ระบุชัดว่า `docs/design-preview.html` อยู่ใน
  platform repo ไม่ได้ copy เข้าโปรเจค · full-setup frontmatter กล่าวถึง
  mail/upload ในเส้นทาง routing · kit-sync §1 เพิ่ม `gitignore` ของ
  database-setup เข้ารายการ paste-into-file ที่อยู่นอกขอบเขต stamp
- **backlog §10 ใหม่**: auth-setup SKILL.md 628 บรรทัด (เกินเกณฑ์ ~500) —
  งาน restructure §7 แยกเป็นรุ่นของตัวเอง ไม่รวมใน fix release นี้

## 4.48.0 (2026-08-24)

**เฟส 3 (สุดท้าย) ของ i18n — mail-setup admin UI + upload-setup ทั้งสกิลอ่านจาก
catalog แล้ว** (spec: `docs/superpowers/specs/2026-08-24-org-kit-i18n-design.md`
§6.2, 52 ข้อความ — 36 mail-setup + 16 upload-setup) **ปิดสเปคทั้งฉบับ**

- **catalog ใหม่**: `messages/mail.th.ts`/`mail.en.ts` (namespace `errors` ·
  `templates` · `page` · `manager`) และ `messages/upload.th.ts`/`upload.en.ts`
  (namespace `errors` · `fileUpload`)
- **error-code contract ขยายไปอีกสองสกิล** (มติ 2.6): `admin-mail-templates.ts`
  เลิกคืน `{ error: 'ข้อความไทย' }` **และ** เลิกคืนอังกฤษดิบที่ฝังไว้เดิม
  (`'Unauthorized'`/`'Forbidden'`/`'Unknown template'` — ข้อความอังกฤษที่
  check-i18n.mjs สแกนไม่เห็นเพราะสแกนแต่อักษรไทย พบด้วยการอ่านโค้ด ไม่ใช่ด่าน)
  · ทั้งสอง route handler ของ upload-setup (`app/api/files/route.ts`,
  `app/api/files/[id]/route.ts`) เดิมมี `{ code, message }` อยู่แล้ว —
  ตัด `message` (ไทย) ออก เหลือ `code` ให้ client แปล (`FILE_TOO_LARGE` ส่ง
  `maxMb` แทนข้อความสำเร็จรูป)
- **`lib/types/mail-templates.ts`**: `MailTemplateDefinition.menu/label/
  description` (10 ข้อความ = UI chrome ของหน้าแอดมิน) กลายเป็น
  `menuKey/labelKey/descriptionKey` แปลที่ Server Component
  `page.tsx` (`getTranslations('mail.templates')`) — **เนื้ออีเมล 32 ข้อความ
  ที่เหลือในไฟล์เดียวกัน (GREETING, EMAIL_FOOTER, heading, previewSample,
  DEFAULT_MAIL_TEMPLATES) ไม่แตะ** (มติ 2.3, รอ locale column บน `user`) —
  ไฟล์นี้จึงไม่อยู่ใน `check-i18n.mjs`'s `OPTIONAL_CONVERTED_FILES` โดยเจตนา
  (จะมี Thai เหลืออยู่ถาวรจนกว่าจะทำ mission 2.3)
- **`check-i18n.mjs`**: `OPTIONAL_CONVERTED_FILES` +6 ไฟล์ (3 mail-setup, 3
  upload-setup) — พิสูจน์ด้วย fixture จริง: inject ไทยกลับเข้า
  `file-upload.tsx` แล้วเห็นด่านแดงทันที, ไทยในคอมเมนต์ยังผ่านตามปกติ
- **`SKILL.md` §i18n wiring**: ทั้ง `ugt-nextjs-mail-setup` และ
  `ugt-nextjs-upload-setup` ได้ย่อหน้าเดียวกับที่ `ugt-nextjs-auth-setup`
  §5.2 มี — copy catalog + ลงทะเบียนใน `i18n/messages.ts` ก่อน render
- **ปิดสเปค `2026-08-24-org-kit-i18n-design.md` ทั้งฉบับ**: เฟส 0-3 ครบ
  256/256 ข้อความในขอบเขต (289 - 33 เนื้ออีเมลนอกขอบเขต) — เนื้ออีเมล,
  ปฏิทิน พ.ศ., CLI/test titles, และคอมเมนต์ 845 บรรทัด ยังอยู่นอกขอบเขตตาม
  §8 เดิม

## 4.47.5 (2026-08-24)

**ปิดสองข้อจาก `docs/backlog.md` §7 — เจอจากการเทียบกับ HRMS** ทั้งสองข้อ
เล็กและเป็นอิสระต่อกัน:

- **`next-intl` pin เป็น `^4`** — เดิมใส่เป็น dependency ลอยไม่มี version
  constraint ทั้งที่คิตทั้งชุดเรียก `getRequestConfig`, `NextIntlClientProvider`,
  `useTranslations`, `getTranslations`, `createNextIntlPlugin` ตรง ๆ —
  breaking change ของ upstream แบบเงียบ ๆ กระทบทุกโปรเจคที่ติดตั้งใหม่ ตัวอย่าง
  จริงในรุ่นเดียวกันคือ `better-auth` เอา export ออกใน MINOR bump (ดู 4.47.2)
  — SKILL.md เองก็ประกาศหลักไว้แล้วว่า "pin majors, the kit is
  version-coupled" สำหรับ dep อื่น next-intl แค่ยังไม่เคยได้ pin — เช็ค npm
  registry แล้ว latest คือ 4.x (ตรงกับที่ HRMS ใช้จริง `^4.8.3`) จึง pin `^4`
  ทั้งใน `npm i` ของ Step 4 และ dependency note ของ Step 6 ให้ตรงกัน
- **`resolveConverted()` ใน `check-i18n.mjs` probe `src/` แล้ว** — เดิมลอง
  แค่ `<ROOT>/<rel>` กับ `<ROOT>/components/<rel>` โปรเจคที่ใช้ Next.js
  scaffold แบบ `src/` (บาง version default ให้) จะได้ FALSE FAILURE บนด่าน
  "converted files carry no Thai outside comments" — ไฟล์ติดตั้งถูกแล้วแต่ด่าน
  หาไม่เจอเพราะลึกไปอีกชั้น เพิ่ม `<ROOT>/src/<rel>` และ
  `<ROOT>/src/components/<rel>` เข้า candidate list เดียวกัน · พิสูจน์ด้วย
  fixture 4 เคส (src+clean ผ่าน, flat+clean ผ่านเหมือนเดิม, required file
  หายไปจริง FAIL ชี้ชื่อไฟล์, src+Thai ย้อนกลับเข้าไฟล์ FAIL ชี้ชื่อไฟล์)
  ไม่ใช่แค่อ่านโค้ด — กันไม่ให้ซ้ำรอยด่านนี้เคยพลาดมาสองรอบ (parity ผ่านบน
  catalog ว่างเปล่า, registration match decoy comment)

## 4.47.4 (2026-08-24)

**`ugt-nextjs-database-setup` fixes for the 3 defects the 4.47.2 eval surfaced
against it (`docs/backlog.md` ข้อ 9) — verified against a real scaffold, not
reasoned about:**

- **`prisma.config.ts` vs the pinned Prisma major** — the config file and
  schema skeleton were already written for Prisma 7's driver-adapter model
  (`url` only in `prisma.config.ts`), but `SKILL.md`'s install step never
  pinned a version, so an unpinned `npm install prisma` could resolve to 6.x
  and throw `P1012` on `prisma generate`, blocking `next build` behind it.
  Pinned `prisma@7.9.1` / `@prisma/client@7.9.1` / `@prisma/adapter-mssql@7.9.1`
  in the install step — confirmed `npx prisma generate` and `npx prisma
  validate` both pass against the skill's own unmodified assets at that
  version.
- **No Tailwind on the documented database → design → auth path** —
  `ugt-nextjs-design-setup`'s existing-project `shadcn@latest init` requires
  Tailwind already configured and does not install it; nothing named whose
  job that was. `ugt-nextjs-design-setup`'s `SKILL.md` now checks for
  Tailwind before that init branch and installs it
  (`tailwindcss` + `@tailwindcss/postcss` + `postcss.config.mjs`) when
  missing.
- **No `.gitignore` shipped** — left `.env.local` uncommitted only by luck,
  and failed `ugt-nextjs-auth-setup`'s "`.env.local` not committed" check on
  every fresh install. Added `assets/gitignore` (Next.js standard +
  `.env`/`.env.local`/`.env*.local` excluded, `.env.example` kept) copied to
  `.gitignore` in Setup Step 2.

## 4.47.3 (2026-08-24)

**ปิดข้อวิจัยที่ค้างจาก 4.47.2 — migrate จริง ไม่ใช่ค้าง pin**

ตรวจ better-auth 1.7.x จริง (npm pack tarball ของ `1.6.14`/`1.6.11`/`1.6.13`/
`1.7.0`/`1.7.1` + อ่าน source ที่ compile จริงใน `dist/plugins/generic-oauth/`,
ไม่ใช่แค่ changelog) แล้วยืนยันว่าการถอด `genericOAuthClient` เป็นการรีดีไซน์
ตั้งใจ ไม่ใช่ regression: generic OAuth (ปุ่ม SSO/Keycloak) ย้ายไปเป็น social
provider ระดับ core ตั้งแต่ 1.7.0 — `authClient.signIn.social({ provider:
'keycloak' })` แทน `signIn.oauth2({ providerId })` ที่ถูกลบ ไม่ต้องมี client
plugin เลย และ callback route ย้ายจาก `/api/auth/oauth2/callback/:id` เป็น
`/api/auth/callback/:id`. ฝั่ง server `genericOAuth`/`keycloak()` จาก
`better-auth/plugins` ยังอยู่เหมือนเดิม (ยืนยันด้วยการอ่าน `plugins/index.d.mts`
จริง) — เปลี่ยนแค่ `redirectURI` กับคอมเมนต์ `pkce` (default เป็น `true` แล้ว
ตั้งแต่ 1.7 แต่ยังใส่ explicit ไว้เพื่อจับคู่กับ Keycloak client config)

- `lib/auth-client.ts` — ลบ `import { genericOAuthClient }` และ
  `plugins: [genericOAuthClient()]` ทิ้งทั้งคู่ (ไม่มี client plugin ให้ใส่แทน)
- `lib/auth.ts` — `redirectURI` เปลี่ยน path เป็น `/api/auth/callback/keycloak`
- `components/login-form.tsx` — `SsoSection` เปลี่ยนเป็น
  `authClient.signIn.social({ provider: 'keycloak', callbackURL })`
- `references/auth-flows.md` และ `references/keycloak-client.md` — ปรับ flow
  description + Keycloak client's Valid Redirect URI ให้ตรง path ใหม่
- `SKILL.md` §5.1 — เปลี่ยน pin จาก `better-auth@1.6.14` (stopgap ฉุกเฉินของ
  4.47.2) เป็น `better-auth@^1.7.1` พร้อมคอมเมนต์อธิบายเหตุผลใหม่
- **พิสูจน์ด้วยการ typecheck จริง** ไม่ใช่แค่เปลี่ยน import แล้วเดา: สร้าง
  scratch project ติดตั้ง `better-auth@1.7.1` จริง คัดลอกโค้ด SSO block ของ
  `lib/auth.ts`/`lib/auth-client.ts` มา `tsc --strict` ผ่านสะอาด และยืนยันแยก
  ต่างหากด้วย `@ts-expect-error` ว่า `signIn.oauth2` หายไปจริงจาก type ของ
  1.7.1 (ไม่ใช่แค่เอกสารบอก)
- `docs/backlog.md` ข้อ 9 บรรทัด "ยังเปิด — ต้อง research จริง" → ปิดแล้ว
  ชี้มาที่รุ่นนี้

## 4.47.2 (2026-08-24)

**พบด้วยการรัน eval จริง ไม่ใช่อ่านโค้ด** — รัน `ugt-nextjs-auth-setup`'s
eval 1 (`sso-plus-ldap-drop-local`) ผ่าน subagent จริงบน scaffold ที่จำลอง
output ของ `ugt-nextjs-database-setup` เจอ 3 บั๊กที่**มีมาก่อนเฟส i18n** และ
ไม่เคยถูกจับได้เพราะไม่เคยมีใครรัน install เต็มแล้วเช็คผลจริง

- **`verify.mjs`'s "[METHOD: …] markers removed" ให้ FAIL ทุกการติดตั้งที่เก็บ
  มากกว่า 1 login method** (เช่น SSO+LDAP ที่ทดสอบ) — เช็คเดิมนับ marker ดิบ
  ทุกตัวโดยไม่แยกว่าเป็น marker ของ method ที่**เก็บไว้** (ซึ่ง SKILL.md §5.2
  บอกเองว่าเป็น section header ที่ถูกต้อง ไม่ใช่ของค้าง) กับ method ที่**ถูก
  ปฏิเสธ** (ของค้างจริง) — แก้ให้ตรวจ evidence จริงในไฟล์ (`lib/ldap.ts` มีไหม,
  `localLoginAction` มีไหม, `keycloak(` มีไหม) แล้ว flag เฉพาะ marker ของ
  method ที่ไม่มี evidence ว่าถูกเลือก
- **SKILL.md §6 เขียนผิดว่า placeholder checker "อ่านเฉพาะ .ts/.tsx/.prisma"**
  — `verify.mjs` สแกน `.env.local`/`.env.example`/`.env` ด้วยจริง พิสูจน์ด้วย
  การใส่ `__KEYCLOAK_HOST__` กลับเข้า `.env.example` แล้วเห็น verify FAIL ทันที
- **`better-auth` ไม่เคย pin version ที่ §5.1 — พังปุ่ม SSO ทันทีตั้งแต่วันนี้
  สำหรับการติดตั้งใหม่ทุกครั้ง** — bisect npm package จริงยืนยันแล้วว่า
  `genericOAuthClient` ที่ `lib/auth-client.ts` import เพื่อผูก
  `authClient.signIn.oauth2(...)` มีอยู่ถึง `better-auth@1.6.14` แล้วหายไปใน
  `1.7.0` — **ไม่ใช่ major bump ด้วยซ้ำ** unpinned `npm i better-auth` ที่ทำมา
  ตลอดได้ 1.7.x ทันที · แก้แบบ stopgap: pin `1.6.14` — 1.7.x's ตัวแทนจริง
  (ถ้ามี) ยังไม่ได้ research ดู `docs/backlog.md` ข้อ 9

**คงค้างจาก eval เดียวกัน แต่ไม่ใช่ของ auth-setup**: `prisma.config.ts` ของ
`ugt-nextjs-database-setup` ขัดกับ `prisma: "^6.0.0"` ที่ pin ไว้เอง
(`P1012`, บล็อก `prisma generate` และทุกอย่างต่อจากนั้น) และ scaffold ของ
skill นั้นไม่มี Tailwind/`.gitignore` เลย — ส่งต่อให้เจ้าของ skill ดู บันทึกไว้ที่
`docs/backlog.md` ข้อ 9 เช่นกัน

## 4.47.1 (2026-08-24)

**ปิดช่องที่ทำให้ catalog ถูก copy แล้วไม่ถูกใช้ — เงียบ ๆ** (พบตอน review
เฟส 2 ด้วย fixture ไม่ใช่การอ่านโค้ด)

- **ด่านใหม่ใน `check-i18n.mjs`: `every catalog in messages/ is registered in
  i18n/messages.ts`** — เดิมโปรเจคที่ copy `messages/auth.{th,en}.ts` ครบแต่
  ลืมแก้ `i18n/messages.ts` ได้ `2 passed · 0 failed` exit 0 ทั้ง
  `check-i18n.mjs` และ `verify.mjs` (ตัวหลังเช็คว่า `messages/` **มีไฟล์**
  ไม่ได้เช็คว่า **ถูก wire**) แต่ตอน render ทุกหน้าโชว์ `auth.login.submit`
  ดิบ เพราะ `i18n/request.ts` ไม่ตั้ง `getMessageFallback` → next-intl ใช้ค่า
  default ที่ **คืน key path** ไม่ throw · เป็น failure class เดียวกับ 4.46.0
  (ลงทะเบียน plugin ไม่ครบ = รุ่นเป็นโมฆะ) แค่ลึกลงไปอีกชั้น — comment ใน
  `verify.mjs` เขียนบทเรียนนั้นไว้เองว่า "Four pieces, all load-bearing" แต่
  ชิ้นที่ห้านี้ไม่มีใครนับ
  - ด่านอ่าน **เฉพาะ object literal ของ `messages`** ไม่ใช่ทั้งไฟล์ — header
    comment ที่ ship มาเอ่ยชื่อ `auth, mail, upload` เป็นตัวอย่างอยู่แล้ว
    grep ทั้งไฟล์จะรายงานว่าลงทะเบียนครบทุก namespace แล้วผ่านบนต้นไม้ที่
    ด่านนี้มีไว้จับพอดี
  - `messages/app.*.ts` (namespace ของโปรเจคเอง) ได้รับการยกเว้น ไม่บังคับลงทะเบียน
  - **ครอบเฟส 3 (mail + upload) ให้ล่วงหน้า** เพราะใช้ pattern registration เดียวกัน
  - ⚠️ โปรเจคที่ติดตั้ง 4.46.x/4.47.0 ไว้แล้วและไม่เคยลงทะเบียน จะเห็น
    `verify.mjs` แดงขึ้นมาหลังอัปเดต — นั่นคือด่านทำงานถูก ไม่ใช่ regression
- **`SKILL.md` §5.2 เขียนพฤติกรรมความพังใหม่ให้ตรงความจริง** — เดิมบอกว่า
  `t()` *"throws at render time"* ซึ่งทำให้ขั้นตอนนี้อ่านเหมือนมีอะไรบังคับอยู่
  ของจริงคือ render key path ออกจอเงียบ ๆ error อยู่แค่ใน server console
- **`login.adUsernameLabel`** — ป้าย `Username (AD)` ใน `login-form.tsx` เป็น
  อังกฤษฮาร์ดโค้ดมาตลอด นั่งติดกับ `{t('passwordLabel')}` ที่แปลแล้ว โหมดไทย
  จึงได้ฟอร์มครึ่งอังกฤษครึ่งไทย · ไม่ใช่ regression ของเฟส 2 แต่เผยข้อจำกัด
  เชิงโครงสร้าง: `check-i18n.mjs` สแกน**อักษรไทย** สตริงที่เป็นอังกฤษอยู่แล้ว
  จึงมองไม่เห็นโดยธรรมชาติ — และ inventory ของเฟสนี้ก็นับจากอักษรไทย ทำให้
  หลุดทั้ง inventory → แผน → ด่าน · สแกนสองวิธีแล้วเจอตัวนี้ตัวเดียว
- CHANGELOG 4.47.0 นับไฟล์ที่แปลงเป็น "19" ทั้งที่รายการจริงคือ 21 — แก้แล้ว

## 4.47.0 (2026-08-24)

**เฟส 2 ของ i18n — auth-setup ทั้งสกิลอ่านจาก catalog แล้ว** (spec:
`docs/superpowers/specs/2026-08-24-org-kit-i18n-design.md` §6.2, 166 ข้อความ)

- **catalog ใหม่**: `assets/messages/auth.th.ts` / `auth.en.ts` — namespace
  `errors` (34 error code ใช้ร่วมกันทั้งสกิล) บวก `adminSetup` ·
  `passwordPolicy` · `changePassword` · `resetPassword` · `forgotPassword` ·
  `login` · `rolesManager` · `roleForm` · `adminUserActions` ·
  `auditLogsTable` · `usersTable` · `navUser` · `adminNav` ·
  `userRoleSelect` · `adminUsersPage` · `adminAuditLogsPage`
- **error-code contract**: ทุก Server Action ในสกิล (`lib/actions/auth.ts` ·
  `admin-setup.ts` · `admin-users.ts` · `admin-roles.ts` · `password.ts`)
  ตอนนี้ return `{ code: 'SOME_CODE' }` แทน `{ error: '<ข้อความไทย/อังกฤษ>' }`
  — ฝั่ง client แปล code เป็นข้อความตอน render ด้วย `useTranslations('auth.errors')`
  (หรือ `useFieldErrorText()` ตัวใหม่ใน `lib/use-field-error.ts` สำหรับ field
  error ของ react-hook-form)
- **ปิดกับดัก `admin-user-actions.tsx:82`**: โค้ดเดิมเดา field ที่ error ด้วย
  `/อีเมล|email/i.test(result.error)` — พังทันทีที่ข้อความเปลี่ยนภาษาหรือคำ
  เปลี่ยน เพราะ regex ผูกกับข้อความที่แปลแล้ว ไม่ใช่ข้อมูลจริง ตอนนี้
  `createLocalUserAction` return `field` มาจาก zod issue's `path` ตรง ๆ
  ฝั่ง client เทียบ `result.field === 'email'` แทนการเดาจากข้อความ
- **21 ไฟล์แปลงเป็น catalog ครบ** — `components/login-form.tsx` ·
  `roles-manager.tsx` · `admin-user-actions.tsx` · `audit-logs-table.tsx` ·
  `forgot-password-dialog.tsx` · `change-password-dialog.tsx` ·
  `reset-password-form.tsx` · `role-form.tsx` · `users-table.tsx` ·
  `admin-setup-form.tsx` · `nav-user.tsx` · `admin-nav.tsx` ·
  `user-role-select.tsx` · `lib/password-policy.ts` ·
  `lib/actions/{auth,admin-setup,admin-users,admin-roles,password}.ts` ·
  `app/(admin)/admin/{users,audit-logs}/page.tsx`
- **`check-i18n.mjs`'s `OPTIONAL_CONVERTED_FILES`** เพิ่มทั้ง 21 ไฟล์ข้างบน —
  optional เพราะ th+en โปรเจคอาจไม่ได้ติดตั้ง auth-setup เลยก็ได้ (ต่างจาก
  `ui/data-table.tsx` ของ design-setup ที่ติดมาทุกโปรเจค) พิสูจน์ด้วย fixture
  ที่ copy `assets/` ทั้งต้นไม้ไปรันจริง: `26/26 converted file(s) present and
  clean` แล้วลองใส่อักษรไทยกลับเข้าไปไฟล์เดียวก็จับได้ทันที ระบุชื่อไฟล์และ
  จำนวนบรรทัด
- **`SKILL.md` §5.2** เพิ่มขั้นตอน copy `auth.th.ts`/`auth.en.ts` เข้า
  `messages/` แล้วลงทะเบียนใน `i18n/messages.ts` ของโปรเจค (import +
  `AuthCatalog` type + เพิ่ม key `auth` ในอ็อบเจ็กต์ `messages`) — ขั้นตอนนี้
  เดิมไม่มีที่ไหนพูดถึงเลย ทั้งที่ทุกไฟล์ที่แปลงแล้วเรียก `useTranslations()`
  ตรง ๆ ไม่มี fallback เป็นไทย ข้ามขั้นตอนนี้ = หน้าจอ error/admin/password
  ทุกหน้าจะ throw ตอน render · §8 เพิ่มบรรทัดตรวจ `check-i18n.mjs` สำหรับ
  th+en

**ยังไม่ครบ** — เฟส 3: mail admin UI (36) + upload-setup (16) รวม 52 ข้อความ
ดู spec §6.2

## 4.46.1 (2026-08-24)

**สามข้อที่เจอตอนเทียบกับ HRMS ซึ่งใช้ i18n เต็ม (1,819 key × 2 locale จริงใน
production) เป็นเคสอ้างอิง**

- **`check-i18n.mjs` ผ่านทั้งที่ catalog ว่างเปล่า** — ด่าน parity match แค่
  ไฟล์รูปแบบ `<namespace>.(th|en).ts`; โปรเจคที่มี `messages/` แต่เป็นไฟล์คนละ
  รูปแบบ (เช่น `th.json`/`en.json` แบบที่ HRMS เคยใช้ก่อนย้ายมาที่คิต) ทำให้ลูป
  ไม่เจอไฟล์ไหนเลยแล้ว "ผ่านเพราะไม่มีอะไรให้เทียบ" — พิสูจน์ด้วย fixture ที่
  `th.json` มี key, `en.json` ว่าง ก็ยังขึ้น "2 passed · 0 failed" ตอนนี้ตรวจ
  แล้ว: `messages/` มีไฟล์แต่ไม่ match รูปแบบที่คิตต้องการ = FAIL พร้อมบอกชื่อ
  ไฟล์ที่เจอ
- **`.gitattributes`** เพิ่มที่ root ของ repo นี้ (`* text=auto eol=lf`) — HRMS
  มีอยู่แล้วและตรงกับปัญหาที่เจอตอนทำ i18n เฟส 0+1: worktree ที่ checkout เป็น
  CRLF ล้วนทำ `stamp-kit-assets.mjs` พังทั้ง 91 ไฟล์เพราะ hash คำนวณจาก byte
  ของไฟล์ ไม่ได้ ship เป็น asset ให้โปรเจคลูกในรอบนี้ — renormalize ทั้งต้นไม้
  ของโปรเจคที่มีอยู่แล้วเป็นการตัดสินใจแยกที่เสี่ยงกว่า (`docs/backlog.md` §7)
- **คำถามข้อ 7 (พ.ศ./ค.ศ.) ตัดออกจาก interview** — ให้ตัวเลือก "พ.ศ. (ต้องมี
  เหตุผลธุรกิจ → มติ)" ทั้งที่ `lib/format.ts` บังคับ `-u-ca-gregory` ที่ตัว
  formatter เดียวไม่มีทางเลือกเลย มติแบบนั้นจึงเป็นมติที่โค้ดทำตามไม่ได้ — ขัด
  กับ "date/number formats" ที่ประกาศเป็น iron rule (ไม่ถาม) อยู่แล้วในหัวข้อ
  เดียวกัน `DESIGN.template.md` เขียน "ค.ศ. เสมอ" ตรง ๆ แทน `__ERA__`
  placeholder ที่ไม่ต้องมีคำตอบให้แทนแล้ว

**คงค้างจากการเทียบ HRMS** (`docs/backlog.md` §7): pin `next-intl` เป็น major
เดียว (HRMS ใช้ `^4.8.3` ลอยเหมือนกัน) · `resolveConverted` ใน `check-i18n.mjs`
ไม่ probe layout `src/components/`

## 4.46.0 (2026-08-24)

**เฟส 0+1 ของ i18n — ปุ่มสลับภาษาเปลี่ยนภาษาได้จริงแล้ว** (spec:
`docs/superpowers/specs/2026-08-24-org-kit-i18n-design.md`)

เดิมโปรเจคที่ตอบ `ภาษา = th+en` ได้ `next-intl`, ปุ่มสลับภาษา และ Server Action
เขียนคุกกี้ — แต่ไม่มี catalog, ไม่มี `i18n/request.ts`, ไม่มี provider และไม่มี
ไฟล์ไหนในคิตเรียก `useTranslations` เลย กดสลับแล้วคุกกี้เปลี่ยน จอเหมือนเดิมทุก
ตัวอักษร (ตัวปุ่มเองก็ throw ตอน render เพราะไม่มี provider ให้ `t()` อ่าน)

- `i18n/request.ts` + `i18n/messages.ts` + `messages/kit.{th,en}.ts` — catalog
  เป็น `.ts` **ไม่ใช่ `.json`** เพราะ `check-kit-freshness.mjs` และ
  `stamp-kit-assets.mjs` กรอง `/\.tsx?$/` ทั้งคู่ ไฟล์ json จะล่องหนจาก kit-sync
  คือตกรุ่นเงียบ ซึ่งเป็นความล้มเหลวแบบเดียวกับที่ kit-sync มีไว้กัน
- `next-intl` กลายเป็น dependency ของ **ทุกโปรเจค** ไม่ใช่เฉพาะ th+en — แจกไฟล์
  สองเวอร์ชันหรือ codemod ตอนติดตั้งจะตัดทุกโปรเจคขาดจาก kit-sync ถาวร
  โปรเจคไทยล้วนได้ catalog ภาษาเดียวและไม่ต้องแปลอะไร
- **5 คอมโพเนนต์อ่านจาก catalog แล้ว รวม 33 key**: `ui/data-table.tsx` (24) ·
  `ui/export-menu.tsx` (3) · `ui/confirm-action-dialog.tsx` (2) ·
  `ui/date-picker.tsx` (2) · `ui/tiptap-editor.tsx` (2) · คอมโพเนนต์ที่รับ label
  เป็น prop อยู่แล้วไม่ต้องแตะ — คิตส่วนใหญ่ออกแบบมาแบบนั้นตั้งแต่ต้น (18 จาก 26
  ไฟล์ที่มีอักษรไทยเป็นคอมเมนต์ล้วน) · ข้อความที่มีตัวแปรใช้ `{name}` ของ next-intl
  ไม่ใช่ `${name}` ของ JS · ช่วงแถวคงรูป ternary ไว้ ไม่แปลงเป็น ICU plural เพราะ
  ตัวเลขผ่าน `formatNumber` มาเป็น string แล้ว
- `scripts/check-i18n.mjs` — ด่านสองข้อ: key `th`/`en` ตรงกัน และไฟล์ที่แปลงแล้ว
  ห้ามมีสตริงไทยนอกคอมเมนต์ (ตัวแยกคอมเมนต์เดินทีละอักขระ ไม่ใช่ตัดที่ `//`
  ตัวแรก เพราะ backtick คร่อมหลายบรรทัดและ `//` โผล่ใน URL)
- **ผู้ติดตั้งต้องลงทะเบียน plugin ของ next-intl ใน `next.config.ts` ด้วย**
  (`createNextIntlPlugin('./i18n/request.ts')` + `export default withNextIntl(nextConfig)`
  — SKILL §Step 3) ไม่มีบรรทัดนี้ `i18n/request.ts` ไม่เคยถูกโหลด และ `t()` ทุกตัว
  โยนตอน render คือแอปไม่ขึ้น · `verify.mjs` fail ถ้าไม่มี
- `kit-sync/scripts/check-kit-freshness.mjs` เดิน `i18n/` กับ `messages/` ด้วยแล้ว
  — สอง dir นี้อยู่ที่ root โปรเจค ไม่อยู่ในรายการที่สแกน ทั้งที่เหตุผลที่ catalog
  เป็น `.ts` คือให้ kit-sync เห็น

**ยังไม่ครบทุกหน้า** — auth-setup (166 ข้อความ), mail admin UI (36) และ
upload-setup (16) เป็นเฟส 2-3 ดู spec §6.2

## 4.45.0 (2026-08-24)

สามข้อที่ทำให้ **ผลลัพธ์ต่างกันระหว่างโปรเจค** ทั้งที่ติดตั้งจาก plugin ตัวเดียวกัน
— มาจาก pilot ฝั่ง PHP (`ugt-mscpl-ana`) แต่สองข้อแรกเป็นบั๊กเดียวกันเป๊ะใน nextjs ด้วย
จึงแก้พร้อมกันทั้ง 3 stack (php/python 0.5.0)

**`[VOLUME]` guard เช็คแค่ dir ระดับโปรเจค — volume ที่เพิ่มทีหลังไม่มีวันถูกสร้าง.**
บล็อกเดิมห่อทุกอย่างไว้ใน `if [ ! -d /srv/appdata/<project> ]` ซึ่งกลายเป็น
no-op ถาวรทันทีที่ deploy แรกสร้างโฟลเดอร์นั้นขึ้นมา · โปรเจคที่เพิ่ม volume
ในรุ่นถัดไปจึงได้ subdir ที่ dockerd สร้างเองเป็น `root:root` ตอน `up -d` แล้ว
user `nextjs` เขียนไม่ได้ — **ทั้งที่ container ขึ้น healthy ปกติ** อาการโผล่
ตอนแอปเขียนไฟล์จริงเท่านั้น · เปลี่ยนเป็นวนเช็คทีละ subdir
(`for p in …; do [ ! -d "$p" ] && mkdir + chown; done`) ซึ่งสร้าง volume ที่เพิ่ม
ทีหลังให้ และยังข้ามตัวที่มีอยู่แล้วโดยไม่ `chown -R` ซ้ำทุก deploy เหมือนเดิม

> `verify.mjs` ต้องแก้คู่กัน: check เดิมอ่านชื่อ volume จากบรรทัด `mkdir -p`
> ตรง ๆ ซึ่งพอเป็นลูปแล้วเหลือแค่ `"$p"` — ไม่แก้พร้อมกันจะ **false-fail ทุก
> โปรเจคที่ตั้ง volume ถูกต้อง** · ตอนนี้สแกนทั้ง Jenkinsfile ที่ตัดคอมเมนต์แล้ว
> จึงทนต่อรูปแบบคำสั่งด้วย ไม่ผูกกับ `mkdir`

**`docker compose` (v2) เป็นค่าตั้งต้นแทน `docker-compose` (v1).** v1 เป็น
Python standalone ที่ EOL ตั้งแต่กลางปี 2023 และไม่มีใน Docker Engine
ปัจจุบัน — template จึงบังคับให้ทุกโปรเจคแก้บรรทัดเดียวกันซ้ำ ๆ หรือ Deploy
stage ตาย · แถม `SKILL.md` เองก็เขียนตัวอย่างเป็น v2 อยู่แล้ว (template ขัดกับ
SKILL ของตัวเอง) · host เก่าที่มีแต่ v1 ยังแก้กลับได้ที่บรรทัดเดียว —
`references/jenkins-one-time-setup.md` §A7 กลับทิศคำอธิบายให้ตรงแล้ว

**`ugt-nextjs-full-setup/scripts/verify.mjs` ไม่เคยเช็ค design module.**
§4.2 ประกาศว่าเช็ค rule file ของ database/auth/ci/design แต่โค้ดสร้างรายการจาก
signal ของ prisma/better-auth/Jenkinsfile/nodemailer/storage.ts เท่านั้น —
`ugt-nextjs-design.md` จึงไม่มีวันเข้า `expected` และโปรเจคที่ขาดไฟล์กติกา
design ผ่านการเช็คไปเงียบ ๆ ทั้งที่ full-setup ติดตั้ง Design ให้ทุกครั้ง ·
ใช้ `docs/DESIGN.md` เป็น signal (dependency ระบุไม่ได้ เพราะ shadcn/tailwind
โปรเจคอาจมีอยู่ก่อน)

## 4.44.0 (2026-08-23)

**`IconAction` ได้ prop `tone` — ปุ่ม action ในแถวตารางมีพื้นตั้งแต่ตอนพัก**
(มติ 2026-08-23 · **กลับมติ 4.33.0 เฉพาะแถวตาราง**)

เหตุผลที่กลับมติ: บนการ์ดสีขาว ไอคอนเปล่าไม่มีอะไรบอกว่าเป็นปุ่ม ต้องเอาเมาส์ไป
จิ้มถึงรู้ — และ **บนมือถือไม่มี hover เลยไม่มีทางรู้** ซึ่งหนักกว่าเรื่องดูโล่ง ·
4.33.0 ทำให้ preview ตรงกับ `soft-*` ของ kit ซึ่งถูกในแง่ "ตรงกับโค้ด" แต่โค้ด
ตัวนั้นเองไม่เหมาะกับบริบทแถวตาราง

ระบบใหม่ยกมาจาก `ugt-hrms components/ui/icon-action.tsx` ที่ใช้จริงมาก่อน:

| tone | ใช้กับ | เหตุผล |
| --- | --- | --- |
| `neutral` | ดู · ดาวน์โหลด · พิมพ์ | อ่านอย่างเดียว ไม่เปลี่ยนข้อมูล |
| `info` | แก้ไข · ตั้งค่า · ตั้งรหัสผ่าน | เปลี่ยนข้อมูล แต่ย้อนได้ |
| `danger` | ลบ · ยกเลิก · ปฏิเสธ | ย้อนยากหรือย้อนไม่ได้ |
| `success` | กู้คืน · อนุมัติ | คืนสภาพ / เดินหน้าเชิงบวก |

**4 โทนเท่านี้ ห้ามเพิ่ม** — สีต้องบอก "อันตรายแค่ไหน" ไม่ใช่ "action ตัวที่เท่าไร"
ในกล่อง 28px คนแยกออกแค่ 3-4 สี ถ้าให้ทุก action มีสีของตัวเอง สีจะหยุดสื่อ
ความหมายแล้วเหลือแค่ตกแต่ง · **ดู = เทา ไม่ใช่ฟ้า** เพราะไม่เปลี่ยนข้อมูล
(ถ้าดูกับแก้ไขเป็นฟ้าทั้งคู่ สีก็ไม่ได้แยกอะไร)

สีดึงจาก `--status-*` **ชุดเดียวกับ `StatusBadge`** — ทั้งแอปจึงมีระบบสีชุดเดียว
แทนที่จะให้ปุ่มใช้ `--primary`/`--destructive` แต่ป้ายสถานะใช้ `--status-*` ·
ผลพลอยได้: `scripts/check-contrast.mjs` ตรวจสูตรนี้อยู่แล้ว (badge = สี/10 บนการ์ด)
จึงได้ด่านฟรี — รันแล้วผ่าน AA ทั้ง 4 โทน ทั้ง light และ dark (6.6–9.2:1)

**`soft-*` ยังอยู่ และยังเป็นคำตอบที่ถูกสำหรับ toolbar** ที่ปุ่มเรียงติดกันเยอะ
(เช่น `ui/tiptap-editor` 8-10 ปุ่ม) — ที่นั่นปุ่มรวมกันเป็นแถบอยู่แล้วจึงเห็นว่ากดได้
โดยไม่ต้องมีพื้นทุกใบ · ส่ง `tone` กับ `variant` พร้อมกันไม่ได้

รายละเอียดที่ต้องระวังและทำไว้แล้ว: ปุ่มที่ `disabled` (ซึ่งที่นี่คือ `aria-disabled`
จึงยัง hover ได้จริง) **ไม่เข้มขึ้นตอน hover** ไม่งั้นจะดูเหมือนกดได้ — แยก
`TONE_REST`/`TONE_HOVER` ออกจากกันเพื่อการนี้

ย้าย call site ทั้ง 4 จุดแล้ว (`admin-user-actions` · `roles-manager` ×2 ·
`file-upload`) · `design-preview.html` ย้าย 14 ปุ่มในทุก specimen พร้อมคำอธิบายว่า
ทำไม 4 โทนและทำไมดูเป็นเทา · กฎเขียนลง DESIGN §0.4 · conventions · button-variants
## 4.43.0 (2026-08-23)

**ถอด shadcn MCP ออกจาก plugin** — ลบ `.mcp.json` ที่ประกาศ
`npx shadcn@latest mcp` มาตั้งแต่ 4.x ต้น

เหตุผล ตรวจจริงสองรอบ (2026-08-21 และ 2026-08-23):

- `get_component("button")` คืน **style default ของ shadcn** — `import { Slot }
  from "radix-ui"` · `asChild` · ขนาด `h-9` · `destructive` แดงทึบ — ตรงข้ามกับ
  preset `base-mira` ของเราทุกข้อ และ **ไม่มีพารามิเตอร์ให้เลือก style**
- `list_blocks` ซึ่งเป็นเหตุผลเดียวที่เหลือให้เก็บไว้ (ชื่อ block ดริฟต์ ต้องมี
  ที่ไล่ดู) ตอบ error `Unexpected response from GitHub API`

ที่จ่ายไปคือทุกโปรเจคที่ติดตั้ง plugin spawn subprocess เพิ่มหนึ่งตัว แล้วได้ tool
ชุดหนึ่งที่ตอบคนละ style วางไว้ให้เรียก — เอกสารเตือนไม่พอ เพราะบั๊ก 4.25.0
(ปุ่ม logout กดไม่ได้เพราะ `onSelect` แบบ Radix) เกิดจากโค้ดสไตล์นี้พอดี

**ไม่มีอะไรหายไป** — งานที่เคยพึ่ง MCP มีทางอื่นครบ:

| เคยใช้ MCP ทำ | ทำแทนด้วย |
| --- | --- |
| ติดตั้ง component | `npx shadcn@latest add` (CLI อ่าน `components.json` → base-mira) |
| อ่าน API ของ component | `curl -s https://ui.shadcn.com/r/styles/base-mira/<name>.json` |
| ยืนยัน prop ของ primitive | `node_modules/@base-ui/react/**/*.d.ts` |
| เช็คว่าชื่อ block ยังใช้ได้ | `curl -s -o /dev/null -w '%{http_code}' .../base-mira/sidebar-07.json` ต้องได้ `200` |

`layout-shells.md` เขียนคำสั่งเช็คชื่อ block ไว้ให้แล้ว พร้อมหมายเหตุว่า
`/r/index.json` ลิสต์เฉพาะ component ไม่มี block · ทั้งสี่ที่ที่เคยอ้าง MCP
(SKILL §Step 3.4 · conventions §ตรวจ API · layout-shells · button-variants)
เปลี่ยนเป็นบอกว่าถอดแล้วและห้ามลอกโค้ดจากมันถ้าเครื่องไหนยังต่อไว้เอง
## 4.42.0 (2026-08-23)

**`selectionColumn()` — คอลัมน์ติ๊กเลือกแถวที่เป็นมาตรฐาน.** `DataTable` มีกลไก
เลือกแถวครบมาตลอด (`enableRowSelection` · `onSelectionChange` ·
`resetSelectionKey` · มือถือดึงติ๊กไปไว้หัวการ์ด) แต่ **ไม่เคยมีสูตรของคอลัมน์เอง** —
grep ทั้ง kit ไม่เจอ `id: 'select'` สักที่ ทุกโปรเจคจึงเขียน header/cell/aria เอง
สองอย่างที่พลาดกันประจำและ helper บังคับให้แล้ว:

- `aria-label` รายแถวต้องระบุแถวได้ — เขียนเองมักได้แค่ "checkbox" ทุกแถว
  screen reader เลยอ่านไม่ออกว่ากำลังติ๊กอะไร
- ติ๊กหัวตารางนับจากแถว **ที่กรองอยู่** (`getFilteredRowModel()`) ไม่ใช่ทั้งชุด
  ข้อมูล — ไม่งั้นกรองเหลือ 3 แถวแล้วกด "ทั้งหมด" จะไปโดนแถวที่มองไม่เห็นด้วย

สถานะครึ่งใช้ prop `indeterminate` ของ Base UI (Radix เขียน
`checked="indeterminate"` ซึ่งที่นี่ไม่ทำงาน) · แถวที่ห้ามเลือกยังส่งผ่าน
`enableRowSelection` ของตารางทางเดียว ไม่มีที่ให้ตั้งซ้ำในคอลัมน์

**ปุ่ม "อนุมัติ" ใน design-preview §3 เป็นน้ำเงิน ทั้งที่มติบอกว่าเขียว.**
DESIGN §1 กับ conventions เขียนตรงกันว่า primary สงวนให้ เพิ่ม/สร้าง/Import ส่วน
อนุมัติ/ยืนยันเชิงบวก = เขียวทึบ (`success`) · ตัวอย่างหน้ารายละเอียดวาดปุ่ม
อนุมัติเป็น primary มาตลอด ซึ่งอ่านแล้วเหมือนปุ่มสร้าง — แก้เป็น `success` แล้ว
พร้อมกำกับเหตุผลไว้ใต้ตัวอย่าง

**ยืนยัน (ไม่เปลี่ยน): `soft-*` ใสตอนพัก ขึ้นพื้นจางตอน hover.** มีคำถามว่าทำไม
ปุ่มไอคอนในตารางไม่มีพื้นสี — ตรวจต้นทางแล้ว `gov-boi-smart/components/ui/button.tsx`
(โปรเจค base-mira ที่ variant ชุดนี้สกัดมา) เขียน `text-primary hover:bg-primary/10`
ไม่มี `bg-` ตอนพัก เหมือน `button-variants.md` ที่เราแจกทุกตัวอักษร · preview รุ่นแรก
วาดพื้น 12% ตอนพักซึ่งไม่ตรงกับของจริง และแก้ไปแล้วใน 4.33.0 — รอบนี้แค่ยืนยันมติ
## 4.41.0 (2026-08-23)

**Documentation overhaul.** A survey of every doc in the repo found 73
confirmed problems; this release closes them. One is a real bug, the rest are
docs that had drifted from the code.

**บั๊ก: `verify.mjs` ฟ้อง ✘ ใส่การติดตั้งที่ถูกต้อง.** สาม asset ของ auth ที่ copy
ทุกครั้ง (`lib/auth-client.ts` · `lib/auth.ts` · `proxy.ts`) เขียนคำว่า
`__BASE_PATH__` ไว้ใน**คอมเมนต์อธิบาย** แต่ตัวตรวจ placeholder กวาดทุกไฟล์
`.ts`/`.tsx` โดยไม่ตัดคอมเมนต์ · เส้นทางปกติ (ตอบว่าไม่ใช้ basePath) จึงขึ้น ✘
บนไฟล์ที่ถูกอยู่แล้ว แล้วคนติดตั้งไปแก้ของที่ไม่ได้เสีย · คอมเมนต์เปลี่ยนไปใช้
ตัวอย่างจริง (`expense-portal`) และ SKILL §6 ห้ามเขียน token ลงคอมเมนต์แล้ว ·
**โค้ดไม่เปลี่ยน** ทุกจุดยังอ่าน `NEXT_PUBLIC_BASE_PATH` เหมือนเดิม

**ตัวเลขเวอร์ชัน** ที่ค้างมา 15 รุ่น: README (nextjs 4.24.0 · core 2.6.0 ·
python/php 0.1.0), README.html 5 จุด, backlog, multi-stack-proposal 5 จุด และ
การ์ด marketplace 3 ใบที่ตกชื่อ skill ที่มีจริง

**คำอธิบายที่ไม่ตรงกับสคริปต์**: README นับ gate chain เคลื่อนไปหนึ่งและตกไปตัวหนึ่ง
· `check-doc-status` ถูกโฆษณาว่าตรวจ "ทุกไฟล์ใน docs/" ทั้งที่อ่านแค่ `.md`
ชั้นบนสุด · "ทุกตัวช่วยมี verify.mjs" จริงแค่ 12/17 · ขั้นตอน tag ไม่เคยบอกว่า
php/python ห้าม tag (กฎนี้เขียนอยู่ 8 ที่ ยกเว้นที่ที่คนกำลังจะ tag เปิดอ่าน) ·
นิยาม Living/Accepted/Superseded/Done ย้ายขึ้นมาก่อนเช็คลิสต์ที่ใช้มัน

**เอกสารสัญญา design** เลิกขัดกันเอง: `layout-shells` ไม่เรียก shadcn MCP ว่า
"preferred" อีก (มันตอบ Radix) · harness rule ซึ่งเป็นไฟล์เดียวที่โหลดอัตโนมัติ
ในโปรเจคลูกค้า ได้กฎ size ปัจจุบันและลำดับแหล่งอ้างอิงติดตัวไปเอง · radius ใน
SKILL เป็นปุ่มเดียวตามมติ 2026-08-09 · §8 เลิกยกตัวอย่างมติด้วยเลย์เอาต์ที่ §3
ห้าม · §4 อธิบายแพตเทิร์นฟอร์มแบบ RHF+Callout ที่ลงไปตั้งแต่ 4.30.0 · §3 บอก
ชื่อ `ui/page-shell` เสียที · conventions เลิกบอกเป็นนัยว่ามี sync จาก HRMS

**มติ 2026-08-23**: `data-[state=…]` **ไม่**เข้าด่าน No-Radix ฝั่งโปรเจค — มันเป็น
ทั้งสำนวน Radix และ attribute ธรรมดาที่ element ตั้งเองได้ (`data-table.tsx` ของ
เราก็ใช้อยู่และถูกต้อง) · ด่านที่ฟ้องผิดใส่โค้ดที่เราแจกเอง แย่กว่าด่านที่จับไม่ครบ
ในเมื่อ lint ฝั่ง repo คุมให้อยู่แล้ว · เหตุผลบันทึกไว้ใน `verify.mjs`

**`design-preview.html` 9 จุด** — §5 ตกเรื่องช่องค้นหาโหมด server · §13 ยังใช้
native `title=` ที่ lint ห้ามตั้งแต่ 4.38.0 · §10 ยังเป็นกฎ IconAction ก่อนมติ
2026-08-21 · §8 วาดกล่อง error เองแทน `Callout` (แก้แล้วตรงทุกค่าที่ตรวจในเบราว์เซอร์)
· ปุ่มท้าย dialog เป็น space-between ทั้งที่ของจริงชิดขวา · §6 ไม่มีแถว error
ระดับฟอร์ม · §4 ไม่บอกว่าการ์ดมาจาก DataTable · footer ตกด่านใหม่ของ 4.37.0 ·
และเพิ่ม specimen ของ tiptap ที่ไม่เคยมีเลย

**ทรงของ SKILL.md** — 17 ไฟล์เคยมี 5 ชื่อสำหรับหัวข้อปิดท้ายและ 8 ชื่อสำหรับ
หัวข้อ interview · ตอนนี้ทุกไฟล์ปิดด้วย `## Verification Checklist` ·
`design-setup` กับ `full-setup` ซึ่งเป็นทางเข้าหลักและไม่เคยมีหัวข้อนี้เลย ได้แล้ว ·
`clean-code` เลิกเอาคอลัมน์ผิดขึ้นก่อน (16/17 ไฟล์เอาคอลัมน์ดีขึ้นก่อน) ·
`ugt-handoff` ยุบ step ลงเป็น `###` ใต้ `## Workflow` เหมือนทุกตัว ·
upload/mail/cicd/auth ได้ blockquote **ต้องติดตั้งก่อน** ใต้ Overview ·
เช็คลิสต์ของ auth เลิกสลับภาษากลางคัน (ข้อความ UI ภาษาไทยที่ผู้ทดสอบต้องเห็น
บนจอยังคงไว้) · ทรงนี้เขียนลง README แล้ว จะได้ไม่ต้องเดาจาก 17 ไฟล์อีก

**ไม่ renumber `## N.`** — ครึ่งหนึ่งของตระกูลใส่เลขที่ `##` อีกครึ่งใส่ที่ `###`
ของขั้นตอน และ `full-setup` อ้าง `§3`/`§4.4`/`§5.5` ไปที่เลขของ `###` การ
renumber จะทำให้การอ้างอิงชี้ผิดเงียบ ๆ · กติกาใหม่คือ "ใส่หรือไม่ใส่ก็ได้ แต่ต้อง
เหมือนกันทั้งไฟล์"

**eval ที่ล่องหน**: `trigger-evals.json` ของ php/python ไม่มีคีย์ `baseline_result`
เลย (ที่อื่นถ้ายังไม่รันจะประกาศ `date: null`) จึงดูเหมือนรันแล้ว — ประกาศแล้ว ·
`ugt-nextjs-kit-sync` เป็น skill เดียวที่ไม่มี `evals.json` ทั้งที่มันเขียนทับไฟล์
ในโปรเจคจริง — ขึ้นแถวใน backlog §รอเงื่อนไข แล้ว
## 4.40.0 (2026-08-23)

**`ui/bulk-action-bar.tsx` — เลือกหลายแถวแล้วสั่งงานรวม.** `conventions.md`
โฆษณา "row selection + bulk bar" มาตั้งแต่ต้นทั้งที่ bulk bar ไม่เคยมีในโค้ด
(row selection มีจริง) · มติ 2026-08-23: **ทำของให้มีจริง** ไม่ใช่ลบคำสัญญาทิ้ง
เพราะ HRMS ใช้แพตเทิร์นนี้อยู่ 4 หน้า (อนุมัติลา · อนุมัติ OT · approvals ของ
employee-monitor · hr-sync) และพิสูจน์ตัวเองมาแล้ว

พอร์ตจาก `ugt-hrms components/ui/bulk-action-bar.tsx` (ยุค radix-mira) มาเป็น
Base UI + สเกลขององค์กร:

- Checkbox ของ Base UI ส่ง `(checked, eventDetails)` ไม่ใช่ค่าเดียว และแสดง
  สถานะด้วย `data-checked` ไม่ใช่ `data-[state=checked]`
- ปุ่มล้างการเลือกเป็น `variant="link"` แทน `<button>` เปล่า (§0.4 ห้ามปุ่มดิบ)
- `rounded-xl` ของต้นทางไม่อยู่ในสเกล 4 ระดับที่ตกลงไว้ → ใช้ `rounded-lg`
  (ระดับการ์ด) ตาม §1
- ตัวอักษรเป็น `text-xs/relaxed` ตามความหนาแน่นของ preset (ต้นทางเป็น `text-sm`)

`DataTable` ไม่ต้องแก้อะไรเลย — `onSelectionChange` กับ `resetSelectionKey` ที่
ต้องใช้มีอยู่แล้วทั้งคู่ ตัวแถบจึงเป็น presentational ล้วน ไม่มี state ของตัวเอง

กติกาสองข้อที่มากับแพตเทิร์น เขียนลง DESIGN §3 แล้ว: โผล่เมื่อเลือก **ตั้งแต่ 2
แถวขึ้นไป** (แถวเดียวใช้ปุ่มในแถว) · ระหว่างที่แถบขึ้นให้ **ซ่อนปุ่มสั่งงานรายแถว**
ไม่ให้มีสองทางสั่งงานพร้อมกัน · `design-preview.html` §5 มี specimen แล้ว
(พ่วง `.btn-link` กับ checkbox ที่ preview ยังไม่เคยมี CSS ให้)
## 4.39.0 (2026-08-23)
เดิมชนเลข 4.35.0 กับอีก branch ที่ถือ tag นั้นอยู่ — ย้ายมา 4.39.0 ตอน merge


ต่อจาก 4.34.0: เพิ่ม verify สองข้อใน `ugt-nextjs-auth-setup` — (1) header ครบทุก
response ไม่ใช่แค่หน้า HTML (`curl -sI` ทั้ง `/login` และ `/api/health`) เพราะจุดที่
มันหายเงียบคือ `return NextResponse.next()` เปล่า ๆ ที่ไม่ผ่าน
`applySecurityHeaders()` และ (2) HSTS ต้องไม่โผล่บน `http://localhost` และบน https
ต้องยังไม่มี `includeSubDomains`/`preload`

## 4.38.0 (2026-08-23)

**tiptap toolbar เข้าระบบขนาดของ kit** (backlog §5). ปุ่มทุกตัวใน toolbar เคยเป็น
`<Button size="sm">` ที่เขียนเองแล้วทับด้วย `className="size-7 p-0"` — override
กล่องขนาดของ control ตรงที่ DESIGN.md §0.4 ห้ามไว้ — บวก native `title` เป็น label.
ที่จริง preset วาดปุ่มนั้นให้อยู่แล้ว: `size="icon"` ของ base-mira **คือ** `size-7`
พร้อมไอคอน `size-3.5` — override ทั้งก้อนจึงเป็นการเขียนขนาดที่มีอยู่แล้วซ้ำ

- `ToolbarToggle` + `ToolbarAction` ยุบเหลือ `ToolbarButton` ตัวเดียวบน
  `ui/icon-action` → ได้ `size="icon"` + `aria-label` + Tooltip ของ kit แทน `title`
  ตอนนี้ไม่เหลือ `h-*`/`p-*`/`size-*` บน control ตัวไหนในไฟล์นี้เลย
- สถานะ active วิ่งตาม `aria-pressed` ไม่ใช่ boolean ฝั่ง JS: สีคือ
  `aria-pressed:bg-primary/10 …` — toggle ที่ลืมใส่ attribute จะไม่ติดสีไปด้วย
  ปุ่มที่ไม่ใช่ toggle ไม่ส่ง `active` มา attribute จึงหายไปทั้งอัน (ไม่ใช่ `false`)
  screen reader อ่านว่าเป็นปุ่มสั่งงานธรรมดา
- `<Icon className="size-3.5" />` 20 จุดหายไป — `size="icon"` ตั้งขนาด svg ให้เอง
- ปุ่ม Link เป็น trigger ของทั้ง Popover และ Tooltip จึงซ้อน render prop:
  `TooltipTrigger render={<PopoverTrigger render={<Button/>} />}` ตามที่ Base UI
  documented ไว้ (children ตกไปที่ชั้นในสุด) — ไม่ต้องมี wrapper เพิ่ม
- `disabled` ในปุ่ม toolbar = `aria-disabled` แล้ว (กติกาของ IconAction ตั้งแต่
  4.29.0): Undo ที่จางอยู่ยังโฟกัสได้และยังบอกเหตุผลตอน hover
- `references/conventions.md` เลิกเรียกไฟล์นี้ว่า "HRMS (verbatim)" และบันทึกว่า
  ต้องมี `ui/icon-action` + `tooltip` ติดตั้งไว้ก่อน

**และปิดทางไม่ให้ของแบบเดิมกลับมา** — `scripts/lint-kit-assets.mjs` (ด่านใน
release chain) เพิ่มกฎ FAIL สองข้อ: className ที่ทับกล่องขนาดของ `<Button>` /
`<IconAction>` (`h-*` `p*-*` `size-*` — `w-*` ผ่านเพราะเป็น layout,
`variant="link"` ยกเว้นตาม §0.4) และ native `title=` บนสองตัวนั้น เดิมกฎนี้อยู่
ใน DESIGN.md อย่างเดียวจึงไม่มีอะไรตรวจ asset จริง (เหตุผลเดียวกับตอนตั้งด่านนี้
ใน 4.25.0) · สแกนทั้ง 89 asset แล้ว: ของเดิมไม่ติดสักตัว ส่วนไฟล์ tiptap ก่อนแก้
ติด 6 จุด — ตัว lint อ่าน opening tag แบบรู้วงเล็บ/quote ไม่ใช่ regex ตัดที่ `>`
ตัวแรก ไม่งั้น `onClick={() => …}` จะทำให้มองไม่เห็น className ที่ตามมา

## 4.37.0 (2026-08-23)

**A wrong `shadcn init` is now a failing check, not a paragraph in a SKILL.**
4.25.0 forbade a plain `npx shadcn init` in prose (it resolves to the Radix
default style while the kit is base-mira/Base UI), but nothing enforced it:
`lint-kit-assets.mjs` only scans the assets in this repo, so Radix reaching a
target project was invisible. `ugt-nextjs-design-setup/scripts/verify.mjs`
now gates both halves, and it runs at close-out of every design-setup and
full-setup:

- **components.json matches the org preset** — the old check compared only
  `style` and `iconLibrary`; it now also fails on `rtl: true` and a
  `baseColor` other than `neutral`, and a wrong `style` names the fix
  (`--preset b1ZzrZbs0`) instead of just reporting the mismatch.
- **No Radix anywhere in the project** (new) — fails on a `radix-ui` or
  `@radix-ui/*` dependency, on a missing `@base-ui/react`, and on any source
  file under `app`/`components`/`features`/`src` using `asChild`, importing
  `radix-ui`, putting `onSelect` on a menu item, `checked="indeterminate"`,
  or `delayDuration`. These are exactly the idioms Base UI ignores silently —
  the component renders and the control does nothing, which is how the
  4.25.0 dead-logout-button shipped. Opt out per file with `// lint-ok:radix`.

Verified against fixtures: a plain-init project (new-york + `radix-ui` +
`asChild` + `onSelect` + `checked="indeterminate"`) fails with all six
findings named; a preset-correct Base UI project passes both.
## 4.36.0 (2026-08-23)

**DataTable gets a server-mode global search (prop `serverSearch`) — the
last page that hand-rolled its own search box now uses it.** Until now the
toolbar search only existed in client mode (`globalSearch` / `filterColumn`),
so a server-paginated page had no sanctioned way to offer free-text search
and `/admin/audit-logs` drew its own `<Input>` + magnifier inside
`toolbarFilters`. That broke two rules at once: DESIGN.md §3 ("the free-text
search belongs to the DataTable, never repeat it in the filter bar") and the
design skill's own `verify.mjs` check, which warns on any `<Input>` whose
placeholder reads like a search.

- `ui/data-table.tsx`: new `serverSearch={{ value, onChange, debounceMs? }}`.
  Same box, same leftmost slot, same `filterPlaceholder`; the difference is
  that the table keeps a local draft, debounces it (400ms default) and hands
  the trimmed term back — it never touches tanstack `globalFilter`, so client
  filtering stays off in server mode (filtering one page = confident
  nonsense, same rule as the per-column filter guard). The query itself stays
  the page's job because its meaning is page-specific — audit-logs searches
  across the *user* table, not the rows on screen. External changes to
  `value` (back/forward, a page-level clear) sync back into the box without
  stomping on what the user is currently typing.
- `components/audit-logs-table.tsx`: the hand-built search block, its
  `draftQ` state and the `Search`/`Input` imports are gone — one prop now.
  Behaviour change worth knowing: search used to apply on Enter/blur, it now
  applies after the user stops typing.
- DESIGN.md §3 and `references/conventions.md` say it explicitly: server mode
  is **not** an exception to "the search box belongs to the DataTable".
  `design-preview.html` had already drawn the audit-logs toolbar this way;
  only its placeholder text was synced to the asset's.
- `scripts/verify.mjs`: that same check now skips `components/ui/` before
  matching. It was flagging the kit's own `data-table.tsx` twice (the toolbar
  search and the per-column filter box — the two Inputs the rule exists to
  send people *to*), so it could never come back clean and a real offender
  would have been lost among two permanent warnings. Page code is still
  scanned exactly as before.

Closes the last open หมวด "ต้องมีมติ design ก่อน" item in `docs/backlog.md` §5.
## 4.35.0 (2026-08-23)

เศษสองข้อสุดท้ายที่ค้างจาก 4.30.0 ใน `docs/backlog.md` §5 — ทั้งคู่ปิดแล้ว.

**`toDateKey` มีบ้านเดียวใน `lib/format.ts`.** `ui/date-picker.tsx` เคยนิยาม
เองซ้ำกับ formatter กลาง ซึ่งชน §5 ("วันเวลาทุกจุดผ่าน `lib/format`") — ตอนนี้
`import { formatDate, toDateKey } from '@/lib/format'` แล้ว.

**แต่ไม่ได้ยุบเข้า `formatExportDate` ตามที่ backlog เดาไว้ — สองตัวนี้ให้คนละ
คำตอบ.** วัดจริง (`node --experimental-strip-types`, TZ=Asia/Bangkok) จาก
`new Date(2026, 7, 23)` ซึ่งคือสิ่งที่ react-day-picker ส่งกลับมาตอนคลิกเซลล์:

| ฟังก์ชัน | ผล |
| --- | --- |
| `toDateKey(picked)` | `2026-08-23` ← วันที่ผู้ใช้คลิกจริง |
| `formatExportDate(picked)` | `2026-08-22` ← **ร่นไปหนึ่งวัน** |

`formatExportDate` อ่าน **UTC parts** โดยเจตนา เพราะ input ของมันคือ wall-clock
date (คอลัมน์ SQL `date` = เที่ยงคืน UTC) — พอเจอเที่ยงคืน **local** ที่ +07:00
มันก็ตกไปเป็นเมื่อวาน. ถ้ายุบเข้าไป วันหยุดบนปฏิทินจะทำเครื่องหมายผิดวันเงียบ ๆ.
สองฟังก์ชันจึงแยกกันที่ **input มาจากไหน** ไม่ใช่หน้าตา output และเขียนกำกับไว้ทั้ง
ใน docblock ของทั้งคู่, DESIGN.md §5 และ `ugt-core/contracts/design.md` (ประโยค
"never through a local `Date`" ของ contract ครอบเกินจริง — เติมข้อยกเว้นเดียวที่มี).

- ใหม่: `assets/lib/format.test.ts` — ล็อก timezone contract 5 ข้อ (pin
  Asia/Bangkok ของ `formatDateTime` ยังได้ค่าเดิม `24/08/2026 00:30`, wall-clock
  ไม่เลื่อน, `toDateKey` ตรงเซลล์) · ทุกข้อผ่านโดยไม่ขึ้นกับ TZ ของเครื่องที่รัน
  · ship คู่กับ `lib/format.ts` แบบเดียวกับ `lib/export.test.ts`

**วงกลมไอคอน hero ของ `admin-setup-form` — ตัดสินว่า *ไม่* ทำ component.**
shadcn ไม่มีของกลางให้จริง: ตัวที่ใกล้สุดคือ `EmptyMedia variant="icon"` ซึ่งเป็น
สี่เหลี่ยม `size-8 rounded-md bg-muted` และเป็นช่องของ empty state คนละงานกัน.
markup ปัจจุบันเป็น Tailwind utilities ล้วนซึ่ง §0.1 อนุญาตอยู่แล้ว และมีที่ใช้
**ที่เดียวทั้ง kit** — component กลางที่มี consumer เดียวคือ abstraction เปล่า.
สิ่งที่ขาดคือ "สเปคตายตัว" ไม่ใช่ component จึงเขียนค่าชุดเดียว (`size-14` ·
`rounded-full` · `bg-primary/10` · ไอคอน `size-7 text-primary`) ลง DESIGN.md §4
พร้อมเงื่อนไขยกระดับ: ใช้ครบ 3 ที่เมื่อไรค่อยยกเป็น component.
## 4.34.0 (2026-08-23)

**Security headers ชุดเต็มใน `proxy.ts`** (backlog ข้อ 4 ครึ่งแรก). เดิม
proxy ตั้งแค่ `Content-Security-Policy` และตั้งเฉพาะ response สุดท้าย —
static pass-through, redirect ของ guard และ 401 JSON ออกไปโดยไม่มี header
อะไรเลย. ตอนนี้มี `applySecurityHeaders(response, request, nonce)` ตัวเดียว
เรียกที่ทุกจุด return ทั้ง 5 จุด และเพิ่มที่ขาด:

- `X-Frame-Options: DENY` — clickjacking สำหรับ browser ที่ไม่อ่าน
  `frame-ancestors` (CSP มี `frame-ancestors 'none'` อยู่แล้ว, สองตัวนี้ต้องตรงกัน)
- `X-Content-Type-Options: nosniff` — กัน MIME sniffing
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` — ปิด camera/microphone/geolocation/payment/usb
- `Strict-Transport-Security: max-age=31536000` — **ยิงเฉพาะเมื่อ request เป็น
  https** (อ่าน `x-forwarded-proto` ก่อน เพราะหลัง reverse proxy ที่ terminate
  TLS request จะมาถึงเป็น http) ดังนั้น dev บน `http://localhost` ไม่โดน pin
  — ถ้า pin ไปแล้ว browser cache ไว้และไม่มี https dev server ให้ถอย.
  **ไม่ใส่ `includeSubDomains` และไม่ใส่ `preload`** ทั้งคู่เป็นข้อผูกพัน
  ระดับโดเมนที่ถอยยาก (preload ฝังในตัว browser) และบน shared domain
  `includeSubDomains` ลากแอปเพื่อนบ้านไปด้วย — รอเจ้าของโดเมนตัดสิน

ครึ่ง rate limiting ของ backlog ข้อ 4 **ยังเปิดอยู่** — in-memory ต่อ instance
รับได้ตามมาตรฐาน deploy ปัจจุบัน (deploy เดี่ยว) และมี TODO กำกับในโค้ดแล้ว
## 4.33.0 (2026-08-21)

**มติ 2026-08-21 — ยึด preset สำหรับปุ่ม destructive.** base-mira ships a
*tinted* destructive (`bg-destructive/10 text-destructive`); the kit adds no
solid-red variant of its own, so a delete confirmation renders tinted.
`design-preview.html` now draws it that way (it had a solid red button the
preset never produced), and the decision is recorded in DESIGN.md §1 and
`button-variants.md`.
  - While aligning the preview, its `soft-*` buttons were wrong too: they
    painted a 12–14% tint at rest, but the kit variants are transparent at
    rest and tint only on hover. Fixed for all three.

**⚠️ The shadcn MCP is NOT a source of truth for this preset.** With the MCP
now connected, `get_component("button")` returns the **default shadcn v4**
style: `import { Slot } from "radix-ui"`, an `asChild` prop, `h-9` sizes and
a solid destructive — the opposite of base-mira on every point, and exactly
the code shape that caused the 4.25.0 dead-button bug. It exposes no style or
preset parameter (`get_component_metadata` has no entry for button either).
So the guidance added in 4.32.0 is corrected rather than kept:

- `references/conventions.md` §ตรวจ API now ranks the **base-mira registry
  URL first** and carries an explicit warning that the MCP answers with the
  Radix default — browse the catalog and demos with it, never copy its code
  into the kit.
- design-setup §Step 3.4 drops "prefer the shadcn MCP": install with
  `npx shadcn@latest add` (the CLI resolves `components.json` → base-mira, so
  it pulls the right style) and read APIs from the registry URL.
- `button-variants.md` no longer calls the MCP "the same source" as the
  registry.
## 4.32.0 (2026-08-21)

A full Radix→Base UI sweep, this time verified against the **shadcn registry
itself** (`https://ui.shadcn.com/r/styles/base-mira/<name>.json` — the source
the shadcn MCP reads; the MCP was not connected this session) plus the
installed `@base-ui/react` type declarations.

**Result: the shipped code is Radix-free.** All 30 base-mira registry items
the kit uses were pulled and diffed against every asset usage — no
`@radix-ui/*` import, no `asChild`, no `onSelect` on a menu item, no
`checked="indeterminate"`, no Radix overlay props. Every API the kit passes
was confirmed present on the real base-mira wrapper or its Base UI primitive:
`DropdownMenuContent` side/align/sideOffset · `SidebarMenuButton`
render/isActive/tooltip · `SheetContent side` · `Checkbox`
checked+indeterminate · `FieldError errors` · `SelectValue placeholder` ·
`Tabs.Tab`/`Tabs.Panel` value. The only remaining "Radix" strings in the repo
are prose that deliberately teaches the difference.

What actually changed:

- **`ConfirmActionDialog` passes `variant` directly.** 4.26.0 routed it
  through `buttonVariants()` in `className` because it could not confirm the
  prop existed; the registry shows `AlertDialogAction` is typed
  `ComponentProps<typeof Button>`, so the indirection is gone.
- **`button-variants.md` had a false rationale.** It claimed `success` uses
  `text-white` "like base-mira's `destructive`" — but the current registry
  ships a **tinted** destructive (`bg-destructive/10 text-destructive`), not a
  solid one. Corrected, and the doc now states the registry URL as the thing
  to check before trusting it (verified: the registry ships no `success`,
  `soft-*` or `field` variant, so this file is still required).
  ⚠️ Consequence worth a decision: with the preset as-is, the delete-confirm
  button renders tinted red, while `design-preview.html` draws it solid.
  Logged in backlog §5.
- **The lint gate now blocks the whole class**, not just the three patterns
  that had already bitten: Radix overlay props (`onEscapeKeyDown`,
  `onPointerDownOutside`, `onInteractOutside`, `onOpenAutoFocus`,
  `onCloseAutoFocus`, `forceMount`, `delayDuration`),
  `checked="indeterminate"`, and `data-[state=…]` selectors — the last with
  an opt-out (`// lint-ok:data-state`) for markup that sets `data-state`
  itself, which is exactly the one legitimate case in `data-table.tsx`.
- **The lookup procedure is now written down** so no future session guesses:
  `references/conventions.md` gains §ตรวจ API with the source order (MCP →
  registry curl → installed `@base-ui/react` types → a real base-mira
  project) and a Radix-vs-Base-UI difference table; design-setup §Step 3.4
  points at the registry URL for when the MCP is unavailable.
## 4.31.0 (2026-08-21)

Follow-up to 4.30.0's §0.4 amendment, after checking the rule against the
shipped base-mira button (`gov-boi-smart`, the reference base-mira project):
the new "no className size overrides" line banned two shapes the kit itself
uses correctly. §0.4 now states both exemptions —
`w-*`/`w-full` is layout, not the control size box, and `variant="link"` is
text rather than a button, so `h-auto p-0` on it is right (base-mira's `link`
variant only sets colour + underline; it does not clear the size padding).
Without this the login form's "ลืมรหัสผ่าน?" link and every `w-full` submit
button read as violations of a rule written the same day.
## 4.30.0 (2026-08-21)

Two มติ (2026-08-21) plus the contract fixes they unblocked.

**มติ — auth forms migrate to RHF (option B).** All six shipped forms
(login LDAP+local, forgot, reset, change password, create local user, set
password, role) now run `react-hook-form` + `zodResolver` + `ui/field`:
per-field errors sit under their field, form-level and server errors are a
`Callout` banner instead of a toast that vanishes before it is read, and the
dialogs move from raw `Dialog` to the kit `FormDialog` (header/body/footer,
submit wired by `form="…"` rather than `display:contents`). Password rules
stay in `lib/password-policy.ts` — it now also exports the change-password
and set-password form schemas, built by extending the shared field object
*before* `.refine()` (a refined schema is no longer a ZodObject and cannot
be extended). The login form deliberately validates only "is it filled in":
binding the password policy there would lock out anyone whose password
predates the current rules.
  - **`@hookform/resolvers` was never in any dependency list** even though
    `form-validation.md` has always told projects to use `zodResolver` —
    a latent break that this migration would have shipped everywhere. Added
    to design-setup's dep line and to auth-setup §5.1, along with the
    `field` component (auth §5.1 installed neither).

**มติ — `size="icon"` is allowed outside table rows** (§0.4 amended to match
three years of shipped reality: theme toggle, SidebarTrigger, the column
settings button, pagination). `aria-label` stays mandatory, **row actions
still must go through `IconAction`** (there the tooltip is the only thing
naming the icon), and overriding size via className (`size-7 p-0`) is now
explicitly banned — fix `ui/button.tsx` instead. §0.7 reworded to match.

**Contract fixes the agreement had already decided** (§0.8: DESIGN.md wins
over code — no new มติ needed, the assets were simply wrong):

- `ui/detail-row.tsx` claimed "label ซ้ายคงที่" as a locked decision while
  §4 *and* design-preview both specify `justify-between`, centred, ≥16px gap,
  ~24px min row height — the spec exists so a `StatusBadge` value cannot
  collide with its label. The component now matches; `nav-user`'s profile
  rows get the same 16px gap.
- `formatDateTime` rendered instants in the **viewer's** timezone while §5
  says Asia/Bangkok. On the audit-log page — whose server-side filter pins
  day boundaries to +07:00 — a viewer outside UTC+7 saw timestamps that
  disagreed with the range they had just picked. Now pinned, with a separate
  `hourCycle: h23` time formatter so midnight reads `00:00`, not `24:00`.
- `ui/date-picker` formatted its trigger label with `date-fns` directly,
  bypassing `lib/format` (§0.6): a project answering `__ERA__` = พ.ศ. got a
  button showing a different year from every table cell. The `dateFormat`
  prop is replaced by `formatLabel`, defaulting to `formatDate` (no call
  site passed the old prop).
- `admin-setup-form` dropped its `text-2xl` CardTitle override (§2: the type
  scale lives in the component, not per page).
## 4.29.0 (2026-08-21)

The rest of the code review's findings — two a11y/tooling fixes plus the
migration note 4.26.0 should have shipped with:

- **`IconAction` disabled state is now `aria-disabled`, not a focus trap.**
  4.26.0 made a disabled icon button focusable by wrapping it in a bare
  `<span tabIndex={0} aria-label>` (a real `disabled` button never fires the
  tooltip). That span has no role, so a screen-reader user tabbed into an
  unexplained stop that read out the reason text as a nameless label while
  the button itself was skipped. The button now stays a real, focusable
  button with `aria-disabled`, its click handler dropped and a
  cursor-not-allowed/50%-opacity look — assistive tech announces
  "button, disabled" with the reason as its name, and the tooltip still
  fires on hover and focus. It also gains `type="button"` so an
  aria-disabled row action can never submit a surrounding form.
- **`ugt-nextjs-auth-setup`'s Radix-idiom check no longer fails `src/`
  layouts.** Its shadcn-primitives exemption used
  `rel.startsWith('components/ui/')` while the same script explicitly
  supports `src/app/...` projects, so any primitive under
  `src/components/ui/` carrying `asChild` failed the run (exit 1) over a
  file the check was written to ignore. Now `rel.includes()`.
- **Migration note for 4.26.0's self-carding `DataTable`.** DESIGN §3 has
  always said content lives in a card, so existing pages wrapped
  `<DataTable>` in their own `<Card>` — after 4.26.0 those render a card
  inside a card, and nothing told anyone to remove the wrapper. The note now
  rides in the component's own header comment (where a kit-sync merge
  cannot miss it): drop the hand-written wrapper, or pass `card={false}`
  where the table already sits on a dialog/sheet surface.
## 4.28.0 (2026-08-21)

Two bugs a code review caught in 4.27.0's own additions:

- **The fallback admin shell was unreachable on mobile.** The rebuilt
  `(admin)` layout renders `SidebarProvider` + `Sidebar` + `SidebarInset`
  but shipped no `SidebarTrigger` — and shadcn's Sidebar renders as a
  *closed* Sheet on mobile, openable only from that trigger. A phone user in
  a fallback-shell project could reach a page but never the admin menu (the
  hand-rolled `<nav>` it replaced was always visible, so 4.27.0 regressed
  it). `SidebarInset` now opens with a slim header carrying the trigger,
  which doubles as the icon-collapse toggle on desktop.
- **The new mkdir↔bind check could be satisfied by a comment.** It scanned
  the raw Jenkinsfile instead of the comment-stripped `jfActive` the same
  scripts already keep for this exact reason — and the shipped Jenkinsfile
  documents the step in a `//` comment that names `/uploads` and
  `/reports`. A project binding either of those and forgetting the real
  `mkdir -p` line passed the check, i.e. the root:root first-deploy failure
  the check exists to catch shipped green. Fixed here and in the python/php
  siblings (still 0.2.0 there — untagged, so the fix folds into that entry).

## 4.27.0 (2026-08-21)

Works through the backlog §5 remainder from the 2026-08-21 audit — every
nextjs-platform item that needed no further มติ:

- **AdminNav fallback rebuilt on the shadcn Sidebar primitives** — the old
  hand-rolled `<nav>` broke the kit's own "shadcn exists → use it" rule, had
  no active state, and couldn't host `NavUser` (`useSidebar` throws with no
  provider). The `(admin)` layout fallback now wraps `SidebarProvider` +
  `SidebarInset`, feeds `NavUser` (footer, per DESIGN §3) from one extra
  query, and the nav highlights by longest-prefix per the layout-shells rule.
- **`/admin/mail-templates` now actually ships** (mail-setup promised it in
  three places with no asset): page + `MailTemplatesManager` (grouped list ·
  subject/body editor with token hints · Sheet preview rendered by the same
  server-side `renderComposedMail` used at send time · reset via
  `ConfirmActionDialog`) + `admin-mail-templates.ts` actions (guard order
  session → `mail-templates:manage` → action → audit, upsert/delete of the
  `AppSettings` override). SKILL §4.4/§4.5 wire the permission pair and the
  nav/section-guard entries.
- **Preview §13 ↔ asset text drift closed, both directions**: assets adopt
  the preview's better wording (nav+title "บทบาทและสิทธิ์", roles subtitle,
  users subtitle teaching the no-pre-registration rule, "ผู้กระทำ" column);
  the preview drops its English "Audit logs" (×4, §5 ภาษา UI) and its
  action/detail headers, gains a mail glyph, and the NavUser "2 รายการตายตัว"
  line (template §3 + preview) now names the local-only เปลี่ยนรหัสผ่าน item.
- **Declared-but-unimplemented verify checks, implemented**: cicd — compose
  `/srv/appdata` binds diffed against the Jenkinsfile `mkdir -p` line (the
  root:root failure), `docs/admin-handoff.md` placeholder scan, and a
  `.dockerignore` check with a new shipped `assets/dockerignore` (php/python
  had this; the Next.js `COPY . .` ran over the whole workspace) ·
  pitfalls — NO-MEMO (`useReactTable` without `'use no memo'`) plus the doc
  list finally mentions DATE-BIND · clean-code — S1874 (Zod `.flatten()` /
  `z.string().datetime()`), S6606/S7735 (`a ? a : b`), S3735 (statement
  `void`) · design — placeholder scan extended to MOTION.md +
  design-questions.md · full-setup — mail/upload rule files join the
  installed-rules check · upload — named-volume/placeholder/handoff/decisions
  checks. Running the new clean-code rules on this repo then caught four
  `.replace(/g)` and two duplicate-import Sonar idioms in shipped assets —
  fixed, so kit code no longer trips the gate it installs.
- **kit-sync sees root-level kit files** — `check-kit-freshness` now scans
  `proxy.ts` / `vitest.config.ts` / `prisma.config.ts` (+ `prisma/`); a
  shipped proxy fix was previously unreportable forever. SKILL wording now
  states the paste-into-file assets are deliberately unstamped.
- **Interview hygiene**: cicd §4.2 documents the 5 handoff-only placeholders;
  upload §3 says out loud that retention is a recorded decision awaiting the
  org cron มติ (no cleanup job exists), and the max-size answer now has a
  landing spot; upload §4.4/§4.5 sequence the compose snippet after
  cicd-setup and append the admin-handoff section; database §Interview stops
  asking the dev/prod split nothing consumes, tells no-SP projects to lower
  `requestTimeout`, and the Better-Auth singular exception finally appears in
  `naming-conventions.md` + the schema skeleton (the two files people
  actually open); test-lint reads `package.json` instead of asking about it;
  full-setup renumbers the colliding interview items and sequences
  upload-vs-CI correctly.

## 4.26.0 (2026-08-21)

Four design มติ (2026-08-21) resolving the contract-vs-artifact contradictions
the 4.25.0 audit surfaced — each decided, then contract + assets + preview
aligned in the same change:

- **เพิ่ม/สร้าง buttons are `primary`** (DESIGN §1 amended; it said เขียวทึบ
  while every shipped artifact used primary). `success` now explicitly means
  อนุมัติ/ยืนยันเชิงบวก. Preview's action-color demo updated.
- **Business-rule-disabled row buttons show disabled + tooltip reason** —
  hiding stays permission-only (§3). `IconAction` gains `disabled` support
  (span-wrapped trigger so the tooltip still fires — disabled buttons swallow
  pointer events); system-role rows in `/admin/roles` render both buttons
  disabled with "บทบาทระบบ — แก้ไข/ลบไม่ได้". Preview §13 aligned (both
  Administrator buttons disabled; the fictional "delete disabled because the
  role has users" state and the "ผู้ใช้" column the asset never shipped are
  removed).
- **`DataTable` wraps itself in the §3 card** (toolbar as card head, table
  flush, pagination as card foot — ≥sm only; mobile keeps its row-cards).
  New `card` prop defaults on; pass `card={false}` inside dialogs/sheets.
  Rules file forbids double-wrapping.
- **Identifier badges are `Badge variant="outline"`** per the §4 semantic
  table (`secondary` stays reserved for closable filter chips) — NavUser role
  badge and the roles-table "ระบบ" badge (also un-Englished from "system")
  switched; preview's two `lbadge sec` sites aligned.

## 4.25.0 (2026-08-21)

`ugt-nextjs-auth-setup` + a new release gate. Field report from a full-setup
pilot (CR System): six defects, five of them living in this repo's own assets —
the admin UI was ported from HRMS (radix-mira era) into the Base UI kit and
nothing ever enforced the design agreement on shipped assets.

- **nav-user.tsx: the logout / profile menu items did nothing when clicked.**
  Three `DropdownMenuItem`s still used Radix's `onSelect`; base-mira (Base UI)
  menu items take `onClick` and ignore `onSelect` silently — the menu opened,
  the items rendered, clicks were no-ops. Now `onClick` (logout keeps the menu
  open via `closeOnClick={false}` so the spinner is visible).
- **roles-manager.tsx rewritten to the design agreement it ships next to**:
  delete confirms through the kit's `ConfirmActionDialog` (was `window.confirm`
  — DESIGN.md §4 forbids it, and the ponytail excuse was wrong: the kit already
  ships the dialog); row buttons are `IconAction` + `soft-primary`/
  `soft-destructive` (was bare ghost buttons with no tooltip/color); create/edit
  moved from a fixed-height `Dialog` (unscrollable once the permission list
  grew) to a `Sheet` with a scrolling body, matching the dialog ladder and what
  design-preview §13 has drawn all along; the stray `asChild` is gone.
- **Admin pages get real page headers**: users / roles / audit-logs now compose
  `PageHeader`/`PageTitle`/`PageDescription`/`PageActions` from `ui/page-shell`
  (subtitle included) instead of hand-written `<h1>`.
- **First-admin flow**: SKILL.md §3 no longer asks "who is the first admin" —
  the answer was unusable by design (มติ 2026-08-11: no pre-registration), so
  asking only created the expectation of a seeded account. Instead the
  protected app layout gates on `isAdminInitialized()` (now caches its positive
  result) and redirects every login to `/admin/setup` until the bootstrap
  happens — no more blank permission-less first login — and the install summary
  + `docs/admin-handoff.md` must state in Thai that the first person to log in
  becomes Administrator. §5.1 also stops suggesting a bare `npx shadcn init`
  (it initializes the Radix style; the kit is Base UI — design-setup's preset
  init is the only sanctioned path) and now lists every component the admin
  UI actually imports (`alert-dialog sheet avatar dropdown-menu`).
- **Enforcement, so this class of defect stops shipping**: new release gate
  `scripts/lint-kit-assets.mjs` (in the README release chain) fails on
  `asChild`, `onSelect` on menu items, `window.confirm/alert/prompt`,
  `@radix-ui/*` imports, and raw control bytes, across **all** `.ts`/`.tsx`
  assets; auth's `verify.mjs` gains the same checks project-side plus a warn
  when no layout wires the first-admin gate; SKILL.md §7/§8 document the Base
  UI API rule and the new manual checks. `stamp-kit-assets.mjs`'s stamp regex
  now strips CRLF stamps (a Windows checkout previously left stray `\r`s and
  `--check` never converged).

**Then a 4-agent full-plugin audit** (Base UI API · DESIGN compliance · SKILL
flows · stale ports) swept everything else. Fixed in this release; the
remainder is recorded in `docs/backlog.md` §5:

- **Functional breaks**: `upload-setup/lib/storage.ts` carried three raw
  control bytes (NUL included) in a regex — the file read as *binary* to every
  grep-based gate, making it invisible to the very lint written above; now the
  escape text `[\x00-\x1f\x7f]` and a lint rule against control bytes.
  `lib/permissions.ts` declared `files:*` / `dev-mode:enable` keys **without**
  `ALL_PERMISSIONS` seeds — they could never be granted (upload/download 403
  forever) and their presence steered installers past the mail/upload skills'
  own "add key + seed" step; the keys now belong to their owning skills, and
  the unshipped `users:delete` seed (a checkbox granting nothing) is gone.
  `admin-setup.ts` now seeds via the idempotent `syncPermissionsIfNeeded()` —
  the old bare `createMany` wedged the bootstrap forever if a prior attempt
  died between seeding and role-creation (`skipDuplicates` doesn't exist on
  SQL Server).
- **More Radix leftovers, same shipped-bug class**: `role-form.tsx` fed the
  group checkbox Radix's `'indeterminate'` string — truthy, so a
  partially-selected permission group rendered fully checked; now Base UI's
  `checked` + `indeterminate` (the helper producing the Radix value is
  deleted). `nav-user.tsx` styled its trigger with `data-[state=open]` (Base
  UI emits `data-popup-open` — the open-highlight never fired);
  `combobox.tsx` had six dead `data-[state=…]` animation selectors
  (`data-open`/`data-closed` now); `tiptap-editor.tsx`'s link button used
  `window.prompt` → a kit Popover+Input.
- **Kit component fixes**: `ConfirmActionDialog` confirms destructive in red
  (`confirmVariant`, default `destructive` — was the primary/blue registry
  default); `date-picker` closes its popover on select (it used to stay open
  covering the "to" field); `truncated-text` drops a stray `{' '}` that skewed
  its overflow measurement; `query-state` retry icon `RotateCcw`→`RefreshCw`
  (RotateCcw = กู้คืน per the icon map); DataTable's row-range line formats
  through `formatNumber` ("1–20 จาก 1,248").
- **DESIGN.md §4 form/footer pass over the auth forms**: required `*` on every
  mandatory label, `Callout` for the forgot-password confirmation box,
  `IconAction soft-primary` for the set-password row button, role-form gets a
  ยกเลิก/บันทึก footer, `Badge` for its count pill, dead `done` state removed
  from admin-setup-form, `Button variant="link"` for "ลืมรหัสผ่าน?", size
  overrides (`h-10`, `size="lg"`, `font-bold`) dropped.
- **Dialog ladder sharpened** (template + conventions + design rules file):
  "ยาว" now explicitly includes any form whose list/checklist **grows with
  data** — long even if short today, so it goes in a `Sheet`/page, never a
  fixed-height Dialog. Encodes the exact judgment the role-form bug slipped
  through ("3 ช่อง" looked ≤6 while the permission checklist grew unbounded).
- **Drift & dead-ends closed**: `RoleInput.permissionKeys` renamed
  `permissionIds` (it always carried ids); `ActivityLogs` gains
  `@@index([createdAt]/[action]/[userId])` (the unbounded audit table had
  none); audit-log date filters get ตั้งแต่/ถึง labels; the auth rules file
  (`.claude/rules/ugt-nextjs-auth.md`) now **covers the admin UI components**
  (nav-user shipped its bug outside the rules' path globs) and states the
  Base UI contract + ConfirmActionDialog/IconAction/page-shell rules — the
  design rules file states the Base UI API rule too, since it is the one that
  loads on every UI file; `ugt-nextjs-full-setup` no longer re-asks the
  banned first-admin question and its Quick Rule restores Design to the
  install order; cicd's `admin-handoff.template.md` gains the
  "ผู้ดูแลระบบคนแรก" section auth §5.5 depends on; upload-setup's compose
  snippet switches from named volumes to `/srv/appdata` bind mounts (it
  contradicted cicd §2.8's ห้าม-named-volume contract) and declares its
  design-kit prerequisite; test-lint ships the `build` script + the
  `.gitignore` step its own verify demanded; database's `lib/env.ts` gains
  the client-block/runtimeEnv EXTENSION POINT that `NEXT_PUBLIC_BASE_PATH`
  keeps being lost to; `scope.ts` documents that `ownOrgCode` has no
  enforcing helper yet.

`ugt-nextjs-auth-setup`: the three admin pages finally follow the design
agreement they ship next to — DESIGN.md §4 says "DataTable only for tabular
data", yet the assets still rendered raw shadcn `Table` (extracted from an HRMS
snapshot older than HRMS's own DataTable upgrade). The preview (§13) had been
drawing DataTables for months; the assets now match it instead of the other way
around.

- `/admin/users` + `/admin/roles` → kit `DataTable` **client mode** (bounded
  master data fetched whole). New `components/users-table.tsx` holds the
  column defs (client code); the password column is `[METHOD: LOCAL]`.
  `roles-manager.tsx` drops the per-row Dialog mounts for one controlled edit
  dialog. The users page loses its `take: 200` cap — the table paginates now.
- `/admin/audit-logs` → **server mode**, the full contract: the page parses
  searchParams (`parsePageParams`/`parsePageSize` fallback 20 per the
  watch-table มติ, `parseTableQuery` allowlist `sortable: ['createdAt']`),
  queries Prisma directly — no separate API route — and redirects when `?page`
  runs past the end. New `components/audit-logs-table.tsx` renders toolbar
  filters (ชื่อผู้ใช้ → ช่วงวันที่ → action, กว้าง→แคบ มติ 2026-08-11) that push
  `q`/`from`/`to`/`action` to the URL; DataTable pushes `page`/`pageSize`/
  `sort`/`dir` itself. Date bounds are computed at `+07:00` (createdAt is an
  instant; the container runs UTC), the date→param round-trip reads local
  parts (never `toISOString` — the UTC+ off-by-one-day bug HRMS already paid
  for), and the action Select's options come from `distinct` values in the
  log, not a hardcoded list. `detail` JSON opens in a dialog, not only a
  title tooltip (mobile has no hover).
- SKILL.md §4 gains the second prerequisite: the org UI kit
  (`ugt-nextjs-design-setup`) must be installed before auth — full-setup's
  design → auth order already guarantees it; a standalone auth install into a
  kit-less project either runs design-setup first or knowingly downgrades the
  admin pages to plain `Table` as a recorded DESIGN.md deviation. §5.2 lists
  the two new assets; §8 gains the server-side-filter check.
- `docs/design-preview.html` §13 corrected to the real component behavior:
  audit-logs toolbar now shows the page-level filters (the preview drew only a
  search box — drifting from reality is the defect class 4.19.0 documented),
  its per-column filter icons are gone (server mode filters live in the
  toolbar), pagination reads 20 แถว/หน้า, and the client-mode tables show
  filter funnels instead of sort arrows (client mode has no sort toggle in the
  shipped component).

## 4.23.0 (2026-08-20)

Companion to ugt-core 2.5.0 (the 4-hour-setup field report). Three changes,
all about *how the work runs*, none about what gets installed:

- `ugt-nextjs-full-setup` gains **§2.5 Choose the run shape**: after the
  interview batch, propose ONE way to run the install — straight through
  (≤2 modules, fresh project) · chunked sessions of 1–3 modules with
  `/ugt-handoff` between (3+ modules or careful merges) · per-module
  subagents that follow the child SKILL.md and return only a summary +
  verify result. Splits stay sequential (modules share `package.json` /
  `schema.prisma`), §3 order unchanged. Codifies in writing that **the setup
  path never enters the superpowers pipeline** — each child SKILL.md is the
  plan, `verify.mjs` is the review.
- `CLAUDE-block.md`: the infrastructure row now excludes the *entire*
  pipeline (brainstorming/plans/TDD), not just brainstorming — TDD's broad
  trigger could still fire mid-install. New **Layer contract** subsection
  (feature = fresh session, never a subagent · merge = integration check
  only, no re-review · SDD ledger vs board/handoff are separate territories).
  The model-mode bullet now states the table wins over model advice inside
  superpowers skills.

## 4.22.0 (2026-08-20)

`ugt-nextjs-design-setup`: the scale question. Field report: an existing
project answered "คงของเดิมไว้ แต่ใช้ shadcn" and got a two-scale UI — legacy
48px inputs next to kit-default 28px controls in the same form. Density/sizes
were "deliberately not asked" (an org iron rule meant for fresh projects), and
the scan never measured the old UI's control metrics, so nobody chose which
scale wins. Four changes:

- **§Scale scan** in `references/interview.md`: measure the existing UI from
  real code across six dimensions — control size (height/padding/icon), shape
  (radius/border/shadow/focus ring), typography (control/label/heading sizes),
  density (form gap, card padding, table rows), form conventions
  (label/required/error placement), colors (already in the main checklist) —
  and present an old-vs-kit comparison table before asking.
- **ข้อ 9** (ชุด 3): when the measured scale differs from the kit, ask which
  scale wins — ยึดของเดิม (rebase kit, recommended) / ยึด kit (migrate old
  forms) / แยกโซน (never mix in one page) — with real numbers in the question
  and the cost of each path in the option descriptions. The un-chosen middle
  is explicitly named as the outcome that must never happen.
- **§Scale bridge**: how to rebase correctly — every dimension has exactly one
  source file (`ui/input|button|select|textarea`, `--radius`, `ui/table`,
  `ui/field`); per-page overrides are banned as the origin of round-two mess.
- `DESIGN.template.md` §4: the mira density line became a fillable
  `__CONTROL_SCALE__` agreement plus the scale rule (same-form controls equal
  height; sizes change only at `components/ui/*`).

## 4.21.0 (2026-08-20)

`ugt-nextjs-auth-setup`: SSO first-login hardening. Field report: a
production SSO login died with `unable_to_create_user`, and the error page
itself 404'd at the proxy — the user saw a blank nginx page. Root cause was
email drift (AD email domain differs from the stored row's email, e.g.
`@company.com` vs `@company.co.th`), a case `auth-flows.md` already documented
but the shipped `lib/auth.ts` never implemented. Four changes:

- `lib/auth.ts` `mapProfileToUser` now resolves the existing row by
  `ldapUsername` first and lets its email win (prevents the
  create-instead-of-link unique-constraint death), and throws a findable
  message when Keycloak sends no email at all.
- `lib/auth.ts` adds `accountLinking.requireLocalEmailVerified: false` —
  better-auth ≥1.6.11 blocks implicit linking into `emailVerified: false`
  rows (nOAuth fix), which every LDAP-upsert/admin-created row is. Safe here
  because self-registration is closed (มติ 2026-08-11).
- `lib/auth.ts` adds `onAPIError.errorURL` = `${basePath}/login` (the default
  `/api/auth/error` is computed WITHOUT the basePath — same trap as
  redirectURI and the reset link — and 404s behind a shared-domain proxy)
  plus an `onError` log so the real cause lands in `docker logs`.
  `login-form.tsx` maps `?error=<code>` to Thai messages; SKILL.md §5.5 wires
  the new `ssoError` prop.
- `scripts/verify.mjs`: new FAIL check (SSO without `onAPIError.errorURL`)
  and WARN check (no `ldapUsername` lookup in `mapProfileToUser`);
  `auth-flows.md` troubleshooting table gains the full
  `unable_to_create_user` checklist.

## 4.20.0 (2026-08-19)

`ugt-nextjs-auth-setup` no longer ships a second sidebar into projects that
already have one. Field feedback: installing into an existing project produced
a separate admin sidebar (the asset default) instead of new menu items in the
project's own nav. Three changes:

- `components/admin-nav.tsx` now exports **`ADMIN_NAV_ITEMS`** (menu data with
  per-item permission keys) separately from the `<AdminNav>` fallback sidebar,
  so an existing sidebar can merge the three admin items directly.
- `app/(admin)/layout.tsx` documents its two jobs — GUARD (always keep) vs
  SHELL (fallback only) — with an inline marker showing what to delete when
  the project's own shell wraps the admin pages.
- `SKILL.md` gains **§5.6**: detect an existing shell first; merge
  `ADMIN_NAV_ITEMS` + strip the shell from the admin layout when one exists,
  copy as-is only for shell-less projects. Plus §3 Q8: ask which existing
  menus should come under RBAC — declaring keys in `ALL_PERMISSIONS` is the
  registration step that makes them appear in the `/admin/roles` checklist;
  unregistered menus stay session-only by design.
- `scripts/verify.mjs`: the admin-pages check now suffix-matches
  `admin/<seg>/page.tsx` anywhere under the project instead of two fixed
  paths — a §5.6 install that nests `(admin)` under the project's shell no
  longer reports a false FAIL.

Validated with a 3-eval benchmark (existing-sidebar merge / fresh no-shell /
existing-menu RBAC) against the 4.19.0 snapshot: new skill 11/11 assertions,
old skill 8/11 — the old version reproduced the reported double-sidebar bug
in both existing-sidebar scenarios.

## 4.19.0 (2026-08-18)

`ugt-nextjs-auth-setup`'s `references/directory-enrichment.md` now states
up front that the standard pattern has **two separate HR views**, not one:
the employee/identity view (`lib/directory.ts`) and the authorize/approval
view (`lib/approval-chain.ts`). Previously that split was documented only in
`references/data-scope.md`, so a reader who opened `directory-enrichment.md`
alone had no signal a second view existed. Confirmed against `ugt-hrms`'s
real schema (`vwHR_SC_Employee` vs `HR_SC_AuthorizeEmployee_ms`) — the
existing column mapping in both asset files already matched; this was a
cross-reference gap, not a code gap.

## 4.18.0 (2026-08-16)

`ugt-nextjs-full-setup`'s `CLAUDE-block.md` no longer routes every "build a
feature / fix a bug" straight into the full superpowers pipeline
(brainstorming → plan → TDD → review). It now **sizes the work first** on the
same three signals `ugt-model-mode`'s `auto` preset already uses — ambiguity,
blast radius, risk domain. Small, unambiguous, low-risk work gets offered a
choice (full pipeline or a light version that skips brainstorming/plan but
keeps TDD + review); anything ambiguous, cross-module, or touching a risk
domain still goes full pipeline without asking. Fixes the previous
all-or-nothing behavior that made a one-file, well-understood bug fix pay the
same process cost as a multi-module feature.

## 4.17.0 (2026-08-16)

`ugt-nextjs-auth-setup`'s `assets/env.example` now ships
`NODE_TLS_REJECT_UNAUTHORIZED=0` **uncommented by default** — for projects
whose containers sit on a closed intranet with no outbound path to the
internet, Node couldn't verify the org's internal-CA Keycloak cert and SSO
failed with "Invalid OAuth configuration" every time until someone manually
uncommented the line. The comment above it now says plainly why it's on and
warns to remove it the moment the container gains any outbound access (npm
registry, external API, etc.) — it disables TLS verification for the entire
Node process, not just the Keycloak connection. `SKILL.md`'s Quick Rules table
updated to match (no longer "never by default").

## 4.16.0 (2026-08-12)

**Form validation convention — the last two audit-addendum items, closed
together** (they were always one story told from two sides). New
`pitfalls/references/form-validation.md`, loaded when building forms or the
Server Actions they submit to:

- **Two layers on purpose**: RHF + zod in the browser is UX; `safeParse` in
  the Server Action is the security boundary — an action is a public HTTP
  endpoint and TypeScript types are erased at runtime. HRMS runs this at 48
  boundaries.
- **Schema factory per form** in `lib/validations/`, messages injected —
  testable without next-intl, wording owned by the component. RHF
  `mode`/`reValidateMode` stay at library defaults (the old "org standard"
  merely restated them; the real rule is one line: don't override).
- **Choice values are literal unions** (`z.enum`) so fabricated values die at
  the boundary instead of landing in the database.
- **The rule with teeth — limits defined once**: HRMS keeps its form schema
  and action schema aligned by a comment and a promise; when they drift the
  user passes the form and gets rejected at save with nothing highlighted.
  Numbers/regexes/enums live in one module both schemas import. No new asset
  needed — the kit already ships the canonical example: `password-policy.ts`
  is one definition consumed by the reset form, the change dialog and the
  admin create action.
- pitfalls' description gains the symptom trigger
  ("ฟอร์มผ่านแต่บันทึกไม่ได้") and the reference table gains the row.

With this, the 2026-08-04 audit addendum is **fully closed**: react-query
(4.12.0) · zustand (4.15.0) · RHF/zod (4.16.0).

## 4.15.0 (2026-08-12)

**The zustand question is closed: rejected, with a client-state ladder in its
place** (มติ 2026-08-12 — the last open item from the 2026-08-04 audit
addendum besides the two form-validation ones).

The evidence made the call easy. HRMS — the larger production app — ships
zero stores. gov-boi's entire zustand footprint turned out to be one 18-line
store mirroring `selectedTaxId`, whose real source of truth is a **cookie**
written by a server action, with a single consumer and an in-file comment
admitting the rest was "for future use": a third copy of one value, bought
before anyone needed it.

- `pitfalls/references/data-fetching.md` gains **§0 Client-state ladder**:
  server data → React Query · filter/sort/page/tab → URL · one component →
  `useState` · a subtree → lift/Context · **a store library → not a standard,
  needs a dated project มติ first**. Stop at the first rung that fits.
- The audit addendum row is closed with the decision and the evidence.

Also: `stamp-kit-assets.mjs` now keeps a file's stamp version when its content
hash is unchanged — the stamp reads "the release this file last changed in",
which is what kit-sync's "ติดตั้งที่ X" report actually wants to say, and a
docs-only release no longer rewrites 84 asset files (this release proves it:
zero asset churn). `--check` validates presence + hash, not version equality.

## 4.14.0 (2026-08-12)

**New skill `ugt-nextjs-kit-sync` + version stamps on every copied asset** —
closing the systemic gap that assets are copied into projects and then sit
still while the plugin moves on (`/plugin update` refreshes the knowledge, not
the copies; HRMS kept a `scrollX` bug for weeks after the plugin fixed it).

The mechanism, per the maintainer's design (มติ 2026-08-11): check which side
is newer, then choose per file — update or merge.

- Every whole-file-copy asset (84 `.ts/.tsx` files) now carries two baked
  header lines: `// kit: <plugin> <version> · <skill>/<path>` and
  `// kit-hash:` (sha256-12 of the content excluding the stamp, LF-normalized
  so a Windows checkout doesn't read as an edit). Version answers "is the copy
  behind"; hash answers **"did the project touch it"** — the distinction that
  makes a safe proposal possible. Merged/pasted/appended assets
  (globals.tokens.css, prisma snippets, env.example) are deliberately
  unstamped: they never exist in a project as a whole file.
- `scripts/stamp-kit-assets.mjs` (repo): stamps at release, `--check` joins
  the release gate. README release steps updated.
- `check-kit-freshness.mjs` (in the skill, report-only, `--json` for the
  flow): classifies every stamped project file as **CURRENT** (equals the
  current asset — even when only the stamp label is old) / **UPDATE**
  (outdated, never touched → safe overwrite) / **MERGE** (outdated and
  modified — which by design includes placeholder-substituted files;
  indistinguishable from a real edit and the careful path is right for both) /
  **REMOVED** (asset retired or renamed → CHANGELOG). All four states proven
  against a fixture project before shipping.
- The skill flow: report → consent per file (or all) → UPDATE re-substitutes
  placeholder values pulled from the file being replaced; MERGE is a
  **semantic three-way merge with the CHANGELOG as the base narrative** —
  read the project's file, the new asset, and every CHANGELOG entry between
  the two versions, keep both sides, surface conflicts instead of picking the
  plugin's side. Stamps stay verbatim; merged files truthfully report MERGE
  again next round. Close-out = มติ in decisions.md + owning skills' verify +
  project tests.
- Files installed before this release carry no stamp; the skill matches them
  to assets by path and treats them as MERGE once — the first sync adds
  stamps.

## 4.13.0 (2026-08-11)

`ugt-nextjs-cicd-setup` follows the platform contract's new **Persistent
data** section (`ugt-core/contracts/cicd.md`): volume: interview ข้อ 7,
บล็อก `[VOLUME]` ใน compose, verify check, admin handoff — ตาม contract
Persistent data.

- SKILL.md §3 gains interview item **7. Volume?** — a path that must persist
  across deploys (e.g. uploads) → list them → uncomment `[VOLUME]` in both
  compose files; none → delete the block. §2.8 **Persistent data** restates
  the contract (bind mount under `/srv/appdata/<project>/<name>`, dev suffixed
  `-dev`, no named volumes, no secrets in a volume, no code bind-mounted over
  the image). §4.3 gains the corresponding cleanup step.
- Both `assets/docker-compose.yml` and `docker-compose.dev.yml` gain a
  commented `[VOLUME]` block under `ports:` (default: no volume) —
  `/srv/appdata/__PROJECT_NAME__/uploads` prod, `-dev` suffix for dev.
- `assets/admin-handoff.template.md`: the first-project-on-server appendix
  now also covers the one-time `/srv/appdata` bootstrap (`sudo mkdir -p
  /srv/appdata && sudo chown jenkins:jenkins /srv/appdata`) — every project's
  own path underneath is created by its Deploy stage.
- `scripts/verify.mjs`: the compose check now fails on any bind mount outside
  `/srv/appdata/`.
- `assets/Jenkinsfile` Deploy stage gains the `[VOLUME]` mkdir+chown block
  (ported from `ugt-python-cicd-setup`, after the `[DB]` migrate step, before
  `docker-compose up -d`) — without it §2.8's "Deploy stage สร้าง path + chown
  ให้ตรง UID" was unfulfilled and an uncommented compose volume hit
  `root:root` `PermissionError`.
- `scripts/verify.mjs`: the `[DB]`/`[SENTRY]` consistency checks no longer
  regex the whole Jenkinsfile — the header legend permanently mentions both
  tags in comments, so a project that correctly deleted the blocks still
  false-failed. They now test `jfActive` (pipeline body, comment lines
  stripped), the same fix the python/php verify scripts carry.

## 4.12.0 (2026-08-11)

**The four "rule exists, asset missing" gaps are closed.** Each had a
convention naming the required library with nothing to install, which in
practice means every project re-derives the setup and drifts.

- **React Query provider** (from HRMS `components/providers.tsx`, now standard
  in every install): `components/query-provider.tsx` — one QueryClient for the
  whole app, `staleTime 0` (org data changes from many hands; freshness beats
  fetch thrift), `retry 1`, and a `QueryCache.onError` that turns a mid-session
  401 into a `session-expired` event for auth's watcher instead of an error
  toast. With it: `lib/http-error.ts` (queryFns throw `HttpError`, never bare
  `Error` — the 401 routing depends on the status being attached) and
  `ui/query-progress.tsx` (top bar on **initial** fetches only; background
  refetches stay silent so the bar doesn't flash on every post-save
  invalidation; its nprogress CSS rides in the header comment).
  `pitfalls/data-fetching.md` now names the provider and the
  never-`new QueryClient`-in-a-page rule.
- **`ui/tiptap-editor.tsx`** — HRMS's editor verbatim (389 lines: toolbar,
  source mode, an `insert()` handle for server-built HTML like mail-template
  tokens). Ships only when the project has rich text; `@tiptap/*` ^3 set.
- **`ui/chart-example.tsx`** — a reference to copy-adapt-delete, not a shared
  component (charts are feature code; `npx shadcn add chart` provides the real
  primitive). What it teaches is the color rule with teeth: generic series →
  `--chart-1..5` in order; a series that *is* a status → the matching
  `--status-*`, so the chart and the StatusBadge on the table tell the same
  story in the same color.
- **`lib/motion.ts`** — the agreement's numbers (0.2s ease-out, ≤12px) as
  importable constants plus `fadeSlideUp(reduced)`/`fadeOnly()`, so pages stop
  inventing their own durations. The decision ladder is unchanged and stated
  in the file: don't animate → CSS → only then `motion`. HRMS's animated tab
  underline was NOT extracted — it is built on Radix and the kit is Base UI;
  the technique (layoutId + `useReducedMotion`) is cited instead.

Install wiring: `QueryProvider` joins the layout provider chain (outermost),
`@tanstack/react-query` + devtools + `nprogress` join the standard deps;
chart/tiptap/motion stay opt-in per project, listed with their triggers in
SKILL step 3.4 and the kit inventory.

## 4.11.0 (2026-08-11)

**One toolbar row** (มติ 2026-08-11). The maintainer flagged the three-strip
card header — filter row, then a half-empty search row, then chips — as
reading wrong, and it did: three scans for one job. The layout follows the
canonical shadcn DataTable toolbar now:

```
[search] [period] [org] [status]   …   [export] [columns]
[active-filter chips]                       ← only when filtering
─────────────────────────────────────────── ← the one divider
table …
```

- `data-table.tsx` gains a **`toolbarFilters` slot**, rendered right after the
  search box; page-level filters go there (wide → narrow) instead of a
  separate row above. The toolbar row wraps on narrow screens. Placement is
  layout only — a filter that changes which rows exist must still ride the
  server query (that rule is unchanged).
- Chips row survives on purpose: it is the one place per-column filters (from
  the header popovers) become visible and individually clearable — the
  "values shown in the controls, no chips" variant was considered and
  rejected for exactly that reason.
- The divider rule from earlier today simplifies to: the last control row
  present carries the single divider (chips when filtering, the toolbar
  otherwise).
- `conventions.md` §Page-level filter bar + §DataTable Toolbar rewritten;
  design SKILL §2.4 updated; preview specimen 4 redrawn (active filter shown
  with a primary border so "filtering is on" is visible even before the chips
  row). The org contract needed no change — it pins "same card, leading edge,
  wide → narrow", which this still satisfies.

## 4.10.0 (2026-08-11)

Two changes from the maintainer reviewing the admin pages against HRMS, plus a
preview rework.

**AD pre-registration removed** (มติ 2026-08-11, reverses part of 4.7.1/4.8.0):
`addDirectoryUserAction` and the AD branch of the "เพิ่มผู้ใช้" dialog are gone.
AD accounts behave exactly like SSO — the directory already has their data, the
row appears on first login, and the role is assigned from `/admin/users` after
that. Hand-typing an `ldapUsername` had only downside: one typo and the login
upsert creates a second user, leaving the role on a row nobody uses. HRMS's
`addHREmployeeAction` stays un-extracted, now by decision rather than omission.
The dialog is local-only again; `lib/directory.ts` keeps its two call sites
(LDAP login + SSO hook) — enrichment on login is unaffected.

**Permission checklist brought up to the HRMS shape** (มติ 13.3). The skeleton's
checklist was a flat two-column grid; HRMS's is the version that survived real
use. `role-form.tsx` now renders bordered groups with a **tri-state select-all
per group header** (with n/m counts), indented children, the **mono permission
key beside every label** — so what a dev reads in code is what an admin sees on
screen — and a total-selected pill. The pure helpers behind the tri-state
(`groupState` / `groupCheckedValue` / `toggleGroup`) are extracted verbatim as
`lib/permission-group-select.ts`.

**Preview section 13 redrawn inside the app shell.** All three pages (users,
roles, audit) now sit in the sidebar shell with a "ผู้ดูแลระบบ" nav group, as
they will actually appear; the roles specimen shows the HRMS-style checklist in
a Sheet (long form → Sheet, per the Dialog ladder) including an indeterminate
group header; the add-user dialog is local-only with the reasoning shown beside
it; disabled delete buttons demonstrate both blockers (system role · role still
in use).

## 4.9.0 (2026-08-10)

**Permission answers "may they"; nothing answered "whose data".** 4.8.0 put
`empCode` / `orgCode` / `superEmpCode` on the user row and stopped there — the
raw material for row-level scope with no layer that enforced it. That gap is the
most common hole in internal apps: a user passes every guard, edits `?empCode=`
to a colleague's, and reads their rows. The skill's own
`ugt-nextjs-pitfalls/references/hardening.md` already described the incident;
there was just nothing to reach for.

- `lib/scope.ts` (from `ugt-hrms/lib/services/employee-monitor-scope.ts` +
  the subtree walk in `hr-lookup.ts`): `resolveDataScope` →
  `isEmpCodeAllowed` for one record, `scopeWhere` for a list, both from the
  **same** scope object — a list filtered one way and a detail page checked
  another leaves a gap nothing on screen reveals.
  - An account with no linked `empCode` sees nothing; `scopeWhere` yields
    `{ in: [] }`, which is zero rows rather than all of them.
  - Out of scope answers **404** — 403 confirms the id exists.
  - `collectSubtreeEmpCodes` is pure and ships with `lib/scope.test.ts`
    covering the cases that regress in silence: multi-level teams, a cycle
    (real HR data has them, from keying errors), a null supervisor, and the
    unlinked account.
- `lib/approval-chain.ts` (from `workflow-resolver.ts` + `hr-lookup.ts`) reads
  the org **approval-chain view** — one row per step (`EmpCode` + `Seq`). It is
  a different object from the employee view, and `superEmpCode` there is only
  the denormalized direct supervisor: fine for team scope, wrong for routing an
  approval.
- **The two linked-server modules fail in opposite directions, deliberately.**
  `directory.ts` swallows and returns `null` — it runs during login, and an HR
  outage must not become "nobody can log in". `approval-chain.ts` rethrows —
  returning `[]` would save a request with no approver, tell the user
  "submitted", and leave it sitting until someone chases it weeks later.
  Callers must also separate `[]` (no chain configured → contact HR) from a
  thrown error (system down → retry); one message sends people to HR over a
  network blip.
- `verify.mjs` now flags a route or action that accepts an `empCode` from the
  client without resolving scope, a `scopeWhere` that does not constrain, a
  missing `scope.test.ts`, and an approval-chain lookup that swallows its error.
- Fixed a pre-existing inconsistency while here: the scope permission was
  documented as `resource:view-all` in `permissions.ts` and `hardening.md` but
  `resource:read-all` in `rbac.md`. Standardized on **`read-all`**, which is
  what the production code actually uses.

Not extracted, and the reference says so: HRMS's per-menu workflow config,
approval-chain snapshots taken at submit time, and its bulk `/admin/users/sync`
page. Those encode one organization's workflow rules, not an org-wide standard.

## 4.8.0 (2026-08-10)

**Identity now comes from the employee directory, not just the IdP.** SSO and
LDAP answer exactly one question — "who are you" — and the skill stopped there,
leaving three `EXTENSION POINT: enrich the user from your own directory` comments
and no mechanism. Every feature needing an employee code, department, position
or supervisor would have gone and queried the HR view itself, each mapping the
columns its own way.

- `lib/directory.ts`, generalized from `ugt-hrms/lib/hr-lookup.ts` (the
  HR-domain half — shift rules, leave quota, approval chains, subordinate BFS —
  stayed behind; that is feature code, not identity):
  `getDirectoryPerson` · `getDirectoryPersonByEmpCode` · `searchDirectory` ·
  `directoryUserFields`.
- Wired at all three points that create or refresh a user, from the **same**
  helper: `ldapLoginAction`, the SSO `session.create.after` hook, and
  `addDirectoryUserAction`. Separate implementations would leave SSO users and
  AD users with different columns filled, and nothing would surface it until a
  page needed the missing one. SSO must enrich in the hook — Better Auth drops
  custom fields returned from `mapProfileToUser`.
- The `user` model gains `empCode` · `fullNameThai` · `position` · `department`
  · `orgCode` · `superEmpCode`, documented as a **cache, not the source**, and
  refreshed on every login rather than once at signup — people change teams.
- **Every lookup returns `null` instead of throwing.** A dead HR server must
  degrade to "the Thai name is stale", never to "nobody can log in".
- `Prisma.raw` for the view name and column list, which are identifiers rather
  than values — interpolating them normally makes them bound parameters and the
  SQL fails. Nothing user-supplied ever goes near it. The SQL rules themselves
  (SELECT-only, CAST every column, no recursive CTEs) are not restated here;
  they live in `ugt-nextjs-database-setup` → `references/raw-sql-and-sp.md`.
- `addDirectoryUserAction` no longer asks the admin to type a name and email —
  it resolves them from the directory. Typed values would be overwritten at the
  person's first login anyway, so they could only ever be right by luck.
- Interview gains "is there a central employee database?" so answering *no* is a
  recorded decision rather than a silent omission, and `verify.mjs` checks the
  lookup fails soft, uses `Prisma.raw`, and is actually called from a login path.

## 4.7.1 (2026-08-10)

**User administration was missing entirely**, in both directions. 4.7.0
described the password policy as shared with "admin-create"; checking that claim
found no such thing, and pulling the thread found two holes that had been there
since local login was first offered:

- **No account could be created by hand at all.** `/admin/users` only listed
  users and assigned roles; `/admin/setup` promotes an already-logged-in user;
  there is no sign-up page. `USERS_CREATE` and `USERS_RESET_PASSWORD` sat in
  `ALL_PERMISSIONS` with nothing implementing them. A local-only project could
  not get its first person in.
- **Sign-up was open to anyone who could reach the app.**
  `emailAndPassword.enabled: true` publishes `POST /api/auth/sign-up/email` and
  nothing closed it.

`ugt-hrms` had already solved both — the skill just never extracted it. It is
extracted now, generalized:

- `createLocalUserAction` · `setUserPasswordAction` · `addDirectoryUserAction`
  in `lib/actions/admin-users.ts`, all on the org guard order, all audited
  (`users.create`, `users.password-set`), none putting a password in `detail`.
  `components/admin-user-actions.tsx` puts them on `/admin/users` as one
  "เพิ่มผู้ใช้" dialog that switches between a local account (with an initial
  password) and an AD account.
- **AD accounts can be pre-registered.** They already appear on the first
  successful bind, but a role often has to be in place before day one. The
  `ldapUsername` must match exactly what the person types at login — that is
  the key the login upsert matches on, so a typo produces a second user and the
  role sits on the row nobody uses.
- `emailAndPassword.disableSignUp: true`. This also blocks the server-side
  `auth.api.signUpEmail()` (verified in 1.5.4 — the check is inside the handler,
  no server bypass), which is why the admin action writes the `user` +
  `credential` rows itself with `hashPassword` from `better-auth/crypto`, the
  way HRMS does. That avoids a second problem in passing: `signUpEmail` mints a
  session for the account being created.
- An admin **sets a password directly** rather than mailing a link, because
  `ugt-nextjs-mail-setup` is optional and a project without it would otherwise
  have no recovery path at all. Every session of that user is revoked, and the
  cost — two people knowing one credential for a while — is stated in the rule
  file rather than left implicit.
- `scripts/create-first-user.ts` for the chicken-and-egg a local-only project
  hits: accounts come from `/admin/users`, which needs a login nobody has yet.
  It refuses to run once any user exists.
- `verify.mjs` fails on a missing `disableSignUp`, a missing
  `createLocalUserAction`, an admin action still calling `signUpEmail`, and a
  missing bootstrap script.

## 4.7.0 (2026-08-10)

**Local login is finally complete.** Until now a project could hand someone a
local account and had no way to let them recover it — the only path was an
admin editing the database. `ugt-nextjs-mail-setup` (4.4.0) removed the blocker.

- `lib/password-policy.ts` — **one** schema for length and complexity, imported
  by reset, change and admin-create. `lib/auth.ts` previously said complexity
  "belongs in Zod schemas on the create-user / reset-password forms", which is
  how three forms end up with three different rules and the loosest one becomes
  the real policy.
- `lib/actions/password.ts` — forgot / reset / change, each rate-limited and
  audited (`password.reset.requested` · `password.reset` ·
  `password.reset.refused` · `password.change` · `password.change.failed`).
- `lib/auth.ts` gains `sendResetPassword`, `resetPasswordTokenExpiresIn` (1h),
  `revokeSessionsOnPasswordReset` and `onPasswordReset`; `proxy.ts` makes
  `/reset-password` public; NavUser grows a **เปลี่ยนรหัสผ่าน** item that is
  hidden unless `authType === 'local'`; the login form grows "ลืมรหัสผ่าน?".
- `auth.password-reset` joins the mail templates, so the wording is admin-editable
  while the link button stays fixed chrome nobody can delete by accident.

Four decisions that are security, not preference, and are written down as such:

1. **The reset link is built from `token` + `NEXT_PUBLIC_BASE_PATH` by hand.**
   Better Auth's own `url` omits the Next.js basePath — the same trap already
   documented for the Keycloak `redirectURI` — so mailing it 404s, and only in
   production, where the basePath exists.
2. **Every email gets the same answer**, real or not. Anything else turns the
   form into a way to test who has an account.
3. **SSO/LDAP accounts are refused a reset.** Their password lives in the
   directory; a second app-local password beside it defeats the directory.
4. **Reset and change both revoke the user's other sessions.** People reset
   because they think someone else is in the account; leaving that session alive
   makes the reset theatre.

API note, verified against the better-auth **1.5.4** in `ugt-hrms/node_modules`
rather than from memory: `auth.api.forgetPassword` **no longer exists** — it is
`requestPasswordReset` now. The old name still type-checks and fails at runtime,
so `verify.mjs` fails on it explicitly.

Also fixed while adding the template: `mail-setup`'s "every key has a definition
and a default" check read the key list with a regex that stopped at the first
`]`. A `[METHOD: …]` comment inside the array would have closed the match early
and every key after it would have gone **unchecked in silence**. The regex now
anchors on `] as const`, and the array carries a comment saying why brackets
must stay out of it.

## 4.6.0 (2026-08-10)

**Excel/CSV export joins the UI kit** — extracted from `ugt-hrms`, where the
same ~120 lines were written twice (`access-monitor/export`,
`employee-monitor/export`) and drifted apart. Deliberately **not a new skill**:
export is ordinary feature work with no infrastructure, and
`ugt-nextjs-upload-setup`'s trigger evals confirm judges already route
"ปุ่ม export Excel" away from it 3/3 — a skill would have blurred a boundary
that works.

- `lib/export.ts` — one `ExportColumn[]` spec drives **both** formats, so CSV
  and Excel cannot disagree. HRMS proved why that matters: `employee-monitor`
  shipped a CSV with **15 headers and 13 values per row**, misaligned all the
  way down, because the header string and the row array were maintained
  separately. That class of bug is now unrepresentable.
- Three things the hand-written routes got wrong, fixed once:
  **no UTF-8 BOM** (Thai opens as garbage in Excel on Windows), **no formula
  guard** (a cell starting with `=`/`+`/`-`/`@` is executable — `=cmd|…` is a
  real attack against whoever opens the file), and **no row cap** on
  `employee-monitor` while `access-monitor` capped at 10,000. `exceljs` is now
  a dynamic import, so a CSV request no longer loads an xlsx parser.
- `ui/export-menu.tsx` — the dropdown, reshaped to the toolbar's icon-button
  form so it matches the column-settings button it sits beside; the filename
  now comes from the server's `Content-Disposition` instead of being guessed a
  second time on the client.
- `references/conventions.md` §Export — the route order (**session →
  permission → scope → zod → capped query → audit → build**) and the DO/DON'T
  table. The export bypasses pagination, which makes the scope check the only
  thing between a user and every row in the table.
- `assets/lib/export.test.ts` travels with the code — 4 assertions covering
  BOM, formula guard, negative numbers staying numeric, and column alignment.
- `scripts/verify.mjs` gains a check that fails on a hand-rolled export
  (`exceljs` or `text/csv` outside `lib/export.ts`); it stays silent in
  projects that export nothing.
- `docs/design-preview.html`: Export was drawn as a text button in the page
  header, which matched neither the kit nor HRMS. Moved into the table toolbar
  as an icon button — the preview drifting from reality is the same defect
  class this release is about.

Trigger-eval baselines run for the two 4.4/4.5 skills (3 judges, 27 queries
interleaved, randomized per judge): **mail 24/24 primary · upload 21/21 ·
negatives 36/36**, every negative landing on its expected owner unanimously.
No description changes needed.

## 4.5.1 (2026-08-09)

Two gaps in 4.4.0/4.5.0, both found by review rather than by a check:

- **The installer never asked about Upload.** Mail was in the module question;
  Upload only ever appeared in the child-skill table and the install order, so
  a run of `ugt-nextjs-full-setup` would have skipped it silently. Both are now
  asked as their own yes/no, phrased by what the app does ("ต้องส่งอีเมลแจ้งเตือนไหม",
  "ผู้ใช้ต้องแนบไฟล์ไหม") rather than by module name, and both default to **no** —
  each drags in real infrastructure (an SMTP relay to request; a volume plus a
  ~2 GB ClamAV container needing its own backup), so neither should arrive
  uninvited.
- **How an attachment links to its record was presented as a default when it is
  a business decision.** The path itself is always a column, and that stays
  fixed — but the polymorphic `entityType`+`entityId` shape the skeleton ships
  is one of three, and the schema said so nowhere. New
  `references/attachment-linking.md` lays out polymorphic vs a real FK per
  owning type vs a single column on the business table, with the trade-off that
  actually bites: polymorphic has **no FK protecting it**, so deleting an owning
  record leaves orphan rows that only the retention sweep will catch. The
  interview now asks, the schema comment says it is a choice, and the checklist
  requires the answer in `docs/project-context/decisions.md`.

## 4.5.0 (2026-08-09)

**New skill `ugt-nextjs-upload-setup`** — file attachments, the second runtime
gap. 4.4.0 recorded that this needed three org decisions before any code could
be written; they were made on 2026-08-09:

| Decision | Answer |
| --- | --- |
| Where files live | **Docker volume** |
| Which types | **All types, virus-scanned** |
| Downloads | **Permission-checked every request** |

Unlike every other skill here, **nothing was extracted** — `ugt-hrms` has no
upload path at all, so this is built from the decisions rather than from a
running implementation, and the SKILL says so.

What it installs: `lib/storage.ts` (volume paths derived from a generated
`yyyy/mm/<uuid>`, never from the filename, with a containment check) ·
`lib/virus-scan.ts` (clamd INSTREAM spoken directly over TCP — ~40 lines, no
npm client on the upload path) · an upload Route Handler · a guarded download
route · `lib/attachment-access.ts` (deny-all skeleton the project must
implement) · the `Attachments` model · a `FileUpload` component · the
Dockerfile/compose changes · `.claude/rules`.

The rules that carry the risk:

- **Scan before the volume, fail closed.** Bytes are scanned in memory;
  anything but a definite *clean* refuses the upload (503 when the scanner is
  down). A scanner that waves files through when it is broken is worse than
  none, because everyone believes files are checked. `verify.mjs` fails when
  `writeStoredFile` runs before `scanBuffer`.
- **Always `octet-stream` + `attachment` + `nosniff`.** "All types allowed"
  makes this non-negotiable: a virus-free `.svg` or `.html` served inline is
  stored XSS on the app's own domain.
- **Missing and forbidden both answer 404** — a 403 confirms the id exists.
- **Upload is a Route Handler, not a Server Action** — `bodySizeLimit` caps
  Server Actions at 1 MB and fails opaquely above it.
- The storage volume **is not covered by the database backup** and
  `docker compose down -v` deletes it; both go into `docs/admin-handoff.md`.

Also: `lib/format.ts` gains **`formatFileSize`** (1024-based, KB/MB/GB, `.0`
trimmed) — file sizes are numbers shown to users, so they belong in the central
formatter rather than being formatted inline. `ugt-nextjs-auth-setup` now ships
`files:create` / `files:read` alongside `dev-mode:enable`.

Install order is now `Database → Quality → Design → Auth → [Mail] → [Upload] →
CI`; Upload is opt-in and must precede CI, whose compose files it modifies.

## 4.4.0 (2026-08-09)

**New skill `ugt-nextjs-mail-setup`** — the first of the runtime-feature gaps
identified in the platform review. Extracted from `ugt-hrms`, where this exact
code sends every approval email in production.

What it installs: `nodemailer` over the org SMTP relay · admin-editable
templates (subject + body stored as one `AppSettings` row per key, in-code
defaults so mail works before anyone edits anything) · fixed email chrome
(card, header, greeting, status banner, CTA, "do not reply" footer) assembled
in code so an admin can change wording but never the layout or the disclaimer ·
`AppSettings` model · the `.claude/rules` file · `references/templates-and-tokens.md`.

Three production lessons carried over as enforced rules:

- **Dev mode is mandatory.** A user holding `dev-mode:enable` receives workflow
  mail themselves — CC dropped, `[DEV] ` on the subject, a banner naming the
  real recipients — so an approval flow can be tested end to end without
  notifying anyone. `verify.mjs` fails on any `sendTemplatedMail` call without
  an `actor`, because omitting it turns dev mode off silently.
- **Missing `SMTP_HOST` throws.** Without the guard nodemailer falls back to
  `localhost:25` and mail disappears with no error — checked by the script.
- **Every token is HTML-escaped.** `htmlVariables` is the single bypass, for
  server-built HTML only; the script fails when a user-typed token name
  (`reason`, `comment`, `note`, …) appears in that list.

Wiring: install order becomes `Database → Quality → Design → Auth → [Mail] → CI`
(Mail is opt-in and must follow Auth — it needs the session actor and adds
`dev-mode:enable` to `ugt-nextjs-auth-setup`'s permission list, which now ships
that key with a warning to grant it to testers only).

Not in scope, stated so it is not assumed: **file upload**. The review named it
alongside email, but `ugt-hrms` has no upload path at all — no `formData()`
handler, no volume, no storage dependency, only CSV/XLSX *exports*. There is
nothing to extract, and writing one would mean inventing answers to three org
decisions (where files live given `docker-compose` mounts no volume, size/type
limits and whether virus scanning is required, and whether downloads must be
permission-checked). Those go to the team before any code.

## 4.3.0 (2026-08-09)

**One scrollbar style for the whole org.** 4.1.0 said "delete `no-scrollbar`",
which leaves the OS scrollbar — chunky on Windows, invisible-until-hover on
macOS, different on every machine. `globals.tokens.css` now ships
`@utility scroll-thin` (6px, `--border` thumb, brightens on hover, Firefox +
WebKit), lifted from `ugt-hrms` where the same arbitrary-variant string was
pasted per call site.

- `SidebarContent`: swap `no-scrollbar` → `scroll-thin` (block-cleanup step in
  `references/layout-shells.md`, with the exact line to paste).
- `DataTable`: the sideways scroll container gets `scroll-thin` too, so the
  scrollbar that 4.1.0 turned on looks deliberate.
- `verify.mjs`: fails when `no-scrollbar` survives or when `globals.css` has
  no `@utility scroll-thin`; warns when `SidebarContent` carries neither.
  All four paths tested.

### Syncing a project that installed the kit before 4.3.0

The kit is copied into projects, so an update does not reach them. Nothing
here is urgent, but a project on an older copy is missing these — re-copy the
file, or apply the one-liner:

| What | Where | How |
| --- | --- | --- |
| Sideways scroll on wide tables (**the "data disappears" fix**) | `components/ui/data-table.tsx` | `scrollX` default `false` → `true`; add `scroll-thin` to the container |
| Filter chips as `Badge` | same file | the hand-rolled pill → `<Badge variant="secondary">` |
| Visible sidebar scrollbar | `components/ui/sidebar.tsx` | `no-scrollbar` → `scroll-thin` |
| `scroll-thin` itself | `app/globals.css` | copy the `@utility` block from `assets/globals.tokens.css` |
| Identity block | `components/nav-user.tsx` | new file from `ugt-nextjs-auth-setup` (projects with their own version: keep it, but check the two menu items and the two standard profile rows match) |
| Radius from the preset | `app/globals.css` | drop the org `--radius*` declarations, keep the preset's (see 4.0.0) |

`ugt-hrms` — the source of most of this kit — currently has the **old**
`scrollX = false` and the hand-rolled chip, so the table-clipping bug reported
from there is still live in that project until it syncs. Its sidebar already
matches (it removed `no-scrollbar` in `cf8cd53`, which is where the
`scroll-thin` style came from).

## 4.2.0 (2026-08-09)

**Every app now ships the same identity block.** Ported from `ugt-hrms`
`components/nav-user.tsx`, generalized — the HR-only parts (employee photo
lookup, Thai full name, emp-code / position / cost-centre rows) are gone and
come back through a single `extraRows` prop.

- New asset `ugt-nextjs-auth-setup/assets/components/nav-user.tsx`: sidebar
  footer button (avatar + name + email + `MoreVertical`) → dropdown with
  exactly two items, **บัญชีผู้ใช้** and **ออกจากระบบ** (spinner while
  pending; SSO routes to the backchannel logout, other methods to the plain
  one) → a read-only profile card.
- DESIGN.md §3 fixes the placement and both menu items, so "who am I / sign
  out" sits in the same spot in every app; §3 also describes the profile card
  (banner → avatar → name → role `Badge` → label–value rows, with **email**
  and **last login method** as the two rows every app has).
- **มติ 2026-08-09 — recorded exception**: the profile card may use per-row
  dividers (`divide-y`), which §4 forbids for detail dialogs generally. A
  profile is one short list; splitting it into sections would invent headings
  that carry no meaning. The exception is scoped to this card only.

**Badge, stated properly.** There are two components — `Badge` and
`StatusBadge` (itself `Badge variant="outline"`) — and "chip" is a *usage*, not
a third thing. DESIGN.md §4 now tables the five cases: status → StatusBadge ·
label/identifier → `Badge outline` · count → `Badge` + `tabular-nums` ·
removable filter chip → `Badge secondary` + ✕ · icon-free coloured label →
`Badge outline` + `TONE_STYLES`. All five are `rounded-full`.

**Sidebar count badges** are new to the agreement (มติ 2026-08-09): only for
menus holding **work waiting on that user**, `h-5 min-w-5 rounded-full px-1
text-xs tabular-nums`, **hidden at 0** (never a literal "0"), `99+` above 99,
and the number must come from a query already scoped to the user's
permissions — not a system-wide total.

**Radius `sm` was mislabelled.** The token comment and DESIGN called it
"chip 4px"; chips and badges are `rounded-full` and never touch it. Verified
against the registry: `sm` is for sub-elements *inside* controls — `size="xs"`
buttons, focus-ring targets that are not full buttons (a chip's ✕, the column
drag handle, the header sort button), tooltips, and sidebar menu items.
Corrected in `globals.tokens.css`, DESIGN.md §1 and the preview.

`docs/design-preview.html` grows two specimens: the five badge cases, and
NavUser + the profile card; the shell mock now shows count badges and the
NavUser footer.

## 4.1.0 (2026-08-09)

**Overflow — content must never disappear without a trace.** Reported from a
real project ("ข้อมูลใน DataTable หาย ไม่มี scroll") and confirmed in the code.

- `DataTable`: **`scrollX` now defaults to `true`.** It was `false`, and the
  wrapper applies `overflow-x-clip` in that case — so any table wider than its
  container had its trailing columns cut off with no scrollbar and no other
  hint. Passing `scrollX={false}` is still allowed but is now the opt-in, and
  `verify.mjs` fails unless a comment next to it explains why clipping is safe
  there. (The Y axis was already fine: the table has no `max-h` and the header
  is `sticky`, so it rides the page scroll.)
- **Sidebar**: the `sidebar-*` block ships `SidebarContent` with shadcn's
  `no-scrollbar` utility — verified to be `scrollbar-width: none` plus a
  hidden webkit scrollbar. A long menu scrolls but nothing tells the user
  more exists below. The block cleanup in `references/layout-shells.md` now
  requires removing it, and `verify.mjs` fails while it is present.
- DESIGN.md §3 gains an overflow table covering all four surfaces (table X,
  table Y, sidebar, topbar) with the shared principle stated once.

**Filter chips are `Badge` now.** The chips above the table were a hand-rolled
pill (`rounded-full border bg-muted px-2 py-0.5 text-xs`) — same idea as
`Badge` but a different height and font size, so filter chips did not match
badges elsewhere. They now render `<Badge variant="secondary">`, which is also
what `StatusBadge` builds on (`Badge variant="outline"` + tone + required
icon), so all three pill shapes finally come from one component.

`docs/design-preview.html`: every hard-coded `border-radius` inside the
specimen scope now uses the radius variables — the page was violating the
"ห้าม override ราย callsite" rule it teaches, and after the 4.0.0 switch to
mira's radii those literals no longer matched anything.

## 4.0.0 (2026-08-09)

**BREAKING — radius is now the preset's, not the org's** (มติ 2026-08-09).
`globals.tokens.css` no longer declares any radius; projects use what
`base-mira` ships.

The values were finally measured by running the org preset for real
(`shadcn init --preset b1ZzrZbs0`) instead of guessing — mira sets
`--radius: 0.45rem` (7.2px) and derives the rest by multiplication:

| role | mira (new) | org hand-set (old) |
| --- | --- | --- |
| chip `sm` (×0.6) | 4.32px | 4px |
| control `md` (×0.8) | 5.76px | 6px |
| card `lg` (×1) | 7.20px | 12px |
| overlay `xl` (×1.4) | 10.08px | 14px |

Small tiers were already all but identical — the real change is **cards and
dialogs get noticeably squarer** (12→7.2, 14→10.1). What the switch buys: one
knob (`--radius`) rescales everything, which the old setup could not do (its
four literals moved independently, and changing `--radius` only affected the
card tier — a trap documented in 3.4.0 and now gone).

Because the install replaces the `:root` block, three other places had to
change or projects would end up with **no** `--radius` at all and square
corners everywhere:

- `SKILL.md` merge step: explicitly carry over the preset's `--radius` line
  and leave its `@theme` radius scale untouched.
- `verify.mjs`: new check **`--radius survived the token merge`** (fails when
  the line was lost, warns when the `@theme` scale is gone), and the old
  "globals.css must not declare `--radius-2xl`" check is **removed** — the
  preset legitimately declares 2xl/3xl/4xl, so that check would have failed
  every project. The usage rule stays: source may only use the four agreed
  roles, `rounded-2xl` and up still fail.
- DESIGN.md §1 rewritten: radius comes from the preset, one knob adjusts it,
  changing it is a มติ.

All three checks were exercised against the real `globals.css` mira generated:
passes as-shipped, fails when `--radius` is stripped, fails on `rounded-3xl`.
`docs/design-preview.html` now renders the mira radii.

## 3.4.0 (2026-08-09)

**Correction to 3.3.0 — the radius comparison in that entry was wrong.**
3.3.0 said shadcn derives `sm/md/xl` from `--radius` as `−4/−2/+4px`. It does
not: shadcn derives them by **multiplication** — `sm ×0.6 · md ×0.8 · lg ×1 ·
xl ×1.4 · 2xl ×1.8 · 3xl ×2.2 · 4xl ×2.6` — with stock `--radius: 0.625rem`
giving 6 / 8 / 10 / 14px ([shadcn theming docs](https://ui.shadcn.com/docs/theming)).
The conclusion still holds and is now stated with the right numbers: our tiers
are **hand-set, not derived**, because mira puts controls at 28px, where a
derived `md` (9.6px at our `--radius`) reads as 34% radius-to-height instead
of 21%.

Two consequences that were never written down and are now in DESIGN.md §1:

- **Changing `--radius` does NOT rescale the tiers** here — it only moves
  `lg`/card, because the other three are literal values. Change a tier by
  editing its own line.
- **Only four tiers exist**: chip 4 · control 6 · card 12 · overlay 14.
  `--radius-2xl/3xl/4xl` are removed from `globals.tokens.css` — but removing
  them does **not** disable `rounded-2xl`, since Tailwind still ships its own
  defaults for those utilities. The real guard is a new `verify.mjs` check
  that fails on `rounded-2xl|3xl|4xl` in source and on any re-declaration of
  those variables in `globals.css` (tested on both failure modes plus the
  passing case).

Not verifiable from here, stated so nobody assumes: **whether the `base-mira`
preset ships its own radius values.** Styles clearly can carry radius —
public docs describe Lyra as zero-radius and Maia as larger-cornered — but
mira's exact numbers are not published, and our install replaces the whole
token block anyway, so the four tiers above are what a project actually gets
regardless of what the preset had.

## 3.3.0 (2026-08-09)

> **แก้ไขแล้วใน 3.4.0**: สูตร derive ของ shadcn ที่อ้างในหัวข้อนี้ (`−4/−2/+4`)
> ผิด — ที่ถูกคือคูณ (`×0.6 / ×0.8 / ×1.4`) ดูรายละเอียดใน 3.4.0


Two rules the agreement never stated, found by reviewing the preview page —
both are layout bugs that repeat on every form/detail screen until pinned:

- **`*` (required) must sit on the same line as its label.** Written because
  a label built as a grid container pushes the `*` onto its own row, leaving
  a red star floating above the field. DESIGN.md §4 now says the label line
  is a flex row, not a separate grid item.
- **label–value rows** (detail dialogs, summaries, data cards) are flex
  `justify-between` + `align-items:center`, column gap ≥16px, row height
  ≥~24px — a `StatusBadge` is taller than plain text and collides with the
  left-hand label without it.

Also documented, because the token file cited a section that did not exist:
**DESIGN.md §1 now carries the radius tiers** — control 6px (`--radius-md`) ·
card 12px (`--radius-lg` = `--radius`) · overlay 14px (`--radius-xl`) ·
chip 4px (`--radius-sm`), stated as **org values that deliberately replace
shadcn's derived scale** (shadcn derives sm/md/xl from `--radius` as −4/−2/+4;
the org pins tighter control corners to match mira density). Never override
per callsite.

`docs/design-preview.html` fixed for both layout rules and verified in a
browser: all three required labels keep `*` inline (18px single-line labels),
all four label–value rows are vertically centred with ≥110px column gap.

## 3.2.0 (2026-08-09)

**Fix — icon buttons in `DataTable` were two different sizes.** The four
pagination buttons hardcoded `size-8` / `h-8 w-8` (32px) while the toolbar's
column-settings button used the mira density default (28px) — visibly uneven
inside one table. All five now use `size="icon"` with no size override, and
the code carries a comment saying why an override must not come back.

Pinned so it cannot drift again (มติ 2026-08-09, ugt-core 2.2.0 carries the
stack-agnostic wording):

- DESIGN.md §4: pagination is rows-per-page + "หน้า X จาก Y" + four icon
  buttons, **no numbered page list**; icon buttons in a table are
  `size="icon"` only.
- `references/conventions.md`: new **Header cell anatomy** (drag handle →
  sortable label with direction indicator → per-column filter popover, with
  the auto-suppression rule when `serverPagination` has no `serverQuery`) and
  **Toolbar** / **Pagination** paragraphs.

`docs/design-preview.html` (repo-level) corrected to match the real
component — it had been showing a plain header row, text prev/next buttons,
and dialogs without the header/footer rules. Now shows the real header
affordances, the real pagination cluster, `FormDialog`'s bordered
header/scrollable body/bordered footer + built-in close ✕, and
`ConfirmActionDialog` deliberately without either.

## 3.1.0 (2026-08-09)

**Cross-feature consistency** — closing the gap between "the agreement was
installed" and "page 2 still looks like page 1" (ugt-core 2.1.0 carries the
stack-agnostic rules).

`ugt-nextjs-design-setup`:

- DESIGN.md §3 pins the **page-level filter bar**: inside the table's card,
  left-aligned, ordered period → org unit → status; page actions stay in
  `PageActions` top-right; control per the existing ladder and **never a bare
  `Input` as a filter** (free-text search is the DataTable toolbar's, not
  duplicated beside it).
- DESIGN.md §4: **every `<DataTable>` must pass a unique `id`** — column prefs
  persist only with one, so a table that forgets it silently behaves
  differently from every other table in the app. Turning a standard feature
  off now needs a reason that holds on any similar page.
- DESIGN.md §8: when a per-page UX choice becomes a **precedent** for later
  pages it is a มติ (§10) *and* gets written into the section it belongs to —
  the test is "must the next similar page do this too?". Plus the explicit
  reminder that design มติ live here, never in `project-context/decisions.md`.
- `scripts/verify.mjs` gains two real checks: a **fail** on any `<DataTable>`
  without an `id` or with a duplicated `id` (reported file:line), and a
  **warning** on an `<Input>` used as a search/filter control.
- `references/conventions.md`: new "Page-level filter bar" section and the
  DataTable "consistency obligations" block.
- `evals/evals.json` adds **evals 6 and 7 — a different kind of eval**: 1–5
  grade the install moment, 6–7 grade the agreement's actual purpose by asking
  for a *second* feature on a project that already has one, with no design
  instructions in the prompt, and checking the result against the first page
  (scaffold, filter placement, table config, StatusBadge, formatter) — plus
  the case where the second feature genuinely needs a new pattern and must
  record it as a precedent.

## 3.0.0 (2026-08-09)

**BREAKING — the naming + knowledge-architecture release** (pairs with
ugt-core 2.0.0). Renamed skills keep their old trigger words in the new
descriptions, so "บันทึก checkpoint" or "/ugt-nextjs-setup"-era habits still
route correctly.

Renames:

- `ugt-nextjs-setup` → **`ugt-nextjs-full-setup`** (the orchestrator no longer
  reads as a sibling of the `*-setup` children)
- `ugt-nextjs-quality-setup` → **`ugt-nextjs-test-lint-setup`** (no more
  collision with "Quality Gate", which belongs to clean-code/cicd)
- displayName → "UGT Next.js Platform"

Assets are now one convention everywhere:

- **Placeholders**: one system — `__X__` — in every asset (was 3 systems:
  `<x>`, `__X__`, `{{X}}`). Angle/mustache notation survives only as prose
  notation in docs. Verify scripts updated to match.
- **Mirror layout**: every asset sits at its destination path
  (`assets/lib/auth.ts` → `lib/auth.ts`, `assets/app/(admin)/…` →
  `app/(admin)/…`) — the auth copy table collapsed from 26 rows to a
  copy-the-tree rule + 4 exceptions.
- **Rules travel with their owner**: `.claude/rules/ugt-nextjs-{database,
  auth,ci,design}.md` are installed by their own child skill from
  `assets/rules/` — installing a single skill now also installs its rule.
- Every skill now ships both `evals.json` and `trigger-evals.json`
  (5 new trigger sets; baselines run at the release gate).

Knowledge architecture (see ugt-core 2.0.0 for the design):
`assets/state/` now ships `handoff.md` (new sections) + `model-mode.md` only;
`project-notes.md` is gone; the harness step invokes `ugt-context` to
bootstrap `docs/project-context/`; CLAUDE-block imports
`@docs/project-context/00-index.md`, tells sessions to read the relevant
context **before** entering the superpowers pipeline, to check `decisions.md`
before proposing direction changes, and to open `troubleshooting.md` before
debugging a strange error; the knowledge triage is now 4-way.

### Migration — existing v2.x projects (AI-executable; run after `/plugin update`)

1. `git mv .claude/state/checkpoint.md .claude/state/handoff.md` and
   `git mv .claude/state/mode.md .claude/state/model-mode.md`.
2. Create `docs/project-context/` by running **`ugt-context`** (existing
   codebase → scan path). Then move history into it:
   - `handoff.md` §Decisions entries → append to
     `docs/project-context/decisions.md` (keep dates/reasons verbatim), then
     delete the section; retitle sections to **In progress / Next / Open
     Questions / Done** and trim Done to ~10 rows.
   - `project-notes.md`: Error Patterns → `troubleshooting.md` · Deviations →
     `⚠ deviation` lines in `architecture.md` at the relevant section · Open
     Questions → `handoff.md` §Open Questions. Then delete
     `project-notes.md`.
   - If `docs/requirements-brief/00-overview.md` has a สถานะ column: move the
     feature rows + statuses to `docs/project-context/board.md` and drop the
     column from the overview.
3. Re-run `ugt-nextjs-full-setup`'s harness step (step 4–5 only) to refresh
   the CLAUDE.md block (new imports + rules) — project content outside the
   markers is untouched.
4. Verify: `node <plugin>/skills/ugt-nextjs-full-setup/scripts/verify.mjs`
   from the project root — it fails loudly on any leftover v2.x file.

Release gate (run before tagging): a scratch project on the v2.x layout
(checkpoint + project-notes + mode + old CLAUDE block + a brief with a สถานะ
column) fails verify with 5 actionable errors naming the migration; executing
steps 1–3 above verbatim lands it on **14/14 green**, with team content
outside the `ugt:start/end` markers untouched. A fresh harness install is
14/14 green as well.

## 2.9.3 (2026-08-05)

`ugt-nextjs-design-setup`: **company logo assets** join the kit —
`assets/brand/ube-logo-short.svg` (shell header) and `ube-logo-long.svg`
(with tagline — login/landing), both converted to `fill="currentColor"` so
CSS `color` tints them (brand blue, white-on-dark, any theme). The install
step copies them to the project's `public/brand/`, and DESIGN.md §3 gains
the usage rule (short = header, long = login/landing, ห้าม embed
logo รูปอื่น/สีเพี้ยน). Also fixes a leftover `radix-mira` mention in
conventions.md's kit inventory (missed in the 2.9.0 sweep).

## 2.9.2 (2026-08-05)

**Admin handoff becomes a standard FILE, not a chat message.** The external
setup work (Jenkins credentials/job/webhook, SonarQube projects/gate/webhook,
Keycloak client) was already surfaced with exact project-specific names — but
as a rendered table in chat, which users then had to copy for their admin
team. Now:

- New asset `ugt-nextjs-cicd-setup/assets/admin-handoff.template.md` — a
  plain-Thai, step-by-step handoff document: 1-minute overview table,
  per-system sections (exact credential IDs / project keys / Client ID /
  redirect URIs generated to match the project's settings), a fill-in
  **"ค่าที่ต้องส่งกลับ"** section the admin completes and returns (secrets
  explicitly routed to a secure channel, never into the file), and a closing
  checklist. Sections for unselected systems are deleted, not left blank;
  server-level first-project setup is an optional appendix.
- cicd-setup close-out now **writes `docs/admin-handoff.md`** into the
  project and tells the user to forward that file; chat summary is
  secondary. Raw per-system detail stays in the existing references.
- Parent `ugt-nextjs-setup` close-out: confirms the file exists with no
  `{{...}}` left; Auth-without-CI renders the Keycloak-only version.
- auth-setup (solo run, SSO client not yet created): renders its Keycloak
  request from `references/keycloak-client.md` into the same
  `docs/admin-handoff.md` (updating the section if the file already exists)
  — stays self-contained, no cross-skill file reference.

## 2.9.1 (2026-08-04)

`ugt-nextjs-design-setup`: polish from behavioral eval **iteration-2** on
the base-mira preset — both runs passed everything (verify 14/14, contrast
30/30 first-try, `next build` green with zero kit TS errors → the Base UI
port is proven on real projects; 9+ of iteration-1's 12 frictions confirmed
fixed by two agents independently). This release closes the six minor
frictions that remained, all doc-level:

- **Windows short-path is now the primary flow**, not a footnote — deep
  paths break both the shadcn CLI and Turbopack builds (MAX_PATH; junctions
  don't help): scaffold + run all CLI/build steps at a short real path,
  then move. Plus a recovery line for `--template next` dying mid-install
  (re-run init in existing-project mode after `npm install`).
- **Install order flipped: shell block BEFORE button variants** —
  `add <block>` prompts per existing file even with `--yes` (headless:
  `yes n |`), and a `y` would silently wipe just-applied variants.
- **theme-provider**: keep the preset scaffold's own file (superset of our
  asset — hotkey + disableTransitionOnChange); the asset is fallback only.
- layout-shells.md: mandatory `sidebar-*` block cleanup steps (move
  Provider composition into `app/(app)/layout.tsx`, delete demo samples,
  resolve the root `app/page.tsx` collision).
- globals.tokens.css ships `--font-heading: var(--font-sans)` and the merge
  instruction keeps preset `@layer`/`@theme` additions (cursor-pointer
  rule).
- Init step renames `package.json` `"name"` from the template's `next-app`.
- evals.json updated to the base-mira standard (eval-3's deviation fixture
  flips to radix-mira — the old standard is now the deviation under test).

## 2.9.0 (2026-08-04)

`ugt-nextjs-design-setup`: **standard base flips to `base-mira` (Base UI)**,
superseding the radix-mira มติ of the same day — the org preset
(`b1ZzrZbs0`) was deliberately authored on Base UI and the user confirmed
that intent, so the standard follows the preset rather than the other way
around. Minor bump: the shipped kit's component API changed.

- Init commands drop `-b radix` (and the docs now warn *against* adding it).
  Fallback becomes `--preset mira`. verify.mjs expects `style: "base-mira"`.
- Kit ported Radix → Base UI: `asChild` → `render` prop at 7 sites
  (combobox, data-table ×2, date-picker, truncated-text, theme-toggle) ·
  `icon-action.tsx` + `confirm-action-dialog.tsx` restored to their
  gov-boi-smart **Base UI originals** (the Radix-era `preventDefault`
  workaround on AlertDialogAction is gone — Base UI doesn't auto-close).
  Remaining kit files audited clean of Radix-only API. `grep asChild|@radix-ui`
  over assets/: 0.
- Provenance flips: gov-boi-smart (base-mira) is now the base-aligned
  reference; **ugt-hrms stays the DataTable reference but every sync now
  ports `asChild` → `render`** (recorded in conventions.md §Kit status).
- Scan checklist: `base-mira` = compliant, `radix-*` = recorded deviation.
- Historical trail kept in `docs/design-skill-draft.md` (superseded มติ
  struck through, not erased).

## 2.8.2 (2026-08-04)

`ugt-nextjs-design-setup`: the org now has its own **canonical shadcn
preset** (authored in the shadcn configurator, then verified by a live init
run) — init becomes
`printf '<name>\n' | npx shadcn@latest init --preset b1ZzrZbs0 -b radix --template next --pointer --yes`
for greenfield (scaffolds the Next app too — no separate create-next-app),
same command without `--template next` for existing projects. Verified
output: `radix-mira` + `lucide` + `rtl:false` + menu default/solid/subtle +
neutral. Two live findings baked into the docs: **`-b radix` is mandatory**
(the preset code was authored on the Base UI side — without the flag it
yields `base-mira` and the Radix kit breaks), and `--template next` has a
project-name prompt `--yes` doesn't cover (hence the `printf` pipe). The
generic `--preset mira -b radix` invocation stays documented as fallback.
Post-init verification expanded: `rtl: false` + `menuColor: "default"` join
the lucide check. DESIGN.template §1 now records the menu agreement
(Default / Solid / Subtle) from the preset.

## 2.8.1 (2026-08-04)

`ugt-nextjs-design-setup` hardening from the first behavioral eval run
(2 evals × with/without-skill on real scaffolds; with-skill passed 14/14
assertions + verify + contrast + build in both — but only by improvising
past 12 frictions, all now fixed; baselines scored 2/14, confirming the
skill carries org knowledge, not general competence):

- SKILL.md: the real init invocation (`npx shadcn@latest init --preset mira
  -b radix` — "style radix-mira" is not a CLI flag) + force `iconLibrary`
  to lucide and strip `@hugeicons/*` (the mira preset's default) + Windows
  MAX_PATH/`subst` hazards note.
- **`form` → `field`**: radix-mira's `form.json` is an empty stub — install
  list, template, rules, and conventions now all say `ui/field`
  (still zod + react-hook-form).
- npm deps pinned (`@tanstack/react-table@^8` — v9 renames the kit's API —
  `date-fns@^4`) + `react-hook-form zod lucide-react` added explicitly.
- `button-variants.md` now ships the **`field` variant** (kit date-picker
  needs it; today's registry button dropped it — was a build breaker) and
  the template sanctions it.
- `globals.tokens.css`: dark `--ring`/`--sidebar-ring` now derive from
  `{{PRIMARY_DARK}}` instead of hardcoded indigo.
- interview.md documents the **brand-color AA trap** (mid-lightness brand +
  "dark primary lighter" + near-white foreground can't all pass AA) with the
  sanctioned fix: flip dark `--primary-foreground` to a dark brand tone, as
  a มติ.
- Exact `app/layout.tsx` next/font snippet now in SKILL.md (the old text
  pointed at a template section that had no snippet) + **root
  `TooltipProvider` requirement** (radix-mira Tooltip doesn't self-wrap;
  sidebar tooltips crash prerender without it).
- New asset `components/theme-provider.tsx` (next-themes wrapper — was
  improvised in both eval runs).
- `lib/format.ts`: locale now defaults to `'th'` (ไทยล้วน projects no longer
  pass it on every call).
- conventions.md: added ถูก/ผิด code-example pairs for the five most common
  violations (StatusBadge, DataTable, formatter, size default, IconAction).

## 2.8.0 (2026-08-04)

`ugt-nextjs-design-setup`: the **full-option DataTable** lands, closing
2.7.0's known gap — built and tested inside ugt-hrms first (PR #166: 10 new
tests, components/ui 62/62, tsc + next build clean), then synced back as the
asset (de-i18n'd to Thai literals like the rest of the kit):

- Server mode done right: new `serverQuery` prop — sort/filter/paginate all
  through URL state (`lib/table-query.ts`); legacy `serverPagination`-only
  tables get per-column filter UI suppressed (partial-page guard).
- Per-column popover filter + active-filter chips (per-chip ✕ + clear-all),
  multi-column AND.
- Column drag-reorder (dependency-free, keyboard-accessible) + hide/show
  (Settings2 popover) + localStorage prefs via the new `id` prop
  (`lib/table-prefs.ts`) + reset-to-default.
- Page size default 10, options 10/20/50; `lib/pagination.ts` upgraded to
  the HRMS-adapted version (`parsePageSize` clamps URL-supplied sizes to the
  option set).
- Trigger-evals baseline recorded: 42/42 primary across 3 judges
  (text-isolated, 7 distractors) — no description change needed.

## 2.7.0 (2026-08-04)

New skill: **`ugt-nextjs-design-setup`** — the design agreement installer,
rendering ugt-core's new `contracts/design.md` (1.5.0) for Next.js. Extracted
from `ugt-hrms` (the reference implementation) and `gov-boi-smart` (whose git
history — two full rethemes — is the reason the skill runs *before* UI
exists). Full evidence trail: `docs/design-skill-draft.md` in this repo.

- Interview (defaults on every question, "ตามมาตรฐานทั้งหมด" fast path) →
  generated `docs/DESIGN.md` with a dated decision log; existing projects get
  scan → draft agreement → recorded Deviations (migrate/grandfather) instead
  of a silent reformat.
- Installs: shadcn `radix-mira` config, org tokens (indigo primary,
  semantic-6 `--status-*` set, WCAG-AA-verified — `scripts/check-contrast.mjs`
  re-verifies on every color change), Inter + Noto Sans Thai, app shell from
  shadcn blocks, the org UI kit (DataTable, FormDialog, StatusBadge,
  IconAction, ConfirmActionDialog, date pickers, combobox, detail-*,
  query-state, merged `lib/format.ts`), and the `.claude/rules/
  ugt-nextjs-design.md` harness rule so the agreement outlives the session.
- "sync ข้อตกลง design" mode: after a plugin update, diff the project's
  DESIGN.md against the contract and record มติ — never overwrite.
- Plugin now declares the **shadcn MCP server** (`.mcp.json`) so component/
  block installs browse the live registry.
- `ugt-nextjs-setup` (parent): install order is now Database → Quality →
  **Design** → Auth → CI — design must precede auth because auth generates
  themed pages.
- Known gap, deliberate: the shipped `ui/data-table.tsx` is the HRMS build;
  the full-option merge (URL-state server mode + per-column popover filter +
  dnd + localStorage prefs) is being built and tested inside ugt-hrms first
  (มติ 2026-08-04) and will replace the asset when it lands.

Real-deployment feedback: `ugt-nextjs-auth-setup` shipped the RBAC data model
and the permission-check plumbing, but never the pages to actually manage it.
Confirmed while investigating — `references/rbac.md`'s own documented
first-admin bootstrap flow redirects to `/admin/users`, and the shipped
`admin-setup-action.ts` redirected to `/` with an "adjust to your admin
landing page" comment, because the page it was supposed to land on never
existed.

- New route group `(admin)` — `/admin/users` (list + inline role assign,
  can't change your own role), `/admin/roles` (create/edit/delete + a
  permission-checkbox grid grouped by `permission.group`; the system
  `Administrator` role can't be edited or deleted), `/admin/audit-logs`
  (read-only `ActivityLogs` viewer). All three follow the existing
  session → permission → action → audit-log Server Action contract; the
  section layout hides nav items per-permission (UI only — every action still
  gates server-side).
- New `lib/permissions-sync.ts` (`syncPermissionsIfNeeded`) — `rbac.md`
  already recommended this upsert-on-request pattern for permissions added to
  `ALL_PERMISSIONS` after bootstrap; it was never actually shipped as code.
  Wired into `app/(admin)/layout.tsx`.
- Bootstrap now redirects to the real `/admin/users` instead of `/` (both
  `admin-setup-action.ts` and the setup page's "already initialized" check).
- `scripts/verify.mjs` — checks the three admin pages exist, the bootstrap
  redirect isn't still pointing at `/`, `syncPermissionsIfNeeded` is both
  defined and called, and both role mutations check `isSystem`.
- `references/rbac.md` — new "Ongoing admin pages" section (route table +
  guards); the permission-sync section now points at the shipped file instead
  of describing a "recommended pattern" that didn't exist yet.
- Scope, decided with the user rather than assumed: users page is list +
  assign-role only, no "create user" button (SSO/LDAP auto-provision on
  login; Local method has no self-registration in this skeleton either — a
  known gap, out of scope here) · roles page gets full CRUD with a permission
  checkbox grid · audit-log viewer included.

## 2.5.0 (2026-08-03)

Feedback from a real deployment: local `docker compose` testing had no env
file to read, and the admin handoff at the end of setup was three separate
documents instead of one table with this project's actual names.

- **`ugt-nextjs-cicd-setup`** — new step 4.5 creates local `.env` (mirrors
  `.env.local` + `APP_PORT=<prod port>`) and `.env.dev` (+ `APP_PORT=<dev
  port>`), both gitignored, so `docker compose up` / `docker compose -f
  docker-compose.dev.yml --env-file .env.dev up` work locally without a
  Jenkins deploy. `docker compose` auto-loads a file literally named `.env` —
  it never reads `.env.local`, which is why this was missing.
- New `references/external-config-handoff.md` — the Jenkins credential list,
  SonarQube project/gate setup, and Keycloak client request, previously three
  separate reference docs, collapsed into **one table** using the same
  `__PROJECT_NAME__`-style placeholders the skill already substitutes
  elsewhere, so the admin gets exact names instead of a prose summary. Wired
  into `ugt-nextjs-setup`'s close-out step as the mandated final output.
- `scripts/verify.mjs` — new check that `.env`/`.env.dev`/`.env.local` are
  gitignored and `.env.example` isn't accidentally caught by a broad
  `.env*` rule.
- **`ugt-nextjs-auth-setup`** — `assets/env.example` gains a commented-out
  `NODE_TLS_REJECT_UNAUTHORIZED=0` for local dev against an internal-CA
  Keycloak/LDAP (the gotcha was already documented in
  `references/keycloak-client.md` but never actually in the template).
  Off by default, loud warning against ever uncommenting it in `.env`/the
  prod Jenkins credential — it disables TLS verification process-wide, not
  just for one connection.

## 2.4.0 (2026-08-03)

Harness refresh for `/ugt-mode auto` (ugt-core 1.4.0). Existing projects: run
`/ugt-nextjs-setup` again to refresh the block, or just run `/ugt-mode auto`
directly — the skill rewrites `mode.md` wholesale anyway.

- `assets/state-mode.md` + `assets/CLAUDE-block.md` — preset list becomes
  `easy|default|god|auto`; dispatch wording broadened to cover Agent Teams
  teammate spawns ("dispatching a subagent or spawning a teammate")
- `scripts/verify.mjs` — the `Current mode:` check accepts `auto`

## 2.3.0 (2026-08-03)

Two new triage rows in the CLAUDE.md block. Existing projects: run
`/ugt-nextjs-setup` again to refresh the block (project content outside the
markers is untouched, as always).

- `assets/CLAUDE-block.md` — "Which skill, when" gains a **read-only work**
  row: answering questions about code/docs/config goes directly, with an
  explicit note that superpowers' "1% chance → must invoke" rule does not
  apply to read-only work. Without this, the always-loaded `using-superpowers`
  dispatcher could pull `brainstorming` into a plain question and start a
  design interview nobody asked for (observed in practice; the existing
  "small task" row only covered edits, not reads).
- `assets/CLAUDE-block.md` — "Which skill, when" also gains a
  **requirements-folder** row: starting from a requirements folder to produce
  the committed per-feature brief routes to `/ugt-requirements` (new in
  ugt-core 1.2.0), then features go to the superpowers pipeline one at a
  time. The read-only row deliberately excludes brief *production* — a quick
  question about the docs stays direct, producing the brief artifact is the
  skill's job.

## 2.2.0 (2026-07-30)

Harness additions for the `/ugt-mode` skill (ugt-core 1.1.0) plus a task-triage
rule. Existing projects: run `/ugt-nextjs-setup` again to refresh the CLAUDE.md
block, or just run `/ugt-mode default` once (creates `mode.md`; the block
import can wait for the next refresh).

- `assets/state-mode.md` — new skeleton → `.claude/state/mode.md` (create once,
  never overwrite; owned by `/ugt-mode` afterwards): per-task-type subagent
  model routing, shipped on the `default` preset
- `assets/CLAUDE-block.md` — new "Model mode" section importing
  `@.claude/state/mode.md`, and a triage row in "Which skill, when": small
  tasks (typo, doc edit, config value, one-line fix at a known spot) go
  directly, skipping the superpowers pipeline — auto-loading rules still apply
- `ugt-nextjs-setup` — `state-mode.md` added to the step-4 asset table;
  `scripts/verify.mjs` checks `mode.md` declares a valid mode (warn-only when
  absent, so pre-2.2.0 installs stay green)

## 2.1.1 (2026-07-30)

- ugt-nextjs-setup: document coexistence with Next.js 16.3+ auto-generated
  agent files — next dev upserts its own managed block (BEGIN:nextjs-agent-rules
  + @AGENTS.md import) into CLAUDE.md preserving content outside it (verified
  against the Next.js ai-agents guide); commit that block, never edit it, and
  never nest the ugt block inside it. Opt-out: agentRules: false.

## 2.1.0 (2026-07-30)

New skill **`ugt-nextjs-pitfalls`** — production-bug lessons for feature code,
distilled from the source HRMS project's bug-fix log and conventions
(audit: `docs/app-patterns-audit.md`). Auto-loads via `paths` on
`app/`, `components/`, `lib/` edits, same mechanism as `ugt-nextjs-clean-code`.

- `references/dates-timezones.md` — Date→string binding for MSSQL SP/linked-server
  params (`toLocalYmd`), anchor-matched getters, wall-clock vs instant
  formatters, CE-storage + BE-display via central helpers
- `references/data-fetching.md` — React Query × Server Actions
  (`revalidatePath` doesn't touch the client cache), dataset filters re-fetch,
  stable `data` identities (`'use no memo'` × React Compiler), basePath client
  fetch prefix, API envelope
- `references/hardening.md` — server-side scope overrides, ownership =
  identity match, fail-closed gates, cron date-guards, DTO literal unions,
  effective-value pre-fill, i18n checklist
- `scripts/verify.mjs` — greppable checks (bare `/api` fetch, empty
  `SelectItem`, swallow-catches, inline `±543`, anchor-suspect serializers,
  selectable tables missing `getRowId`)

Curation note: items already covered by framework defaults/docs (RSC-by-default,
RHF default modes, `getRowId`, adjust-during-render) were kept only as one-line
Quick Rules or dropped — see the audit's curation pass.

Trigger evals: `evals/trigger-evals.json` — 20 queries × 3 judges; iteration 0
= 54/60 (missing "wrong row selected" / "stale code after edit" symptoms in
the description), description fixed, iteration 1 = 60/60.

Also in this release — `ugt-nextjs-auth-setup/references/auth-flows.md`
addenda from the same audit: resolve SSO identity by `ldapUsername` (existing
row's email wins; `unable_to_create_user` on email drift),
`accountLinking.requireLocalEmailVerified: false` for sync-created users, and
don't enforce `ldaps://` for private-network AD (3 new gotcha-table rows).

## 2.0.0 (2026-07-29)

**Breaking at the plugin level, invisible at the project level.** The
stack-agnostic pieces moved to the new `ugt-core` plugin, which this plugin now
declares as a dependency — `/plugin update` pulls it automatically, and target
projects need **zero** changes (`/ugt-checkpoint` keeps its name; installed
CLAUDE.md/rules/state files stay valid untouched).

Moved out (now in ugt-core v1.0.0): `skills/ugt-checkpoint/`,
`hooks/hooks.json`, `scripts/audit-log.mjs`,
`references/org-managed-settings.md` (→ `ugt-core/contracts/`). The only
content edit in the remaining six skills is the IT-doc pointer in
`ugt-nextjs-setup` step 4.6.

If you consume this plugin by folder copy (README mode B), copy **both**
`plugins/ugt-core` and `plugins/ugt-nextjs-platform` from now on.

## 1.0.0 (2026-07-27)

First release. Extracted from a production HRMS project, rebuilt clean — no
references to the source project's private skills or Copilot-era instructions.

### Skills (7)

- `ugt-nextjs-setup` — parent installer: one interview batch, routes
  Database → Quality → Auth → CI, installs the harness layer, refuses
  non-Next.js stacks instead of adapting
- `ugt-nextjs-database-setup` — SQL Server via Prisma: naming conventions, audit
  columns, reserved-word guard, raw-SQL/SP patterns, migration playbooks
- `ugt-nextjs-quality-setup` — Vitest (JUnit + lcov) / ESLint / Prettier /
  husky + lint-staged, wired to the exact script names the pipeline calls
- `ugt-nextjs-auth-setup` — Better Auth SSO (Keycloak) / AD-LDAP / Local + RBAC +
  audit logging + first-admin bootstrap; every production redirect-loop and
  cookie gotcha documented with its fix
- `ugt-nextjs-cicd-setup` — 10-stage Jenkins pipeline, SonarQube Quality Gate
  (blocking), OWASP DC, two-image Docker deploy, `/api/health` route
- `ugt-nextjs-clean-code` — pass the Quality Gate on the first scan; auto-loads on
  `.ts`/`.tsx` edits via `paths` frontmatter
- `ugt-checkpoint` — team state in `.claude/state/` + the 3-way knowledge
  triage (project notes / PR upstream / auto memory)

### Harness layer (installed into target projects by ugt-nextjs-setup)

- `CLAUDE.md` block between `<!-- ugt:start/end -->` markers (updatable
  without touching team content), importing team state via `@`
- `.claude/rules/ugt-{database,auth,ci}.md` with `paths:` frontmatter —
  loaded by the runtime when matching files are touched
- `.claude/state/{checkpoint,project-notes}.md` skeletons (created once,
  never overwritten)
- `.claude/settings.json` — marketplace + plugin declaration so cloning
  prompts the install, plus a starter deny/ask permission set

### Plugin-level

- Audit-trail hooks (`PostToolUse` / `PostToolUseFailure` /
  `InstructionsLoaded`) appending metadata-only JSONL to `.claude/logs/` —
  deliberately never logs file contents or tool inputs
- `scripts/verify.mjs` per skill — each Verification Checklist as one
  runnable command; tested against a real production project and negative cases
- `evals/evals.json` per skill — 18 cases / 118 assertions; iteration-1
  results: with-skill 34/34 (100%) vs without-skill 18/34 (53%)
- `evals/trigger-evals.json` — 20-query trigger-boundary regression set;
  baseline 60/60 correct
- `references/org-managed-settings.md` — the hard-boundary deployment guide
  for IT (managed-settings.json), stated plainly as outside the skill's reach
