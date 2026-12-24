#!/usr/bin/env node
// Runnable check for the harness layer that ugt-nextjs-full-setup installs (CLAUDE.md / rules / state / settings)
//
//   node <path-to-skill>/scripts/verify.mjs
//
// Anchors at process.cwd() as the project root — a file that should exist but
// can't be found is a FAIL, never a pass.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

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

// ── CLAUDE.md ──────────────────────────────────────────────────────────────
const claudeMd = has('CLAUDE.md') ? read('CLAUDE.md') : has('.claude/CLAUDE.md') ? read('.claude/CLAUDE.md') : null;

check('CLAUDE.md carries the ugt block', () => {
  if (claudeMd === null) return { ok: false, msg: 'No CLAUDE.md — knowledge dies with every session' };
  const start = claudeMd.includes('<!-- ugt:start');
  const end = claudeMd.includes('<!-- ugt:end');
  if (!start || !end) {
    return { ok: false, msg: 'ugt:start/ugt:end markers missing or unpaired — /plugin update cannot maintain the block' };
  }
  return { ok: true };
});

check('ugt block has no unresolved [PIPELINE] spans', () => {
  if (claudeMd === null) return { ok: false, msg: 'No CLAUDE.md' };
  // Spans are resolved at generation time (full-setup §4.1) — a leftover
  // marker means both pipelines' rows shipped, contradicting each other.
  // Scan only the ugt block: content outside ugt:start/ugt:end is the
  // project's own and step 1 must never touch it.
  const block = claudeMd.slice(claudeMd.indexOf('<!-- ugt:start'), claudeMd.indexOf('<!-- ugt:end'));
  if (block.includes('[PIPELINE')) {
    return { ok: false, msg: 'raw [PIPELINE:*] marker found inside the ugt block — it was pasted without resolving pipeline spans; re-run full-setup harness step 1 to regenerate it' };
  }
  return { ok: true };
});

check('ugt block is not from an older harness release', () => {
  if (claudeMd === null) return { ok: false, msg: 'No CLAUDE.md' };
  // The block is a paste-into-file asset — nothing syncs it after install, so
  // the version stamped into the start marker is the only staleness signal.
  const stamped = claudeMd.match(/<!--\s*ugt:start\s+v?(\d+\.\d+\.\d+)/)?.[1];
  const pluginJson = join(import.meta.dirname, '..', '..', '..', '.claude-plugin', 'plugin.json');
  const current = existsSync(pluginJson) ? JSON.parse(readFileSync(pluginJson, 'utf8')).version : null;
  if (!stamped) {
    return {
      ok: 'warn',
      msg: 'ugt:start marker carries no version — pre-4.49.0 block; re-apply assets/CLAUDE-block.md (full-setup §4.1) to pick up sizing + model-mode precedence sections',
    };
  }
  if (!current) return { ok: 'warn', msg: 'cannot read the plugin version to compare against' };
  const cmp = stamped.split('.').map(Number);
  const cur = current.split('.').map(Number);
  const older = cmp[0] < cur[0] || (cmp[0] === cur[0] && cmp[1] < cur[1]);
  return older
    ? { ok: 'warn', msg: `block written by ${stamped}, plugin is ${current} — re-apply assets/CLAUDE-block.md to pick up harness changes` }
    : { ok: true };
});

check('CLAUDE.md within 200 lines', () => {
  if (claudeMd === null) return { ok: false, msg: 'No CLAUDE.md' };
  const lines = claudeMd.split('\n').length;
  if (lines > 200) {
    return { ok: false, msg: `${lines} lines — over the 200-line target hurts adherence; move path-bound rules to .claude/rules/` };
  }
  return lines > 160 ? { ok: 'warn', msg: `${lines} lines — approaching the 200 cap` } : { ok: true };
});

check('CLAUDE.md imports team state', () => {
  if (claudeMd === null) return { ok: false, msg: 'No CLAUDE.md' };
  return /@\.claude\/state\/handoff\.md/.test(claudeMd)
    ? { ok: true }
    : { ok: false, msg: 'No `@.claude/state/handoff.md` import — next session will not see team state' };
});

