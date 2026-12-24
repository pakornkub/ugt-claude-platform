---
name: ugt-nextjs-upload-setup
description: >
  Use when a project needs users to attach files — "อัปโหลดไฟล์", "แนบเอกสาร",
  "แนบใบเสร็จ", "เก็บไฟล์แนบของคำขอ", "ต้องสแกนไวรัสก่อนเก็บ" — installing the
  Docker-volume storage layer, opt-in ClamAV scanning that fails closed, the
  `Attachments` table, an upload Route Handler, a permission-guarded download
  route, and the compose/Dockerfile changes the volume needs. Reach for it too
  on upload symptoms with documented causes here: files vanishing after a
  deploy, uploads failing around 1 MB, uploads over 10 MB failing with a 500
  ("แนบไฟล์เกิน 10 MB ไม่ได้"), a 413 that never reaches the app, files
  readable by anyone who knows the URL, an uploaded .svg/.html running as script
  on your own domain. Needs database, auth and the org UI kit
  (ugt-nextjs-design-setup) installed first. Not for exporting/downloading
  generated files such as Excel reports — ordinary feature work with no storage.
---

# UGT Upload Setup — attachments on a volume, scanned, and guarded

## When to use — symptoms with a documented cause here

| Symptom | Cause |
| --- | --- |
| Uploaded files vanish after a deploy | stored inside the container instead of on a volume |
| Uploads fail around 1 MB | Server Action `bodySizeLimit` default — use the Route Handler in this kit |
| A 413 that never reaches the app | reverse-proxy body limit |
| Files between 10 MB and `UPLOAD_MAX_BYTES` fail with a 500 / "อัปโหลดไม่สำเร็จ" — log `Request body exceeded 10MB` then `Failed to parse body as FormData` | `proxy.ts` runs on every request and buffers the body only up to `experimental.proxyClientMaxBodySize` (Next 15: `middlewareClientMaxBodySize`; default **10 MB**), so the route gets a truncated multipart body — set it in `next.config.ts` (§4.4); the kit route answers 413/400 instead of 500 |
| Files readable by anyone who knows the URL | served from `public/` — no auth there, ever |
| An uploaded `.svg`/`.html` runs as script on your domain | served inline with its own MIME type instead of `application/octet-stream` + attachment |
| `verify.mjs` fails on `lib/virus-scan.ts` / "no clamav service" / "No app/api/files/route.ts" in a project that chose **no** virus scan (the default, §3 Q5) or keeps its code under `src/` | the scan-off detection only recognised a root `app/` layout; fixed in 4.74.0 — the scanner checks run only when `lib/virus-scan.ts` or `CLAMAV_HOST` exists, and every path also resolves under `src/` |

## 1. Overview

> **ต้องติดตั้งก่อน**: `ugt-nextjs-database-setup` (ตาราง `Attachments` +
> Prisma client) → `ugt-nextjs-design-setup` (ตัวอัปโหลดเรียก `ui/icon-action`)
> → `ugt-nextjs-auth-setup` (session + permission ที่ด่านดาวน์โหลดใช้).
> ขาดตัวไหนให้หยุดแล้วไปติดตั้งตัวนั้นก่อน — ลำดับใน `ugt-nextjs-full-setup`
> รับประกันให้อยู่แล้ว

**Nothing was extracted here.** Unlike the other skills, `ugt-hrms` has no
upload path at all — no `formData()` handler, no volume, no storage dependency,
only CSV/XLSX *exports*. This skill is built from the org's three decisions
(2026-08-09) rather than from an existing implementation, so treat its defaults
as a starting point that the first real project will sharpen.

| Decision | Answer |
| --- | --- |
| Where files live | **Docker volume** (not the container, not `public/`, not the DB) |
| Which types | **All types** — virus scan is **opt-in** (default: off); ถามที่ §3 Q5 |
| Downloads | **Permission-checked on every request** |

## 2. Org Standards

1. **If virus scan is on: scan before the volume.** Bytes are scanned in
   memory; an infected file is never written to disk, not even briefly.
2. **If virus scan is on: fail closed.** Scanner unreachable, timing out, or
   answering anything other than a definite *clean* → the upload is refused
   (503). A scanner that lets files through when it is broken is worse than no
   scanner, because everyone believes files are checked.
3. **The database row is the source of truth.** The path is generated
   (`yyyy/mm/<uuid>`, no extension); the user's filename is stored for display
   only and never becomes part of a path.
