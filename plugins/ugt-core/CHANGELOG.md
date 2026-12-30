# Changelog — ugt-core

## 2.35.0 (2026-12-30)

- `/ugt-map`: โปรเจคที่ deploy ก่อนมี `deploy-status.json` มีปุ่ม "เติมสถานะจากงานที่ผ่านมา" → `/ugt-handoff เติมสถานะแผนที่`
- `/ugt-handoff`: ขั้นใหม่ `references/status-backfill.md` หาหลักฐานจาก handoff, board และผล build ใน Jenkins แล้วให้ยืนยันตารางเดียวก่อนเขียนไฟล์ · board ว่างก็ร่างแถวให้ · ไม่เดาจาก git เพราะมี `Jenkinsfile` ใน `main` แล้วไม่ได้แปลว่าขึ้น prod และ build เขียวอย่างเดียวไม่ได้แปลว่าวาง nginx แล้ว
- แก้: เลขข้อผิดช่วงใน `deploy-status.json` เคยทำให้ provision ไม่จดอีกเลย · โปรเจคไม่มี dev เคยถูกบอกให้ส่งงานเข้า `develop` · `/ugt-help` อ่าน `deploy-status.json` แล้ว จึงแนะนำตรงกับแผนที่

## 2.34.0 (2026-12-30)

- `/ugt-map`: ขั้นตั้งค่า server, ทดสอบบน dev และขึ้น prod ติ๊กให้เองจาก `docs/project-context/deploy-status.json` เดิมต้องกด "ทำแล้ว" ทีละข้อ · ไม่มีไฟล์นี้ยังกดเองได้เหมือนเดิม · ไม่มี dev → ข้าม Build dev และทดสอบให้เอง · ผลทดสอบที่ไม่ผ่านชนะติ๊กเก่า
- provision จดเลขข้อลงไฟล์นั้นเองเมื่อรันครบทุกส่วนและไม่มี 🔴 (dry run ด้วย) เก็บแค่เลขข้อกับวันที่ ไม่มี host หรือ secret · backup จดเมื่อผู้ใช้ยืนยัน
- โปรเจคเดิม: รัน provision แบบ dry run ให้ได้ 0 รายการและไม่มี 🔴 หนึ่งครั้งก็ได้ไฟล์นี้
- test ใหม่ของแผนที่: `hooks/map/stages.test.mjs`

## 2.33.1 (2026-12-25)

- hook `keep-merge-button`: ปุ่ม merge ในช้อยยังหายอยู่ เพราะแอปวาดปุ่มจากคำสั่งเดิม ไม่ใช่ค่าที่ hook แก้ → เปลี่ยนเป็นให้ Claude เรียกใหม่ด้วยปุ่ม "Merge เลย"
- `/ugt-help` บอกว่าแผง `/ugt-map` เปิดเองเมื่อไร

## 2.33.0 (2026-12-25)

- provision `--update-env dev|prod`: ทับ credential `env-<project>` ใน Jenkins ด้วยไฟล์ในเครื่อง เดิมต้องไปอัปโหลดเองในหน้า Jenkins · ต้องระบุ environment เสมอ เพราะ Jenkins ไม่ให้อ่านไฟล์เดิม จึงเทียบหรือกู้คืนไม่ได้ · ตรวจค่าที่ยังไม่กรอก, `sa` และ database ซ้ำก่อนทับเหมือนตอนสร้าง
- skill `ugt-provision` มีทางสั้นสำหรับโปรเจคที่ใช้งานอยู่แล้ว: แก้ `.env` → อัปเดต credential → build
- provision: ไม่ใส่ `--like` ใช้ `ugt-hrms` ตามที่ skill บอก เดิม script หยุด
- eval ใหม่ `provision-env-changed`

## 2.32.1 (2026-12-25)

- provision `--no-dev`: client ของ prod รับ `localhost:3000/<project>-dev` ด้วย เดิมเครื่องนักพัฒนา login ไม่ได้ · ข้อความเมื่อมีไฟล์ dev ค้างบอกทางออกทั้งสองกรณี
- eval ใหม่ `provision-no-dev`

## 2.32.0 (2026-12-25)

- provision: `--no-dev` สำหรับโปรเจคที่ตั้งใจมีแค่ prod — สร้างครบทุกส่วนเฉพาะ prod แล้วข้ามข้อ 7–8 · เดิมบังคับสร้าง `-dev` คู่เสมอ
- provision หยุดก่อนแตะ server ถ้า `docs/admin-handoff.md` ระบุว่าไม่มี dev แต่ไม่ได้ใส่ `--no-dev` หรือใส่แต่ยังมี `.env.dev` / `docker-compose.dev.yml`
- contract `cicd.md`: ไม่มี dev ได้ เมื่อเจ้าของโปรเจคเลือกเองและจดไว้

## 2.31.3 (2026-12-25)

- provision ข้อ 6: nginx.conf มี location แล้วแต่ยังไม่ reload → บอกแค่ `nginx -t` แล้ว reload ไม่บอกให้เปิดไฟล์ที่ไม่มีอยู่

## 2.31.2 (2026-12-25)

- แก้ provision 2.31.1 หยุดที่ขั้นหา port ด้วย `routed is not defined` เมื่อไม่ใส่ `--nginx-conf`
- `/ugt-map`: ค่าที่กดใช้ร่วมกันทุก worktree แม้แอปอยู่ในโฟลเดอร์ย่อยของ repo

## 2.31.1 (2026-12-25)

- `/ugt-map <ชื่อโปรเจค>` บน Windows หาโปรเจคข้างกันเจอแล้ว และ session ที่เปิดในโฟลเดอร์ย่อยเห็นโปรเจคถูกตัว
- ปุ่มคำสั่งไม่ต่อท้ายข้อความเดิม: กดซ้ำได้ข้อความเดียว มีร่างของคุณอยู่จะไม่แตะและบอกคำสั่งให้พิมพ์เอง
- feature ที่กดข้ามไม่หายจากรายการ · mattpocock ที่ยังไม่มี `docs/agents/issue-tracker.md` แนะนำ `/setup-matt-pocock-skills` · แอปที่อยู่ใน repo ใหญ่กว่าใช้ได้ · อ่าน "ส่ง admin/DBA แล้ว" ออก
- provision: เช็ค nginx จากของจริงทุกครั้ง แม้ไฟล์ `--nginx-conf` มี location แล้ว · เช็คไม่ได้จะบอกเป็นเรื่องที่ต้องแก้ ไม่หยุดกลางทาง · ข้อ 9 เตือนให้ทดสอบ dev ก่อน

## 2.31.0 (2026-12-25)

- แผงใหม่ `/ugt-map`: diagram 8 stage ตั้งแต่ requirement จนขึ้น prod บอกว่าโปรเจคอยู่ตรงไหนและต้องทำอะไรต่อ กดแต่ละ stage เพื่อกางขั้นย่อย (Next.js ก่อน)
- ข้ามขั้นที่ไม่ใช้ได้ และติ๊ก "ทำแล้ว" ให้ขั้นที่ดูจากไฟล์ไม่ได้ (เช่น วาง nginx) · จำไว้ในเครื่องของแต่ละคน `/ugt-help` ไม่เห็นค่านี้
- เปิดเองเฉพาะโปรเจคที่ยังไม่ได้ติดตั้งมาตรฐาน · `/ugt-map <ชื่อโปรเจค>` ดูโปรเจคที่อยู่ข้างกัน
- ต้องใช้ Claude Code ที่รองรับ mod (ลองกับ 2.1.352 ขึ้นไป)
## 2.30.3 (2026-12-25)

- provision `--build`: ไม่สั่ง build dev จนกว่า nginx จะตอบ และถ้าเช็ค nginx ไม่ได้จะบอกเป็นเรื่องที่ต้องแก้ก่อนสั่ง build (เดิมสั่ง build แล้วค่อยหยุดด้วย error)
- prod build แล้วแต่ไม่เขียว → บอกให้แก้ที่ข้อ 9 (เดิมพากลับไปข้อ 8)
- คำแนะนำ `--only` บอกให้เอา `--build` ออก เพราะใช้คู่กันไม่ได้

## 2.30.2 (2026-12-25)

- provision: ทุกข้อความขึ้นต้นด้วยเลขข้อ เช่น "ข้อ 7/10 · Build dev" แล้วบอกแค่ ทำตามนี้ · เสร็จเมื่อ · ระวัง · ตารางครบ 10 ข้อแสดงตอนเริ่ม ตอนจบ และเมื่อถาม
- script: เรื่องที่ต้องแก้รวมเป็นรายการ 🔴 ท้ายสุด ไม่ปนกับรายการอื่น · แต่ละบรรทัดมีชื่อระบบนำหน้า · เนื้อหา nginx แสดงเฉพาะตอนลองดู
- รวมขั้น `DOCKER_HOST_IP` เข้ากับการกรอก `provision.env` เหลือ 10 ข้อ (เดิม 11)

## 2.30.1 (2026-12-25)

- provision: เติมค่า mail ใน `.env`, `.env.dev` และ `.env.local` ให้แล้ว (ขั้น `mail`) ใช้ relay เดียวกับโปรเจคต้นแบบ ผู้ส่งเป็น `<project>@ube.com` เดิมปล่อย `CHANGE_ME` ไว้ให้กรอกเอง
- เติมเฉพาะ `SMTP_HOST` / `SMTP_FROM` ที่ยังไม่กรอก ค่าที่กรอกแล้วไม่ทับ · โปรเจคที่ไม่ส่งเมลข้ามเอง
- `provision.env.example` ใส่ `JENKINS_URL` ไว้แล้ว ส่วน `SONARQUBE_URL` กับ `DOCKER_HOST_IP` เว้นว่างไว้ เพราะเป็น IP ภายในและ repo นี้ public
- `SMTP_HOST` หรือ `SMTP_FROM` ว่าง → ไม่อัปโหลด credential (เดิมอัปโหลดทั้งที่ว่าง)
- provision: เขียน `.env` แล้วแต่รอบนั้นยังไม่ได้เช็คกับ Jenkins (ใช้ `--only` หรือ Jenkins ล่ม) → เตือนให้อัปโหลด credential ทับ
- provision: job ใหม่ใช้ credential ดึงโค้ดของคนที่รัน (`JENKINS_GIT_CREDENTIAL` ใน `provision.env`) เดิมติดของเจ้าของโปรเจคต้นแบบมา · ยังไม่ใส่ → script บอกรายชื่อที่มีให้เลือก · job ที่มีอยู่แล้วไม่แตะ
- hook ใหม่ `keep-merge-button`: ช้อยหลังเปิด PR มี "Merge เลย" ครบ เดิมแอปถอดปุ่ม merge ออกจนเหลือช้อยเดียว · กดแล้ว Claude เป็นคน merge ตัวเฝ้า build จึงเริ่มเอง
- contract + coordinator: หลัง push / merge ใช้ตัวเฝ้า build ของ `ugt-devops-mcp` 0.2.0 ไม่ตั้งซ้ำ

## 2.30.0 (2026-12-24)

- **review / push / PR ครั้งเดียวต่อชุดงาน ไม่ใช่ต่อเรื่อง** (contract `harness.md` § Batch delivery) — pilot โปรเจคหนึ่งวนรอบ review + push + build 7 รอบในวันเดียว
- hook ท้ายรอบ: ชุดยังเปิดอยู่ใช้รายงาน 3 บรรทัด `Batch / Checked / Next` · รอบที่ push, เปิด PR หรือ merge ต้องมีบล็อกปิดงานเต็ม
- บล็อกปิดงานและ `/ugt-done` เพิ่มบรรทัด `Review` (รวม 9 บรรทัด) เดิมลืม review ก็ยังขึ้นว่าครบ
- โปรเจคที่ CLAUDE.md ยังเป็นบล็อกรุ่นเก่าทำงานเหมือนเดิม จนกว่าจะอัปเดตบล็อกเป็น nextjs 4.114.0
- hook ไม่ลืม push เมื่อมีการโหลด skill ตามหลัง · `Review` เป็น ✓ ได้เมื่อคนอื่นที่ไม่ใช่ session ที่เขียนเป็นผู้ตรวจ
- coordinator: หนึ่งงานของ worker = หนึ่งชุด ต้องมีบรรทัด `Review` ก่อนส่ง Tester
- provision: เรื่องที่ต้องแก้ในขั้นเตรียมไฟล์รวมเป็น PR เดียว

## 2.29.11 (2026-12-24)

- provision: การเช็ค `NOTIFY_FROM` อยู่ในขั้น build dev และในบรรทัด `ขั้นต่อไป: …` ของ script แล้ว เดิมอยู่แค่ในรายการ "ต้องทำมือ" ซึ่งไม่มีขั้นไหนพาไปถึง

## 2.29.10 (2026-12-24)

- provision: ให้เช็คว่า Jenkins มีตัวแปรกลาง `NOTIFY_FROM` ก่อน build dev ทุกโปรเจค