check('Every npm script the ugt block lists exists', () => {
  if (claudeMd === null) return { ok: false, msg: 'No CLAUDE.md' };
  if (!has('package.json')) return { ok: false, msg: 'No package.json' };
  const scripts = JSON.parse(read('package.json')).scripts ?? {};
  const block = claudeMd.slice(claudeMd.indexOf('<!-- ugt:start'), claudeMd.indexOf('<!-- ugt:end'));
  const missing = [...block.matchAll(/^npm run ([\w:-]+)/gm)].map((m) => m[1]).filter((s) => !scripts[s]);
  return missing.length
    ? { ok: false, msg: `package.json has no script: ${missing.join(', ')} — drop those lines from the block's Commands (full-setup §4.1)` }
    : { ok: true };
});

check('CLAUDE.md imports AGENTS.md when there is one', () => {
  if (claudeMd === null || !has('AGENTS.md')) return { ok: true };
  return /^@(\.\/)?AGENTS\.md/m.test(claudeMd)
    ? { ok: true }
    : { ok: 'warn', msg: 'No `@AGENTS.md` line — Claude Code skips AGENTS.md once a CLAUDE.md exists, so the rules Next.js writes there never load (full-setup §4.1)' };
});

check('No __*__ placeholders left in CLAUDE.md', () => {
  if (claudeMd === null) return { ok: false, msg: 'No CLAUDE.md' };
  const hits = [...new Set([...claudeMd.matchAll(/__(PROJECT_NAME|BASE_PATH_PROD|BASE_PATH_DEV)__/g)].map((m) => m[0]))];
  return hits.length ? { ok: false, msg: `Unsubstituted: ${hits.join(', ')}` } : { ok: true };
});

// ── .claude/rules ──────────────────────────────────────────────────────────
check('Existing rules declare paths frontmatter', () => {
  if (!has('.claude/rules')) return { ok: 'warn', msg: 'No .claude/rules/ (no module installed yet?)' };
  const files = readdirSync(p('.claude/rules')).filter((f) => f.endsWith('.md'));
  if (!files.length) return { ok: 'warn', msg: '.claude/rules/ is empty' };
  const bad = [];
  for (const f of files) {
    if (f.endsWith('-done.md')) continue; // <project>-done.md applies to every task — no paths by contract (ugt-core harness.md)
    const body = read('.claude/rules', f);
    if (!body.startsWith('---')) {
      bad.push(`${f} (no frontmatter → loads every session instead of per-path)`);
      continue;
    }
    const fm = body.slice(3, body.indexOf('---', 3));
    if (!/paths\s*:/.test(fm)) bad.push(`${f} (frontmatter has no paths)`);
  }
  return bad.length ? { ok: false, msg: bad.join(' · ') } : { ok: true, msg: `${files.length} file(s) found` };
});

check('Rules exist for every installed module', () => {
  const pkg = has('package.json') ? JSON.parse(read('package.json')) : null;
  if (!pkg) return { ok: false, msg: 'No package.json' };
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  const expected = [];
  if (deps.prisma || deps['@prisma/client']) expected.push('ugt-nextjs-database.md');
  if (deps['better-auth']) expected.push('ugt-nextjs-auth.md');
  if (has('Jenkinsfile')) expected.push('ugt-nextjs-ci.md');
  if (deps.nodemailer) expected.push('ugt-nextjs-mail.md');
  if (has('lib/storage.ts') || has('src/lib/storage.ts')) expected.push('ugt-nextjs-upload.md');
  // docs/DESIGN.md is the design module's own deliverable — no dependency
  // identifies it (the kit installs shadcn/tailwind that a project may already
  // have), so the agreement file is the signal. Without this line the design
  // module was the one §4.2 names that nothing ever checked.
  if (has('docs/DESIGN.md')) expected.push('ugt-nextjs-design.md');
  const missing = expected.filter((f) => !has('.claude/rules', f));
  return missing.length
    ? { ok: false, msg: `Module installed but rules missing: ${missing.join(', ')} — its rules will never load while editing` }
    : { ok: true };
});