4. **Never `public/`.** Everything there is served with no auth. Files live on
   the volume specifically so the download guard cannot be bypassed.
5. **Download guard order**: session → permission → *per-record* scope →
   `scanStatus === 'clean'` → stream → audit log. Missing and not-yours both
   answer **404**.
6. **Always `application/octet-stream` + `Content-Disposition: attachment` +
   `nosniff`.** A virus-free `.svg` or `.html` served inline is stored XSS on
   your own domain. "All types allowed" makes this rule non-negotiable.
7. **Soft delete.** `IsDeleted = 1` on the row; the bytes go later, via the
   retention sweep (`app/api/cron/attachments-sweep`, §4.7) — an accidental
   delete stays recoverable for the whole window.
8. **Upload through a Route Handler**, never a Server Action (`bodySizeLimit`
   defaults to 1 MB and fails opaquely above it).

## 3. Interview

1. **Max file size** (default: the limit the existing code already enforces — grep
   `MAX_`, `size >`, `bodySizeLimit`; none → 25 MB, never below what users can send today) — and does a reverse proxy sit in front?
   Its body limit must be raised to match, or large uploads die before the app
   sees them.
2. **Which records get attachments**, and **how the attachment links to them** —
   the file's path is always a column in `Attachments`, but the *relationship*
   is business logic, not a default. Polymorphic `entityType`+`entityId` (what
   the skeleton ships) · a real FK per owning type · a single column on the
   business table. Trade-offs and how to choose →
   `references/attachment-linking.md`. Record the choice in
   `docs/project-context/decisions.md` (or `docs/adr/` when the project keeps ADRs).
3. **Who may upload / download** — two permissions are added
   (`files:create`, `files:read`); decide which roles get them.
4. **Retention** — ไฟล์ที่ถูกลบ (soft delete) เก็บไว้กี่**วัน**ก่อนลบจริง
   (default **90**, ขั้นต่ำ 7 — route ปฏิเสธค่าที่ต่ำกว่า) และ sweep รันเวลาไหน
   (default ทุกวัน 02:00) → ติดตั้ง retention sweep §4.7 (cron service ใน compose prod →
   `app/api/cron/attachments-sweep`) · ตอบ "เก็บตลอด" = ไม่ติดตั้ง sweep แต่บอกตรง ๆ
   ว่าไฟล์ที่ลบแล้วกินดิสก์ตลอดไป และแถว orphan ของ pattern A/C จะไม่มีใครกวาด —
   บันทึกคำตอบไว้ใน `docs/project-context/decisions.md` (or `docs/adr/` when the project keeps ADRs)
5. **Virus scan — เอาไหม** (default: **ไม่เอา** — opt-in)
   — ถามพร้อมเงื่อนไข infra ที่ทำให้การ "เอา" มีต้นทุนจริง ไม่ใช่แค่ติ๊กถูก:
   clamav กิน **RAM ~2 GB** และ boot แรกต้อง**ดาวน์โหลด signature DB ~1 GB จาก
   อินเทอร์เน็ต** (host องค์กรที่ไม่มี outbound internet ต้อง preload DB เอง —
   §7) ตอบ "เอา" ได้ ถ้ารับเงื่อนไข infra ครบ แล้วทำตาม marker **`[SCAN]`** ทุก
   จุดเพื่อเปิดใช้งาน: copy `lib/virus-scan.ts`, ใส่บล็อก scan กลับใน
   `app/api/files/route.ts` (เปลี่ยน `scanStatus` เป็น `'clean'` +
   `scannedAt: new Date()`), แก้ด่านดาวน์โหลดใน `[id]/route.ts` เป็น
   `!== 'clean'`, เพิ่ม env `CLAMAV_*`, เพิ่ม service clamav +
   `depends_on` + `clamav-db` ใน compose/Jenkinsfile, เพิ่ม `pingScanner()`
   ใน §4.6 — บันทึกการเลือก (เอา/ไม่เอา) ไว้ใน `docs/project-context/decisions.md` (or `docs/adr/` when the project keeps ADRs)
   เผื่อโปรเจคย้อนกลับมาถามทีหลังว่าทำไม

## 4. Setup steps

### 4.1 Copy assets (they mirror their destinations)

