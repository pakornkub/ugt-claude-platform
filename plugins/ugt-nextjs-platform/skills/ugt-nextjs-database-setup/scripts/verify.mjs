#!/usr/bin/env node
// Runnable version of the ugt-nextjs-database-setup Verification Checklist
//
//   node <path-to-skill>/scripts/verify.mjs
//
// Always anchors at process.cwd() as the project root (not where the script
// lives) — this must work whether the skill came from the plugin cache or was
// copied into a project. A file that should exist but can't be found is a
// FAIL, never a pass (a checker that can't find its files and reports green is
// a checker that lies).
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
// A src/ layout keeps lib/, app/, components/ under src/ — the root wins, then src/, then the repo root.
const p = (...s) => {
  const flat = join(ROOT, ...s);
  const inSrc = join(ROOT, 'src', ...s);
  return !existsSync(flat) && existsSync(inSrc) ? inSrc : orRepo(flat, ...s);
};
const has = (...s) => existsSync(p(...s));
const read = (...s) => readFileSync(p(...s), 'utf8');

function check(name, fn) {
  try {
    const r = fn();
    results.push({ name, ...(r ?? { ok: true }) });
  } catch (error) {
    results.push({ name, ok: false, msg: error.message });
  }
}

/** Walk all source files in the project (skipping non-source dirs) */
function sourceFiles(exts = ['.ts', '.tsx']) {
  const skip = new Set([
    'node_modules',
    '.next',
    '.git',
    'coverage',
    'test-results',
    'generated',
    '.claude',
  ]);
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      if (skip.has(entry)) continue;
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (exts.some((e) => entry.endsWith(e))) out.push(full);
    }
  };
  walk(ROOT);
  return out;
}

// ── 1. Required files ──────────────────────────────────────────────────────
const REQUIRED = ['prisma/schema.prisma', 'prisma.config.ts', 'lib/prisma.ts', 'lib/env.ts'];
check('Core files present', () => {
  const missing = REQUIRED.filter((f) => !has(f));
  return missing.length
    ? { ok: false, msg: `Missing: ${missing.join(', ')} — run ugt-nextjs-database-setup first` }
    : { ok: true };
});

const schemaExists = has('prisma/schema.prisma');
const schema = schemaExists ? read('prisma/schema.prisma') : '';

// ── 2. datasource / generator ──────────────────────────────────────────────
check('No `url` inside the schema.prisma datasource', () => {
  if (!schemaExists) return { ok: false, msg: 'No schema.prisma' };
  const ds = schema.match(/datasource\s+\w+\s*\{([\s\S]*?)\}/)?.[1] ?? '';
  return /^\s*url\s*=/m.test(ds)
    ? { ok: false, msg: '`url` found in datasource — Prisma 7 + driver adapter will fail' }
    : { ok: true };
});

check('prisma.config.ts carries the url', () => {
  if (!has('prisma.config.ts')) return { ok: false, msg: 'No prisma.config.ts' };
  return /url\s*:/.test(read('prisma.config.ts'))
    ? { ok: true }
    : { ok: false, msg: 'prisma.config.ts has no `url` — the connection never reaches the adapter' };
});

check('generator provider = "prisma-client-js"', () => {
  if (!schemaExists) return { ok: false, msg: 'No schema.prisma' };
  const gen = schema.match(/generator\s+\w+\s*\{([\s\S]*?)\}/)?.[1] ?? '';
  if (/provider\s*=\s*"prisma-client-js"/.test(gen)) return { ok: true };
  const found = gen.match(/provider\s*=\s*"([^"]+)"/)?.[1] ?? '(not found)';
  return {
    ok: false,
    msg: `provider = "${found}" — must be "prisma-client-js": every kit asset imports from "@prisma/client", which only that generator emits (org choice, see SKILL.md §3)`,
  };
});