// ── .claude/state ──────────────────────────────────────────────────────────
check('No legacy v2.x state files (must be migrated)', () => {
  const legacy = ['checkpoint.md', 'mode.md', 'project-notes.md'].filter((f) => has('.claude/state', f));
  return legacy.length
    ? { ok: false, msg: `Found .claude/state/${legacy.join(', ')} — v2.x layout; migrate per the ugt-nextjs-platform v3.0.0 CHANGELOG (contents move to handoff.md / model-mode.md / docs/project-context/)` }
    : { ok: true };
});

check('handoff.md exists with all sections and was actually updated', () => {
  if (!has('.claude/state/handoff.md')) return { ok: false, msg: 'No .claude/state/handoff.md' };
  const body = read('.claude/state/handoff.md');
  const needed = ['## In progress', '## Next', '## Open Questions', '## Done'];
  const missing = needed.filter((h) => !body.includes(h));
  if (missing.length) return { ok: false, msg: `Missing sections: ${missing.join(', ')}` };
  return /<YYYY-MM-DD>/.test(body)
    ? { ok: false, msg: 'Still contains <YYYY-MM-DD> — the file has never been really updated' }
    : { ok: true };
});

check('model-mode.md declares a valid model mode', () => {
  if (!has('.claude/state/model-mode.md')) {
    return { ok: 'warn', msg: 'No .claude/state/model-mode.md — subagent dispatches inherit the session model; run /ugt-model-mode auto to create it' };
  }
  return /Current mode:\s*\*\*(easy|default|god|auto)\*\*/.test(read('.claude/state/model-mode.md'))
    ? { ok: true }
    : { ok: false, msg: 'model-mode.md has no `Current mode: **easy|default|god|auto**` line — rewrite it with /ugt-model-mode' };
});

// Bundle detection mirrors SKILL.md §4.3: the resolved CLAUDE.md block is the
// committed record of the bundle (settings.json no longer carries enabledPlugins).
const mattpocockBundle = /### Merging a feature branch \(mattpocock\)/.test(claudeMd ?? '');
const keepsAdrs = has('docs/adr') || mattpocockBundle;

check('docs/project-context/ knowledge base exists', () => {
  const FILES = ['00-index.md', 'board.md', 'architecture.md', 'business-rules.md', 'api.md', 'troubleshooting.md'];
  if (!keepsAdrs) FILES.push('decisions.md');
  if (!has('docs/project-context')) {
    return { ok: false, msg: 'No docs/project-context/ — run ugt-context to bootstrap the knowledge base' };
  }
  const missing = FILES.filter((f) => !has('docs/project-context', f));
  if (missing.length) return { ok: false, msg: `docs/project-context/ missing: ${missing.join(', ')}` };
  // One decision home: a project that keeps ADRs must not also carry decisions.md.
  return keepsAdrs && has('docs/project-context', 'decisions.md')
    ? { ok: false, msg: 'both docs/adr/ and docs/project-context/decisions.md exist — two decision homes; keep ADRs, delete decisions.md and point 00-index.md at docs/adr/' }
    : { ok: true };
});

check('CODING_STANDARDS.md present on the mattpocock bundle', () => {
  if (!mattpocockBundle) return { ok: true, msg: 'not the mattpocock bundle — skipped' };
  return has('CODING_STANDARDS.md')
    ? { ok: true }
    : { ok: false, msg: "No CODING_STANDARDS.md — mattpocock's /code-review Standards axis reads only that file, so org rules are invisible to it; copy assets/CODING_STANDARDS.md (full-setup §4.5b)" };
});

check('REVIEW.md present (review policy)', () =>
  has('REVIEW.md')
    ? { ok: true }
    : { ok: false, msg: 'No REVIEW.md — reviewers fall back to generic checks and report what the Quality Gate already enforces; copy assets/REVIEW.md (full-setup §4.5c)' });

