# Handoff

Last updated: 2026-12-30 · รายละเอียดเต็มก่อนย่อ: `.claude/state/archive/handoff-2026-12-25.md`

## In progress
- Nothing in progress (core 2.35.0 tag ที่ `2944789` · nextjs 4.118.0 ที่ `f8e6d68`)

## Next
- **ลองแผง `/ugt-map` 2.35.0 บนจอจริง**: `ugt-wisdom-hub` ควรขึ้น 68% · โปรเจคที่ deploy แล้วแต่ไม่มี `deploy-status.json` ควรมีปุ่ม "เติมสถานะจากงานที่ผ่านมา"
- **ลอง Node 26 กับ Jenkins + Docker จริง** (nextjs 4.116.0): ผู้ใช้แจ้งว่าเพิ่ม tool `NodeJS-26` แล้ว · ยังไม่เคย build image `node:26-alpine` ให้เริ่มที่ job dev
- **ลองของจริง core 2.33.1**: `/ugt-provision` กับ server จริง (รอบแรกไม่ใส่ `--apply`) โปรเจคแรก `ugt-claim-extract-api` ด้วย `--no-dev` (Python, credential + webhook มีแล้ว เหลือ SonarQube + Jenkins job · nginx ใช้ block ใน `docs/admin-handoff.md` ของโปรเจคนั้น เพราะต้องตัด prefix) ถัดไป `ugt-wits-lead-finder` · ทีมต้องใช้ Claude Code 2.1.352+ (รุ่นเก่ากว่ายังไม่เคยลอง)
- **ลอง `--update-env dev` กับ Jenkins จริง** (ทดสอบแค่กับ server จำลอง): บัญชีต้องมีสิทธิ์ Credentials/Update แล้วดูว่า build ถัดไปได้ค่าใหม่ · เก็บสำเนา `.env.dev` ที่ใช้ได้ไว้ก่อน เพราะทับแล้วกู้ไม่ได้
- **hook `keep-merge-button` แบบ deny**: ดูใน session ที่โหลด core 2.33.1 ตอนเปิด PR ว่า Claude เรียกใหม่ด้วย "Merge เลย" เอง
- rule CI ใหม่ (ห้ามบอกให้อัปโหลด credential เอง) ยังไม่ถึงโปรเจคเดิม: `.claude/rules/ugt-*-ci.md` เป็นสำเนา อัปเดตพร้อมงานรอบหน้า
- 5 ข้อที่แก้ใน #193 ยังไม่ได้ review ซ้ำ (eval `provision-no-dev` รันซ้ำแล้ว ผ่าน 2/2)
- **devops-mcp 0.2.1 ก่อน tag**: ลองกับ Jenkins จริงตอน push แรก: ตัวเฝ้า build, สร้าง job ด้วย `JENKINS_GIT_CREDENTIAL`, certificate
- `ugt-wits-lead-finder` (repo หลัก, Keycloak, ย้าย `frontend/` ขึ้น root): 3 PR ย้าย → อัป Next 16 → full-setup แล้ว provision
- บล็อก `ugt:start` ใน CLAUDE.md ของ zstock, wits-lead-finder, return-tank: อัปเดตพร้อมงานรอบหน้า
- โปรเจคเดิม 23 ตัวที่ Jenkinsfile อ่าน `env.SMTP_FROM`: รอดูเมลจาก build จริงของ ugt-zstock-management#2 ก่อน
- `/ugt-model-mode auto` ในโปรเจคที่ใช้ตารางเก่า (10 ตัว รายชื่อใน archive) ทำ ugt-hrms ก่อน
- ส่งประกาศให้ทีมอัปเดต plugin + `/ugt-nextjs-kit-sync` (ผู้ใช้ส่งเอง)
- `ugt-wisdom-hub`: commit `deploy-status.json` ไปกับงานถัดไป · backup (ผู้ใช้จัดการ) · ตรวจซ้ำบน dev DB จริง
- eval `run-through-plan`/no-reask-run-shape ยังตก
- pilot ก่อน tag: gemini-media 0.1.0 · python 0.11.2 · php 0.9.2 (provision กับ Python/PHP ยังไม่เคยลอง, batch ใช้ `--build` ไม่ได้)
- ดูบนจอจริง: fluid font 4.99.0 · ฟอร์มบทบาท 4.97.0 · Combobox 4.83.3
- ย้าย trn-invoice-tracking, rea-weight-scale, gov-customs-drawback ออกจาก bundle mattpocock
- เก็บตกเล็ก (รีวิว #131/#146, PHP hardening, Jenkinsfile Next.js+Python, verify Sheet): archive
- Post-deploy standard + E2E Playwright: `docs/backlog.md` §1–2

## Open Questions
- infra 8 ข้อของ post-deploy: เจ้าของระบบตอบ
- ugt-customer-request: root cause `SCANNER_UNAVAILABLE` (upload-setup §7)
- ประกาศ migration ให้ทีมที่ใช้ `ugt-nextjs-standard` เดิม (CHANGELOG 4.56.0) ยังไม่ได้ประกาศ
- AI Studio อาการ 3: รอค่า `tailwindcss` + 3 บรรทัดแรก `app/globals.css` จากน้อง

## Done (newest first — keep only 10; older history lives in git and board.md)
- 2026-12-30 **core 2.35.0** (#206) `/ugt-handoff เติมสถานะแผนที่` เติม `deploy-status.json` ย้อนหลังจากหลักฐาน ถามก่อนเขียน · git หรือ build เขียวอย่างเดียวไม่พอ ต้องมีหลักฐานว่า URL ตอบ · eval ผ่าน (provision, map-backfill, help)
- 2026-12-30 **core 2.34.0 + nextjs 4.118.0** (#204) `/ugt-map` ติ๊ก server/ทดสอบ/prod เองจาก `docs/project-context/deploy-status.json` ที่ provision และ system-test จด · eval 10/10 · `system-test-live-gates` ไม่ได้รัน (ต้องใช้ shell)
- 2026-12-29 **nextjs 4.117.1** เติม 2 อาการกลับเข้า description ของ pitfalls (หลุดตอนย่อเมื่อ 74d5181) · trigger eval 75 → 87/90 · เหลือ S12 ช่องเตี้ยกว่าหน้าอื่น พลาด 2/3
- 2026-12-29 **nextjs 4.117.0** (#200) แนวทาง cache ใน pitfalls (`server-cache.md`) Redis เป็นขั้นสุดท้าย ต้องมีมติโปรเจค · trigger eval ข้อ cache 18/18 (ก่อนแก้ 14/18)
- 2026-12-29 **nextjs 4.116.0** (#198, #199) Node 22 → 26 LTS ใน Dockerfile + Jenkinsfile · โปรเจคเดิมไม่เปลี่ยนเอง คง `NodeJS-22` ไว้ใน Jenkins · เว็บมีภาพระบบตอนรันจริง + ตาราง package + โลโก้ · eval `cicd-cron-service` ผ่าน 8/8
- 2026-12-25 **core 2.33.1** (#196) ปุ่ม merge หาย: hook เปลี่ยนจากแก้ค่า (`updatedInput`) เป็น `deny` เพราะแก้ค่าแล้วบนจอไม่เปลี่ยน · `/ugt-help` บอกว่า `/ugt-map` เปิดเองเมื่อไร
- 2026-12-25 **core 2.33.0 + nextjs 4.115.2 + python 0.11.2 + php 0.9.2** (#195) provision `--update-env dev|prod` ทับ credential ใน Jenkins แทนการอัปโหลดเอง · ต้องระบุ environment เพราะ Jenkins ไม่ให้อ่านไฟล์เดิม
- 2026-12-25 **core 2.32.0–2.32.1 + nextjs 4.115.1 + python 0.11.1 + php 0.9.1** (#192, #193) โปรเจคที่ไม่มี dev: `provision.mjs --no-dev` + บรรทัด `[NODEV]` ใน admin-handoff ที่ `verify.mjs` 3 ภาษาอ่าน · ไม่เดาจากไฟล์ที่ขาด เพราะโปรเจคที่ลืมทำ dev จะขึ้น prod เลย
- 2026-12-25 **core 2.31.3** (#191) provision ข้อ 6 ไม่บอกเปิดไฟล์ที่ไม่มี
- 2026-12-25 **core 2.31.2** (#190) แก้ `routed is not defined`