// ── 3. process.env ─────────────────────────────────────────────────────────
// Files allowed to read process.env directly, by deliberate exception:
// lib/env.ts = the single validation point · root *.config.ts, instrumentation,
// sentry configs = run outside the app runtime (before the env schema applies) ·
// test/e2e files = run outside the app
const ENV_ALLOWED = [/^lib\/env\.ts$/, /^[^/]+\.config\.(ts|mjs|js)$/, /^instrumentation.*\.ts$/, /^sentry\..*\.config\.ts$/];
const ENV_ALLOWED_DIRS = [/^e2e\//, /\.(test|spec)\.tsx?$/];
check('No process.env outside the allowlist', () => {
  const offenders = [];
  for (const file of sourceFiles()) {
    const rel = relative(ROOT, file).split('\\').join('/');
    if ([...ENV_ALLOWED, ...ENV_ALLOWED_DIRS].some((re) => re.test(rel.replace(/^src\//, '')))) continue;
    const body = readFileSync(file, 'utf8');
    // NEXT_PUBLIC_* may be read directly per the ugt-nextjs-auth-setup exception (client bundle)
    const bad = [...body.matchAll(/process\.env\.(\w+)/g)]
      .map((m) => m[1])
      .filter((v) => !v.startsWith('NEXT_PUBLIC_') && v !== 'CI' && v !== 'NODE_ENV');
    if (bad.length) offenders.push(`${rel} (${[...new Set(bad)].join(', ')})`);
  }
  return offenders.length
    ? { ok: false, msg: `Direct process.env reads: ${offenders.slice(0, 5).join(' · ')}${offenders.length > 5 ? ` …and ${offenders.length - 5} more` : ''} — import from @/lib/env instead` }
    : { ok: true };
});

// ── 4. Schema naming conventions ───────────────────────────────────────────
// Tables installed by ugt-nextjs-auth-setup map to **singular** names — the exception
// to the PascalCase-plural rule (Better Auth core uses singular by its own
// convention, and the RBAC tables sit next to them in the same file, so the
// whole set shares the form — see ugt-nextjs-auth-setup's assets/prisma/schema-auth.prisma)
const BETTER_AUTH_MODELS = new Set([
  'user',
  'session',
  'account',
  'verification',
  'rateLimit',
  'role',
  'permission',
  'rolePermission',
]);

function parseModels() {
  return [...schema.matchAll(/model\s+(\w+)\s*\{([\s\S]*?)\n\}/g)].map(([, name, body]) => ({
    name,
    body,
    map: body.match(/@@map\("([^"]+)"\)/)?.[1] ?? null,
    fields: body
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('//') && !l.startsWith('@@'))
      .map((l) => ({
        line: l,
        name: l.split(/\s+/)[0],
        map: l.match(/@map\("([^"]+)"\)/)?.[1] ?? null,
      })),
  }));
}
const models = schemaExists ? parseModels() : [];

check('Every model has @@map()', () => {
  const missing = models.filter((m) => !m.map).map((m) => m.name);
  return missing.length ? { ok: false, msg: `No @@map: ${missing.join(', ')}` } : { ok: true };
});

check('@@map is PascalCase plural (Better Auth tables exempt)', () => {
  const bad = models
    .filter((m) => m.map && !BETTER_AUTH_MODELS.has(m.name))
    .filter((m) => !/^[A-Z]/.test(m.map) || !m.map.endsWith('s'))
    .map((m) => `${m.name} -> "${m.map}"`);
  return bad.length
    ? { ok: false, msg: `Table names not PascalCase plural: ${bad.join(', ')}` }
    : { ok: true };
});

check('Every scalar field has @map()', () => {
  const bad = [];
  for (const m of models) {
    for (const f of m.fields) {
      if (f.map) continue;
      // skip relation fields and non-column lines
      if (/@relation|\[\]/.test(f.line)) continue;
      const type = f.line.split(/\s+/)[1] ?? '';
      const isScalar = /^(String|Int|BigInt|Float|Decimal|Boolean|DateTime|Bytes|Json)\??$/.test(type);
      if (isScalar) bad.push(`${m.name}.${f.name}`);
    }
  }
  return bad.length
    ? { ok: false, msg: `No @map: ${bad.slice(0, 10).join(', ')}${bad.length > 10 ? ` …and ${bad.length - 10} more` : ''}` }
    : { ok: true };
});

// ── 5. T-SQL reserved words ────────────────────────────────────────────────
const RESERVED = ['key', 'value', 'group', 'count', 'order', 'day', 'month', 'user', 'session', 'index', 'check', 'default', 'primary', 'table', 'column', 'view', 'select', 'from', 'where'];
check('No column name collides with a T-SQL reserved word', () => {
  const bad = [];
  for (const m of models) {
    for (const f of m.fields) {
      if (!f.map) continue;
      if (RESERVED.includes(f.map.toLowerCase())) bad.push(`${m.name}.${f.name} -> "${f.map}"`);
    }
  }
  return bad.length
    ? { ok: false, msg: `Reserved-word columns (add a qualifier, e.g. key->SettingKey): ${bad.join(', ')}` }
    : { ok: true };
});

// ── 6. Audit columns ───────────────────────────────────────────────────────
const AUDIT = ['Id', 'CreatedAt', 'UpdatedAt', 'CreatedBy', 'UpdatedBy', 'IsActive', 'IsDeleted'];
check('Audit columns complete on app-owned tables (warn)', () => {
  const skip = new Set([...BETTER_AUTH_MODELS, 'activityLog']);
  const incomplete = [];
  for (const m of models) {
    if (skip.has(m.name) || !m.map) continue;
    const cols = m.fields.map((f) => f.map).filter(Boolean);
    const missing = AUDIT.filter((a) => !cols.includes(a));
    if (missing.length) incomplete.push(`${m.name} (missing ${missing.join('/')})`);
  }
  return incomplete.length
    ? { ok: 'warn', msg: `${incomplete.join(' · ')} — master/transaction tables should carry the full set; lookup/join tables may be exempt` }
    : { ok: true };
});

// ── 7. Raw SQL ─────────────────────────────────────────────────────────────
check('No $queryRawUnsafe / $executeRawUnsafe', () => {
  const bad = [];
  for (const file of sourceFiles()) {
    const body = readFileSync(file, 'utf8');
    if (/\$(query|execute)RawUnsafe/.test(body)) bad.push(relative(ROOT, file));
  }
  return bad.length
    ? { ok: false, msg: `Unsafe variants in use: ${bad.join(', ')} — use tagged templates instead` }
    : { ok: true };
});

// ── 8. env / gitignore ─────────────────────────────────────────────────────
check('.env.example exists and leaks no real values', () => {
  if (!has('.env.example')) return { ok: false, msg: 'No .env.example' };
  const body = read('.env.example');
  // A value with no trace of a placeholder is suspect
  const PLACEHOLDER = /<|__[A-Z][A-Z0-9_]*__|CHANGE[_-]?ME|YOUR[_-]|REPLACE|TODO|xxx|\*\*\*|placeholder|example\.com/i;
  const leaked = body
    .split('\n')
    .filter((l) => !l.trim().startsWith('#'))
    .filter((l) => /^(DATABASE_URL|.*PASSWORD|.*SECRET|.*TOKEN)=/i.test(l))
    .filter((l) => {
      const v = l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '');
      return v && !PLACEHOLDER.test(v);
    });
  return leaked.length
    ? { ok: false, msg: `.env.example may hold real values: ${leaked.map((l) => l.split('=')[0]).join(', ')}` }
    : { ok: true };
});

check('.env.local is gitignored', () => {
  if (!has('.gitignore')) return { ok: false, msg: 'No .gitignore' };
  const ig = read('.gitignore');
  return /^\.env(\.local|\*)?$/m.test(ig) || ig.includes('.env.local') || ig.includes('.env*')
    ? { ok: true }
    : { ok: false, msg: '.gitignore does not cover .env.local — secrets would be committed' };
});

check('next.config serves the basePath that .env.local names', () => {
  if (!has('.env.local')) return { ok: true }; // no URL promised yet
  const bp = read('.env.local').match(/^NEXT_PUBLIC_BASE_PATH=["']?(\/[^\s"'#]+)/m)?.[1];
  if (!bp) return { ok: true }; // served at the domain root
  const cfg = ['next.config.ts', 'next.config.mjs', 'next.config.js'].find((f) => has(f));
  if (!cfg) return { ok: false, msg: 'No next.config.* found' };
  return /\bbasePath\s*[:,}]/.test(read(cfg).replace(/^\s*\/\/.*$/gm, ''))
    ? { ok: true }
    : { ok: false, msg: `.env.local says ${bp} but ${cfg} sets no basePath — http://localhost:3000${bp} is a 404; add basePath: process.env.NEXT_PUBLIC_BASE_PATH (SKILL.md §3)` };
});

check('Build guard: lib/prisma.ts survives SKIP_ENV_VALIDATION', () => {
  if (!has('lib/prisma.ts')) return { ok: false, msg: 'No lib/prisma.ts' };
  const body = read('lib/prisma.ts');
  // ugt-nextjs-database-setup's asset uses the `if (!url) return {} as sql.config` form
  return /SKIP_ENV_VALIDATION|NEXT_PHASE|phase-production-build|!url/.test(body)
    ? { ok: true }
    : { ok: 'warn', msg: 'No build guard found — `npm run build` without a live DB may fail' };
});

// ── 9. Prototype store (preserve mode — 2026-09-09 field report) ──────────
// Prisma + SQL Server installed BESIDE a SQLite/mock store connects nothing the
// user can see: every screen keeps reading the old store. SKILL §4b migrates
// it; this check refuses to call the install done while the old store remains.
check('No prototype data store left beside Prisma/SQL Server (§4b)', () => {
  const pkg = has('package.json') ? JSON.parse(read('package.json')) : {};
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  const PROTO_DEPS = ['better-sqlite3', 'sqlite3', 'sql.js', '@libsql/client', 'lowdb', 'drizzle-orm', '@prisma/adapter-libsql', '@prisma/adapter-better-sqlite3'];
  const problems = PROTO_DEPS.filter((d) => deps[d]).map((d) => `dependency ${d}`);
  if (/provider\s*=\s*"sqlite"/.test(schema)) problems.push('schema.prisma datasource provider = "sqlite"');
  for (const dir of ['.', 'prisma', 'data', 'db']) {
    if (!has(dir)) continue;
    for (const f of readdirSync(p(dir))) {
      if (/\.(db|sqlite|sqlite3)$/.test(f)) problems.push(dir === '.' ? f : `${dir}/${f}`);
    }
  }
  if (!problems.length) return { ok: true };
  // Decision home is decisions.md OR docs/adr/*.md (mattpocock bundle — see
  // ugt-nextjs-full-setup's own harness check for the same duality). Checked
  // per-file (not one same-line regex) so a prose ADR that discusses the
  // store and the deferral in different sentences still counts — the
  // original single-line ordered regex missed a real, well-written deferral
  // ADR entirely (eval run 2026-09-11).
  const hasDeferral = (text) =>
    /(sqlite|mock|prototype|data layer เดิม|store เดิม)/i.test(text) &&
    /(ทีหลัง|เลื่อน|defer|ยังไม่ย้าย|ไม่ย้าย)/i.test(text);
  let deferred = has('docs/project-context/decisions.md') && hasDeferral(read('docs/project-context/decisions.md'));
  if (!deferred && has('docs/adr')) {
    for (const f of readdirSync(p('docs/adr'))) {
      if (f.endsWith('.md') && hasDeferral(read('docs/adr', f))) {
        deferred = true;
        break;
      }
    }
  }
  return deferred
    ? { ok: 'warn', msg: `prototype store still present, deferred per decisions.md/docs/adr: ${problems.join(' · ')} — the app runs on it, not on SQL Server; say so in every handoff` }
    : {
        ok: false,
        msg: `prototype store left beside Prisma — screens keep reading it and "ต่อ SQL Server แล้ว" is false: ${problems.join(' · ')} (migrate per SKILL §4b, or record the deferral in docs/project-context/decisions.md or docs/adr/)`,
      };
});

check('Feature code actually reads through @/lib/prisma', () => {
  const users = sourceFiles().filter((f) => {
    const r = relative(ROOT, f).split('\\').join('/');
    if (/^(src\/)?lib\/prisma\.ts$/.test(r) || /^(prisma|scripts|e2e)\//.test(r) || /\.(test|spec)\.tsx?$/.test(r)) return false;
    return /from ['"]@\/lib\/prisma['"]/.test(readFileSync(f, 'utf8'));
  });
  return users.length
    ? { ok: true, msg: `${users.length} file(s) import @/lib/prisma: ${users.slice(0, 5).map((f) => relative(ROOT, f).split('\\').join('/')).join(', ')}${users.length > 5 ? ' …' : ''}` }
    : {
        ok: 'warn',
        msg: 'nothing outside lib/prisma.ts imports @/lib/prisma — the client is installed but no screen or action uses it yet (fine on a bare project; on an existing app it means the features still run on their old store — §4b)',
      };
});

// ── Report ─────────────────────────────────────────────────────────────────
const icon = { true: '✔', false: '✘', warn: '!' };
let failed = 0;
let warned = 0;
console.log('\nugt-nextjs-database-setup — verify\n');
for (const r of results) {
  const state = r.ok === true ? 'true' : r.ok === 'warn' ? 'warn' : 'false';
  if (state === 'false') failed++;
  if (state === 'warn') warned++;
  console.log(`  ${icon[state]} ${r.name}${r.msg ? `\n      ${r.msg}` : ''}`);
}
console.log(
  `\n${results.length - failed - warned} passed · ${warned} warning(s) · ${failed} failed\n` +
    'Not machine-checkable (still manual): npx prisma validate · npx prisma generate after every migrate\n'
);
process.exit(failed > 0 ? 1 : 0);