| Asset | Destination |
| --- | --- |
| `assets/lib/storage.ts` | `lib/storage.ts` |
| `assets/lib/virus-scan.ts` | `lib/virus-scan.ts` — **[SCAN]** copy เฉพาะเมื่อเลือกเปิด virus scan (§3 Q5, default: ไม่เอา) |
| `assets/lib/attachment-access.ts` | `lib/attachment-access.ts` — **must be implemented**, it denies everything by default |
| `assets/app/api/files/route.ts` | `app/api/files/route.ts` (upload) |
| `assets/app/api/files/[id]/route.ts` | `app/api/files/[id]/route.ts` (download) |
| `assets/app/api/cron/attachments-sweep/route.ts` | `app/api/cron/attachments-sweep/route.ts` — **[SWEEP]** copy เว้นแต่ §3 Q4 = "เก็บตลอด" · ใส่คำตอบ §3 Q4 ที่ `RETENTION_DAYS` · เติม `OWNERS` ตาม linking pattern (§4.7) |
| `assets/lib/jobs/retention-cutoff.ts` + `.test.ts` | `lib/jobs/` — **[SWEEP]** คู่กับ route เสมอ (date guard แยกเป็น pure helper ให้ test ได้ — pitfalls hardening.md §4) |
| `assets/components/file-upload.tsx` | `components/file-upload.tsx` |
| `assets/prisma/schema-attachment.prisma` | paste INTO `prisma/schema.prisma` |
| `assets/env.example` | fill section **5. Upload** of `.env.example` in place (+ real values in `.env.local`; canonical layout, never append at the bottom) — **substitute the interviewed max size** into `UPLOAD_MAX_BYTES` here and in the compose default (§3 Q1's answer has no other landing spot) |
| `assets/rules/ugt-nextjs-upload.md` | `.claude/rules/ugt-nextjs-upload.md` |
| `assets/compose-and-dockerfile.snippet.md` | **not copied** — applied to the Dockerfile + both compose files in §4.4 (after cicd-setup has written them) |

**Placeholders**: `__PROJECT_NAME__` (in the compose snippet — bind-mount
paths + container names). `verify.mjs` checks nothing is left.

**i18n wiring (every project):**
`components/file-upload.tsx` calls `useTranslations()` unconditionally, and both `app/api/files/**/route.ts` handlers return bare `code`
values (มติ 2.6) that the widget translates through the same catalog — so the
`upload` catalog **must** be registered before the widget renders:

1. Copy `assets/messages/upload.th.ts` and `assets/messages/upload.en.ts` to
   the project's `messages/` directory.
2. Edit the project's `i18n/messages.ts`:

   ```ts
   import { uploadEn } from '@/messages/upload.en';
   import { uploadTh } from '@/messages/upload.th';

   type UploadCatalog = {
     [Namespace in keyof typeof uploadTh]: Record<keyof (typeof uploadTh)[Namespace], string>;
   };

   export const messages: Record<AppLocale, { kit: KitCatalog; upload: UploadCatalog /* + auth, mail if installed */ }> = {
     th: { kit: kitTh, upload: uploadTh },
     en: { kit: kitEn, upload: uploadEn },
   };
   ```

Skipping step 2 fails silently — `FileUpload` still builds, but every label
renders its raw key path (`upload.fileUpload.attachButton`). `check-i18n.mjs`
catches it (`every catalog in messages/ is registered in i18n/messages.ts`).

### 4.2 Env schema

Add to `lib/env.ts` (server block):

```ts
STORAGE_ROOT: z.string().default('/app/storage'),
UPLOAD_MAX_BYTES: z.string().default('26214400'),
// [SCAN] — เพิ่มสามตัวนี้เมื่อเลือกเปิด virus scan (§3 Q5, default: ไม่เอา)
CLAMAV_HOST: z.string().default('clamav'),
CLAMAV_PORT: z.string().default('3310'),
CLAMAV_TIMEOUT_MS: z.string().default('30000'),
```

**[SWEEP]** needs `CRON_SECRET` — if cicd-setup did not add it (its interview
Q8 = no jobs), do cicd's `[CRON]` env step now: `CRON_SECRET: z.string().min(32).optional()`
in `server` **and** `CRON_SECRET: process.env.CRON_SECRET` in `runtimeEnv`, and
uncomment it in `.env.example` section 1 (real value ≥ 32 chars, different in prod/dev).

### 4.3 Permissions

In `lib/permissions.ts`, plus their `ALL_PERMISSIONS` entries (group: `ไฟล์แนบ`):

```ts
FILES_CREATE: 'files:create',
FILES_READ:   'files:read',
```

### 4.4 Infrastructure

Apply `assets/compose-and-dockerfile.snippet.md` to the Dockerfile and **both**
compose files: the mount point owned by `nextjs`, the `/home/docker02/appdata` bind
mounts (never a named volume — cicd contract §2.8). ส่วนที่มาร์ค `[SCAN]` ใน
snippet (clamav service, `start_period` 5 นาที, persisted signature DB,
`clamav-db` ใน Jenkinsfile `[VOLUME]` `mkdir -p`) — **เพิ่ม**เฉพาะเมื่อเลือก
เปิด virus scan ตาม §3 Q5 (default: ไม่เอา).
**[SWEEP]** uncomment `# CRON_SECRET: ${CRON_SECRET}  # [CRON]` in **both**
compose files (fixed list, section 1 — never move it or add a key), or every
cron call answers 401 · keep (or restore from the cicd `docker-compose.yml` asset) the
`[CRON]` `cron` service — `docker-compose.yml` only — and add the sweep's crontab line to
it (cicd `references/scheduled-jobs.md`: container name, never `http://app`; schedule =
§3 Q4, default `0 2 * * *`).
These files are written by cicd-setup — when running under full-setup, this
step waits until after cicd-setup and runs as a close-out.

**`next.config.ts` — raise the proxy body limit to the upload cap.** auth-setup's
`proxy.ts` runs on every request (the upload route included) and buffers the
body only up to `experimental.proxyClientMaxBodySize` — Next's default is
**10 MB**, so anything bigger reaches the route truncated and `formData()`
throws. Set it to §3 Q1's size (the same number as `UPLOAD_MAX_BYTES` and the
reverse-proxy limit in table H) — a literal, next.config is read at build time:

```ts
experimental: {
  // proxy.ts buffers every request body — the 10 MB default cuts larger uploads.
  // Keep equal to UPLOAD_MAX_BYTES (env) and the reverse-proxy limit.
  proxyClientMaxBodySize: '__UPLOAD_MAX_MB__mb',
},
```

**Next.js 15** (auth ships `middleware.ts` there): the key is
`middlewareClientMaxBodySize` — Next 15 silently ignores `proxyClientMaxBodySize`
(Next 16 still reads the old name as an alias). Pick the key from `package.json`'s
`next` version.

### 4.5 Handoff to the admin team

Fill the template rows, never append prose (create the file from
cicd-setup's `admin-handoff.template.md` if it does not exist yet): table B
gets the `storage` prod/dev row pair (backup job · ห้ามลบ), table H gets the
upload-size bullet with `__UPLOAD_MAX_MB__` (in words — no nginx snippet), and **[SCAN]** table B gets
one more row for `clamav-db` whose "Admin ต้องทำ" cell reads
`เผื่อ RAM ~2 GB ให้ container clamav`. The checklist below fails without it.
**[SWEEP]** the admin sets up no cron (the job runs in the compose `cron` service): the
`[CRON]` note under the overview lists the sweep (`ลบไฟล์แนบเก่า ทุกวัน 02:00`), and
table H keeps the `[CRON]` bullet that blocks `…/api/cron/` from outside — if
cicd-setup removed the `[CRON]` parts (no jobs back then), restore them from
`admin-handoff.template.md`.

### 4.6 Health + migrate

[SCAN] เมื่อเปิด virus scan: เพิ่มสแกนเนอร์เข้า `/api/health` ด้วย
(`pingScanner()` จาก `lib/virus-scan.ts`) ให้เห็นตอน clamd ตายก่อนผู้ใช้เจอเอง —
default (ไม่เอา scan) ข้ามขั้นนี้ — แล้ว:

```bash
npx prisma migrate dev --name add-attachments && npx prisma generate
```

### 4.7 [SWEEP] Retention sweep (§3 Q4)

`app/api/cron/attachments-sweep/route.ts` (the prod compose `cron` service, cicd
`references/scheduled-jobs.md`) does three things per run, idempotently:
rows whose owner is gone → **soft**-deleted (they wait out the window like any
delete) · rows soft-deleted longer than `RETENTION_DAYS` → file, then row,
hard-deleted (the only code path that does) · files on the volume with no row,
older than a day → deleted.

- `RETENTION_DAYS` = the §3 Q4 answer. The in-code date guard refuses < 7 days
  (pitfalls `hardening.md` §4) — safety never depends on the cron schedule
- `OWNERS` is the extension point: pattern A/C add one entry per `entityType`
  returning the entityIds whose owner still exists · pattern B leaves it empty ·
  a type with no entry is never touched (`references/attachment-linking.md`)
- Before the first scheduled run, dry-run it by hand on dev and read the counts
  — `?dryRun=1` counts and deletes nothing:

```bash
docker exec __PROJECT_NAME__-dev node -e "fetch('http://127.0.0.1:3000__BASE_PATH_DEV__/api/cron/attachments-sweep?dryRun=1',{method:'POST',headers:{authorization:'Bearer '+process.env.CRON_SECRET}}).then(async r=>console.log(r.status,await r.text()))"
```

## 5. Quick Rules

| DO ✅ | DON'T ❌ |
| --- | --- |
| Scan in memory, then write | Write first and scan after |
| Refuse on scanner error (503) | Treat "scanner down" as clean |
| Generated `yyyy/mm/<uuid>` paths | Any path built from `file.name` |
| Serve through the guarded route | Anything under `public/` |
| `octet-stream` + `attachment` + `nosniff` | Inline serving of user files |
| 404 for both missing and forbidden | 403, which confirms the id exists |
| Implement `canReadAttachment` from session identity | `!canSeeAll`, or leaving the deny-all skeleton in place |
| Route Handler for upload | Server Action (1 MB body cap) |

## 6. Verification Checklist

```bash
node <skill-dir>/scripts/verify.mjs
```

`verify.mjs` treats the `[SCAN]` parts as opt-in: the scanner / clamav checks run
only when the project opted in (`lib/virus-scan.ts` exists or `lib/env.ts` /
`.env.example` declares `CLAMAV_HOST`); otherwise it checks that the scan-off
state is consistent instead (no `scanBuffer` call, rows stored `'unscanned'`,
download guard `=== 'infected'`) and warns about a leftover clamav service.
Paths resolve at the root first, then under `src/`. The `[SWEEP]` check fails
when the route skips `CRON_SECRET`/`POST`, `RETENTION_DAYS` < 7, compose still
comments `CRON_SECRET`, or the compose `cron` service and route disagree; no route at all only warns.

Then by hand — these are the ones that catch real breakage:

- [ ] [SCAN-on only] Upload the [EICAR test string](https://www.eicar.org/download-anti-malware-testfile/)
      → refused with `FILE_INFECTED`, **no file on the volume**, audit row written
- [ ] [SCAN-on only] Stop the clamav container → upload is refused with 503, not accepted
- [ ] The virus-scan choice (§3 Q5) is recorded in `docs/project-context/decisions.md` (or `docs/adr/` when the project keeps ADRs)
- [ ] Upload a file, `docker compose down && up -d`, download it again → still there
- [ ] Call the download URL while logged out → 401; as a user without access → **404**
- [ ] Upload an `.svg` containing `<script>` → downloads as a file, never renders
- [ ] Upload something just over `UPLOAD_MAX_BYTES` → clean 413 from the app
      (if the proxy answers instead, raise its limit)
- [ ] Upload a file between 10 MB and `UPLOAD_MAX_BYTES` → 201 and the file
      downloads intact (a 500 / `Failed to parse body as FormData` means
      the body limit (`proxyClientMaxBodySize`, Next 15 `middlewareClientMaxBodySize`) is missing from `next.config.ts`, §4.4)
- [ ] `canReadAttachment` no longer returns `false` for every case
- [ ] [SWEEP] the dry run (§4.7) answers 200 with `"dryRun":true` and counts that
      make sense; the same call without the bearer header → 401 · `OWNERS` has an
      entry for every pattern A/C `entityType`
- [ ] `docs/admin-handoff.md` mentions the storage-dir backup and that
      deleting the host dir deletes every attachment (verify.mjs greps this)
- [ ] The attachment→record linking pattern is recorded in
      `docs/project-context/decisions.md` (or `docs/adr/` when the project keeps ADRs) (polymorphic / FK / single column),
      not left as "whatever the skeleton did"
- [ ] th+en projects: `node <ugt-nextjs-design-setup skill dir>/scripts/check-i18n.mjs .`
      reports 0 failed, and the attach/upload widget's labels + **upload** error
      toasts show English text after switching locale (download errors return a
      bare `code` from the guarded route — a plain `<a href>` navigation renders
      that JSON as-is, no toast; the `FORBIDDEN_DOWNLOAD`/`NOT_FOUND`/
      `FILE_NOT_AVAILABLE` catalog keys are reserved for a project that fetches
      downloads via JS and surfaces them itself)

## 7. Troubleshooting — upload โดน `SCANNER_UNAVAILABLE`

*(ใช้เฉพาะโปรเจคที่เลือกเปิด virus scan — §3 Q5)*

กติกาไล่ปัญหา: **สาเหตุจริงอยู่ใน log ของ container แอปเสมอ** —
`app/api/files/route.ts` เขียน `virus scan unavailable <สาเหตุ>` ทุกครั้งก่อน
ตอบ 503 อ่านบรรทัดนั้นก่อน อย่าเดาจาก `docker ps`:

```bash
docker logs <app-container> 2>&1 | grep "virus scan unavailable"
```

สองกับดักที่ทำให้คนไล่ผิดทาง:

- **toast ในหน้าเว็บไม่ใช่ log** — ผู้ใช้เห็นแค่ข้อความแปลของ
  `SCANNER_UNAVAILABLE` (จงใจไม่บอกรายละเอียด กันข้อมูล infra รั่ว)
- **clamav "healthy" ≠ แอปต่อถึง** — healthcheck (`clamdscan --ping`) รัน
  *ภายใน* container ตัวเอง พิสูจน์แค่ clamd มีชีวิต ไม่ได้พิสูจน์เส้นทาง
  network จากแอป

| ข้อความหลัง `virus scan unavailable` | สาเหตุ | ทางแก้ |
| --- | --- | --- |
| `getaddrinfo ENOTFOUND clamav` | แอป resolve ชื่อ service ไม่ได้ — รัน `npm run dev` นอก docker, อยู่คนละ compose network, หรือ key ของ service ไม่ได้ชื่อ `clamav` (DNS ใช้ชื่อ service ไม่ใช่ `container_name`) | dev นอก docker: publish `3310:3310` + `CLAMAV_HOST=localhost` ใน `.env` เครื่องตัวเอง · prod: ให้ app กับ clamav อยู่ network เดียวกัน / แก้ `CLAMAV_HOST` ให้ตรงชื่อ service |
| `connect ECONNREFUSED` | clamd ยังไม่เปิด port — boot แรกกำลังโหลด signature DB (~1 GB, หลายนาที) หรือ **host ไม่มี outbound internet ทำให้ freshclam โหลด DB ไม่ได้เลย** — container จะ running ค้างแบบไม่มี error แต่ clamd ไม่ listen ถาวร | ดู `docker logs <clamav>`: มี freshclam error → เปิดทางไป `database.clamav.net` หรือ preload ไฟล์ `.cvd` (main/daily/bytecode) ใส่ `/home/docker02/appdata/<project>/clamav-db` แล้ว restart · แค่ยังโหลดอยู่ → รอจน STATUS เป็น `(healthy)` |
| `clamd timeout` | scan ไม่เสร็จใน `CLAMAV_TIMEOUT_MS` (ไฟล์ใหญ่/host ช้า/clamd กำลัง reload DB) | เพิ่ม `CLAMAV_TIMEOUT_MS` |
| `INSTREAM size limit exceeded` | ไฟล์ใหญ่กว่า `StreamMaxLength` ของ clamd (**default 25 MB**) — โผล่ทันทีที่โปรเจคขยับ `UPLOAD_MAX_BYTES` เกิน 25 MB | ตั้ง `StreamMaxLength` ใน `clamd.conf` ให้ ≥ `UPLOAD_MAX_BYTES` (mount ไฟล์ conf ทับใน service clamav) แล้ว recreate |

พิสูจน์เส้นทาง network จากในแอปตรง ๆ (image ไม่มี `nc` ก็ใช้ node ได้):

```bash
docker exec <app-container> node -e "require('net').createConnection({host:process.env.CLAMAV_HOST,port:process.env.CLAMAV_PORT}).on('connect',()=>{console.log('CONNECT OK');process.exit(0)}).on('error',e=>{console.log('FAIL:',e.message);process.exit(1)})"
```