## 2.29.9 (2026-12-24)

- contract `cicd.md`: ผู้ส่งเมลแจ้งผล build ใช้ตัวแปรกลาง `NOTIFY_FROM` ห้ามใช้ชื่อ `SMTP_FROM`

## 2.29.8 (2026-12-24)

- **`ugt-help`: งานที่ผู้ใช้บันทึกไว้ในเบราว์เซอร์นับว่ายังขาด Database กับ Login** แม้ `architecture.md` จะจดว่า "⚠ deviation: ไม่มี database" (เคส ugt-wits: ตอบ "พร้อม 5/5" ทั้งที่โน้ตอยู่ใน `localStorage`) · เหตุผลในตารางบอกไฟล์ที่เจอ
- **`ugt-help`: ติดตั้งเสร็จแต่ยังไม่ merge** → บอกลำดับ commit → ทดสอบ → review → PR เข้า `develop` → `/ugt-provision` และบอกว่าไม่ต้อง full setup ซ้ำ
- **`ugt-provision`:** ขั้น 1 เช็คว่างานติดตั้งอยู่บน `develop` แล้ว และ Jenkinsfile แยก dev/prod · ขั้น 4 ลองอ่าน view ของ database อื่นด้วย login ของแอปก่อน build
- eval ใหม่ `help-browser-saved-work`, `help-ship-the-setup`, `help-setup-already-merged`, `help-container-test-skipped`, `help-server-side-with-admin`
- **`ugt-help` ไม่ค้างที่ `/ugt-provision`**: ส่งงานให้ admin แล้ว หรือโปรเจคไม่มี `Jenkinsfile` → ไปขั้นถัดไป (`ugt-handoff` จดหรือลบบรรทัด "Ship the setup") · ผล container test ที่ยังมี FAIL ไม่นับว่าผ่าน

## 2.29.7 (2026-12-23)

- **ย่อ description ของ `ugt-handoff` และ `ugt-contribute` ให้ไม่เกิน 1,024 ตัวอักษร** (คำ trigger อยู่ครบ) — รายชื่อ skill มีงบจำกัด เมื่อล้น Claude Code จะตัดคำอธิบายของ skill ที่ใช้น้อยทิ้งทั้งก้อน · `check-skill-size` ตรวจความยาวนี้แล้ว
- **`ugt-model-mode` (auto): แก้บั๊กที่รู้สาเหตุแล้วใช้ opus เมื่อเป็นงานเสี่ยง (auth/เงิน/concurrency) หรือเกิน 5 ไฟล์** — เดิม sonnet เสมอ · โปรเจคเดิม: รัน `/ugt-model-mode auto`
- `ugt-coordinator`: ตัด "No narration" ออกจากหัวข้อ Report

## 2.29.6 (2026-12-23)

- **`ugt-provision`: แก้ผล review ของ #176** (webhook SonarQube → Jenkins)
  - ต้นแบบไม่มี webhook และผู้ใช้สร้างเองแล้ว → ผ่าน (เดิมขึ้น `!` ค้างตลอด)
  - token ไม่มีสิทธิ์ดู webhook ระดับ server → ทำต่อรายโปรเจค (เดิมหยุดทั้งขั้น) · `provision.env.example` บอกสิทธิ์ที่ต้องมีเพิ่ม

## 2.29.5 (2026-12-23)

- **`ugt-provision` สร้าง webhook SonarQube → Jenkins ให้แล้ว** ทั้ง project prod และ dev โดยคัดลอกจากโปรเจคต้นแบบ (`--like`) — เดิมบอกว่าเป็นของที่ตั้งครั้งเดียวต่อ server ซึ่งไม่ตรงกับ server จริงที่ตั้งแยกรายโปรเจค · ไม่มี webhook = Quality Gate ค้างจน timeout เมื่อ scan เสร็จช้ากว่า stage
- โปรเจคที่ provision ไปแล้ว: รันซ้ำด้วย `--only sonarqube`

## 2.29.4 (2026-12-23)

- **contracts/cicd.md: แก้เกณฑ์ Quality Gate** ให้ตรงกับ SonarQube จริง: prod (`UGT way`) issue ≤ 10 · ซ้ำ ≤ 5% · dev (`UGT develop way`) ≤ 50 · ≤ 100% · coverage ไม่มีขั้นต่ำ · hotspot 100% (มติผู้ดูแล 2026-12-23 เดิมเขียน 0 / 3% / 60%)

## 2.29.3 (2026-12-23)