check('CLAUDE.md imports the knowledge index', () => {
  if (claudeMd === null) return { ok: false, msg: 'No CLAUDE.md' };
  return /@docs\/project-context\/00-index\.md/.test(claudeMd)
    ? { ok: true }
    : { ok: false, msg: 'No `@docs/project-context/00-index.md` import — sessions will not see the knowledge index' };
});

check('No secrets leaked into committed state/knowledge files', () => {
  const suspicious = /(password|secret|client_secret|api[_-]?key|bearer)\s*[=:]\s*\S{8,}/i;
  const bad = [];
  if (has('.claude/state', 'handoff.md') && suspicious.test(read('.claude/state', 'handoff.md'))) bad.push('handoff.md');
  if (has('docs/project-context')) {
    for (const f of readdirSync(p('docs/project-context')).filter((f) => f.endsWith('.md'))) {
      if (suspicious.test(read('docs/project-context', f))) bad.push(`project-context/${f}`);
    }
  }
  return bad.length
    ? { ok: false, msg: `${bad.join(', ')} may contain a secret — these files are committed` }
    : { ok: true };
});

// ── layout + document homes (references/project-layout.md) ─────────────────
check('Next.js app sits at the repo root', () => {
  if (APP === ROOT) return { ok: true };
  const dirs = readdirSync(ROOT, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith('.')).map((e) => e.name);
  const service = dirs.find((d) => ['pyproject.toml', 'requirements.txt', 'Cargo.toml'].some((f) => existsSync(join(ROOT, d, f))));
  return service
    ? { ok: true, msg: `mixed repo (${service}/) — split layout kept` }
    : { ok: 'warn', msg: 'the only app lives in a subfolder — move it to the root (references/project-layout.md §3), or record the ⚠ deviation' };
});

check('A repo that deploys has docs/admin-handoff.md', () => {
  if (!has('Jenkinsfile')) return { ok: true };
  return has('docs/admin-handoff.md')
    ? { ok: true }
    : { ok: false, msg: 'Jenkinsfile but no docs/admin-handoff.md — the admin steps live in a README or nowhere; render it from the cicd-setup template (references/project-layout.md §4)' };
});

