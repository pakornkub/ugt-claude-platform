# Handoff

Last updated: 2026-12-17

## In progress
- ไม่มีงานกลางทาง — main = c97a369 (#136), ไม่มี branch/worktree ค้าง
- **#114** (tongcomsci, permission-sync-system-roles): รีวิวแล้ว 4 ข้อ (คอมเมนต์ 2026-12-16) รอผู้เขียนแก้ + มติข้อ 2

## Next
(รายละเอียดเต็มของแต่ละข้ออยู่ `.claude/state/archive/handoff-2026-12-17.md`)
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
- #114 ข้อ 2: sync grant ให้ทุก role `isSystem` หรือเฉพาะ Administrator — ผู้ดูแลตัดสิน (kit สร้าง system role ตัวเดียวคือ Administrator)
- infra 8 ข้อของ post-deploy — เจ้าของระบบตอบ
- ugt-customer-request: root cause `SCANNER_UNAVAILABLE` ยังไม่จบ (ไล่ตาม upload-setup §7)
- ทีมที่ใช้ `ugt-nextjs-standard` เดิม ต้องประกาศ migration (CHANGELOG 4.56.0) — ยังไม่ได้ประกาศ
- AI Studio อาการ 3: รอค่า `tailwindcss` + 3 บรรทัดแรก `app/globals.css` จากน้อง

## Done (newest first — keep only 10; older history lives in git and board.md)
- 2026-12-17 **#135+#136** (d5868aa, c97a369) รีวิว #134: Jenkinsfile python pin bookworm, เกต `Base images pin the Debian codename` ใน `check-contract-drift` (33 เช็ก, Jenkinsfile ตรวจทั้งไฟล์) · python 0.10.8 · ยังไม่ tag
- 2026-12-16 **#134** (90caf74) pin `php:8.3-cli-bookworm`, `python:3.12-slim-bookworm` (tag เดิมชี้ trixie แล้ว) · php 0.8.10 python 0.10.6
- 2026-12-16 **#130** (2e1f8c3) gemini-tts รีวิว #129: ชื่อไฟล์ชน → `-2.wav`, ตรวจ symlink, `model` `[\w.-]+`
- 2026-12-16 **#119–#125** merge ตามลำดับ · `--theirs` ทิ้งโค้ดทั้งไฟล์ `admin-users.ts` (systemRoleError หาย) → ใช้ `git merge-file` + restamp, gate ไม่ตรวจเนื้อหา ต้อง grep เอง · role-guard 8/8 · eval auth-after-design 26/26
- 2026-12-16 รีวิว #114 (ยังไม่ merge) · ลบ branch merged local 16/origin 40 + worktree + 2 session (PR #69, #71)
- 2026-12-16 #131–#133 (session อื่น): routing eval handoff/contribute/python/php — 9/9 ไม่แก้ description · pitfall: `plugins:` ไม่มี `../../../ugt-core` → skill ไม่โหลด ได้ 0.50
- 2026-12-07 release nextjs 4.101.0 (cf365e0) CLAUDE-block "Before saying done" หลักฐานตรงประเภทงาน
- 2026-12-06 release nextjs 4.100.0 (10c134a) PR 86–104 · PR 103 สาเหตุผิด เขียนใหม่ก่อน merge
- 2026-12-02 PR 95 cicd `verify.mjs` +2 ข้อ · nextjs 4.99.1
- 2026-11-24 PR 85 plugin `ugt-gemini-media` 0.1.0 (ยังไม่ tag)