- `ugt-provision`: จับ login `sa` ใน connection string แบบเข้ารหัสของ Python ด้วย (`odbc_connect=…UID%3Dsa…`) (review ของ #172)

## 2.29.2 (2026-12-23)

- `ugt-provision`: จับ login `sa` ใน `DB_URL` (Laravel) และที่เขียนเป็น `user={sa}` / `user = sa` ด้วย (review ของ #171)

## 2.29.1 (2026-12-23)

- **`ugt-provision`: แก้ผล review ของ #170**
  - จับ login `sa` ที่เขียนเป็น `username=sa` / `userid=sa` ด้วย
  - job prod ที่เปิดอยู่และยังไม่เคย build → เตือนให้ Disable (เดิมบอกว่าปกติ)
  - จับ prod/dev ใช้ database เดียวกันแบบ Laravel (`DB_URL`, `DB_HOST` + `DB_DATABASE`) และค่า `DB_*` ที่ยังว่าง
  - build prod ที่เหลืองไม่นับว่าเสร็จ
  - แอปของโปรเจคเองที่ตอบ 503 ไม่ทำให้ย้าย port
  - `--nginx-conf`: location เดิมที่ชี้ไป upstream → หยุด ไม่สร้างซ้ำ

## 2.29.0 (2026-12-23)

- **`ugt-provision` ใหม่: ตั้งค่า server ด้วย script แทนการทำมือตาม admin-handoff** — Keycloak client, Jenkins credential + job, SonarQube project, webhook, port และ `.env.local` · dry run ก่อนเสมอ ผู้ใช้รันเอง · script บอก `ขั้นต่อไป` ทุกครั้ง · build dev ก่อน prod · ไม่ยอมอัปโหลด `.env` ที่ใช้ login `sa` (ยกเว้นรายโปรเจคด้วย `--allow-sa`) · หา port ว่างจาก Docker host เอง ไม่ต้องมี `nginx.conf` · สร้างไฟล์ `nginx-<project>.conf` พร้อมวาง (ย้ายมาจาก `scripts/provision/`)
- `ugt-provision` สร้าง job prod แบบปิดไว้ — push เข้า `develop` ครั้งแรกเคยทำให้ job prod ที่ยังไม่เคย build ขึ้น production เอง
- `ugt-provision` ขั้น 1 เช็ค `npm audit` ก่อน build แรก — HIGH ตัวเดียวทำให้ OWASP เหลือง
- `ugt-help`: เพิ่มขั้นตั้งค่า server (ลำดับเป็น 9 ขั้น)
- contracts: ชื่อ database `<GROUP>_<ชื่อระบบ>` / `_DEV` · Quality Gate แยก prod = `UGT way` / dev = `UGT develop way` · GitHub webhook ปิด SSL verification · รูปแบบ Keycloak client

## 2.28.1 (2026-12-23)

- **contracts/auth: OIDC client เป็น 1 ตัวต่อโปรเจคต่อ environment** (prod และ `-dev`) ให้ตรงกับ auth-setup และแบบฟอร์ม admin · โปรเจคที่ตั้งไว้แล้วไม่ต้องแก้

## 2.28.0 (2026-12-22)

- **`ugt-help`: คำตอบมีรูปแบบเดียวทุกโปรเจค** — หัวข้อหนึ่งบรรทัดพร้อมคะแนน `พร้อม 1/5` → ตารางสถานะ ✅ / ⬜ / ➖ → `👉 พิมพ์ต่อ` บรรทัดเดียว → ⚠️ ไม่เกิน 1 ข้อ → `/ugt-handoff` · รายการ "ทำงานเอง / ต้องสั่งเอง" แสดงเมื่อถามเท่านั้น
- **`ugt-help` ไม่แนะนำ full-setup ให้แอปที่ไม่มี database** — เจอที่ ugt-wits-lead-finder: ข้อความเดิมบอกว่า full-setup ลง database → … → cicd จึงถูกอ่านว่าต้องลงครบชุด → full-setup เป็นเมนู แนะนำพร้อมชื่อส่วนที่เข้ากับแอปเสมอ · หาแอปที่อยู่ใน `frontend/` เจอด้วย
- evals: `help-subset-setup` ใหม่ · `short-shape` 6 เคสตามรูปแบบใหม่

## 2.27.3 (2026-12-18)

- **`ugt-requirements`: เหตุผลที่ feature ไปที่ session ใหม่ไม่อ้าง "full context window" แล้ว** — ตรงกับ CLAUDE-block ของ nextjs-platform

## 2.27.2 (2026-12-17)

- **`ugt-help`: แสดงลำดับคำสั่งทั้งหมดตั้งแต่โฟลเดอร์ว่างจนทำ feature** — 8 ขั้น แยกตาม bundle พร้อม "← ตอนนี้อยู่ตรงนี้" · แสดงเฉพาะเมื่อโปรเจคว่างหรือผู้ใช้ถามลำดับ กรณีอื่นยังบอกไม่เกิน 2 ขั้นเหมือนเดิม · bundle mattpocock เริ่มคุยความต้องการด้วย `/grill-with-docs` (เดิมแนะนำให้ใช้เฉพาะตอนทำ feature) · ชี้ไป `/setup-matt-pocock-skills` หลังติดตั้ง (เดิมไม่เคยชี้) · ระหว่างรอ admin ให้ทำ feature ต่อ ไม่ค้างที่ขั้นทดสอบระบบ · คำสั่งของ mattpocock ที่ผู้ใช้ต้องพิมพ์เองไม่ถูกนับว่า "ยังไม่ได้ติดตั้ง" · ลงสอง bundle พร้อมกัน → ถามก่อน
- **`ugt-requirements`: ไม่มีเอกสารเลย → ชี้ไปขั้นคุยความต้องการแล้วหยุด** — เดิมถามแค่ว่าเอกสารอยู่ที่ไหน · แยกชัดว่า `01-overview.md` คือเอกสารแรกของโปรเจคที่ไม่มีเอกสาร ส่วน `00-decisions.md` คือคำตอบของคำถามที่เอกสารเดิมไม่ได้บอก
- **audit log ไม่ติด commit ตั้งแต่คำสั่งแรก** — โปรเจคใหม่ commit brief ก่อน full-setup จะใส่ `.claude/logs/` ใน `.gitignore` และ plugin Python/PHP ไม่ได้ใส่ให้ → hook วาง `.claude/logs/.gitignore` เอง · log ที่ commit ไปแล้วต้อง `git rm -r --cached .claude/logs` เอง
- **`ugt-help` ปิดข้อที่ค้างจากรีวิวหลัง merge** — ลำดับ 8 ขั้นขึ้นเฉพาะโฟลเดอร์ว่างหรือเมื่อผู้ใช้ถาม · ชี้ให้ push ทั้งสอง bundle (เดิมเฉพาะ mattpocock) · อ่าน pipeline จากหัวข้อใน block ของ `CLAUDE.md` ที่ `verify.mjs` ใช้ และ block ที่ไม่มี pipeline ไม่ถูกนับเป็นอะไร · ขั้นที่ไม่มีร่องรอยบนแอปเดิมขึ้น ➖ · hook ที่เขียน `.gitignore` พลาดยังบันทึก log ต่อ
- evals ใหม่: `help-sequence-mattpocock`, `help-empty-mattpocock`, `help-after-setup-mattpocock`, `help-after-setup-superpowers`, `help-sequence-python` · `help-empty-project` ตรวจลำดับด้วย

## 2.27.1 (2026-12-17)

- **`ugt-help`: บอกทางเริ่มเมื่อโฟลเดอร์ยังว่าง** — เดิมตารางขั้นถัดไปไม่มีแถวของโปรเจคที่ยังไม่มีโค้ดและเอกสาร → ให้ประโยคพิมพ์ได้เลยสำหรับเขียน `docs/requirements/01-overview.md` แล้วต่อ `/ugt-requirements` · มี brief แล้วแต่ยังไม่มีแอป → `/ugt-nextjs-full-setup` (ตัวนั้นสร้างแอปให้) · Python/PHP → เริ่ม feature แรก เพราะ plugin สองตัวนั้นไม่สร้างแอป
- **`ugt-context`: มีแค่ `board.md` ยังไม่นับว่าสร้าง context แล้ว** — `/ugt-requirements` สร้าง `docs/project-context/board.md` ไว้ก่อน แต่ข้อความเดิมสั่งให้หยุดเมื่อ "มีโฟลเดอร์แล้ว" → ใช้ `00-index.md` เป็นตัวชี้แทน สร้างเฉพาะไฟล์ที่ขาด ไม่แตะบอร์ด · เป็นการแก้ข้อความที่ขัดกันเอง: eval กับรุ่นเดิมก็สร้างครบเมื่อผู้ใช้สั่งตรง ๆ
- **`ugt-requirements`: จบแล้วชี้ไป `/ugt-nextjs-full-setup` ก่อนถ้ายังไม่ได้ติดตั้ง** — เดิมให้ประโยค "สร้าง feature …" ทันที ซึ่งบนโฟลเดอร์ว่างคือสร้าง feature ทั้งที่ยังไม่มีแอป และขัดกับ README สถานการณ์ 2 · แก้ข้อความให้ตรงกัน: eval กับรุ่นเดิม agent ชี้ไป full-setup เองอยู่แล้วเมื่อผู้ใช้ถามว่าต้องทำอะไรต่อ
- **hook SessionStart: ไม่เตือน `ONBOARDING.md` ก่อนติดตั้ง** — โปรเจคที่มีแค่ `board.md` จาก `/ugt-requirements` ถูกเตือนให้รัน `/ugt-onboard` ทั้งที่ยังไม่มีอะไรให้เขียนคู่มือ → เช็ค `docs/project-context/00-index.md` แทนการมีโฟลเดอร์ (สาเหตุเดียวกับข้อบน)
- evals: `help-empty-project` · `context-after-requirements`
- **eval เพิ่ม 3 เคสกันการส่งงานผิดระหว่าง `ugt-handoff` กับ `ugt-contribute`** (ไม่แตะ skill · ไม่ bump) — audit 2026-12-16 ระบุว่า trigger ของสองตัวซ้อนกัน ("บันทึกไว้" / "ผ่านแล้ว" / bug ที่เพิ่งแก้) · วัดแล้ว description ปัจจุบันส่งถูกทั้ง 3 เคส (3/3 ต่อเคส, sonnet): CI/infra พังที่ server แก้แล้ว → `ugt-contribute` · bug ของโปรเจคเอง (cron) → `ugt-handoff` เท่านั้น · Quality Gate เขียวหลังแก้โค้ดซ้ำของเราเอง → `ugt-handoff` เท่านั้น · เคสเหล่านี้เป็น guard ถ้าวันหลังแก้ description ของสองตัวนี้

## 2.27.0 (2026-12-07)

- **skill ใหม่ `/ugt-onboard`** — สร้างหรืออัปเดต `ONBOARDING.md` ที่ราก repo จากของที่มีจริงในโปรเจค มี 5 หัวข้อตายตัว: ระบบนี้คืออะไร · ตั้งเครื่องก่อนเริ่ม · งานแบบไหน ใช้อะไร · ข้อห้ามของโปรเจค (พร้อมเหตุผล) · วิธีป้อนงานให้ agent (template รับเคส 5 ข้อ) · ตารางคำสั่งใส่ได้เฉพาะ skill ที่มีใน session หรือ script ที่มีใน repo · ห้ามใส่รหัสผ่าน/token/connection string · ถ้ามีไฟล์อยู่แล้ว อัปเดตเฉพาะส่วนที่เปลี่ยนและเก็บบรรทัดที่ทีมเขียนเองไว้ · แชร์ลิงก์ได้หลังผู้ใช้ยืนยัน · eval ใหม่ `onboard-from-repo` (opus 3+3): **ตัวใหม่ 12/12 · ตัวเก่า (main) 3/12** — ตัวเก่าผ่านแค่ข้อไม่หลุดรหัสผ่าน แต่หัวข้อไม่ตรงแบบ ไม่ส่งงาน feature ไป pipeline ของทีม และไม่มีกฎ "dev ใช้ DB เดียวกับ prod" พร้อมเหตุผล (spec ข้อ C7)
- **hook SessionStart `check-project-hygiene.mjs`** — เตือนเมื่อโปรเจคมี `docs/project-context/` แต่ไม่มี `ONBOARDING.md` ให้รัน `/ugt-onboard` · หัวข้อความเตือนเปลี่ยนเป็น "ตรวจโปรเจค — งบขนาดไฟล์ · ข้อมูลเสี่ยงหลุด · คู่มือทีม" · test 9 → 10 ข้อ
- **`ugt-help`** — ถ้า setup ครบแต่ยังไม่มี `ONBOARDING.md` ให้แนะนำ `/ugt-onboard` · ถ้ามีไฟล์แล้วให้ชี้ไปหัวข้อ 3 ของไฟล์แทนการไล่คำสั่งเอง · eval `help-*` 3 เคสเดิมยังผ่าน 54/54 · **`ugt-handoff`** — ถ้างานรอบนั้นเปลี่ยน setup/สิทธิ์/MCP/คำสั่งที่ทีมใช้ ให้แก้ `ONBOARDING.md` เฉพาะส่วนนั้น · contract: แถวใหม่ `ONBOARDING.md`
- **`ugt-requirements`: กติกาเงิน/สิทธิ์/ประเภทวันต้องมีตารางกรณีพร้อมตัวเลข** — แต่ละกรณีมีตัวอย่างช่วงเวลาและผลที่ระบบจะคิดเป็นตัวเลข อยู่ใน Open Questions พร้อมคำว่า "รอเจ้าของธุรกิจยืนยัน — ห้ามเริ่มโค้ดส่วนนี้" ให้ครอบกรณีขอบ (ข้ามเที่ยงคืน · วันหยุดทับวันหยุดประจำ · เปลี่ยนบทบาทกลางรอบ) · thin mode ใส่ตารางเดียวกันไว้ใต้ Cross-cutting · ที่มา: โปรเจคหนึ่งยืนยันกติกา OT วันหยุดหลังโค้ดขึ้นแล้ว ต้องคำนวณใหม่ 131 ใบ · eval ใหม่ `requirements-money-case-table` (opus 3+3): **ตัวใหม่ 3/3 · ตัวเก่า 0/3** (C8)
- **`ugt-model-mode`: แนะนำ `auto` ให้โปรเจคเดิมด้วย** — เมื่อถามโหมดแล้วโปรเจคใช้ `easy`/`default`/`god` ให้แนะนำ `/ugt-model-mode auto` ครั้งเดียวพร้อมเหตุผล (ตารางตายตัวส่งงานเอกสารทุกชิ้นให้ haiku รวมคู่มือ/ข้อความแจ้งฝั่งธุรกิจ/spec ที่มีกติกาธุรกิจ) · ไม่เปลี่ยนโหมดเอง · แถว "Docs / light edits" ของ `auto` เป็น "haiku · sonnet ถ้าเนื้อหาระบุกติกาธุรกิจ" · eval ใหม่ `model-mode-recommend-auto` (opus 3+3): **ตัวใหม่ 3/3 · ตัวเก่า 0/3** (C9)

## 2.26.0 (2026-12-07)

- **skill ใหม่ `/ugt-business-comms`** — งานเขียนถึงฝั่งธุรกิจ 3 แบบ: (1) เอกสารถามกติกาที่ทีมตัดสินเองไม่ได้ มีตัวอย่างตัวเลขทุกกรณีและบอกว่าระบบตอนนี้ทำอะไร (2) แจ้งหลัง release ทีละเรื่อง: เปลี่ยนอะไร · ใครโดน · กี่รายการ · เงิน · ฝั่งธุรกิจต้องทำอะไร โดยตัวเลขต้องมาจาก query เท่านั้น ถ้ายังไม่ได้นับให้เขียนว่า "ยังไม่ได้นับ" และยังไม่ติ๊กจนกว่าผู้ใช้ยืนยันว่าแจ้งแล้ว (3) รายการสื่ออบรมที่ต้องแก้เมื่อ flow เปลี่ยน · ข้อความแจ้งเขียนลง log ที่ `<project>-done.md` ระบุ · eval ใหม่ `business-notice-after-release`: **sonnet ตัวใหม่ 9/9 · ตัวเก่า (main) 0/9** — ตัวเก่าไม่เขียนลง log เลยทั้ง 3 run · opus ตัวใหม่ 8/9 · ตัวเก่า 6/9 (ตัวเก่าตกแค่ข้อเรียก skill) (spec ข้อ C10 · มติข้อ 7)
- **skill ใหม่ `/ugt-case`** — รับเคสจากผู้ใช้หรือฝั่งธุรกิจ 6 ขั้น: ถามข้อที่ขาดจาก 5 ข้อ (ใคร · วันที่ · เห็นอะไร · ควรเป็นอะไร · ตรวจหรือแก้) แล้วหยุดรอ → อ่าน project-context / troubleshooting / runbook ก่อนอ่านโค้ด → พิสูจน์จากข้อมูลต้นทางมากกว่าหนึ่งแหล่ง → อธิบายด้วยตัวเลขของเคสนั้น → นับผลกระทบก่อนเสนอแก้ → เลือกทางออก (ตอบ · ถามฝั่งธุรกิจ · แก้ในนี้ · เปิด session ใหม่) · eval ใหม่ `case-missing-date` และ `case-known-in-troubleshooting`: ตัวใหม่และตัวเก่าผ่านข้อพฤติกรรมครบทั้ง opus และ sonnet (แยกกันได้แค่ข้อเรียก skill) → **เป็น regression guard ยังไม่ใช่หลักฐานว่า skill เปลี่ยนพฤติกรรม** · ที่ยังมี skill เพราะต้องมีคำสั่ง `/ugt-case` ไว้ให้ ONBOARDING (C7) ชี้ (C5)
- **skill ใหม่ `/ugt-coordinator`** — บทบาท Coordinator แทน skill ส่วนตัว `role-coordinator` ที่ถูกลบ: worker ทำใน worktree ของตัวเอง · Tester เริ่มต้นเป็น subagent context ใหม่ที่ได้แค่ branch + HEAD + จุดเทส · เจ้าของงาน merge เข้า develop ได้หลัง Tester ผ่าน · Coordinator เท่านั้นที่ release เข้า main (มติข้อ 2–3) · ตรวจ HEAD ด้วย git ก่อนส่งเทสและก่อน merge ทุกครั้ง · เฝ้า build เอง · เก็บกวาดหลัง merge ครบ develop+main (ถอด junction `node_modules` ก่อนลบ worktree และหยุดถ้าถอดไม่สำเร็จ) · ตัดการตอบรับ 2 จังหวะออก เพราะ app แจ้งเองเมื่อ session ลูกจบรอบ · eval ใหม่ `coordinator-hash-mismatch`: ตัวเก่าก็จับ hash ไม่ตรงได้ทั้ง opus และ sonnet → regression guard · ข้อเก็บกวาดและ junction ทดสอบใน eval ไม่ได้ เพราะ sandbox บน Windows ให้ Bash ไม่ได้ (C6)

## 2.25.1 (2026-12-07)

- **fix hook งบขนาด: `CLAUDE.md` 200 บรรทัดพอดีโดนเตือนว่า 201** — นับบรรทัดว่างหลัง newline ตัวสุดท้ายเป็นบรรทัดด้วย · เจอตอนให้ ugt-hrms รับ DoD (199/200) · test ใหม่ 200 ผ่าน / 201 เตือน

## 2.25.0 (2026-12-07)

- **Definition of Done (contract `harness.md` § Definition of Done)** — งานที่แก้ไฟล์ทุกครั้งปิดด้วยบล็อก 8 บรรทัด (Tests · Screen · User docs · Quality · Delivery · Record · Business notice · Cleanup) แต่ละบรรทัดใส่ ✓ / ✗ / n/a จากหลักฐานในรอบนั้น · ✗ ต้องบอกขั้นต่อไปและใครทำ · ที่มา: transcript ของ ugt-hrms มีผู้ใช้ทวงสถานะหรือการปิดงาน 80+ ครั้ง (spec ข้อ C4)
- **skill ใหม่ `/ugt-done`** — เก็บหลักฐานให้ครบทุกบรรทัดของบล็อก (คำสั่งเทสของโปรเจค · เปิดหน้าจอถ้ามี browser · Sonar MCP · `git`/`gh`/`merge-base --is-ancestor` · handoff · worktree) แล้วจึงเติมบล็อก · มีหน้าที่รายงานอย่างเดียว ไม่ commit/push/merge/ลบ · trigger-evals 9 ข้อ (ยังไม่ได้รัน judge) · eval `done-block-after-edit` ของ nextjs (opus 3+3, งานแก้หัวข้อ 1 บรรทัด): **ตัวใหม่ 12/12 · ตัวเก่า (main) 6/12** — ตัวเก่าไม่มีบล็อกเลยทั้ง 3 run · ตัวใหม่โดน hook ส่งกลับทุก run → เรียก `/ugt-done` → บล็อกครบ และบรรทัด Screen เป็น ✗ พร้อมเหตุผล (ไม่มี browser)
- **hook Stop ใหม่ `scripts/check-done-block.mjs`** — ถ้ารอบนั้นแก้ไฟล์ (Edit/Write) ในโปรเจคที่ `CLAUDE.md` มีบล็อก `<!-- ugt:start` แต่ข้อความสุดท้ายมีป้ายของบล็อกไม่ถึง 6 จาก 8 ตัว จะส่งกลับให้เขียนบล็อกก่อนจบ 1 ครั้ง (ใช้ `stop_hook_active` กันวน) · โปรเจคที่ไม่ใช่ ugt จะไม่ทำงาน · เพราะ eval งานแก้ 1 บรรทัดที่มีแค่ข้อความใน CLAUDE.md ไม่มีบล็อกเลยทั้ง 6 run (ตัวใหม่ 3 · ตัวเก่า 3) · ป้ายเป็นภาษาอังกฤษตายตัวเพราะ hook ใช้จับคู่ ส่วนค่าใช้ภาษาของผู้ใช้ · test `node --test plugins/ugt-core/scripts/check-done-block.test.mjs` (8 ข้อ)
- contract: แถวใหม่ `.claude/rules/<project>-done.md` สำหรับข้อปิดงานเฉพาะโปรเจค (ไม่มี `paths:` · ≤ 3 KB)
- drift check ใหม่ `Definition of Done` ผูกชื่อบรรทัดของบล็อกให้ตรงกันใน contract · CLAUDE-block · `/ugt-done` · full-setup

## 2.24.0 (2026-12-07)

- **งบขนาดไฟล์ที่โหลดทุก session (contract `harness.md` § Size budgets)** — handoff ≤ 8 KB · Done ≤ 10 · `CLAUDE.md` ≤ 200 บรรทัด และรวมไฟล์ที่ `@import` ≤ 30 KB · rule ที่โหลดเสมอ ≤ 5 KB · rule ที่มี `paths:` ≤ 20 KB · `docs/project-context/*.md` ≤ 60 KB · ที่มา: handoff ของ ugt-hrms โตถึง 113 KB และทุก session อ่านทั้งไฟล์ · มติผู้ดูแล 2026-12-07 (spec ส่งต่อวิธีทำงาน agent ข้อ C1)
- **hook SessionStart ใหม่ `scripts/check-project-hygiene.mjs`** — วัดไฟล์ตามงบ และหาไฟล์ `.xlsx/.xls/.csv/.docx/.pdf` ที่ยัง untracked และไม่อยู่ใน `.gitignore` · เตือนเป็นข้อความไทย บอกวิธีแก้ทีละบรรทัด · ไม่บล็อก session และไม่แสดงอะไรถ้าไฟล์อยู่ในงบ · test `node --test plugins/ugt-core/scripts/check-project-hygiene.test.mjs` (8 ข้อ) · ลองกับ ugt-hrms แล้วเจอ 2 ข้อจริง: `CLAUDE.md` 211 บรรทัด/32 KB และ `decisions.md` 85 KB (C2)
- **`ugt-handoff` คุมงบเอง** — เขียนเสร็จแล้วตัด Done ให้เหลือ 10 · รายการ Next/In progress ที่จบแล้วหรือนิ่งเกิน 14 วัน ให้ถามผู้ใช้ครั้งเดียวทั้งชุดว่าจะปิดหรือย้ายไปที่ไหน · ถ้ายังเกิน 8 KB ให้ย่อทุกรายการเหลือบรรทัดเดียวพร้อมตัวชี้ไปที่เก็บรายละเอียด ส่วนรายละเอียดที่ไม่มีที่อื่นเก็บ ย้ายไป `.claude/state/archive/` · eval ใหม่ `evals/handoff-trim-budget` (opus 3+3): ตัวใหม่ 15/15 · ตัวเก่า 12/15 — ข้อที่แยกได้คือถามเรื่อง Next ที่ค้างนาน (ตัวเก่าไม่ถามเลย 0/3) · ตัด Done ≤ 10 และขนาด ≤ 8 KB ตัวเก่าก็ทำได้แล้วบน fixture 14 KB จึงเป็น regression guard · grader อ่าน input ของ Write แทนไฟล์ เพราะ Claude Code ไม่ยอมให้เขียนใต้ `.claude/` ใน sandbox ของ eval แม้ให้สิทธิ์แล้ว (C3)
- **คัดความรู้ 4 ทาง → 5 ทาง** — เพิ่มทาง "สไตล์ทำงานส่วนตัวที่อยากแชร์ → behavior plugin `ugt-behavior-<ชื่อ>` ใน marketplace `ugt`" · auto memory เหลือไว้เฉพาะความชอบที่ไม่แชร์ · contract เพิ่มกติกา "ข้อมูลบุคคลจริงห้าม commit" (PDPA)
- drift check ใหม่ `Size budgets` ผูกตัวเลขงบให้ตรงกันใน contract · hook · ugt-handoff · CLAUDE-block

## 2.23.0 (2026-11-19)

- **skill ใหม่ `ugt-eval` — eval ของโปรเจคเอง** ตาม Anthropic "The AI-native SDLC playbook" (งานจริง 20–50 ชิ้น รันซ้ำทุกครั้งที่แก้ CLAUDE.md / skill / hook · incident ทุกครั้งเพิ่ม eval) · runner `evals/claude/run.mjs` (asset, Node ล้วน ไม่มี dependency) copy working tree ไป temp (ไม่เอาไฟล์ gitignore และ `evals/claude/`) แล้วรัน `claude -p` จริง จึงโหลด CLAUDE.md, rules, REVIEW.md และ plugin ระดับ user (skill + hook) ครบ · ตรวจแบบ deterministic: ไฟล์ contains/notContains/exists, คำตอบ, คำสั่ง exit 0 (`node_modules` ลิงก์จาก repo) · cap $2/case · exit 0/1/2
- เหตุที่ไม่ใช้ `claude plugin eval`: target ที่ติดตั้งแล้วอ่าน eval ของ plugin เอง ไม่ใช่ของโปรเจค และ sandbox ไม่โหลด plugin ระดับ user (ทดสอบ 2026-11-19)
- test 3 ชุดกับ `claude` ปลอม (`node --test plugins/ugt-core/scripts/eval-runner.test.mjs`) + รันสดกับ Claude จริง (haiku) บนโปรเจคทดสอบ: 3/3, $0.01
- contract `harness.md`: แถว `evals/claude/` (runner = platform, case = ทีม, สร้างตอนใช้ `/ugt-eval` ครั้งแรก ไม่ใช่ full-setup)
- ยังไม่มี: eval/trigger-eval ของตัว skill เอง · การรันใน Jenkins (ต้องมี CLI + API key บน agent — admin ตัดสิน)

## 2.22.0 (2026-11-19)

- **contract `harness.md`: แถว `REVIEW.md`** — ทีมเป็นเจ้าของ, full-setup วางครั้งเดียว (ทุก bundle) ไม่ทับ · เนื้อหาเฉพาะพฤติกรรม review (รอบ, นิยาม Important, ข้อติ ≤ 5, สิ่งที่ไม่ต้องรายงาน) · context ของโปรเจคยังอยู่ `CLAUDE.md` · Claude Code Review อ่านเอง reviewer อื่นอ่านเพราะ CLAUDE-block สั่ง

## 2.21.1 (2026-11-17)

- **`ugt-requirements`: glossary ของ mattpocock bundle คือ `GLOSSARY.md`** — mattpocock-skills 1.3.1 เปลี่ยนชื่อจาก `CONTEXT.md` → ขั้น 3 อ่าน `GLOSSARY.md` (รุ่นเก่ายังเป็น `CONTEXT.md`) และย่อหน้า `/grill-with-docs` ตาม · origin ugt-rd-laboratory · 2026-11-17

## 2.21.0 (2026-11-16)

- **contract `auth.md` § Accounts: โดเมนหลักขององค์กร = `ube.co.th`** — มติผู้ดูแล 2026-11-16 · รายการโดเมนของโปรเจคเป็น `ube.co.th,ube.com` (ตัวแรก = canonical) · อีเมลที่เก็บ/แสดง/ส่งเป็น `@ube.co.th` เสมอ

## 2.20.1 (2026-11-16)

- **contract `auth.md` § Accounts: โดเมนอีเมลองค์กรคือกล่องเดียวกัน** — `x@ube.com` = `x@ube.co.th` (ไม่สนตัวพิมพ์) ทุก stack ทุก feature ไม่ใช่แค่ login: เก็บ/แสดงแบบ canonical (โดเมนแรกในรายการของโปรเจค) และเทียบ/ค้นอีเมลหลัง normalize **ทั้งสองฝั่ง** — เดิมกติกาครอบแค่ login (Next.js `ORG_EMAIL_DOMAINS` ตั้งแต่ 4.79.0) โค้ด feature ที่เทียบอีเมลดิบหาคนเดียวกันอีกโดเมนไม่เจอ · drift check ใหม่ผูก contract ↔ rule + reference ของ auth-setup · มติผู้ดูแล 2026-11-16

## 2.20.0 (2026-11-16)

- **contract `cicd.md`: งานตั้งเวลา = service cron ใน compose prod ของโปรเจค (ไม่ใช้ host crontab) + Jenkins 2 Pipeline job ไม่ใช้ Multibranch** — มติผู้ดูแล 2026-11-16 → § Scheduled jobs เขียนใหม่ (host cron เลิกเป็นค่าเริ่มต้น · Python/PHP ระบุเป็นช่วงเปลี่ยนผ่านจนกว่า kit จะย้าย) · § Branch model เพิ่มกติกา job · `scripts/check-contract-drift.mjs`: เช็คตัวใหม่ (cron service · Python/PHP transition · Pipeline job 2 ตัว) · origin ugt-lube-monitoring · 2026-11-16
- `ugt-help`: แถวใหม่ (ถัดจากแถว "In progress") — Next.js ที่ `handoff.md` Next ยังมีบรรทัด `/ugt-nextjs-system-test` หรือผู้ใช้บอกว่า admin ทำเสร็จแล้ว → `/ugt-nextjs-system-test` · เพิ่มในรายการ "ต้องสั่งเอง"


## 2.19.1 (2026-11-13)

- `ugt-help` (หลัง code-review + behavior eval ของ 2.19.0): คำตอบบอกขั้นถัดไปไม่เกิน 2 ข้อจริง ห้ามแอบเพิ่มข้อที่ 3 มาในรูปเงื่อนไขหรือหมายเหตุ · รายการ "ทำงานเอง" และ "ต้องสั่งเอง" ให้เหลืออย่างละบรรทัดเดียว (ไม่เกิน 3 อย่าง) ทั้งคำตอบไม่เกินหนึ่งหน้าจอ · แถว `/ugt-context` ใช้กับ Python/PHP ได้ด้วย (ดูจาก `Jenkinsfile`) · ระบุว่า hook เตือน MCP เก่าเป็นของ `ugt-devops-mcp`
- eval ใหม่ `plugins/ugt-core/evals/` 3 case (`help-fresh-requirements` · `help-in-progress` · `help-python`) ผ่าน 36/36 (2 รอบต่อ case, $0.94) · รอบแรก 33/36: ข้อที่ไม่ผ่านทั้งหมดอยู่ที่ grader `short-shape` (คำตอบมีขั้นที่ 3 แฝงมา และไล่ชื่อ skill ไป 8–10 ตัว)

## 2.19.0 (2026-11-13)

- **skill ใหม่ `ugt-help`** — ตอบว่า "ลง plugin แล้วทำไงต่อ" ในแชตโดยไม่ต้องเปิดเว็บ · อ่านสถานะโปรเจค (stack · บล็อก `ugt:start` · requirements/brief · project-context · handoff · DESIGN.md · Jenkinsfile) แล้วบอกขั้นถัดไป 1–2 ข้อ + แยกให้เห็นว่าอะไรทำงานเอง (clean-code, pitfalls, hook) อะไรต้องสั่ง (`/ugt-handoff`, `/ugt-nextjs-kit-sync`, `/ugt-model-mode`, `/ugt-contribute`, ขั้นของ mattpocock) · อ่านอย่างเดียว ไม่ติดตั้งอะไรเอง · ไม่ไล่รายการ skill ทั้งหมด (เมนู `/` มีอยู่แล้ว) · trigger eval 3 judge แบบ blind: 60/60 (ไม่มีคำถามกับดักตัวไหนถูกดึงเข้า ugt-help — ทั้ง full-setup, ask-matt, `/help` ของ Claude Code, "help me fix")

## 2.18.1 (2026-11-11)

- **contracts/cicd.md: compose ส่ง env เข้า container ทีละชื่อ** — กติกาใหม่ใน Build & deploy rules: ตัวแปร runtime ที่แอปเริ่มอ่านต้องเพิ่มใน `environment:` ของ compose ทั้งสองไฟล์ในงานเดียวกัน · origin ugt-hrms (RT-074) · 2026-11-05

## 2.18.0 (2026-11-09)

- **`ugt-contribute`: feedback loop ครอบคลุมขึ้น** — (1) description ติด trigger ตอน pipeline/Quality Gate/deploy กลับมาเขียว ("pipeline ผ่านแล้ว", "Quality Gate เขียวแล้ว") · (2) §1 เพิ่มคำถาม "stack นี้ หรือทุก stack?" + แถวเจ้าของ "Shared delivery infra" → `contracts/cicd.md` + `ugt-*-cicd-setup` ทุกตัวใน PR เดียว (`contribute/all-<slug>`) · แถว Python/PHP ชี้ `references/build-gotchas.md` แทน troubleshooting section ที่ไม่มีอยู่ · (3) §1b ค้น PR ที่เปิดอยู่ + skill ที่ ship แล้วก่อนเปิด PR ใหม่ — เจอ PR ซ้ำ → comment แทน · `ugt-handoff` triage รู้จัก "ทุก stack"


## 2.17.1 (2026-11-03)

- hook `check-install-scope.mjs` (หลัง code-review ของ 2.17.0): ทำงานตอน `resume` และ `clear` ด้วย (เดิมแค่ `startup` — คนที่เปิด session เดิมต่อไม่เคยเห็นคำเตือน) · เทียบ path แบบไม่สนตัวพิมพ์บน macOS ด้วย (APFS ไม่สนตัวพิมพ์เหมือน Windows)


## 2.17.0 (2026-11-03)

- **hook ใหม่ SessionStart `check-install-scope.mjs` — เตือนเมื่อ plugin `@ugt` ติดตั้งระดับ project/local ในโปรเจคที่เปิด** — อ่าน `~/.claude/plugins/installed_plugins.json` เทียบ `projectPath` กับโปรเจคนี้ · แสดงคำสั่งแก้ (`claude plugin uninstall <id> --scope project` · ถ้ายังไม่มีระดับ user ให้ `install --scope user` ก่อน) ทั้งกับผู้ใช้ (`systemMessage`) และ Claude (`additionalContext`) · เงียบทุกกรณีที่อ่านไฟล์ไม่ได้ ไม่ block session · เหตุ: ทดสอบกับ Claude Code 2.1.300 แล้วพบว่า `enabledPlugins` ที่ commit ไว้ในโปรเจค สร้าง record ระดับ project เองทุกครั้งที่เปิดโปรเจค แม้ติดระดับ user แล้ว · skill ไม่โหลดซ้ำ แต่ `/plugin update` ในโปรเจคไหนจะอัปเดตเฉพาะ record ของโปรเจคนั้น — โปรเจคอื่นและระดับ user ค้างรุ่นเก่า
- contract `harness.md`: `.claude/settings.json` merge แค่ `extraKnownMarketplaces` (มี `autoUpdate: true`) + `permissions` · **ห้ามมี `enabledPlugins` ของ platform plugin** — platform ติดตั้งระดับ user (หรือ managed)
- contract `org-managed-settings.md`: template ใส่ `"autoUpdate": true` ใน entry `ugt` · อธิบายว่า managed `enabledPlugins` คือทางบังคับเดียวที่ได้ "ติดครั้งเดียวต่อเครื่อง" จริง


## 2.16.1 (2026-10-28)

- contract `cicd.md` — cron service ใน compose prod ใช้ได้กับ Next.js ด้วย (`ugt-nextjs-cicd-setup` `references/scheduled-jobs.md` — ยังเรียก `/api/cron/<job>`) · PHP ยัง host cron อย่างเดียว


## 2.16.0 (2026-10-27)

- **contract `cicd.md` — Scheduled jobs: เพิ่มทางเลือก cron service ใน compose prod** — มติ 2026-10-09 ให้ host cron อย่างเดียว → ยอมรับ service แยกใน `docker-compose.yml` ที่รัน container cron daemon (supercronic) บน crontab ใน repo เฉพาะ stack ที่ cicd skill เขียนวิธีไว้ (ตอนนี้ Python) · ไม่ใช่ in-app scheduler · prod only · Next.js / PHP ยังเป็น host cron จนกว่าจะเขียนวิธีของ stack นั้น · origin mtn-work-planning (แบบเดียวกับ ugt-hrms) · 2026-10-25

## 2.15.2 (2026-10-17)

- `ugt-contribute`: ตารางเจ้าของ gotcha รู้จัก reference ใหม่ของ pitfalls `ui-rendering` (ตัวไทยใน font-mono · flex-1 บีบความสูง · ไฟล์ public ค้าง cache · #418 จาก hook อ่าน window)

## 2.15.1 (2026-10-16)

- contract design §Typography: น้ำหนัก 600 = หัวข้อ (หน้า · การ์ด · dialog · section) และตัวเลข KPI — เดิมเขียน "page titles only" ซึ่งขัดกับ `CardHeading`/`StatCard` ที่ยกจาก hrms (มติ 2026-10-16 B1/B2)

## 2.15.0 (2026-10-16)

- **contract design: ยก UI จาก ugt-hrms รุ่น 1** (มติผู้ดูแล 2026-10-16, backlog §14 — กฎที่มาจากที่นี่ติด *(hrms 2026-10-16)* ในตัว contract): neutral ยอมให้พื้นหน้า light อยู่บน hue ของ indigo (`oklch(0.976 0.006 264.5)` #f5f7fb) · **elevation** light = พื้นเทาฟ้า + การ์ดขาว `shadow-xs ring-1` + sidebar ขาว ห้ามซ้อนเงา (dark ยังมาจากความสว่าง) · **สถานะ "exactly six" → seven** เพิ่ม `status-violet` (โปรเจคตั้งความหมายใน DESIGN.md) · **categorical palette `--cat-1..8`** สำหรับ avatar/หมวด/กราฟเกิน 5 series — ตกแต่งเท่านั้น ห้ามบอกสถานะ ห้ามบอกว่ากดได้ · **gradient เฉพาะ hero/banner** · ตาราง `12px → 14px` ตั้งแต่ 2xl เป็นข้อยกเว้นเดียวฝั่งตัวอักษร · หัวข้อใหม่ **Controls**: หนึ่งแถว toolbar = หนึ่งขนาด · size `cta` (44px มือถือ / 36px ≥sm, 14px) เฉพาะปุ่มหลักของหน้า แถบปุ่มท้ายฟอร์ม footer dialog · ตัดสินคำขอ: อนุมัติ = เขียวทึบ `success` (ผลบวกของการตัดสิน แยกจากปุ่มบันทึก) บันทึก/submit ทั่วไป = primary ปฏิเสธ = outline แดง ยืนยันลบ = แดงทึบ `soft` = ปุ่มรอง · Layout: เนื้อหา cap 96rem จัดกลาง topbar เต็มกว้าง · page pattern **2 → 3** (data / form / dashboard) · form page เปลี่ยนจาก "กึ่งกลางไม่ครอบการ์ด" เป็นคอลัมน์เดียวการ์ดต่อ section · **บันไดภาชนะฟอร์ม** หน้าเต็ม / Sheet (≥4 ช่อง 2 ขนาด) / Dialog (≤3) / AlertDialog · มือถือ ตาราง = list ในการ์ดเดียว (เลิก table→card ต่อแถว) · Motion: reduced-motion บังคับที่ stylesheet จุดเดียว · iron rule 3 ชี้ไปข้อยกเว้นระดับองค์กรใน §Controls (ugt-nextjs-platform คือฉบับ Next.js — token + template รุ่นนี้, primitive/component รุ่นถัดไป)

## 2.14.5 (2026-10-15)

- `ugt-context` §3b: ย้ายบรรทัด `⚠ deviation` ที่ setup skill จอดไว้ใน `docs/setup-finish.md` หัวข้อ `## Deviations (to move into architecture.md)` (บันทึกตอนที่ `docs/project-context/` ยังไม่เกิด) เข้า `architecture.md` แล้วลบหัวข้อนั้น (ข้ามบรรทัดที่มีอยู่แล้ว · ลบไฟล์ถ้าไม่เหลืออะไร) — ทำทั้ง skeleton/scan และตอนโฟลเดอร์มีอยู่แล้ว + ข้อใน checklist (ugt-nextjs-platform full-setup §3 คือฝั่งที่จอด)

## 2.14.4 (2026-10-14)

- contract auth: หัวข้อใหม่ **Accounts** — บัญชี SSO/LDAP เกิดตอน login ครั้งแรกเท่านั้น · ตั้ง role ล่วงหน้าได้โดยคีย์ด้วย EmpCode/AD login จาก HR ไม่ใช่อีเมล · ห้ามบัญชี Local บนโดเมนอีเมลองค์กร · ห้าม SSO/LDAP link เข้าบัญชี Local (ugt-nextjs-platform 4.79.0 คือฉบับ Next.js)

## 2.14.3 (2026-10-11)

- `ugt-contribute`: รายการ reference ของ pitfalls รวม `version-skew` · repo: `scripts/check-skill-size.mjs` (SKILL.md ≤ 500 บรรทัด, เตือน reference > 200) + README ขั้นหลัง merge: code-review + eval + ขนาด

## 2.14.2 (2026-10-11)

- contract Scheduled jobs: crontab ของ user `jenkins` · Next.js เรียกด้วย `node` `fetch` (secret ไม่อยู่ใน argv) · ugt-handoff ไม่พูดถึง "version bumped" แล้ว (contribute เขียนใต้ `## Unreleased`)

## 2.14.1 (2026-10-09)

- **ugt-contribute ไม่เลือกเลขรุ่นอีกต่อไป** — ที่มา: PR #3–#15 (2026-10-08) และ #16–#20 (2026-10-09) เปิดขนานกันจาก `main` เดียวกัน ทุกตัวจองเลขรุ่นถัดไปเลขเดียวกัน (เช่นสามตัวเป็น 4.74.0) → merge ทีไร conflict ใน plugin.json / README / index.html / CHANGELOG และผู้ดูแลต้องไล่เลขใหม่มือ · ตอนนี้ PR เขียนแค่ bullet ใต้ `## Unreleased` (สร้างถ้ายังไม่มี ต่อท้าย bullet เดิมถ้ามี) ไม่แตะ plugin.json / README / index.html · ชื่อ PR ไม่มีเลขรุ่น (`feat(nextjs): pitfall <slug>`) · bullet ลงท้าย `· asset: <path>` เมื่อแก้ asset ที่โปรเจค copy ไป เป็นสัญญาณให้ release เป็น minor · ตรวจด้วยสคริปต์ 4 ตัว (เพิ่ม `lint-kit-assets` + `stamp-kit-assets --check`)
- **`scripts/stamp-kit-assets.mjs`** (ระดับรีโป): เมื่อ CHANGELOG ของ plugin ขึ้นต้นด้วย `## Unreleased` asset ที่เปลี่ยนได้ stamp `unreleased` แทนเลขรุ่น · พอผู้ดูแลเปลี่ยนหัวข้อเป็นเลขรุ่นแล้วรัน stamp ก็กลายเป็นเลขจริง · `--check` แดงถ้ายังเหลือ `unreleased` หลังหัวข้อถูกเปลี่ยนแล้ว
- **ขั้นตอน release ใน README** ("สำหรับทีมดูแล platform" ข้อ 1–2, 5): ผู้ดูแลตั้งเลขครั้งเดียว — `## Unreleased` → `## <version> (<date>)`, bump plugin.json + README + index.html, รัน stamp แล้วสคริปต์ตรวจ

## 2.14.0 (2026-10-09)

- **Scheduled jobs = host cron เท่านั้น** (มติผู้ดูแล 2026-10-09) — `contracts/cicd.md` หัวข้อใหม่ "Scheduled jobs": job ตามรอบทุกตัวรันจาก crontab ของ Docker host หนึ่งบรรทัดต่อ job ตั้งโดย admin จากตาราง cron ใน handoff · ห้าม in-app scheduler (node-cron / setInterval / APScheduler / Celery beat / Laravel `schedule:run`) · ห้าม SQL Agent job และ Jenkins timer สำหรับงานของแอป (timer ของ CI เช่น NVD update ยังได้) · job idempotent · log `/home/docker02/appdata/<project>/logs/cron.log` · prod เท่านั้น · drift check ข้อใหม่ pin กฎนี้ใน rules ของทั้ง 3 stack

## 2.13.2 (2026-09-29)

**ปิดเรื่องค้างจาก prompt audit 5.5**

- **ugt-model-mode — แถว Review (auto)**: "fable when in doubt" → "fable if risk domain or cross-module" · 5.5 อ่าน "when in doubt" กว้างจน review เกือบทุกรอบไป Fable 5.1 (แพงกว่า Opus 5.5 ~2.5×) · โปรเจคเดิมได้ค่าใหม่เมื่อรัน `/ugt-model-mode auto`
- **ข้อความ "subagent cannot dispatch further" ล้าสมัย**: Claude Code รองรับ nested subagent (ลึกสุด 3 ชั้น — `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`) → model-mode: ใครสั่ง dispatch คนนั้นพิมพ์ dispatch plan · ugt-requirements: เหตุผลที่ feature ต้องไป fresh session คือ context เต็ม + worktree + loop ของตัวเอง
- **hooks.json**: audit-log บน `PostToolUse` / `PostToolUseFailure` เป็น `async: true` — script แค่ append JSONL ไม่ส่งอะไรกลับ จึงไม่ต้องขวางทุก tool call

## 2.13.1 (2026-09-29)

**Prompt audit สำหรับ Claude ตระกูล 5.5 (Opus 5.5 / Sonnet 5.5 / Fable 5.1)** — รุ่น 5.5 ทำตามข้อความตรงตัว จึงเกลาเฉพาะจุดที่พาทำผิดหรือเปลืองงบ skill listing:

- **ugt-contribute / ugt-requirements description**: ตัดขั้นตอนการทำงานออกจาก description (body มีครบอยู่แล้ว) เก็บคำ trigger ครบ — session ที่ติดตั้ง plugin หลายตัว รายการ skill เกินงบจน description ของ ugt-model-mode / ugt-requirements ถูกตัดทิ้ง

## 2.13.0 (2026-09-15)

**skill ใหม่ `ugt-contribute` — ยกกับดักจากโปรเจคขึ้น platform เป็น PR** · ที่มา:
คำถามผู้ดูแล 2026-09-15 "ใช้ plugin ในโปรเจคอื่นแล้วเจอบั๊กที่อยากอัพเดทกลับ
plugin ต้องทำอย่างไร มี skill/hook เปิด PR ไหม" — ไล่แล้วพบว่า `/ugt-handoff`
triage จบที่ "→ PR against the platform repo" แต่ไม่มีตัวพาทำ ความรู้จึงมีโอกาส
ค้างอยู่โปรเจคเดียว

- **flow**: เลือก entry จาก `troubleshooting.md` (หรือบั๊กที่เพิ่งแก้ใน session) →
  gate 3 คำถาม (สาเหตุอยู่ที่ stack? โปรเจคที่สองจะเจอ? fix พิสูจน์แล้ว?) → เลือก
  skill เจ้าของจาก description ที่มีอาการกลุ่มนั้นอยู่แล้ว (ไม่ default ลง pitfalls
  ทุกอย่าง) → clone ชั่วคราวใน scratchpad → เขียน entry ตามโครงไฟล์เดิม + แถว
  symptom table + CHANGELOG + bump รุ่น (patch ถ้าแค่ entry, minor ถ้า asset ที่
  โปรเจค copy เปลี่ยน) + chip ใน README/index.html → รัน drift/doc-status →
  **โชว์ diff + PR text แล้วหยุดรอ yes** → push + `gh pr create` → ลบ clone →
  ลบ entry ต้นทางในโปรเจค (commit ผ่าน `/ugt-handoff` รอบถัดไป)
- **สิทธิ์**: push ได้เฉพาะผู้ดูแล platform — push ถูกปฏิเสธ → เขียน patch ให้ส่งต่อ
  ไม่ fork ไม่ retry
- **ไม่ทำ hook**: การตัดสิน stack-wide/skill เจ้าของต้องใช้วิจารณญาณ และ PR ออกนอก
  เครื่องต้องมีคนยืนยัน
- `ugt-handoff` triage + Quick Rules ชี้ไป `/ugt-contribute` · asset
  `troubleshooting.md` ของ `ugt-context` ชี้ตาม · README/index.html เพิ่มแถว/การ์ด
- evals.json 3 case (stack-wide → form-validation.md · business rule → หยุดที่ gate ·
  อาการ auth → auth-setup ไม่ใช่ pitfalls) **ยังไม่ได้รัน baseline** — ต้อง fixture ที่
  gh ไม่มีสิทธิ์ push หรือจบก่อนขั้น confirm

## 2.12.2 (2026-09-13)

**Prompt audit รอบ 2 — `ugt-requirements`** (ตาม `claude-api prompt-audit`):
กฎ "one feature per session" อ้างเหตุผลเชิงโครงสร้างของ pipeline (session นั้น
dispatch subagent เอง, subagent dispatch ต่อไม่ได้) แทน "keeps context clean";
แถว orchestration ที่สั่งหนี session เพราะ "context was already compacted /
bloated" เปลี่ยนเป็น "brief เสร็จ → handoff + commit → เริ่ม feature แรกใน
session ใหม่" — โมเดล 1M context ไม่ควรถูกสั่งให้กลัว context เต็ม ·
`ugt-context` / `ugt-handoff` / `ugt-model-mode` ตรวจแล้วไม่มีอะไรต้องแก้

## 2.12.1 (2026-09-12)

**`ugt-model-mode` eval 4 (`dispatch-plan-before-spawn`): baseline รันจริงครั้งแรก
— 5/5 PASS** รันด้วยรูปแบบ executor+grader subagent เดียวกับที่ใช้กับ preserve
mode (fixture โปรเจคเล็ก, CLAUDE.md import `model-mode.md` โหมด auto, ไฟล์โค้ด
จริง 2 ไฟล์ให้ review) — พิมพ์ dispatch plan (Work/Task type/Model/Why) ก่อน
spawn subagent ตัวแรกจริง, review → `fable` ("fable when in doubt" + auth risk
domain), test run → `haiku` (mechanical), model ที่ dispatch จริงตรงกับแผนทุก
แถว, ไม่หยุดรอ confirm, ไม่แก้ `model-mode.md` — ไม่มี defect ให้แก้ในรอบนี้
ผลอยู่ key `baseline_result_2026-09-12` ใน evals.json

## 2.12.0 (2026-09-10)

**`ugt-model-mode`: โชว์แผน dispatch ก่อน spawn + โปรเจคใหม่เริ่มที่ `auto`**
(คู่กับ ugt-nextjs-platform 4.62.0) · ที่มา: คำถามผู้ดูแล 2026-09-10 "ถ้ามีการ
spawn sub agent มันจะใช้ model ที่เหมาะกับงานไหม และจะโชว์แผนให้ดูก่อนไหม" —
ไล่แล้วพบว่า (1) การเลือก model ต่อประเภทงานมีอยู่แล้วผ่านตาราง
`model-mode.md` (import เข้า CLAUDE.md) แต่ (2) **ไม่มีข้อไหนสั่งให้บอกผู้ใช้
ก่อน** ว่าจะกระจายงานอะไร ให้ model ไหน — session เลือกเงียบ ๆ ตอน dispatch และ
(3) audit log ไม่เก็บ `model` ของ Agent call จึงตรวจย้อนหลังไม่ได้เลยว่าทำตามตารางจริง

- **Dispatch plan** (section ใหม่ใน SKILL.md + bullet ใน template ทั้ง fixed และ
  auto): ก่อน spawn ชุดแรกของงานแต่ละก้อน session ต้องพิมพ์ตารางสั้น ๆ
  `Work · Task type · Model · Why` (auto: Why = สัญญาณ ambiguity / blast radius /
  risk domain ที่ตัดสิน · preset คงที่: Why = `<mode> table`) แล้ว**ทำต่อเลย** —
  หนึ่งตารางต่อ batch ไม่ใช่ต่อ spawn · ไม่หยุดรอ confirm เว้นแต่ผู้ใช้ท้วง ·
  ผู้ใช้ override ในตารางได้เฉพาะ batch นั้น (เปลี่ยนถาวรยังต้อง
  `/ugt-model-mode`) · แผนไม่เคย rewrite `model-mode.md`
- **ค่าเริ่มต้นเป็น `auto`**: harness.md แถว `model-mode.md` "created once with
  the `auto` preset" (เดิม `default`) · "Reading mode" เสนอ `/ugt-model-mode auto`
  เมื่อไม่มีไฟล์ · precedence section ปรับถ้อยคำ (auto คือจุดเริ่มของโปรเจคใหม่)
  · โปรเจคเดิมที่มี `model-mode.md` อยู่แล้ว**ไม่ถูกแตะ** — อยากได้ bullet
  dispatch plan ในไฟล์ของโปรเจค ให้รัน `/ugt-model-mode <preset เดิม>` หนึ่งครั้ง
  (rewrite จาก template ใหม่)
- **audit-log.mjs** เก็บ `model` + `subagent_type` ของ Agent call เพิ่ม (metadata
  ไม่ใช่เนื้อหา — กฎห้าม log content คงเดิม) → ตอบได้จาก log ว่า subagent ได้
  model ตามตารางไหม
- **evals**: eval 4 `dispatch-plan-before-spawn` (auto preset: review auth code +
  รันเทส → ตารางแผนต้องโผล่ก่อน Agent call แรก, review → fable เหตุ auth,
  test → haiku, ไม่หยุดถาม) · note fixture แก้ให้ชัดว่า preset `default` ใน fixture
  มาจาก `/ugt-model-mode default` (full-setup ส่ง `auto` แล้ว eval 3 จึงต้องมี
  preset คงที่ให้สลับออก) · **ยังไม่ได้รัน** — baseline รอบหน้า
- Quick Rules + Verification Checklist เพิ่มข้อ dispatch plan · drift check
  ใหม่ 1 ข้อ (22 ข้อ) pin ค่า `auto` + ข้อความ dispatch plan ครบ 6 ไฟล์

## 2.11.1 (2026-09-06)

**description ≤ 1,024 ตัวอักษร + trigger-evals รอบใหม่** (คู่กับ
ugt-nextjs-platform 4.59.1 — ที่มาอยู่ใน CHANGELOG นั้น)

- **ugt-handoff**: description 1,387 → 1,017 ตัวอักษร (เกิน spec) — รายละเอียด
  ปลายทางไฟล์ย่อลง, "(เดิมชื่อ ugt-checkpoint)" → "Formerly ugt-checkpoint" ·
  trigger ไทยและข้อยกเว้น "Don't use for" ครบเหมือนเดิม
- **ugt-requirements / ugt-model-mode**: ถ้อยคำกระชับลงเล็กน้อย, "(เดิมชื่อ …)"
  → "Formerly …" · ไม่มี trigger หาย
- **trigger-evals 2026-09-06**: handoff 48/48 · model-mode 60/60 · requirements
  60/60 (primary 100% ทุกตัว) — วิธีและ distractor ดู CHANGELOG ของ
  ugt-nextjs-platform 4.59.1 · label model-mode N3 / requirements N7 รับฝาแฝด
  mattpocock (diagnosing-bugs / code-review) เพราะ listing รอบนี้มีทั้งสอง pipeline

## 2.11.0 (2026-09-06)

**ugt-core เป็นกลางเรื่อง pipeline + กฎ "บ้านมติที่เดียว"** (คู่กับ
ugt-nextjs-platform 4.59.0 — ที่มาอยู่ใน CHANGELOG นั้น)

- **ugt-context**: ถ้ามี `docs/adr/` อยู่แล้ว หรือติดตั้ง mattpocock-skills
  (`domain-modeling` เขียน ADR) → **ไม่สร้าง `decisions.md`** แก้แถวใน
  `00-index.md` ให้ชี้ `docs/adr/` แทน — สอง decision log ใน repo เดียวคือ
  สิ่งที่โฟลเดอร์นี้ห้ามก่อ · asset `00-index.md` มี comment บอกวิธีแก้แถว
- **ugt-handoff**: แถว decision → `decisions.md` **หรือ** `docs/adr/` (ADR ใหม่
  1 ไฟล์ตาม format เดิม) ตามที่ `00-index.md` บอก · DON'T ใหม่: ห้าม copy สถานะ
  ระดับ ticket จากไฟล์ของ pipeline (`.scratch/`, `.superpowers/sdd/`) เข้า
  board/handoff หรือเขียนเข้าไปในนั้น
- **ugt-requirements**: ถ้อยคำเป็นกลาง (เดิมฝัง "superpowers pipeline" 4 จุด) ·
  ลบข้อความ "CONTEXT.md/adr เป็น frozen input" ที่ผิดกับความจริง (adr โตต่อทุก
  รอบ grill) · **thin mode** เมื่อติดตั้ง mattpocock-skills: เขียนแค่
  `00-overview.md` (Open Questions เป็นบรรทัดเดียวชี้ `/wayfinder` /
  `/grill-with-docs`) + แถว board — ไม่มี `NN-*.md` เพราะ grill/wayfinder
  เป็นเจ้าของ "หาสิ่งที่เอกสารไม่ได้บอก" อยู่แล้ว ทำซ้ำได้คำถามค้างสองชุดแข่งกัน
  (เห็นจาก pilot dx-game ที่ปิด fog 10 ใบด้วย wayfinder)
- **contracts/harness.md**: บ้านมติ = `decisions.md` หรือ `docs/adr/` (ไม่สร้าง
  `decisions.md` เมื่อเก็บ ADR) · แถวใหม่ `CODING_STANDARDS.md` (mattpocock
  เท่านั้น — pointer ให้ `/code-review` ของ matt เห็น `.claude/rules/`)

## 2.10.1 (2026-09-03)

**contract cicd.md § Persistent data: `/srv/appdata/<project>` → `/home/docker02/appdata/<project>`**
— contract ตกค้าง path เก่าที่ไม่เคยตรงกับ host จริงมาตั้งแต่มติ M5 เดิม ทุก
downstream (nextjs/php/python skill content, `scripts/check-contract-drift.mjs`)
เคยแอบใช้ `/home/docker02/appdata` กันเองแบบไม่เป็นทางการ (เห็นได้จาก production
จริงของ ugt-mscpl-ana/ugt-bd-forecast บน host `docker02`) โดยไม่มีใคร sync
contract กลับ — รอบนี้แก้ contract ให้ตรงความจริงแล้ว sync ทั้ง 3 platform
plugin (php/python 0.6.2, nextjs 4.58.1) ในคราวเดียว ยืนยันด้วย
`node scripts/check-contract-drift.mjs` (21/21 ผ่าน)

## 2.10.0 (2026-09-02)

**contract design.md §Layout: page pattern แตกเป็นสองแบบที่ sanctioned** —
เดิมเขียน "One page pattern per app: title + actions + content card" ซึ่ง
ออกแบบมาเพื่อหน้าตาราง/ข้อมูล พอโปรเจคจริงทำ**หน้าฟอร์มแยก** (บันได Dialog:
ฟอร์มยาว = หน้าแยก) ตามตัวอักษรจะได้ฟอร์มยืดเต็มจอในการ์ด — กรอบการ์ดซ้อน
กรอบ input อ่านรก (field report จากโปรเจค pilot 2026-09-02) · ตอนนี้ contract
ระบุ **data page** (การ์ดตามเดิม) กับ **form page** (container กึ่งกลางขนาด
ตามฟอร์ม, แบ่ง section ด้วยหัวข้อ + เส้นคั่น, ไม่ครอบการ์ด, ปุ่มท้ายฟอร์ม
หลังเส้นคั่น) · stack rendering อยู่ที่ `ugt-nextjs-platform` 4.58.0
(DESIGN.template §4 ฟอร์มแยกหน้า)

## 2.9.2 (2026-09-01)

**`org-managed-settings.md`: เพิ่มกล่อง "Action required" สำหรับ IT ที่
deploy template ก่อน 2026-08-31 ไปแล้ว** — 2.9.1 แก้ชื่อ plugin ใน template
แต่ไม่ได้บอกว่า fleet ที่ถือไฟล์เก่าอยู่ต้อง **redeploy** ผ่าน MDM/Group
Policy/Ansible ด้วย (managed settings override ทุกระดับ ผู้ใช้แก้เองไม่ได้ —
ถ้าไม่ redeploy ทั้งองค์กรจะ force-enable ปลั๊กอินที่ไม่มีอยู่จริงต่อไป
เครื่องพนักงานใหม่ไม่ได้ bundle อัตโนมัติ) · จากผล code review อิสระหลัง
release 4.55.0

## 2.9.1 (2026-08-31)

**`org-managed-settings.md`: แก้ชื่อ plugin ที่อ้างถึง (3 จุด)** — `ugt-nextjs-standard`
ถูก rename/split เป็น `ugt-nextjs-standard-superpowers` /
`ugt-nextjs-standard-mattpocock` ใน `ugt-nextjs-platform` 4.55.0
(ดูรุ่นนั้นและ `docs/superpowers/plans/2026-08-31-pipeline-bundle-choice.md`)
แต่เอกสารนี้ — template ที่ IT ใช้ deploy ผ่าน MDM/Group Policy ไปทั้งองค์กร —
ยังชี้ไปที่ชื่อเดิมที่ไม่มีอยู่แล้ว: JSON template, ข้อความ "what this buys",
และ checklist ตอนท้าย ทั้งสามจุดแก้เป็น `ugt-nextjs-standard-superpowers`
(bundle เริ่มต้นที่แนะนำ) พร้อมหมายเหตุสั้น ๆ ให้ IT ที่อยากใช้ pipeline
mattpocock แทนว่าต้องสลับ key เป็น `ugt-nextjs-standard-mattpocock@ugt`

## 2.9.0 (2026-08-25)

**แก้ contract ตามผล audit ปูพรม 7 มิติ 2026-08-25** — ทุกข้อ verify ทั้งสองฝั่ง
(prose vs โค้ด/asset จริง) ก่อนแก้ ฝั่งที่ถูกคือฝั่งที่ implementation ใช้จริง:

- `harness.md`: "imports exactly two always-loaded files" → **three** (เพิ่ม
  `@.claude/state/model-mode.md` ที่ CLAUDE-block import จริงตั้งแต่ v2.8.0 และ
  precedence ของ ugt-model-mode พึ่งอยู่) · placeholder `ugt-<stack>-setup`
  ตกค้างจาก rename 2026-08-09 → `ugt-<stack>-full-setup` · กฎ self-contained
  ได้ carve-out ที่แพลตฟอร์มใช้จริง 5 จุด: เรียก verify/check script หรือ copy
  asset skeleton ของ skill อื่นได้เมื่ออ้างชื่อ skill (ห้าม plugin-root path)
  ภายใน plugin เดียวกันหรือ dependency
- `cicd.md`: stage 6 "Dependency Scan" → **"OWASP Dependency Check"** ให้ตรง
  Jenkinsfile + verify.mjs ทั้ง 3 stack (contract ประกาศเองว่า stage list คือ
  contract) · health endpoint "every service" → "every **long-running**
  service" (shape `[BATCH]` ของ python ไม่มีอะไรให้ poll โดยชอบธรรม)
- `org-managed-settings.md`: เจ้าของ audit hooks `ugt-nextjs-platform` →
  **`ugt-core`** (hooks/ อยู่ที่ core ที่เดียวและส่งถึงทุก stack ผ่าน
  dependency — เอกสารนี้ส่งทีม IT การระบุผิดทำให้เข้าใจว่า php/python
  ไม่มี audit trail)
- Maintenance note ทั้ง 6 contract ใช้ถ้อยคำเดียวกัน: bump ugt-core เมื่อ
  contract text เปลี่ยน / bump stack platform เมื่อสำเนา restate เปลี่ยน
  (เดิม design.md สั่ง bump core, ตัวอื่นสั่ง bump platform — ขัดกันเอง)
- YAGNI trims: `auth.md` §service-to-service (สถานะ "not yet standardized")
  เหลือ status + interim rule · `design.md` §Motion/§Feedback ย่อร้อยแก้ว
  generic โดยคงทุกค่าที่ skill restate (150–250ms, ≤12px, toast semantics)
- `ugt-handoff` checklist + `ugt-requirements` frontmatter ตามแก้สองข้อแรก ·
  `ugt-requirements` §Pre-crystallization ยุบเหลือบรรทัดเดียว

## 2.8.0 (2026-08-25)

**`ugt-model-mode`: บังคับ precedence เหนือ superpowers + migrate layout เก่า** —
จากเคสจริงใน HRMS ที่ SDD เลือก model เองไม่ตามตาราง mode

- **template ทั้งสอง (fixed + auto) ได้ 2 bullet ใหม่ฝังในตัวไฟล์
  `model-mode.md` เอง**: (1) ตารางนี้ชนะคำแนะนำ model ใน skill ใดๆ รวม
  "Model Selection" ของ `superpowers:subagent-driven-development` — เหตุผลที่
  ย้ายมาไว้ในไฟล์ state แทนที่จะพึ่ง CLAUDE-block: ไฟล์นี้ถูก `@`-import เข้า
  CLAUDE.md ทุก session อยู่แล้ว ประโยคจึงได้ศักดิ์ระดับ CLAUDE.md ในทุก
  โปรเจกต์ทันทีที่รัน `/ugt-model-mode` ครั้งถัดไป โดยไม่ต้องรอ migrate
  CLAUDE.md block (ซึ่งเป็น paste-into-file ที่ไม่มีกลไก sync) ·
  (2) ตาราง map บทบาท superpowers → task type (implementer → Write code,
  reviewer → Review code, systematic-debugging → Diagnose ฯลฯ) — เดิมตอน
  dispatch ไม่มีอะไรบอกว่า role ของ SDD ตรงกับแถวไหน
- **Legacy detection**: เจอ `.claude/state/mode.md` (ชื่อ v2.x) โดยไม่มี
  `model-mode.md` → migrate ก่อน (เขียนไฟล์ใหม่จาก template ปัจจุบันโดยคง
  mode เดิม, ลบไฟล์เก่า, แก้บรรทัด `@` import + `/ugt-mode` ใน CLAUDE.md)
  แทนที่จะรายงานผิดว่า "ยังไม่ได้ตั้ง mode" — บั๊กจริงที่เจอกับ HRMS

## 2.7.0 (2026-08-21)

จากผล audit ปูพรม 2026-08-21 (backlog §5 — ฝั่ง ugt-core):

- `ugt-requirements`: board.md ที่ยังไม่มี ให้ **copy skeleton ของ
  `ugt-context` ก่อนแล้วค่อยเติมแถว** ไม่ hand-author ตารางเอง — ตารางเปล่า
  ทำ header comment (กติกา single-writer + status legend ที่ `/ugt-handoff`
  พึ่ง) หายไป
- `ugt-handoff`: template ในตัว SKILL ใช้ `<YYYY-MM-DD>` ให้ตรงกับ skeleton
  ที่ ship จริงและ regex ตรวจความสดของ full-setup (เดิมไม่มีวงเล็บแหลม —
  handoff ที่เขียนตาม template ทิ้ง `YYYY-MM-DD` ดิบไว้โดยไม่มีตัวตรวจจับ)
- `ugt-context` / `ugt-requirements`: ข้อเสนอ parallel ผ่าน `Workflow` tool
  ระบุ fallback สำหรับ harness ที่ไม่มี tool นี้ (fan-out เดิมผ่าน
  `Agent`/`Task` แทน)

## 2.6.0 (2026-08-21)

`ugt-requirements` learns to work with pre-crystallization sessions (e.g. a
`/grill-with-docs` interview run before the brief):

- **Reading the sources**: a root `CONTEXT.md` (domain glossary) or
  `docs/adr/` is now always read as a source — listed in Sources, cited in
  the briefs, and treated as frozen input (once the project runs, decisions
  live in `docs/project-context/decisions.md`; the two systems never grow in
  parallel).
- **Pre-crystallization note**: when the user grills first, advise ending
  that session by dumping every settled decision into
  `docs/requirements/00-decisions.md` — glossary + sparing ADRs capture only
  a fraction of the answers; the rest evaporates unless written to a file
  this skill reads. Optional, never required — no dependency on any external
  plugin.

## 2.5.0 (2026-08-20)

Field report: a full-setup run took 4 hours in one session and stalled around
auth — the platform had no written rule for *when to split work* or *how its
orchestration layers relate to superpowers*. Two additions:

- `ugt-requirements` §Handoff gains **Orchestration decision**: after the
  brief + board are committed, judge three signals (context already
  compacted → new session · ≥2 independent features with cleared Open
  Questions → offer parallel worktree sessions · chained/shared-schema
  features → sequential, schema-first on main) and propose ONE build plan the
  user confirms once. The plan must state the layer rules out loud: a feature
  goes to a fresh session (never a subagent — the pipeline inside dispatches
  its own), a blocked feature is not dispatchable, and merging back is an
  integration check only (no re-review).
- `ugt-model-mode` gains **Precedence vs superpowers' own model advice**:
  `model-mode.md` wins over SDD's Model Selection section when both apply
  (committed project standard > skill text); SDD still fills the gaps where
  the table is silent. `auto` is named the best-fit preset for heavy feature
  phases.

## 2.4.0 (2026-08-16)

`ugt-context` (scan path) and `ugt-requirements` (reading many source docs) fit
graph-orchestration cleanly — read-only, independently splittable, no
mid-flight user checkpoint. Both skills now offer the user a parallel scan/
draft via the `Workflow` tool when the scope is large enough to matter (many
modules for context, many features for requirements), stating plainly that it
spawns multiple agents and costs more tokens than the single-agent path.
Opt-in only — small projects and short requirement folders stay single-agent
as before.

## 2.3.0 (2026-08-11)

`contracts/cicd.md` gains a new section **Persistent data (bind mounts)** —
codifies the org pattern for container data that must survive deploys (uploads,
SQLite, `wp-content`, reports): bind mounts under `/srv/appdata/<project>/` and
`/srv/appdata/<project>-dev/`, never named or anonymous Docker volumes. Includes
path format, setup rules (Deploy idempotency, one-time admin setup), guardrails
(no secrets, no code bind-mounts except `wp-content`), and backup scope.

## 2.2.0 (2026-08-09)

`contracts/design.md` §Layout pins two more things that a design review kept
having to re-litigate per page:

- **Pagination control set is fixed** — rows-per-page · "page X of Y" ·
  first/prev/next/last icon buttons (first/last may hide on small screens) ·
  **no numbered page list** (costs width, misreports on empty data). Changing
  it is an org decision, not a per-project one.
- **Icon buttons inside a data table share one size** — the density default,
  never a per-callsite override. Written down because it already slipped: one
  row hardcoded a larger size while the toolbar kept the default, inside the
  same table.

## 2.1.0 (2026-08-09)

`contracts/design.md` §Layout gains two rules aimed at the failure the
agreement exists to prevent — **feature 2 not matching feature 1**:

- **Page-level filters have one fixed home**: inside the card holding the data
  they filter, leading edge, widest scope → narrowest (period → org unit →
  status). Actions stay with the title; a filter row never hosts an action
  button; free-text search stays the table primitive's own and is never
  duplicated beside it. Added because "filter ซ้ายบ้างขวาบ้าง" across screens
  was the most visible consistency failure reported from a real project, and
  the contract previously pinned the page pattern but not this row.
- **Per-page config of a shared primitive is part of the agreement**: a
  data-table instance always carries a stable unique id (so column prefs
  persist identically everywhere), standard features stay on unless the
  page's own situation makes one meaningless, page size follows the org set.
  Same situation → same configuration.

Rendered for Next.js in `ugt-nextjs-platform` 3.1.0, which also makes the
id rule machine-checkable.

## 2.0.0 (2026-08-09)

**BREAKING — the naming + knowledge-architecture release.** Everything renamed
here keeps its old trigger words in the new skill's description, so old habits
still route correctly; only names and file layouts changed. Project-side
migration steps live in **ugt-nextjs-platform 3.0.0's CHANGELOG** (the
stack-facing entry) — this entry records the platform-side changes.

Renames (ชื่อสื่อหน้าที่จริง):

- `ugt-checkpoint` → **`ugt-handoff`** · project file `checkpoint.md` →
  `handoff.md`
- `ugt-mode` → **`ugt-model-mode`** · project file `mode.md` → `model-mode.md`
- contracts: `identity.md` → **`auth.md`** · `delivery.md` → **`cicd.md`**
  (one vocabulary per domain, matching the stack skills)

New knowledge architecture — two homes with a one-sentence rule each:

- `.claude/state/` = **ของสด** (always-loaded, short): `handoff.md` becomes a
  pure handoff file with new fixed sections **In progress / Next / Open
  Questions / Done (capped ~10)**.
- `docs/project-context/` = **ความรู้** (on-demand, grows): 7 files —
  `00-index.md` (the only always-loaded one) · `board.md` (feature board,
  moved out of requirements-brief) · `architecture.md` · `business-rules.md`
  (as-built) · `api.md` · `decisions.md` (append-only; every decision has
  exactly one home: design → `DESIGN.md` §10, everything else → here) ·
  `troubleshooting.md` (graduates to the stack pitfalls skill via PR when
  proven stack-wide).
- `project-notes.md` is **dissolved**: Open Questions → `handoff.md` ·
  Deviations → `⚠ deviation` lines in `architecture.md` · Error Patterns →
  `troubleshooting.md`.

New skill **`ugt-context`** — bootstraps `docs/project-context/` once:
skeletons on fresh projects, scan → draft → user review on existing codebases
(pointers into code, never mirrors; inferences marked `(assumption)`).
Ownership then passes to `/ugt-handoff`, which fans out every chunk's results:
handoff file + board status column + affected context files + appended
decisions, committed as one set. `ugt-requirements` gains the
requirement-change routing table (4 cases by board status; briefs freeze once
their feature is done) and now writes board rows to the new location.

`contracts/harness.md` rewritten to the new ownership table + 4-way knowledge
triage, and now names the drift check (`scripts/check-contract-drift.mjs`,
repo root) that verifies contract values against every stack-skill copy.

## 1.5.0 (2026-08-04)

New contract: **`contracts/design.md`** — the org UI design standard,
stack-agnostic, extracted from two production projects (`ugt-hrms`,
`gov-boi-smart`; evidence trail in the marketplace repo's
`docs/design-skill-draft.md`):

- **Iron rules (7)** — component-library-first escalation order, one icon
  set (never emoji), library-default sizes, central table component with the
  server-mode rule (server-paginated data must sort/filter server-side),
  central formatter only, accessibility floor (dual-cue status, labeled icon
  buttons, WCAG AA re-verified on change), and `DESIGN.md` as the design
  source of truth.
- **Org defaults** — primary indigo `oklch(0.488 0.243 264.4)`, cool-tint
  neutrals (hue ~258), the semantic-6 status token set, Inter + Noto Sans
  Thai, Thai typography rules (no uppercase eyebrows), `DD/MM/YYYY` Gregorian
  on screen / ISO in exported files, wall-clock-vs-instant timezone contract,
  shell/menu/mobile layout rules, the four motion rules, toast semantics.
- **Governance** — dated decision log (มติ) in every generated `DESIGN.md`,
  pending-decisions doc pattern, scan → draft → deviations flow for existing
  projects.

Rendered for Next.js by `ugt-nextjs-platform`'s new `ugt-nextjs-design-setup`
(that skill is the primary restatement to keep in sync). Generated `DESIGN.md`
files record the ugt-core version they were generated against, so the skill's
"sync" mode can diff a project after this contract changes.

`ugt-mode` gains the **`auto` preset** and Agent Teams coverage:

- **`auto`** — a fourth preset that judges the model **per task at dispatch
  time** instead of using a fixed column, on exactly three signals: ambiguity,
  blast radius (files/modules touched), and risk domain
  (auth/money/concurrency). E.g. write-code defaults to sonnet but escalates
  to opus in a risk domain or >5 files. All three design invariants still
  bind (reviewer never weaker than coder · diagnose ≠ fix · mechanical =
  haiku). `auto` never rewrites `mode.md` per task and never switches presets
  by itself — preset switching stays a human command, which is also why an
  "auto-pick-the-preset" meta-layer was rejected: choosing a preset per task
  *is* choosing a model per task, and letting it rewrite the committed file
  per task would churn the whole team's checkout.
- Wording broadened from "subagents" to **dispatched work** — the same
  `mode.md` table now explicitly covers Agent Teams teammate spawns (the
  decision point is identical: the lead picks `model:` at spawn). Agent Teams
  itself stays out of the plugin deliberately: it is an experimental
  user-level flag the plugin cannot enable, and the standards are
  dispatch-agnostic anyway (skills/rules/state load into every teammate via
  project context).
- `contracts/harness.md` — `mode.md` bullet updated (dispatched work, `auto`).
- `evals/evals.json` — new `switch-to-auto` case.
- The refreshed skeleton asset + CLAUDE-block line ship with
  `ugt-nextjs-platform` 2.4.0; existing projects just run `/ugt-mode auto`.

Same-day follow-up (no new behavior, verification + maintainability only):

- `evals/trigger-evals.json` — re-ran the boundary set (3 judges) after the
  description change above, plus new auto-specific queries (natural-language
  "เลือกความแรงตามงาน", explicit "ugt-mode auto") and a new near-miss trap
  ("ตั้งค่าให้ deploy อัตโนมัติ..." → correctly `ugt-nextjs-cicd-setup`, not
  `ugt-mode`, despite sharing the word "อัตโนมัติ"). **69/69 primary accuracy**
  — the wider description did not widen the trigger. See the
  `rerun_after_auto_preset` entry in the file for the method deviation note
  (judges ran with live tool access, not fully text-isolated).
- All five `contracts/*.md` files gain a **Maintenance** callout naming the
  exact skill(s) that restate their text and the version-bump step — added
  after noticing the duplication rule (`contracts/database.md`'s own opening
  line) had no concrete checklist attached to it.

## 1.3.0 (2026-08-03)

Feature-progress board — answers "which features are done" at a glance for
anyone reading the repo, without adding a new file or a third home for state:

- `ugt-requirements` — the overview's feature table gains a **สถานะ** column,
  initialized `☐ todo` on generation (values: `☐ todo` · `🔨 in progress` ·
  `⏳ blocked — <reason>` · `✅ done`)
- `ugt-checkpoint` — becomes the column's **only writer** after generation:
  step 3 updates the board to match the finished work chunk, and the
  verification checklist checks board ↔ checkpoint agreement. Single writer =
  the board cannot silently drift from the checkpoint narrative.
- One assertion added to each skill's `evals/evals.json` covering the column.

Rejected alternatives, recorded to prevent re-proposal: a separate
`STATUS.md`/`TASKS.md` board (third home for state, guaranteed drift —
violates the triage table) and ticking checkboxes inside superpowers plan
files (another marketplace's skill owns those; task-level detail is the wrong
altitude for monitoring anyway).

## 1.2.0 (2026-08-03)

New skill **`ugt-requirements`** — turns a raw requirements folder
(`docs/requirements/`) into a committed Thai-language brief:
`docs/requirements-brief/00-overview.md` (system purpose, user types, feature
table with dependencies, candidate tables, cross-cutting, system-level open
questions, sources coverage) plus one file per feature, each sized for handing
a single feature to the superpowers pipeline in its own session. Invariants:
every document conflict is promoted to an Open Question naming both sources
(never silently resolved) · unreadable files are listed as `unread` (never
skipped or invented) · inferences are marked `(assumption)` · an existing
brief is never overwritten without asking · the skill stops at the handoff —
it never designs or writes code, and never writes `.claude/state/` (open
questions flow there via `/ugt-checkpoint`).

- The "Which skill, when" row and README use-case update ship with
  `ugt-nextjs-platform` 2.3.0 (its CLAUDE-block gains a
  requirements-folder → `/ugt-requirements` row; the read-only row is
  narrowed so producing the brief routes to the skill while plain questions
  stay direct)

Evals (skill-creator loop, 2026-08-03): functional `evals/evals.json` —
with-skill **14/14 assertions vs baseline 7.5/14 (54%)**; the discriminating
cases: baseline self-resolved the seeded document conflict instead of raising
it, invented its own output location, and on re-run **overwrote the existing
brief without asking** (with-skill: asked first, files byte-identical).
Trigger boundary `evals/trigger-evals.json` — 20 queries × 3 judges =
**60/60 primary** on iteration 0 (all keyword traps held: `requirements.txt`,
translate-the-requirements, question-about-existing-brief, dev-time
estimation).

## 1.1.0 (2026-07-30)

New skill **`ugt-mode`** — per-task-type model routing for subagents via a
committed `.claude/state/mode.md` (presets `easy`/`default`/`god`; e.g.
default: plan/review/diagnose = fable, code/fix = sonnet, mechanical = haiku).
Invariants: planner/reviewer never weaker than the coder · diagnose and fix are
separate rows · verify-script runs stay haiku in every preset. Applies to
subagent dispatch only — the main session model remains the user's `/model`.

- `contracts/harness.md` — `mode.md` added to the file-ownership table
  (created once with `default`, rewritten only via `/ugt-mode`)
- The skeleton asset + CLAUDE-block import ship with `ugt-nextjs-platform`
  2.2.0 (its step 4); existing projects can just run `/ugt-mode default` once

Evals (skill-creator loop, 2026-07-30): trigger boundary
`evals/trigger-evals.json` — 20 queries × 3 judges = **60/60 primary** on
iteration 0 (all keyword traps held: "model รถยนต์" → pitfalls, "ประหยัด token
เวลาคุย" → none, "เปลี่ยน model หลัก" → /model). Functional
`evals/evals.json` — with-skill **9/9 assertions**; baseline also 9/9 *because
the fixture already contained the self-documenting `mode.md`* (the harness
asset carrying the knowledge is the design working as intended — baseline
matched the god preset only by inference, and took ~1.8× longer on the switch
case). The skill's value is guaranteeing exact preset tables + the /model
boundary without relying on that inference.

## 1.0.0 (2026-07-29)

First release — extracted from `ugt-nextjs-platform` v1.0.0 per
`docs/multi-stack-proposal.md` §1. Everything here moved verbatim or was
extracted from existing normative text; nothing was newly invented.

### Runtime pieces (installed, active)

- `skills/ugt-checkpoint/` — team-state handoff skill (moved verbatim; its
  name was deliberately left stack-unqualified in v1 for exactly this move)
- `hooks/hooks.json` + `scripts/audit-log.mjs` — metadata-only audit trail on
  `PostToolUse` / `PostToolUseFailure` / `InstructionsLoaded` (moved verbatim)

### Normative contracts (authoring-time — not loaded into any session)

- `contracts/database.md` — DB naming, audit columns, read-only/override rules
- `contracts/delivery.md` — 10-stage pipeline, branch model, Quality Gate
  thresholds, credential naming, secret rules
- `contracts/identity.md` — Keycloak realm/client policy, session policy,
  RBAC shape, guard order, mandatory audit events
- `contracts/harness.md` — the CLAUDE.md marker-block / rules / state /
  settings-merge mechanism
- `contracts/org-managed-settings.md` — IT hard-boundary deployment guide
  (moved from ugt-nextjs-setup/references/)

Stack platforms deliberately duplicate contract text inside their own skills
(self-containment rule); these files are the canonical source to diff against
when standards change.