// ── work saved in the browser (references/module-fit.md §What users save) ──
// A warning, not a failure: preferences belong in localStorage, and only a person can
// tell the two apart. A recorded deviation does not silence it — ugt-wits carried
// "⚠ deviation: no database" that a session, not the user, had decided (2026-12-22).
check('No user data saved only in the browser', () => {
  // The key must END in a preference word: "view-mode" is one, "customer-views" and "lead-filter-notes" are data.
  const PREFS = /(^|-)(theme|dark|sidebar|collapsed?|columns?|prefs|preferences|density|locale|lang|language|sort|sorting|filters?|view|tabs?|page-size|dismissed|seen|tour|expanded)(-(mode|state|order|by|width|open|key|v?\d+))*$/;
  const isPref = (key) =>
    PREFS.test(key.replace(/\$\{[^}]*\}?/g, '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''));
  const SKIP = new Set(['node_modules', '.next', '.git', 'coverage', 'test-results', 'generated', '.claude', 'public']);
  const hits = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, e.name);
      if (e.isDirectory()) {
        if (!SKIP.has(e.name)) walk(full);
      } else if (/\.[jt]sx?$/.test(e.name) && !/\.(test|spec)\./.test(e.name) && e.name !== 'table-prefs.ts') {
        const body = readFileSync(full, 'utf8');
        const keys = [...body.matchAll(/localStorage\.setItem\(\s*([^,]+),/g)].map(([, arg]) => {
          const name = arg.trim();
          return body.match(new RegExp(`const ${name.replace(/\W/g, '\\$&')}\\b[^=\\n]*=\\s*(['"\`][^'"\`]+)`))?.[1].slice(1) ?? name.replace(/['"`]/g, '');
        });
        if (/\bfrom ['"]zustand\/middleware['"]/.test(body) && /\bpersist\s*[<(]/.test(body)) keys.push('zustand persist');
        if (/\bindexedDB\.open\(/.test(body)) keys.push('indexedDB');
        const data = [...new Set(keys)].filter((k) => !isPref(k));
        if (data.length) hits.push(`${relative(ROOT, full).split('\\').join('/')} (${data.join(', ')})`);
      }
    }
  };
  walk(APP);
  return hits.length
    ? { ok: 'warn', msg: `${hits.slice(0, 5).join(' · ')}${hits.length > 5 ? ` …and ${hits.length - 5} more` : ''} — users' work lives in one browser: nobody else sees it and clearing the browser deletes it. Ask the user about Database (references/module-fit.md §What users save), unless these are only preferences` }
    : { ok: true };
});

// ── settings / gitignore ───────────────────────────────────────────────────
check('.claude/settings.json declares marketplace, no project-scope plugin', () => {
  if (!has('.claude/settings.json')) {
    return { ok: false, msg: 'No .claude/settings.json — people cloning the repo will not be offered the ugt marketplace' };
  }
  let s;
  try {
    s = JSON.parse(read('.claude/settings.json'));
  } catch (error) {
    return { ok: false, msg: `Broken JSON: ${error.message}` };
  }
  const problems = [];
  const ugt = s.extraKnownMarketplaces?.ugt;
  if (!ugt) problems.push('no extraKnownMarketplaces.ugt');
  else if (ugt.autoUpdate !== true) problems.push('extraKnownMarketplaces.ugt has no "autoUpdate": true — the team stays on old plugin versions until someone updates by hand');
  const projectScoped = Object.keys(s.enabledPlugins ?? {}).filter((k) => k.endsWith('@ugt'));
  if (projectScoped.length) {
    problems.push(
      `enabledPlugins carries ${projectScoped.join(', ')} — every machine that opens the repo gets a project-scope install that updates separately; ` +
        `run \`claude plugin uninstall <key> --scope project\` for each (removes the key and this machine's record), install at user scope if missing, then commit`
    );
  }
  const raw = JSON.stringify(s);
  if (/__[A-Z][A-Z0-9_]*__/.test(raw)) problems.push('unsubstituted __*__ placeholder in settings.json');
  return problems.length ? { ok: false, msg: problems.join(' · ') } : { ok: true };
});

check('.gitignore: logs + real data ignored, state committed', () => {
  if (!has('.gitignore')) return { ok: false, msg: 'No .gitignore' };
  const ig = read('.gitignore');
  const problems = [];
  if (!/\.claude\/logs/.test(ig)) problems.push('.claude/logs/ not ignored (audit logs would be committed)');
  if (!/^requirements\/raw\/\*\*\/\*\.xlsx\s*$/m.test(ig) || !/^docs\/business\/?\s*$/m.test(ig)) {
    problems.push('real-data patterns missing (requirements/raw/**/*.xlsx … · docs/business/) — business files would be committable');
  }
  if (/^\.claude\/?\s*$/m.test(ig)) {
    problems.push('.claude/ ignored wholesale → team state and rules will never be committed');
  }
  return problems.length ? { ok: false, msg: problems.join(' · ') } : { ok: true };
});

// ── report ────────────────────────────────────────────────────────────────
const icon = { true: '✔', false: '✘', warn: '!' };
let failed = 0;
let warned = 0;
console.log('\nugt-nextjs-full-setup — verify (harness layer)\n');
for (const r of results) {
  const state = r.ok === true ? 'true' : r.ok === 'warn' ? 'warn' : 'false';
  if (state === 'false') failed++;
  if (state === 'warn') warned++;
  console.log(`  ${icon[state]} ${r.name}${r.msg ? `\n      ${r.msg}` : ''}`);
}
console.log(
  `\n${results.length - failed - warned} passed · ${warned} warning(s) · ${failed} failed\n` +
    "Also run each installed module's own verify.mjs (database / test-lint / design / auth / cicd, plus mail / upload when installed)\n"
);
process.exit(failed > 0 ? 1 : 0);
