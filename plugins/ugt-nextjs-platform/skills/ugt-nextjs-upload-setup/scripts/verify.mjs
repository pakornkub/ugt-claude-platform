#!/usr/bin/env node
// Runnable version of the ugt-nextjs-upload-setup checklist.
//
//   node <path-to-skill>/scripts/verify.mjs
//
// Anchors at process.cwd(). A file that should exist but can't be found is a
// FAIL, never a pass.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// The Next.js app may live one folder down (frontend/, web/): check that folder,
// and fall back to the repo root for files kept there (Jenkinsfile, compose, docs).
const REPO = process.cwd();
const hasNext = (dir) => {
  try {
    return Boolean(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).dependencies?.next);
  } catch {
    return false;
  }
};
const ROOT = hasNext(REPO)
  ? REPO
  : (readdirSync(REPO, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules')
      .map((e) => join(REPO, e.name))
      .find(hasNext) ?? REPO);
const orRepo = (file, ...s) => (existsSync(file) || !existsSync(join(REPO, ...s)) ? file : join(REPO, ...s));
const results = [];
// A src/ layout (src/app, src/lib, …) is legal Next.js — resolve every relative
// path at the root first, then under src/, so a project that keeps its code in
// src/ is checked instead of reported as "missing".
const p = (...s) => {
  const flat = join(ROOT, ...s);
  return existsSync(flat) ? flat : existsSync(join(ROOT, 'src', ...s)) ? join(ROOT, 'src', ...s) : orRepo(flat, ...s);
};
const has = (...s) => existsSync(p(...s));
const read = (...s) => readFileSync(p(...s), 'utf8');
// code without comments — shipped assets mention 'clean' / CLAMAV_HOST / /app/storage in comments
const code = (...s) => read(...s).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1').replace(/^\s*#[^\n]*/gm, '');

function check(name, fn) {
  try {
    results.push({ name, ...(fn() ?? { ok: true }) });
  } catch (error) {
    results.push({ name, ok: false, msg: error.message });
  }
}

const UPLOAD = 'app/api/files/route.ts';
const DOWNLOAD = join('app', 'api', 'files', '[id]', 'route.ts');

// [SCAN] default (SKILL.md §3 Q5): virus scan เป็น opt-in — โปรเจคเลือก "เอา"
// ก็ต่อเมื่อมี lib/virus-scan.ts หรือ env.ts ประกาศ CLAMAV_HOST. ไม่มีทั้งสอง =
// สถานะ default ปกติ (ไม่ใช่การถอดอะไรออก) → ข้ามเช็คฝั่ง scanner/clamav ทั้งหมด
// แล้วเช็คความสม่ำเสมอของโหมดแทน (ไม่ขึ้นกับว่า upload route อยู่ที่ app/ หรือ src/app/).
// เข้าเงื่อนไขครึ่งเดียว (ไม่มี scanner แต่ route ยังตั้ง 'clean' / เรียก scanBuffer)
// ยังนับเป็นการติดตั้งพัง
const SCAN_ON =
  has('lib/virus-scan.ts') ||
  ['lib/env.ts', 'env.ts', '.env.example'].some((f) => has(f) && /^\s*CLAMAV_HOST\s*[=:]/m.test(code(f)));
const SCAN_OFF = !SCAN_ON;

// messages/ catalogs are REQUIRED, not optional: file-upload.tsx calls
// useTranslations('upload') unconditionally and translates the codes the
// route handlers return — without the catalog the widget renders raw key paths.
const REQUIRED = [
  'lib/storage.ts',
  ...(SCAN_OFF ? [] : ['lib/virus-scan.ts']),
  'lib/attachment-access.ts',
  // the widget is WHY the catalogs are required — so it is required too
  'components/file-upload.tsx',
  'messages/upload.th.ts',
  'messages/upload.en.ts',
  UPLOAD,
  DOWNLOAD,
];

check('Core files present', () => {
  const missing = REQUIRED.filter((f) => !has(f));
  return missing.length ? { ok: false, msg: `Missing: ${missing.join(', ')}` } : { ok: true };
});

if (SCAN_OFF) {
  check('[SCAN off] default state is internally consistent', () => {
    const problems = [];
    const notes = [];
    if (has(UPLOAD)) {
      const up = code(UPLOAD);
      if (/\bscanBuffer\s*\(/.test(up))
        problems.push('upload route calls scanBuffer but there is no lib/virus-scan.ts / CLAMAV_HOST — copy the [SCAN] parts (SKILL.md §3 Q5) or drop the call');
      if (/scanStatus:\s*'clean'/.test(up))
        problems.push("upload route stores scanStatus 'clean' with no scanner installed — nothing was scanned; use 'unscanned' (SKILL.md §3 Q5)");
    }
    if (has(DOWNLOAD) && /scanStatus\s*!==\s*'clean'/.test(code(DOWNLOAD)))
      problems.push("download guard still requires 'clean' — every 'unscanned' row answers 409; use === 'infected' (SKILL.md §3 Q5)");
    for (const f of ['docker-compose.yml', 'docker-compose.dev.yml'].filter((x) => has(x))) {
      if (/clamav/i.test(read(f))) notes.push(`${f}: clamav service present although virus scan is off — ~2 GB RAM for nothing (remove it, or opt in properly: SKILL.md §3 Q5)`);
    }
    if (problems.length) return { ok: false, msg: problems.join(' · ') };
    return notes.length ? { ok: 'warn', msg: notes.join(' · ') } : { ok: true };
  });
} else {
  check('Scan happens BEFORE the file is written', () => {
    if (!has(UPLOAD)) return { ok: false, msg: `No ${UPLOAD}` };
    const body = read(UPLOAD);
    const scanAt = body.search(/\bscanBuffer\s*\(/);
    const writeAt = body.search(/\bwriteStoredFile\s*\(/);
    if (scanAt < 0) return { ok: false, msg: 'no scanBuffer call — uploads are not scanned at all' };
    if (writeAt < 0) return { ok: false, msg: 'no writeStoredFile call' };
    return scanAt < writeAt
      ? { ok: true }
      : { ok: false, msg: 'writeStoredFile runs before scanBuffer — an infected file reaches the volume before it is checked' };
  });

  check('Scanner failure fails closed', () => {
    if (!has(UPLOAD)) return { ok: false, msg: `No ${UPLOAD}` };
    const body = read(UPLOAD);
    const handlesError = /status\s*===\s*'error'/.test(body) || /scan\.status\s*!==\s*'clean'/.test(body);
    return handlesError
      ? { ok: true }
      : { ok: false, msg: "no branch for scan.status === 'error' — a scanner that is down would let files through unscanned" };
  });
}

check('Storage root is not public/', () => {
  const envFiles = ['.env.example', '.env.local'].filter((f) => has(f));
  if (!envFiles.length) return { ok: 'warn', msg: 'no .env.example / .env.local to inspect' };
  const bad = envFiles.filter((f) => /STORAGE_ROOT\s*=.*public/i.test(read(f)));
  return bad.length
    ? { ok: false, msg: `${bad.join(', ')}: STORAGE_ROOT points inside public/ — those files are served with no auth check` }
    : { ok: true };
});

check('Paths never come from the uploaded filename', () => {
  if (!has(UPLOAD)) return { ok: false, msg: `No ${UPLOAD}` };
  const body = read(UPLOAD);
  const usesGenerated = /newStorageKey\s*\(/.test(body);
  const suspicious = /(writeStoredFile|resolveStoragePath)\s*\([^)]*file\.name/.test(body);
  if (!usesGenerated) return { ok: false, msg: 'no newStorageKey() — the storage path is not generated' };
  return suspicious
    ? { ok: false, msg: 'a storage path is built from file.name — path traversal risk; keep the original name for display only' }
    : { ok: true };
});

check('Download route guards session + permission + record scope', () => {
  if (!has(DOWNLOAD)) return { ok: false, msg: `No ${DOWNLOAD}` };
  const body = read(DOWNLOAD);
  const problems = [];
  if (!/getSession/.test(body)) problems.push('no session check');
  if (!/getUserPermissions|PERMISSIONS\./.test(body)) problems.push('no permission check');
  if (!/canReadAttachment/.test(body)) problems.push('no per-record scope check');
  if (!/scanStatus/.test(body)) problems.push('does not require a clean scan status');
  return problems.length ? { ok: false, msg: problems.join(' · ') } : { ok: true };
});

check('Download serves as an attachment, never inline', () => {
  if (!has(DOWNLOAD)) return { ok: false, msg: `No ${DOWNLOAD}` };
  const body = read(DOWNLOAD);
  const problems = [];
  if (!/Content-Disposition['"]?\s*:\s*[`'"]attachment/.test(body)) problems.push('Content-Disposition is not `attachment`');
  if (!/application\/octet-stream/.test(body)) problems.push('Content-Type is not application/octet-stream');
  if (!/nosniff/.test(body)) problems.push('missing X-Content-Type-Options: nosniff');
  return problems.length
    ? { ok: false, msg: `${problems.join(' · ')} — an uploaded .svg/.html would run as script on this domain` }
    : { ok: true };
});

check('Forbidden and missing both answer 404', () => {
  if (!has(DOWNLOAD)) return { ok: false, msg: `No ${DOWNLOAD}` };
  const body = read(DOWNLOAD);
  return /canReadAttachment[\s\S]{0,400}status:\s*404/.test(body)
    ? { ok: true }
    : { ok: 'warn', msg: 'could not confirm the scope failure returns 404 — a 403 confirms the id exists to someone who may not see it' };
});

check('canReadAttachment is implemented, not left denying everything', () => {
  if (!has('lib/attachment-access.ts')) return { ok: false, msg: 'No lib/attachment-access.ts' };
  const body = read('lib/attachment-access.ts');
  const live = body
    .split('\n')
    .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
    .join('\n');
  // The skeleton's only statement is `return false` — an implementation is any
  // return of something else (switch/case, if/else, or a one-line boolean
  // expression all qualify; requiring a `case` literal false-failed valid rules).
  return /return\s+(?!false\b)\S/.test(live)
    ? { ok: true }
    : { ok: false, msg: 'still the deny-all skeleton (every return is `return false`) — every download 404s until the project rule is written' };
});

check('Upload is a Route Handler, not a Server Action', () => {
  // Sweep every action file, not a hardcoded pair — a file-accepting Server
  // Action under any name (or a src/ layout, or colocated app/**/actions.ts)
  // has the same 1 MB bodySizeLimit trap. `formData` alone is NOT the signal
  // (ordinary form actions use it legitimately) — the signal is the File TYPE
  // appearing in code. Strip comments AND string literals first: an error
  // message like 'File not found' must never trip a type detector.
  const stripNoise = (s) =>
    s
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '')
      .replace(/'(?:\\.|[^'\\\n])*'/g, "''")
      .replace(/"(?:\\.|[^"\\\n])*"/g, '""')
      .replace(/`(?:\\.|[^`\\])*`/g, '``');
  const offenders = [];
  const inspect = (full) => {
    const raw = readFileSync(full, 'utf8');
    // the directive itself lives in a string — test it on the RAW text, either quote style
    if (!/['"]use server['"]/.test(raw)) return;
    const body = stripNoise(raw);
    if (/\bFile\b|instanceof\s+File|\.arrayBuffer\s*\(/.test(body)) {
      offenders.push(relative(ROOT, full).split('\\').join('/'));
    }
  };
  for (const dir of ['lib/actions', 'src/lib/actions'].filter((d) => has(d))) {
    const walk = (abs) => {
      for (const entry of readdirSync(abs)) {
        const full = join(abs, entry);
        if (statSync(full).isDirectory()) walk(full);
        else if (/\.tsx?$/.test(entry)) inspect(full);
      }
    };
    walk(p(dir));
  }
  // colocated Server Actions (legal Next.js): app/**/actions.ts(x)
  for (const dir of ['app', 'src/app'].filter((d) => has(d))) {
    const walk = (abs) => {
      for (const entry of readdirSync(abs)) {
        const full = join(abs, entry);
        if (statSync(full).isDirectory()) walk(full);
        else if (/^actions\.tsx?$/.test(entry)) inspect(full);
      }
    };
    walk(p(dir));
  }
  return offenders.length
    ? { ok: false, msg: `${offenders.join(', ')} takes a file in a Server Action — bodySizeLimit caps it at 1 MB with an opaque error; use the Route Handler` }
    : { ok: true };
});

// SKILL.md §4.4: proxy.ts (Next 15: middleware.ts) buffers every request body up
// to experimental.proxyClientMaxBodySize (Next 15: middlewareClientMaxBodySize,
// still an alias on 16), default 10 MB — without it, uploads between 10 MB and
// UPLOAD_MAX_BYTES reach the route truncated and fail
check('next.config raises the proxy body limit to the upload cap', () => {
  if (!has('proxy.ts') && !has('middleware.ts')) return { ok: true, msg: 'no proxy.ts — nothing buffers the body' };
  const cfg = ['next.config.ts', 'next.config.mjs', 'next.config.js'].find((f) => has(f));
  if (!cfg) return { ok: false, msg: 'no next.config.* at the project root' };
  const pkg = has('package.json') ? JSON.parse(read('package.json')) : {};
  const nextMajor = Number(String(pkg.dependencies?.next ?? '').match(/\d+/)?.[0] ?? 16);
  const key = nextMajor < 16 ? 'middlewareClientMaxBodySize' : 'proxyClientMaxBodySize';
  const m = code(cfg).match(/(proxy|middleware)ClientMaxBodySize\s*:\s*(?:['"`](\d+(?:\.\d+)?)\s*(kb|mb|gb)['"`]|(\d[\d_]*))/i);
  if (!m) return { ok: false, msg: `${cfg} has no experimental.${key} — uploads over 10 MB fail with a 500 (SKILL.md §4.4)` };
  if (nextMajor < 16 && m[1] === 'proxy') return { ok: false, msg: `Next ${nextMajor} ignores proxyClientMaxBodySize — rename it to experimental.middlewareClientMaxBodySize (SKILL.md §4.4)` };
  const unit = { kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3 };
  const limit = m[4] ? Number(m[4].replace(/_/g, '')) : Number(m[2]) * unit[m[3].toLowerCase()];
  // the cap as configured: env files and the compose default (${UPLOAD_MAX_BYTES:-N})
  const caps = ['.env.example', '.env', 'docker-compose.yml', 'docker-compose.dev.yml']
    .filter((f) => has(f))
    .flatMap((f) => [...read(f).matchAll(/UPLOAD_MAX_BYTES(?:\s*[=:]\s*['"]?|:-)(\d+)/g)].map((x) => Number(x[1])));
  const cap = Math.max(0, ...caps);
  return cap > limit
    ? { ok: false, msg: `${cfg} ${m[1]}ClientMaxBodySize is ${limit} bytes but UPLOAD_MAX_BYTES is ${cap} — uploads between the two fail` }
    : { ok: true };
});

check('Attachments model exists with soft-delete columns', () => {
  if (!has('prisma/schema.prisma')) return { ok: false, msg: 'No prisma/schema.prisma' };
  const schema = read('prisma/schema.prisma');
  if (!/@@map\("Attachments"\)/.test(schema)) {
    return { ok: false, msg: 'no Attachments model — paste assets/prisma/schema-attachment.prisma' };
  }
  const missing = ['IsDeleted', 'StorageKey', 'ScanStatus'].filter((c) => !schema.includes(c));
  return missing.length ? { ok: false, msg: `Attachments missing: ${missing.join(', ')}` } : { ok: true };
});

check('Upload/download permissions declared', () => {
  if (!has('lib/permissions.ts')) return { ok: 'warn', msg: 'No lib/permissions.ts — install ugt-nextjs-auth-setup first' };
  const body = read('lib/permissions.ts');
  const missing = ['files:create', 'files:read'].filter((k) => !body.includes(k));
  return missing.length ? { ok: false, msg: `lib/permissions.ts missing: ${missing.join(', ')}` } : { ok: true };
});

check('Compose mounts a storage volume (and the scanner, when scan is on)', () => {
  const files = ['docker-compose.yml', 'docker-compose.dev.yml'].filter((f) => has(f));
  if (!files.length) return { ok: 'warn', msg: 'no compose files — install ugt-nextjs-cicd-setup first' };
  const problems = [];
  for (const f of files) {
    const body = read(f);
    if (!/^\s*-\s*['"]?\S+:\/app\/storage\b/m.test(body)) problems.push(`${f}: no volume mounted at /app/storage — uploads vanish on redeploy`);
    if (!SCAN_OFF && !/clamav/.test(body)) problems.push(`${f}: no clamav service — uploads will fail closed`);
  }
  return problems.length ? { ok: false, msg: problems.join(' · ') } : { ok: true };
});

check('Storage binds under /home/docker02/appdata (no named volume) + no __*__ left', () => {
  // cicd contract §2.8: persistent data = bind mounts under /home/docker02/appdata —
  // named volume มองไม่เห็นจาก host และ backup ขององค์กรกวาดไม่ถึง
  const files = ['docker-compose.yml', 'docker-compose.dev.yml'].filter((f) => has(f));
  if (!files.length) return { ok: 'warn', msg: 'no compose files yet — apply the snippet after cicd-setup' };
  const problems = [];
  for (const f of files) {
    const body = read(f);
    if (/^\s*-\s*[\w-]+:\/app\/storage/m.test(body)) {
      problems.push(`${f}: /app/storage mounts a NAMED volume — must be a /home/docker02/appdata bind (cicd §2.8)`);
    }
    const hits = [...new Set(body.match(/__[A-Z][A-Z0-9_]*__/g) ?? [])];
    if (hits.length) problems.push(`${f}: placeholders left: ${hits.join(', ')}`);
  }
  return problems.length ? { ok: false, msg: problems.join(' · ') } : { ok: true };
});

// [SWEEP] opt-out (SKILL.md §3 Q4 "เก็บตลอด"): installed = the route exists, or
// the compose cron service already schedules it (then a missing route is the bug).
const SWEEP = join('app', 'api', 'cron', 'attachments-sweep', 'route.ts');
check('[SWEEP] retention sweep route is cron-guarded', () => {
  // the prod compose `cron` service holds the crontab (cicd references/scheduled-jobs.md) — never a host crontab
  const prod = has('docker-compose.yml') ? read('docker-compose.yml').split('\n').filter((l) => !l.trim().startsWith('#')).join('\n') : '';
  const scheduled = /\bcrond\b/.test(prod) && /\/api\/cron\/attachments-sweep(?![\w-])/.test(prod);
  if (!has(SWEEP)) {
    return scheduled
      ? { ok: false, msg: `docker-compose.yml cron service schedules attachments-sweep but ${SWEEP} is missing — every cron run 404s` }
      : { ok: 'warn', msg: 'no retention sweep — soft-deleted files are never removed (fine only if §3 Q4 = "เก็บตลอด", recorded in decisions)' };
  }
  const src = code(SWEEP);
  const problems = [];
  if (!/CRON_SECRET/.test(src) || !/timingSafeEqual/.test(src)) problems.push('route does not check CRON_SECRET with timingSafeEqual — proxy.ts lets /api/cron/ through without a session');
  if (!/export\s+(async\s+)?function\s+POST\b/.test(src)) problems.push('route exports no POST — the cron call would get 405');
  const days = Number(src.match(/\bconst\s+RETENTION_DAYS\b[^=]*=\s*(\d+)/)?.[1]);
  if (!(days >= 7)) problems.push('RETENTION_DAYS missing or < 7 — the date guard will refuse every run');
  if (!has('lib/jobs/retention-cutoff.ts')) problems.push('lib/jobs/retention-cutoff.ts missing — the route imports its date guard from there (copy it with its .test.ts)');
  for (const f of ['docker-compose.yml', 'docker-compose.dev.yml'].filter((x) => has(x))) {
    if (!/^\s*CRON_SECRET\s*:/m.test(read(f))) problems.push(`${f}: CRON_SECRET line still commented — every cron call answers 401`);
  }
  if (!scheduled) problems.push('the docker-compose.yml cron service has no attachments-sweep line — nothing ever calls the route (cicd references/scheduled-jobs.md)');
  return problems.length ? { ok: false, msg: problems.join(' · ') } : { ok: true };
});

check('Admin handoff covers the storage-dir backup', () => {
  if (!has('docs/admin-handoff.md')) {
    return { ok: false, msg: 'docs/admin-handoff.md missing the upload section — §4.5 appends it; the storage dir will have no backup job' };
  }
  const body = read('docs/admin-handoff.md');
  return /storage|ไฟล์แนบ/.test(body) && /backup|สำรอง/i.test(body)
    ? { ok: true }
    : { ok: false, msg: 'docs/admin-handoff.md never mentions backing up the storage dir — the only copy of every attachment' };
});

check('Attachment linking pattern recorded in the decision home', () => {
  // Decision home is decisions.md OR docs/adr/*.md (mattpocock bundle keeps ADRs, no decisions.md).
  const texts = [];
  if (has('docs/project-context/decisions.md')) texts.push(read('docs/project-context/decisions.md'));
  if (has('docs/adr')) {
    for (const f of readdirSync(p('docs/adr'))) if (f.endsWith('.md')) texts.push(read('docs/adr', f));
  }
  if (!texts.length) {
    return { ok: 'warn', msg: 'no decisions.md or docs/adr/ — run ugt-context, then record the §3 Q2 linking choice' };
  }
  return texts.some((t) => /attachment|entityType|Attachments|ไฟล์แนบ/i.test(t))
    ? { ok: true }
    : { ok: false, msg: 'the attachment→record linking choice (§3 Q2) is not recorded in decisions.md / docs/adr/' };
});

const icon = { true: '✔', false: '✘', warn: '!' };
let failed = 0;
let warned = 0;
console.log('\nugt-nextjs-upload-setup — verify\n');
for (const r of results) {
  const state = r.ok === true ? 'true' : r.ok === 'warn' ? 'warn' : 'false';
  if (state === 'false') failed++;
  if (state === 'warn') warned++;
  console.log(`  ${icon[state]} ${r.name}${r.msg ? `\n      ${r.msg}` : ''}`);
}
console.log(
  `\n${results.length - failed - warned} passed · ${warned} warning(s) · ${failed} failed\n` +
    (SCAN_OFF
    ? 'Virus scan: off (default, SKILL.md §3 Q5) — the scanner checks were skipped\n'
    : 'Then run the EICAR upload and the scanner-down test by hand — those are the ones that prove it\n')
);
process.exit(failed > 0 ? 1 : 0);
