# Handoff

Last updated: <YYYY-MM-DD>

<!-- ของสด: งานถึงไหน คิวอะไรต่อ ติดคำถามอะไร — โหลดเข้า context ทุก session ผ่าน
     CLAUDE.md import · อัปเดตผ่าน /ugt-handoff ตอนจบทุก work chunk (แม้พรุ่งนี้จะ
     ทำต่อเอง) แล้ว commit
     ความรู้ถาวรไม่อยู่ไฟล์นี้ → docs/project-context/ (มติ → decisions.md ·
     error ที่เคยเจอ → troubleshooting.md · กติกา as-built → business-rules.md)
     ห้ามใส่ secrets / ค่า .env — ไฟล์นี้ถูก commit -->

## In progress

- Nothing in progress (harness install just completed)

## Next

- Fill in real values in `.env.local`
- Ship the setup: commit → test in container → review → PR into `develop` → `/ugt-provision`
- Request from admins: <SQL database + login / Keycloak client / Jenkins credentials / SonarQube project — per docs/admin-handoff.md, or run /ugt-provision>
- After the admin work: `/ugt-nextjs-system-test` (live mode) — full system test on the real dev DB + Keycloak + SMTP

## Open Questions

<!-- คำถามค้างที่ block งาน + ใครติดหนี้คำตอบ · ตอบแล้วลบแถวออก -->

- _(none yet)_

## Done (newest first — keep only ~10; older history lives in git and board.md)

- <YYYY-MM-DD> Installed org standards via `/ugt-nextjs-full-setup` — <list installed modules>
