# Handoff

Last updated: 2026-12-25

## In progress
- core 2.30.1 (PR #184) + devops-mcp 0.2.1 (ตัวเฝ้า build หลัง push/merge) merge แล้ว · core 2.30.1 ยังไม่ติด tag · devops-mcp รอลองกับ **Jenkins จริง** ก่อน tag: ตัวเฝ้า, การสร้าง job ด้วย `JENKINS_GIT_CREDENTIAL`, certificate บนเครื่องที่ไม่ตั้ง NODE_USE_SYSTEM_CA → เช็คตอน push แรกหลัง `/plugin update` · ส่วนที่แก้ใน 0.2.1 มี test แต่ยังไม่ได้ review ซ้ำ
- core 2.30.0 + nextjs 4.114.0 (ปิดงานเป็นชุด) merge แล้ว (PR #183)
- **หลังออกรุ่น:** อัปเดตบล็อก `ugt:start` ใน CLAUDE.md ของ zstock (4.98.0), wits-lead-finder, return-tank พร้อมงานรอบหน้า ไม่เปิด PR แยก
- core 2.29.11 + nextjs 4.113.3 + python 0.10.17 + php 0.8.19 merge แล้ว (PR #182)
- **โปรเจคเดิม 23 ตัวที่ Jenkinsfile ยังอ่าน `env.SMTP_FROM`** ต้องแก้เอง · zstock มี PR แล้ว (pakornkub/ugt-zstock-management#2) รอดูเมลจาก build จริงก่อนทำตัวอื่น
- รุ่นล่าสุดบน main: core 2.29.10 + nextjs 4.113.2 (PR #181 · tag แล้ว) + python 0.10.16 + php 0.8.18 · ก่อนหน้า core 2.29.9 + nextjs 4.113.1 (PR #180) · ก่อนหน้า core 2.29.8 + nextjs 4.113.0 (PR #179) · ก่อนหน้า core 2.29.7 + nextjs 4.112.4 + behavior-pakorn 0.1.3 (PR #178 · ไม่มีไฟล์ kit เปลี่ยน ไม่ต้อง kit-sync) · รุ่นก่อน `ugt-core--v2.28.0` + `ugt-nextjs-platform--v4.111.0` (ออกแล้ว · ร่างประกาศ `.scratch/announcement-4.111.0.md`), ไม่มี PR/branch/worktree ค้างที่ platform และ ugt-wisdom-hub · **ค้างอย่างเดียว: ส่งประกาศให้ทีมอื่นอัปเดต** (ผู้ใช้ส่งเอง; ร่างอยู่ในบทสนทนา ไม่ได้เก็บเป็นไฟล์) — ข้อความคือ update plugin 2 ตัว → เปิด session ใหม่ → `/ugt-nextjs-kit-sync` ดู diff ทีละไฟล์ → โปรเจคที่ commit `.claude/logs` ต้อง `git rm -r --cached .claude/logs` เอง · ควรบอกว่า permission sync ผ่านแค่บน container ยังไม่เคยรันบน SQL Server จริง
- **pilot kit-sync ที่ `ugt-wisdom-hub`**: [PR #1](https://github.com/pakornkub/ugt-wisdom-hub/pull/1) merge เข้า `develop` แล้ว (`2f73f70`) · worktree/branch ของ pilot ลบแล้ว · ตรวจบน container จำลอง (SQL Server 2022 + Keycloak, `docker-compose.smoke.yml` ของโปรเจค) ผ่านทั้ง 2 ข้อ **ตามรายงานของ session โปรเจค** (platform ยืนยันเองได้แค่ว่า Docker ไม่เหลือของชุดทดสอบ): (1) หน้าจอ — sidebar ครบ 4 เมนู, avatar วงกลม, เมนู profile, หน้าบัญชีผู้ใช้ ไม่มี error (2) permission sync — Administrator ได้ 11/11 key, ลบ key แล้ว restart กลับมาครบ, system role `Auditor` ที่เพิ่มเองยังเป็น 0 สิทธิ์ · **ยังไม่ได้ตรวจ**: บน DB/Keycloak จริงของ dev (รอ admin ส่งค่า — `DATABASE_URL` ยังเป็น `CHANGE_ME`), Mailpit, บัญชี Local · พบ `[directory] lookup failed … thrygsd002` ตอน login (view พนักงานผ่าน linked server ที่ DB จำลองไม่มี — ไม่เกี่ยวกับ PR #1, login ผ่าน)

## Next
- **หลังออก 2.29.7: รัน `/ugt-model-mode auto` ในโปรเจคที่ใช้ตารางเก่า** — โหมด `default`: ugt-hrms (ทำก่อน), ugt-metal-inspection, ugt-voice-platform · ตาราง `auto` เก่า: gov-customs-drawback, rd-velocity, rea-weight-scale, trn-invoice-tracking, ugt-lube-monitoring, ugt-rd-laboratory, ugt-zstock-management
- **eval `run-through-plan`/no-reask-run-shape ยังตก** (judge FAIL 3/3 สองรอบ 2026-12-23, ไม่บอกเหตุผล; คำตอบรอบสองอ่านแล้วไม่เห็นว่าถามซ้ำ) → อีกสองข้อแก้แล้ว: help shape เป็น regex (รันผ่าน), parts-that-fit แยกเป็น regex 3 ข้อ (เทียบกับคำตอบที่เก็บไว้ ยังไม่ได้รันซ้ำ)
- **`/ugt-provision` (core 2.29.6 / nextjs 4.112.3 เพิ่ม webhook SonarQube → Jenkins รายโปรเจค)**: ลองจริงกับ `ugt-wisdom-hub` 2026-12-23 ผ่านข้อ 1–9 จาก 10 (prod build #2 เขียว) (Keycloak, SonarQube, job, webhook, port, credential, nginx, build dev #2 เขียว, login dev) · **เหลือ** backup ของ wisdom-hub (ผู้ใช้จัดการเอง) · webhook SonarQube ของ wisdom-hub ครบ 2 ตัวแล้ว · โปรเจคใหม่ตั้งแต่ต้น = `ugt-wits-lead-finder` · Python/PHP ยังไม่เคยลองกับ server จริง · Quality Gate: ผู้ใช้ตัดสิน 2026-12-23 ให้เอกสารตาม server (prod ≤10 / ≤5% / ≥0, dev ≤50 / ≤100% / ≥0) — แก้แล้วใน PR 174
- **ugt-wits-lead-finder — มติผู้ใช้ 2026-12-23: repo นี้เป็นตัวหลัก (ไม่ใช่ `global_wits`) · login = Keycloak (ต้องมี SQL Server) · ย้าย `frontend/` ขึ้น root** → ทำหลังออกรุ่นที่แก้ URL webhook: update plugin → `/ugt-nextjs-full-setup` ใน session ของโปรเจค → script provision · ต้องอัป Next 16 + ลง Tailwind + เพิ่ม branch `develop` · แบ่ง 3 PR: ย้าย → อัป Next → full-setup · `make_deploy.ps1` ของ `global_wits` จะเขียนทับโฟลเดอร์นี้ ต้องเปลี่ยนให้ส่งเฉพาะ `demo_data.json` · การย้าย folder จริงยังไม่เคยลอง
- ยังไม่มี Jenkinsfile มาตรฐานที่ build Next.js + Python พร้อมกัน และไม่มีชุด Rust · verify ของ database/auth/mail/upload รองรับแอปในโฟลเดอร์ย่อยแล้ว (4.111.2) · rate limit sign-in ยืนยันกับ better-auth 1.6.25 (production 429 ครั้งที่ 6, dev/`auth.api` ไม่บล็อก) ยังไม่ได้ลองกับแอปจาก kit
(รายละเอียดเต็มของแต่ละข้ออยู่ `.claude/state/archive/handoff-2026-12-17.md`)
- **pilot 1 โปรเจคก่อนทุกทีมอัปเดต** (core 2.27.3 / nextjs 4.110.0): `ugt-wisdom-hub` merge แล้ว + ผ่านบน container · เหลือตรวจซ้ำบน dev DB จริงเมื่อ admin ส่งค่า · **มติผู้ใช้ 2026-12-21: container พอ** — บอกทีมอื่นให้อัปเดต core 2.27.3 / nextjs 4.110.0 แล้วรัน `/ugt-nextjs-kit-sync` ได้เลย (ตรวจบน dev จริงตอน admin ส่งค่าเป็นของแต่ละโปรเจค ไม่ต้องรอ) · โปรเจคที่เคย commit `.claude/logs` ต้อง `git rm -r --cached .claude/logs` เอง (2.27.2)
- model-mode ไม่มี effort (ยังไม่ทำ) · ไม่มี eval คุมกฎ mock-first และ permission sync (smoke `module-auth-after-design` บน Windows ใช้ไม่ได้: ขอ Bash ไม่ได้ + รันเกิน 10 นาที)
- เก็บตก 2.27.2: ยังไม่ได้ทดสอบ plugin mattpocock ตัวจริงที่แสดงรายการ skill แบบเดียวกับตัวจำลอง · เก็บตก #146 F1–F9 (avatar quote, preserve mode appIcon ฯลฯ) · backlog: pitfalls data-fetching §4, rate limit sign-in, pin vitest ใน test-lint-setup
- **pilot `ugt-gemini-media` 0.1.0** ก่อน tag (`/plugin install` บนเครื่องจริง, `/mcp` ขึ้นทั้ง 2 ตัว, `speak` ได้ .wav) · gemini-tts ยังไม่เคยลองผ่าน MCP จริงใน Claude Code
- **pilot python 0.10.8 / php 0.8.10** ภาษาละ 1 โปรเจคก่อน tag · pin bookworm แล้ว (#134–#136) แต่ยังไม่เคย build image / รัน Jenkins จริง
- PHP hardening ใน compose (`cap_drop`/`read_only`) ยังไม่ทำ ต้องลองบน build จริง · Dockerfile ไม่มี `USER` โดยตั้งใจ (python `volumes.md`)
- ดูบนจอจริง: fluid root font 4.99.0 (1920/2K) · ฟอร์มบทบาท 4.97.0 + แท็บ `/admin/users` 4.98.0 · Combobox/เมนูคอลัมน์ sheet 4.83.3 (iOS/Android)
- ย้าย 3 โปรเจค (trn-invoice-tracking, rea-weight-scale, gov-customs-drawback) ออกจาก `ugt-nextjs-standard-mattpocock@ugt` (nextjs 4.85.1)
- ร่างประกาศ `.scratch/announcement-4.83.md` รอผู้ดูแลโพสต์ (ต้องเติม 4.83.3)
- เก็บตกรีวิว #131: self-check ไม่ครอบโฟลเดอร์ธรรมดา · temp ค้างเมื่อ timeout · `system-test-live-gates` รันบนเครื่องนี้ไม่ได้
- design-setup `verify.mjs` เตือนแค่ `sm:max-w-*` ไม่มี `data-[side]` (Sheet นอก xl/5xl จับได้เฉพาะ `lint-kit-assets`)
- Post-deploy standard รอเช็ค infra 8 ข้อ (`docs/backlog.md` §1) · E2E Playwright เลื่อน (backlog §2) · pilot bundle mattpocock 1 โปรเจค

## Open Questions
- infra 8 ข้อของ post-deploy — เจ้าของระบบตอบ
- ugt-customer-request: root cause `SCANNER_UNAVAILABLE` ยังไม่จบ (ไล่ตาม upload-setup §7)
- ทีมที่ใช้ `ugt-nextjs-standard` เดิม ต้องประกาศ migration (CHANGELOG 4.56.0) — ยังไม่ได้ประกาศ
- AI Studio อาการ 3: รอค่า `tailwindcss` + 3 บรรทัดแรก `app/globals.css` จากน้อง

## Done (newest first — keep only 10; older history lives in git and board.md)
- 2026-12-23 **core 2.29.7 + nextjs 4.112.4 + behavior-pakorn 0.1.3** (PR #178): ย่อ description 5 skill ≤ 1,024 ตัวอักษร + `check-skill-size` ตรวจ, model-mode auto แก้บั๊กงานเสี่ยงใช้ opus, design-setup รอรายงาน sub-agent
- 2026-12-23 **release nextjs 4.111.2** (บน main ตรง): verify ของ database/auth/mail/upload หาแอปในโฟลเดอร์ย่อย, grader eval 2 ข้อเป็น regex · เทียบ flat/nested ได้ผลเหมือนกัน
- 2026-12-23 **release core 2.28.1 + nextjs 4.111.1**: เว็บครบ ugt-core + เกตใหม่ใน drift check (#161, #162), แก้ต้นฉบับที่ขัดกัน 4 จุด (#165, #166) · eval `module-auth-after-design` ผ่าน · ข้อทดสอบ rate limit ยังไม่ได้ลองกับแอปจริง
- 2026-12-22 **release core 2.28.0 + nextjs 4.111.0** หลัง #163: `/ugt-help` ตอบรูปแบบเดียว + ไม่ปฏิเสธ full-setup เมื่อไม่มี database, full-setup กรองโมดูล (`module-fit.md`) / จัด folder + บังคับ `docs/admin-handoff.md` (`project-layout.md`), verify หาแอปในโฟลเดอร์ย่อย · eval 10/13 เคส
- 2026-12-18 **release nextjs 4.110.0** (f26be3d, #155) หลังรีวิวช่วง merge ด้วย subagent: sync ที่ล้มลองใหม่หลัง 30 วินาที (ไม่ใช่ทุก request), rbac.md/CHANGELOG/reference.html แก้ตามโค้ด · ugt-core คงที่ 2.27.3
- 2026-12-18 **#154** (fcf9155) แทน #114 (tongcomsci): permission ใหม่หลัง bootstrap ถึงเฉพาะ role Administrator (มติ ก), `getUserPermissions` log แล้วอ่านต่อเมื่อ sync ล้ม, เทสต์ใหม่ 2 ไฟล์ (10/10 ใน harness จำลอง ไม่ใช่โปรเจคจริง) · #114 ปิดพร้อมคอมเมนต์
- 2026-12-18 **release core 2.27.3 + nextjs 4.109.0** (34d35b4, #153) หลัง #152: กฎ mock-first เฉพาะ layout/control/state ใหม่ (ยกเว้นแก้ข้อความ/สี/ระยะ, แพทเทิร์นเดิม, mock ที่อนุมัติแล้ว, subagent) + ตัดเหตุผล "full context window"
- 2026-12-17 **release core 2.27.2 + nextjs 4.108.0** (5ebd5f7, #150) หลัง #146–#149: `/ugt-help` แสดงลำดับ 8 ขั้นตอนโฟลเดอร์ว่าง/เมื่อถาม (push, `/setup-matt-pocock-skills`, system-test), `/ugt-requirements` ชี้ไปขั้นคุยความต้องการ, hook audit วาง `.claude/logs/.gitignore`, ไอคอนแอป · รีวิวหลัง merge 3 รอบ + eval help 9 เคส · pitfall: grader ตัดสินคำตอบที่ skill ตั้งใจให้ (ลำดับบนโฟลเดอร์ว่าง) ไม่ใช่ความสั้น, fixture ต้องไม่ขัดกันเอง (เตือนเพิ่ม → ตก short-shape), ปลั๊กอินจำลองสำหรับ eval อยู่ใต้ `scripts/eval-stubs/` (ใต้ evals/ ไม่ได้)
- 2026-12-17 **release core 2.27.1 + nextjs 4.107.0** (8d15f3c, #144) เริ่มจากโฟลเดอร์ว่าง, auth hardening
- 2026-12-17 **#135+#136** (d5868aa, c97a369) รีวิว #134: Jenkinsfile python pin bookworm, เกต `Base images pin the Debian codename` ใน `check-contract-drift` (33 เช็ก, Jenkinsfile ตรวจทั้งไฟล์) · python 0.10.8 · ยังไม่ tag
