#!/usr/bin/env node
// Runnable version of the ugt-nextjs-cicd-setup Verification Checklist (the "files in repo" part)
//
//   node <path-to-skill>/scripts/verify.mjs
//
// Anchors at process.cwd() as the project root — a file that should exist but
// can't be found is a FAIL, never a pass.
// Only the repo side is checkable here; the server side (Jenkins
// credentials/tools, SonarQube projects, webhooks) needs admin confirmation —
// see §6 in SKILL.md.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const results = [];
// The Next.js app may live one folder down (frontend/, web/) while the
// Jenkinsfile, CLAUDE.md and docs/ stay at the repo root. Run from the repo
// root; root files win, except package.json / node_modules, which are the app's.
const hasNext = (dir) => {
  try {
    return Boolean(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).dependencies?.next);
  } catch {
    return false;
  }
};
const APP = hasNext(ROOT)
  ? ROOT
  : (readdirSync(ROOT, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules')
      .map((e) => join(ROOT, e.name))
      .find(hasNext) ?? ROOT);
const p = (...s) => {
  const root = join(ROOT, ...s);
  return /^(package\.json|node_modules)/.test(s[0]) || !existsSync(root) ? join(APP, ...s) : root;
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

// โปรเจคที่ตั้งใจไม่มี dev: บรรทัดนี้ใน handoff คือคำยืนยัน (ugt-provision อ่านบรรทัดเดียวกัน)
const NO_DEV = has('docs/admin-handoff.md') && /environment เดียว \(prod\)/.test(read('docs/admin-handoff.md'));
const wanted = (f) => !NO_DEV || !['docker-compose.dev.yml', '.env.dev'].includes(f) || has(f);
const CI_FILES = [
  'Jenkinsfile',
  'sonar-project.properties',
  'Dockerfile',
  'docker-compose.yml',
  'docker-compose.dev.yml',
  'owasp-suppressions.xml',
].filter(wanted);
const pkg = has('package.json') ? JSON.parse(read('package.json')) : null;
const jf = has('Jenkinsfile') ? read('Jenkinsfile') : '';

// The Jenkinsfile's header legend permanently documents [DB]/[SENTRY]/[VOLUME]
// in comments — a substring test for a tag against the WHOLE file is therefore
// always true, even after the blocks were correctly deleted. Anchor at the real
// pipeline body and drop `//`-led comment lines before testing which tags are
// actually IN USE. (Same fix as the python/php verify scripts.)
const PIPELINE_START = jf.indexOf('pipeline {');
const jfBody = PIPELINE_START >= 0 ? jf.slice(PIPELINE_START) : jf;
const jfActive = jfBody
  .split('\n')
  .filter((l) => !l.trim().startsWith('//'))
  .join('\n');

check('Install generates Next.js route types before tsc', () => {
  if (!jf || !pkg) return { ok: false, msg: 'No Jenkinsfile or package.json' };
  // installed version first: a "^15.1.0" range may well resolve to 15.5
  const next = has('node_modules/next/package.json')
    ? JSON.parse(read('node_modules/next/package.json')).version
    : (pkg.dependencies?.next ?? '');
  const [major, minor = 0] = (/\d+(?:\.\d+)?/.exec(next)?.[0] ?? '16').split('.').map(Number);
  const supported = major > 15 || (major === 15 && minor >= 5);
  const typegen = /next typegen/.test(jfActive);
  if (typegen && !supported) {
    return { ok: false, msg: `next ${next} has no \`typegen\` command (15.5+) — delete that line from Install` };
  }
  if (!typegen && supported && /tsc --noEmit/.test(jfActive)) {
    return { ok: 'warn', msg: "no `next typegen` before `tsc --noEmit` — LayoutProps/PageProps fail with TS2304 on a clean checkout; add sh 'npx next typegen && git checkout -- tsconfig.json' at the end of Install" };
  }
  return { ok: true };
});

// ── 1. Required files ──────────────────────────────────────────────────────
check('CI files present', () => {
  const missing = CI_FILES.filter((f) => !has(f));
  return missing.length
    ? { ok: false, msg: `Missing: ${missing.join(', ')} — run ugt-nextjs-cicd-setup first${missing.includes('docker-compose.dev.yml') ? ' · the user chose no dev → add the line "มี environment เดียว (prod) ไม่มี dev" to docs/admin-handoff.md instead' : ''}` }
    : { ok: true };
});

check('/api/health exists', () => {
  const candidates = ['app/api/health/route.ts', 'app/api/health/route.tsx', 'src/app/api/health/route.ts'];
  if (!candidates.some((c) => has(c))) {
    return { ok: false, msg: 'No /api/health route — the container never reports healthy → Deploy stage fails' };
  }
  const file = candidates.find((c) => has(c));
  const body = read(file);
  return /version|commit|sha/i.test(body) && !/\/\/.*version/i.test(body)
    ? { ok: 'warn', msg: `${file} may expose version/commit info — this endpoint is public` }
    : { ok: true };
});

// ── 2. Leftover placeholders ───────────────────────────────────────────────
check('No __*__ placeholders left', () => {
  const found = [];
  for (const f of CI_FILES) {
    if (!has(f)) continue;
    const hits = [...new Set([...read(f).matchAll(/__[A-Z][A-Z0-9_]*__/g)].map((m) => m[0]))];
    if (hits.length) found.push(`${f}: ${hits.join(', ')}`);
  }
  return found.length ? { ok: false, msg: found.join(' · ') } : { ok: true };
});

// ── 3. Jenkinsfile — structure ─────────────────────────────────────────────
const STAGES = [
  'Checkout',
  'Install',
  'Code Quality',
  'Unit Tests',
  'Build',
  'OWASP',
  'SonarQube',
  'Quality Gate',
  'Docker Build',
  'Deploy',
];
check('Jenkinsfile has 10 stages in order', () => {
  if (!jf) return { ok: false, msg: 'No Jenkinsfile' };
  const names = [...jf.matchAll(/stage\s*\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1]);
  const missing = STAGES.filter((s) => !names.some((n) => n.toLowerCase().includes(s.toLowerCase())));
  if (missing.length) return { ok: false, msg: `Missing stages: ${missing.join(', ')} (found ${names.length})` };
  // order check
  let cursor = -1;
  for (const s of STAGES) {
    const idx = names.findIndex((n, i) => i > cursor && n.toLowerCase().includes(s.toLowerCase()));
    if (idx === -1) return { ok: false, msg: `Stage "${s}" is out of order` };
    cursor = idx;
  }
  return { ok: true };
});

check('Quality Gate actually blocks the pipeline', () => {
  if (!jf) return { ok: false, msg: 'No Jenkinsfile' };
  if (!/waitForQualityGate/.test(jf)) return { ok: false, msg: 'No waitForQualityGate — the gate blocks nothing' };
  return /abortPipeline\s*:\s*true/.test(jf)
    ? { ok: true }
    : { ok: false, msg: 'waitForQualityGate without abortPipeline: true → gate goes red while the pipeline stays green' };
});

check('Scheduled jobs go through the prod compose cron service, not an in-app scheduler', () => {
  const deps = { ...(pkg?.dependencies ?? {}), ...(pkg?.devDependencies ?? {}) };
  const schedulers = ['node-cron', 'node-schedule', 'cron', 'toad-scheduler', 'agenda', 'bree'].filter((d) => d in deps);
  if (schedulers.length) {
    return { ok: false, msg: `package.json has ${schedulers.join(', ')} — org rule: jobs run from the prod compose cron service → /api/cron/<job> (references/scheduled-jobs.md)` };
  }
  const cronDir = ['app/api/cron', 'src/app/api/cron'].find((d) => has(d));
  if (!cronDir) return { ok: true };
  const routes = [];
  const walk = (dir) => {
    for (const e of readdirSync(p(dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(rel);
      else if (/^route\.(ts|js)$/.test(e.name)) routes.push(rel);
    }
  };
  walk(cronDir);
  const code = (r) => read(r).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/[^\n]*/g, '$1');
  const problems = [];
  for (const r of routes) {
    const src = code(r);
    if (!/CRON_SECRET/.test(src)) problems.push(`${r} never checks CRON_SECRET — proxy.ts lets /api/cron/ through without a session`);
    if (!/export\s+(async\s+)?function\s+POST\b|export\s+const\s+POST\b/.test(src)) problems.push(`${r} exports no POST — the cron call is a POST, every run would get 405`);
  }
  for (const f of ['docker-compose.yml', 'docker-compose.dev.yml'].filter((x) => has(x))) {
    // the app's own line (the cron service only interpolates ${CRON_SECRET} into its crontab)
    if (!/^\s*(-\s*)?CRON_SECRET\s*[:=]/m.test(read(f))) problems.push(`${f}: CRON_SECRET line still commented — the routes will 401 every cron call`);
  }
  return problems.length ? { ok: false, msg: problems.join(' · ') } : { ok: true };
});

check('The compose cron service is wired, prod only, in Bangkok time', () => {
  // references/scheduled-jobs.md: one crontab line per /api/cron/<job> route, inside the
  // busybox-crond `cron` service of docker-compose.yml only — never the host, never dev
  const live = (f) => (has(f) ? read(f).split('\n').filter((l) => !l.trim().startsWith('#')).join('\n') : '');
  if (/supercronic|jobs\.crontab/.test(live('Dockerfile') + live('docker-compose.yml'))) {
    return { ok: false, msg: 'supercronic / jobs.crontab left over — the kit runs busybox crond in alpine now: drop the Dockerfile [CRON] block + jobs.crontab, use the cron service of the cicd docker-compose.yml asset' };
  }
  const cronDir = ['app/api/cron', 'src/app/api/cron'].find((d) => has(d));
  const jobs = cronDir
    ? readdirSync(p(cronDir), { withFileTypes: true }).filter((e) => e.isDirectory() && ['route.ts', 'route.js'].some((f) => has(cronDir, e.name, f))).map((e) => e.name)
    : [];
  const cron = live('docker-compose.yml').split(/\n(?= {2}[\w-]+:\s*$)/m).find((b) => /\bcrond\b/.test(b));
  if (jobs.length && !cron) {
    return { ok: false, msg: `${cronDir}/ has ${jobs.join(', ')} but docker-compose.yml has no cron service — nothing ever calls them (no host crontab — references/scheduled-jobs.md)` };
  }
  if (!jobs.length && cron) {
    return { ok: false, msg: 'docker-compose.yml runs a cron service but there is no app/api/cron/<job> route — delete the [CRON] service' };
  }
  if (/\bcrond\b/.test(live('docker-compose.dev.yml'))) {
    return { ok: false, msg: 'docker-compose.dev.yml runs a cron daemon — the cron service is prod only, or every job runs twice (references/scheduled-jobs.md)' };
  }
  if (!cron) return { ok: true };
  const problems = [];
  const missing = jobs.filter((j) => !new RegExp(`/api/cron/${j}(?![\\w-])`).test(cron));
  if (missing.length) problems.push(`no crontab line for ${missing.join(', ')} — that route never runs`);
  if (/__[A-Z][A-Z0-9_]*__/.test(cron)) problems.push('placeholder left in the crontab (e.g. __JOB__)');
  if (/https?:\/\/app:/.test(cron)) problems.push('calls http://app:… — every project names its service `app` on proxy-network; call the app by its container name');
  if (!/\bTZ\s*[:=]\s*['"]?(ICT-7|Asia\/Bangkok)/.test(cron)) problems.push('the cron service has no TZ: ICT-7 — alpine is UTC, so every job runs 7 hours late');
  return problems.length ? { ok: false, msg: `docker-compose.yml cron service: ${problems.join(' · ')}` } : { ok: true };
});

check('Builds of the same job never overlap (disableConcurrentBuilds)', () => {
  if (!jf) return { ok: false, msg: 'No Jenkinsfile' };
  return /\boptions\s*\{[^}]*\bdisableConcurrentBuilds\s*\(/.test(jfActive)
    ? { ok: true }
    : { ok: false, msg: "no disableConcurrentBuilds() in the top-level options {} — two quick pushes run two Deploy stages at once (migrate + compose up on the same container); add it next to timestamps()" };
});

check('compose up pins the project name (-p)', () => {
  if (!jf) return { ok: false, msg: 'No Jenkinsfile' };
  const ups = jfActive.split('\n').filter((l) => /docker[ -]compose\b.*\bup\b/.test(l));
  const unpinned = ups.filter((l) => !/\s(-p\s|--project-name[\s=])/.test(l));
  return ups.length && !unpinned.length
    ? { ok: true }
    : { ok: false, msg: `compose up without -p: ${unpinned.map((l) => l.trim()).join(' | ') || 'no compose up found'} — the project name then follows the workspace dir, so a build in "<job>@2" fails with 'container name "/<app>" is already in use'; use docker compose -p \${imageName} -f \${composeFile} up -d --no-build` };
});

check('Shell blocks reading DATABASE_URL turn off xtrace (set +x)', () => {
  if (!jf) return { ok: false, msg: 'No Jenkinsfile' };
  const blocks = [...jfActive.matchAll(/("""|''')([\s\S]*?)\1/g)].map((m) => m[2]).filter((b) => /DATABASE_URL\s*=/.test(b));
  const leaky = blocks.filter((b) => !/^\s*set \+x\b/m.test(b.slice(0, b.search(/DATABASE_URL\s*=/))));
  return leaky.length
    ? { ok: false, msg: `${leaky.length} sh block(s) read DATABASE_URL without set +x first — Jenkins runs sh with -x and masks only the credential file path, so the trace prints the connection string (password included) into the console log` }
    : { ok: true };
});

check('CI mail sender reads NOTIFY_FROM', () => {
  if (!jf) return { ok: false, msg: 'No Jenkinsfile' };
  return /from:[^\n]*SMTP_FROM/.test(jf)
    ? { ok: 'warn', msg: 'emailext reads SMTP_FROM — the Jenkins global is NOTIFY_FROM, so the mail arrives as "Jenkins CI <null>"; use ${env.NOTIFY_FROM}' }
    : { ok: true };
});

check('post block complete (notifications + cleanWs)', () => {
  if (!jf) return { ok: false, msg: 'No Jenkinsfile' };
  const problems = [];
  if (!/emailext/.test(jf)) problems.push('no emailext');
  if (!/cleanWs/.test(jf)) problems.push('no cleanWs (workspace grows every build)');
  return problems.length ? { ok: false, msg: problems.join(' · ') } : { ok: true };
});

check('Braces balanced in the Jenkinsfile', () => {
  if (!jf) return { ok: false, msg: 'No Jenkinsfile' };
  // strip strings/comments first so braces inside text don't skew the count
  const stripped = jf
    .replace(/'''[\s\S]*?'''/g, '')
    .replace(/"""[\s\S]*?"""/g, '')
    .replace(/'[^'\n]*'/g, '')
    .replace(/"[^"\n]*"/g, '')
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const open = (stripped.match(/\{/g) ?? []).length;
  const close = (stripped.match(/\}/g) ?? []).length;
  return open === close
    ? { ok: true }
    : { ok: false, msg: `{ = ${open} but } = ${close} — Groovy cannot parse (usually a botched [SENTRY]/[DB] block removal)` };
});

check('No Groovy interpolation of secrets', () => {
  if (!jf) return { ok: false, msg: 'No Jenkinsfile' };
  // Strip single-quoted Groovy strings first — inside sh '''…''' a ${VAR} is
  // correct shell expansion, not Groovy interpolation leaking into the log
  const groovyInterpolated = jf.replace(/'''[\s\S]*?'''/g, '').replace(/'[^'\n]*'/g, '');
  const bad = [...groovyInterpolated.matchAll(/\$\{[^}]*(SECRET|PASSWORD|TOKEN|NVD|DSN)[^}]*\}/gi)].map(
    (m) => m[0]
  );
  return bad.length
    ? { ok: false, msg: `Secrets Groovy-interpolated (leak into the build log): ${[...new Set(bad)].join(', ')} — use '$VAR' so the shell expands` }
    : { ok: true };
});

// ── 4. [DB] / [SENTRY] consistency with reality ────────────────────────────
check('[DB] consistent with actual Prisma usage', () => {
  if (!jf || !pkg) return { ok: false, msg: 'No Jenkinsfile or package.json' };
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  const hasPrisma = Boolean(deps.prisma || deps['@prisma/client']);
  // [DB] tags live in comments — the functional signal is the active prisma command
  const marked = /\[DB\]/.test(jfActive) || /prisma/i.test(jfActive);
  if (hasPrisma && !marked) return { ok: false, msg: 'Project has Prisma but the Jenkinsfile has no prisma/migrate steps — deploys will skip migration' };
  if (!hasPrisma && marked) return { ok: false, msg: 'No Prisma but the Jenkinsfile still carries [DB] blocks — the stage will fail' };
  return { ok: true };
});

check('[SENTRY] consistent with actual Sentry usage', () => {
  if (!jf || !pkg) return { ok: false, msg: 'No Jenkinsfile or package.json' };
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  const hasSentry = Object.keys(deps).some((d) => d.startsWith('@sentry/'));
  const marked = /\[SENTRY\]|SENTRY_DSN/i.test(jfActive);
  if (hasSentry && !marked) return { ok: 'warn', msg: 'Project has Sentry but the Jenkinsfile passes no DSN build-arg → client-side DSN will be empty' };
  if (!hasSentry && marked) return { ok: false, msg: 'No Sentry but the Jenkinsfile still references sentry-dsn-* credentials — withCredentials will fail' };
  return { ok: true };
});

// ── 5. sonar-project.properties ────────────────────────────────────────────
const sonar = has('sonar-project.properties') ? read('sonar-project.properties') : '';
const sonarProp = (key) =>
  sonar
    .split('\n')
    .find((l) => l.trim().startsWith(`${key}=`))
    ?.split('=')
    .slice(1)
    .join('=')
    .trim();

check('Every path in sonar.sources / sonar.tests exists', () => {
  if (!sonar) return { ok: false, msg: 'No sonar-project.properties' };
  const missing = [];
  for (const key of ['sonar.sources', 'sonar.tests']) {
    const val = sonarProp(key);
    if (!val) continue;
    for (const entry of val.split(',').map((s) => s.trim()).filter(Boolean)) {
      if (!has(entry)) missing.push(`${key}: ${entry}`);
    }
  }
  return missing.length
    ? { ok: false, msg: `Nonexistent paths → sonar-scanner fails instantly: ${missing.join(' · ')}` }
    : { ok: true };
});

check('sonar points at the lcov file', () => {
  if (!sonar) return { ok: false, msg: 'No sonar-project.properties' };
  const val = sonarProp('sonar.javascript.lcov.reportPaths');
  if (!val) return { ok: false, msg: 'No sonar.javascript.lcov.reportPaths → new_coverage = 0% and nothing warns' };
  return val.includes('lcov.info')
    ? { ok: true }
    : { ok: 'warn', msg: `Configured value is "${val}" — normally coverage/lcov.info` };
});

// ── 6. compose / Dockerfile ────────────────────────────────────────────────
for (const f of ['docker-compose.yml', 'docker-compose.dev.yml'].filter(wanted)) {
  check(`${f} configured correctly`, () => {
    if (!has(f)) return { ok: false, msg: `No ${f}` };
    const body = read(f);
    const problems = [];
    if (/healthcheck/i.test(body) && !body.includes('127.0.0.1')) {
      problems.push('healthcheck not using 127.0.0.1 (localhost on Alpine resolves IPv6 and fails)');
    }
    if (!/pull_policy\s*:\s*never/.test(body)) {
      problems.push('no pull_policy: never (compose will try to pull a locally-built image)');
    }
    if (!/APP_PORT/.test(body)) problems.push('no APP_PORT override');
    // volumes must live under /home/docker02/appdata (org contract — Persistent data)
    const vols = [...body.matchAll(/^\s*-\s*(\/[^:\s]+):/gm)].map((m) => m[1]);
    const stray = vols.filter((v) => !v.startsWith('/home/docker02/appdata/'));
    if (stray.length) problems.push(`bind mount นอก /home/docker02/appdata: ${stray.join(', ')}`);
    return problems.length ? { ok: false, msg: problems.join(' · ') } : { ok: true };
  });
}

check('Version-skew protection: deploymentId wired through next.config, Dockerfile and both docker builds', () => {
  const problems = [];
  const cfg = ['next.config.ts', 'next.config.mjs', 'next.config.js'].find((f) => has(f));
  if (!cfg) problems.push('no next.config.*');
  else if (!/^\s*deploymentId\s*:/m.test(read(cfg).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''))) {
    problems.push(`${cfg} sets no deploymentId (deploymentId: process.env.NEXT_DEPLOYMENT_ID || undefined)`);
  }
  if (!has('Dockerfile')) problems.push('no Dockerfile');
  else {
    const df = read('Dockerfile');
    if (!/^\s*ARG\s+NEXT_DEPLOYMENT_ID\b/m.test(df)) problems.push('Dockerfile has no ARG NEXT_DEPLOYMENT_ID');
    if (!/NEXT_DEPLOYMENT_ID=\$/.test(df)) problems.push('Dockerfile never exports it (NEXT_DEPLOYMENT_ID=$NEXT_DEPLOYMENT_ID in the builder ENV block)');
  }
  // Every `docker build` command (up to its lone "." context line) must carry the build arg —
  // the builder-target image and the runner image share one id.
  const builds = jfActive.match(/docker build\b[\s\S]*?\n\s*\.\s*(?:\n|$)/g) ?? [];
  if (builds.length === 0) problems.push('no docker build command found in the Jenkinsfile');
  else {
    const without = builds.filter((b) => !/--build-arg\s+NEXT_DEPLOYMENT_ID=/.test(b)).length;
    if (without) problems.push(`${without} of ${builds.length} docker build commands lack --build-arg NEXT_DEPLOYMENT_ID=\${buildNum}`);
  }
  return problems.length
    ? { ok: false, msg: `${problems.join(' · ')} — a page left open across a deploy fails every Server Action (references/version-skew.md)` }
    : { ok: true };
});

check('Dockerfile has a HEALTHCHECK', () => {
  if (!has('Dockerfile')) return { ok: false, msg: 'No Dockerfile' };
  return /HEALTHCHECK/.test(read('Dockerfile'))
    ? { ok: true }
    : { ok: false, msg: 'No HEALTHCHECK — the Deploy stage cannot poll for healthy' };
});

check('/api/health builds: no cacheComponents beside `export const dynamic`', () => {
  const cfg = ['next.config.ts', 'next.config.mjs', 'next.config.js'].find((f) => has(f));
  const route = ['app/api/health/route.ts', 'src/app/api/health/route.ts'].find((f) => has(f));
  if (!cfg || !route) return { ok: true }; // each has its own check
  return /^\s*cacheComponents:\s*true/m.test(read(cfg)) && /^export const dynamic\b/m.test(read(route))
    ? { ok: false, msg: `${cfg} has cacheComponents: true (create-next-app 16.5 default) — next build rejects \`export const dynamic\` in ${route}; delete cacheComponents and partialPrefetching` }
    : { ok: true };
});

check('next.config enables standalone output', () => {
  const cfg = ['next.config.ts', 'next.config.mjs', 'next.config.js'].find((f) => has(f));
  if (!cfg) return { ok: false, msg: 'No next.config.* found' };
  return /output\s*:/.test(read(cfg)) && /standalone/.test(read(cfg))
    ? { ok: true }
    : { ok: false, msg: `${cfg} does not set output: 'standalone' — the Dockerfile's COPY .next/standalone will fail` };
});

// ── 7. Scripts the pipeline calls ──────────────────────────────────────────
check('npm scripts the pipeline calls are present', () => {
  if (!pkg) return { ok: false, msg: 'No package.json' };
  const missing = ['lint', 'format:check', 'test:coverage', 'build'].filter((s) => !pkg.scripts?.[s]);
  return missing.length
    ? { ok: false, msg: `Missing: ${missing.join(', ')} — run ugt-nextjs-test-lint-setup first` }
    : { ok: true };
});

check('.env / .env.dev are gitignored (and .env.example is not)', () => {
  if (!has('.gitignore')) return { ok: false, msg: 'No .gitignore — .env/.env.dev/.env.local would be committable' };
  const lines = read('.gitignore').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  const ignoresLiteral = (name) => lines.includes(name) || lines.includes(`/${name}`);
  const broadEnvGlob = lines.some((l) => /^\.env\*$/.test(l));
  const exampleExempted = lines.includes('!.env.example') || lines.includes('!/.env.example');
  const missing = ['.env', '.env.dev', '.env.local'].filter(
    (name) => !ignoresLiteral(name) && !broadEnvGlob
  );
  if (missing.length) return { ok: false, msg: `.gitignore doesn't cover: ${missing.join(', ')} — real secrets could be committed` };
  if (broadEnvGlob && !exampleExempted) {
    return { ok: false, msg: '.gitignore has a broad ".env*" rule with no "!.env.example" negation — the committable template would be ignored too' };
  }
  return { ok: true };
});

check('NODE_TLS_REJECT_UNAUTHORIZED=0 on in compose + .env.example (org standard)', () => {
  const files = ['docker-compose.yml', 'docker-compose.dev.yml', '.env.example'].filter((f) => has(f));
  const off = files.filter((f) => !/^\s*NODE_TLS_REJECT_UNAUTHORIZED\s*[:=]\s*['"]?0['"]?/m.test(read(f)));
  return off.length
    ? { ok: false, msg: `Missing or commented out in: ${off.join(', ')} — SSO/LDAP against the internal-CA servers fails without it` }
    : { ok: true };
});

check('TZ: Asia/Bangkok on the app in both compose files (org standard)', () => {
  const files = ['docker-compose.yml', 'docker-compose.dev.yml'].filter((f) => has(f));
  const off = files.filter((f) => !/^\s*TZ\s*[:=]\s*['"]?Asia\/Bangkok/m.test(read(f)));
  return off.length
    ? { ok: false, msg: `No TZ: Asia/Bangkok in: ${off.join(', ')} — the container runs UTC, so every local date ("today", month cutoff) is 7 hours off` }
    : { ok: true };
});

check('.env.example keeps the canonical section order', () => {
  if (!has('.env.example')) return { ok: 'warn', msg: '.env.example missing — database-setup writes the canonical one' };
  const env = read('.env.example');
  const at = ['1. App', '2. Database', '3. Auth', '4. Mail', '5. Upload', '6. Project', '7. Misc'].map((h) =>
    env.indexOf(`# ─── ${h}`)
  );
  if (at.includes(-1)) return { ok: 'warn', msg: 'Not on the canonical layout (sections 1–7, database-setup env.example) — re-sort the keys into it' };
  return at.every((v, i) => i === 0 || v > at[i - 1]) ? { ok: true } : { ok: false, msg: '.env.example sections out of order' };
});

check('"ไม่มี dev" in docs/admin-handoff.md agrees with the project', () => {
  if (!NO_DEV) return { ok: true };
  const dev = ['docker-compose.dev.yml', '.env.dev'].filter((f) => has(f));
  const names = read('docs/admin-handoff.md').match(/\*\/develop|`[a-z0-9][a-z0-9-]*-dev`/g);
  if (names) dev.push(`${[...new Set(names)].join(' ')} in the handoff`);
  return dev.length
    ? { ok: false, msg: `The handoff says there is no dev, but found: ${dev.join(', ')} — has dev → delete the [NODEV] line · no dev → remove these` }
    : { ok: true };
});

check('docs/admin-handoff.md rendered (no __*__ left)', () => {
  if (!has('docs/admin-handoff.md')) {
    return { ok: 'warn', msg: 'docs/admin-handoff.md missing — §4.6 renders it; the admin gets a chat snippet instead of a file' };
  }
  const hits = [...new Set([...read('docs/admin-handoff.md').matchAll(/__[A-Z][A-Z0-9_]*__/g)].map((m) => m[0]))];
  return hits.length
    ? { ok: false, msg: `placeholders left in docs/admin-handoff.md: ${hits.join(', ')} — the admin cannot act on a template` }
    : { ok: true };
});

check('docs/admin-db-setup*.sql rendered for table A (no password, no placeholders)', () => {
  const handoff = has('docs/admin-handoff.md') ? read('docs/admin-handoff.md') : '';
  if (!/### A\. SQL Server/.test(handoff)) return { ok: true }; // no [DB] table A
  const linked = [...new Set([...handoff.matchAll(/admin-db-setup(?:-prod|-dev)?\.sql/g)].map((m) => m[0]))];
  if (!linked.length) {
    return { ok: 'warn', msg: 'table A still lists manual SSMS steps — re-render it from the template so it points at docs/admin-db-setup*.sql (§4.6)' };
  }
  const bad = [];
  for (const f of linked) {
    if (!has('docs', f)) { bad.push(`docs/${f} missing (table A links it)`); continue; }
    const sql = read('docs', f);
    if (/RENDER RULES/.test(sql)) bad.push(`${f}: RENDER RULES header left in`);
    const hits = [...new Set([...sql.matchAll(/__[A-Z][A-Z0-9_]*__/g)].map((m) => m[0]))];
    if (hits.length) bad.push(`${f}: placeholders ${hits.join(', ')}`);
    if (/--\s*\[(PROD|DEV|OWNER|RWX)\]/.test(sql)) bad.push(`${f}: [PROD]/[DEV]/[OWNER]/[RWX] tags left in`);
    // "" accepted too: scripts rendered before the CHANGE_ME dummy
    if (!/:setvar\s+LoginPassword\s+"(CHANGE_ME)?"/.test(sql)) bad.push(`${f}: LoginPassword is not "CHANGE_ME" — a password in git is a leaked secret; reset it to the dummy and rotate the password`);
  }
  return bad.length ? { ok: false, msg: bad.join(' · ') } : { ok: true };
});

check('Every compose /home/docker02/appdata bind has its mkdir -p in the Jenkinsfile', () => {
  // The documented root:root failure (§4.3): a bind mount whose host dir the
  // Deploy stage never creates/chowns → docker creates it as root and the app
  // cannot write. Compare the <name> segment after /home/docker02/appdata/<project>/.
  const names = new Set();
  for (const f of ['docker-compose.yml', 'docker-compose.dev.yml']) {
    if (!has(f)) continue;
    // Comment-stripped, same reason as jfActive: the shipped compose documents
    // the [VOLUME] block as a `#` example naming /uploads — scanning the raw
    // file makes a project with no volumes FAIL on a bind that never existed.
    const composeActive = read(f)
      .split('\n')
      .filter((l) => !l.trim().startsWith('#'))
      .join('\n');
    for (const m of composeActive.matchAll(/\/home\/docker02\/appdata\/[^/\s:]+\/([^\s:]+):/g)) names.add(m[1]);
  }
  if (names.size === 0) return { ok: true, msg: 'no /home/docker02/appdata binds in compose — nothing to prepare' };
  // Match the path anywhere in the ACTIVE Jenkinsfile, not on `mkdir -p` lines:
  // the block iterates `for p in <path> <path>; do … mkdir -p "$p"`, so the
  // literal names live on the `for` line while the mkdir carries only `$p`.
  // jfActive, never jf: the shipped Jenkinsfile documents the step in a `//`
  // comment that already names /uploads and /reports, so scanning the raw file
  // lets the example satisfy the check for exactly those two volumes.
  const missing = [...names].filter((n) => !new RegExp(`/home/docker02/appdata/[^/\\s]+/${n}\\b`).test(jfActive));
  return missing.length
    ? { ok: false, msg: `compose binds the Deploy stage never creates: ${missing.join(', ')} — add them to the \`for p in …\` list in the [VOLUME] block, or dockerd makes them root-owned on first up -d and the app cannot write` }
    : { ok: true };
});

check('.dockerignore exists and covers the heavy build debris', () => {
  // COPY . . in the builder stage runs over a Jenkins workspace that already
  // holds node_modules/.next/coverage from earlier stages — without a
  // .dockerignore the build context balloons and stale artifacts leak in.
  if (!has('.dockerignore')) {
    return { ok: false, msg: 'No .dockerignore — Dockerfile does COPY . . over a workspace containing node_modules/.next/coverage/test-results/dc-report' };
  }
  const body = read('.dockerignore');
  const missing = ['node_modules', '.next', 'coverage', 'test-results', 'dc-report', '.git'].filter(
    (entry) => !body.split('\n').some((l) => l.trim().replace(/\/$/, '') === entry)
  );
  return missing.length
    ? { ok: 'warn', msg: `.dockerignore missing entries: ${missing.join(', ')}` }
    : { ok: true };
});

check('owasp-suppressions.xml is readable XML', () => {
  if (!has('owasp-suppressions.xml')) return { ok: false, msg: 'No owasp-suppressions.xml' };
  const body = read('owasp-suppressions.xml');
  if (!/<suppressions/.test(body)) return { ok: false, msg: 'No <suppressions> root element' };
  const noReason = [...body.matchAll(/<suppress>([\s\S]*?)<\/suppress>/g)].filter(
    (m) => !/<notes>/.test(m[1])
  ).length;
  return noReason
    ? { ok: false, msg: `${noReason} suppression(s) without a <notes> rationale` }
    : { ok: true };
});

// ── Report ─────────────────────────────────────────────────────────────────
const icon = { true: '✔', false: '✘', warn: '!' };
let failed = 0;
let warned = 0;
console.log('\nugt-nextjs-cicd-setup — verify (repo side)\n');
for (const r of results) {
  const state = r.ok === true ? 'true' : r.ok === 'warn' ? 'warn' : 'false';
  if (state === 'false') failed++;
  if (state === 'warn') warned++;
  console.log(`  ${icon[state]} ${r.name}${r.msg ? `\n      ${r.msg}` : ''}`);
}
console.log(
  `\n${results.length - failed - warned} passed · ${warned} warning(s) · ${failed} failed\n` +
    'Still needs admin confirmation: Jenkins tools/credentials/global env · SonarQube projects + Quality Gate · both webhooks · Lightweight checkout disabled\n'
);
process.exit(failed > 0 ? 1 : 0);
