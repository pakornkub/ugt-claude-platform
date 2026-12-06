#!/usr/bin/env node
// Runnable greppable subset of the ugt-nextjs-pitfalls rules
//
//   node <path-to-skill>/scripts/verify.mjs          ← checks only files changed vs HEAD
//   node <path-to-skill>/scripts/verify.mjs --all    ← scans the whole project
//
// Errors exit 1; warnings (anchor-dependent patterns that need a human eye)
// never fail the run. Everything not greppable stays in the references.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const ALL = process.argv.includes('--all');
const isSource = (f) => /\.(ts|tsx)$/.test(f) && !/\.d\.ts$/.test(f);
const isAppSource = (rel) => /^(app|components|lib|hooks)\//.test(rel);

function walkAll() {
  const skip = new Set(['node_modules', '.next', '.git', 'coverage', 'test-results', 'generated', '.claude']);
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      if (skip.has(entry)) continue;
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (isSource(entry)) out.push(full);
    }
  };
  walk(ROOT);
  return out;
}

function changedFiles() {
  try {
    const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });
    const tracked = git('diff', '--name-only', 'HEAD').split('\n');
    const untracked = git('ls-files', '--others', '--exclude-standard').split('\n');
    return [...new Set([...tracked, ...untracked])]
      .map((f) => f.trim())
      .filter((f) => f && isSource(f))
      .map((f) => join(ROOT, f))
      .filter((f) => existsSync(f));
  } catch {
    return null;
  }
}

let files;
let scope;
if (ALL) {
  files = walkAll();
  scope = `whole project (${files.length} files)`;
} else {
  const changed = changedFiles();
  if (changed === null) {
    files = walkAll();
    scope = `whole project (${files.length} files) — not a git repo, cannot diff against HEAD`;
  } else {
    files = changed;
    scope = `files changed vs HEAD (${files.length} files) — use --all to scan the whole project`;
  }
}

const stripComments = (line) => line.replace(/\/\/.*$/, '');

// Line-level rules. severity: 'error' | 'warn'
const RULES = [
  {
    id: 'BASEPATH',
    severity: 'error',
    name: "bare fetch('/api/…') — 404s in every deployed env (basePath)",
    test: (l) => /fetch\s*\(\s*[`'"]\/api\//.test(l),
    fix: 'fetch(`${env.NEXT_PUBLIC_BASE_PATH}/api/...`) — import { env } from "@/lib/env"',
  },
  {
    id: 'SELECT-EMPTY',
    severity: 'error',
    name: '<SelectItem value=""> — value ว่างชนกลไก "ยังไม่เลือก" ของ Select (Base UI เงียบ ๆ · Radix เดิม throw)',
    test: (l) => /<SelectItem\b[^>]*value=(""|''|\{\s*(''|"")\s*\})/.test(l),
    fix: 'use the "__none__" sentinel and map it back to undefined/null in onValueChange',
  },
  {
    id: 'BE-YEAR',
    severity: 'error',
    name: '±543 Buddhist-era math — the org rule is ค.ศ. always (มติ 2026-08-24), so no BE code path exists anywhere',
    // No helper exemption on purpose: there is no sanctioned conversion
    // helper to exempt. The old rule waved this through inside
    // /format-date|utils/ — a path that never matched the kit's real
    // formatter (lib/format.ts) anyway, so it only ever hid violations.
    test: (l) => /[+-]\s*543\b/.test(l),
    fix: 'store CE, display CE — delete the conversion; render years through lib/format.ts (th-TH-u-ca-gregory)',
  },
  {
    id: 'DATE-ANCHOR',
    severity: 'warn',
    name: '.toISOString().slice(0, 10) — correct ONLY for UTC-anchored Dates (SQL DATE); shifts −1 day on local-midnight Dates',
    test: (l) => /\.toISOString\(\)\.slice\(\s*0\s*,\s*10\s*\)/.test(l),
    fix: 'local-parsed Date → toLocalYmd() (local getters); SQL-DATE-sourced Date → this is fine',
  },
  {
    id: 'DATE-BIND',
    severity: 'warn',
    name: 'startOfDay(...) near $queryRaw/EXEC — a Date param binds as UTC and reads the previous day on UTC+7',
    test: (l) => /\$(queryRaw|executeRaw)[^`]*`[^`]*\$\{\s*startOfDay\(/.test(l) || /EXEC\s+\w+[^`]*\$\{\s*startOfDay\(/.test(l),
    fix: 'bind toLocalYmd(date) — a YYYY-MM-DD string, never a Date object',
  },
];

// File-level (multi-line) warn checks — Prettier wraps the realistic cases over several lines.
const FILE_RULES = [
  {
    id: 'THAI-MONO',
    name: 'Thai text inside a font-mono element — monospace fonts have no Thai glyphs, the fallback renders it garbled',
    // element text up to the next tag; `=>` is not the end of the opening tag
    re: /font-mono(?:[^>]|=>)*(?<!=)>[^<{]*[฀-๿]/g,
    fix: 'keep the label in the UI font; wrap only the digits/codes in <span className="font-mono tabular-nums">',
  },
  {
    id: 'WINDOW-IN-RENDER',
    name: 'state initializer / render body reads window/matchMedia/storage — server and first client render differ (React #418)',
    re: /useState\s*(?:<[^()]*?>)?\s*\(\s*(?:\(\)\s*=>)?[^;]*?\b(?:typeof window|window\.|matchMedia|innerWidth|localStorage|sessionStorage|navigator\.)|^\s*const\s+\w+\s*=\s*typeof window\s*!==?\s*['"]undefined['"]\s*&&/gm,
    fix: 'useSyncExternalStore(subscribe, getSnapshot, () => false) or read it in an effect — first render must match the server (references/browser-runtime.md §2)',
  },
];
// Comments → blanks with their newlines kept (line numbers stay right): /* */, {/* */}, // after whitespace
const blankComments = (s) =>
  s
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ''))
    .replace(/(^|\s)\/\/[^\n]*/gm, (m) => m.replace(/[^\n]/g, ''));

const findings = new Map();
const swallowCatches = [];
const missingGetRowId = [];
const missingNoMemo = [];

for (const file of files) {
  const rel = relative(ROOT, file).split('\\').join('/');
  if (ALL && !isAppSource(rel)) continue; // paths scope of the skill
  const body = readFileSync(file, 'utf8');
  const lines = body.split('\n');

  lines.forEach((raw, i) => {
    const line = stripComments(raw);
    for (const rule of RULES) {
      if (rule.exempt?.(rel)) continue;
      if (rule.test(line)) {
        const key = `${rule.id} — ${rule.name}`;
        if (!findings.has(key)) findings.set(key, { severity: rule.severity, fix: rule.fix, hits: [] });
        findings.get(key).hits.push(`${rel}:${i + 1}`);
      }
    }
  });

  const code = blankComments(body);
  for (const rule of FILE_RULES) {
    for (const m of code.matchAll(rule.re)) {
      const key = `${rule.id} — ${rule.name}`;
      if (!findings.has(key)) findings.set(key, { severity: 'warn', fix: rule.fix, hits: [] });
      findings.get(key).hits.push(`${rel}:${code.slice(0, m.index).split('\n').length}`);
    }
  }

  // catch that swallows into an empty/default result (multi-line, error)
  for (const m of body.matchAll(/catch\s*(\([^)]*\))?\s*\{\s*(?:\/\/[^\n]*\s*)?return\s+(\[\]|null|undefined|\{\}|'')\s*;?\s*\}/g)) {
    const lineNo = body.slice(0, m.index).split('\n').length;
    swallowCatches.push(`${rel}:${lineNo}`);
  }

  // useReactTable without 'use no memo' (file-level, error) — React Compiler
  // memoizes the table's state reads away and sort/filter/pagination freeze
  if (/useReactTable\s*\(/.test(body) && !/['"]use no memo['"]/.test(body)) {
    missingNoMemo.push(rel);
  }

  // selectable DataTable without getRowId (multi-line, warn)
  for (const m of body.matchAll(/<DataTable\b[\s\S]{0,800}?\/?>/g)) {
    if (/onSelectionChange/.test(m[0]) && !/getRowId/.test(m[0])) {
      const lineNo = body.slice(0, m.index).split('\n').length;
      missingGetRowId.push(`${rel}:${lineNo}`);
    }
  }
}

// ── Report ─────────────────────────────────────────────────────────────────
console.log(`\nugt-nextjs-pitfalls — verify\nScope: ${scope}\n`);

let errors = 0;
let warns = 0;
const report = (label, severity, hits, fix) => {
  if (!hits.length) return;
  if (severity === 'error') errors++;
  else warns++;
  console.log(`  ${severity === 'error' ? '✘' : '!'} ${label} — ${hits.length} hit(s)`);
  for (const h of hits.slice(0, 8)) console.log(`      ${h}`);
  if (hits.length > 8) console.log(`      … and ${hits.length - 8} more`);
  console.log(`      fix: ${fix}`);
};

if (files.length === 0) {
  console.log('  (no .ts/.tsx files to check)\n');
} else {
  for (const [name, { severity, fix, hits }] of findings) report(name, severity, hits, fix);
  report(
    'SWALLOW — catch {} returning an empty/default value masks DB/schema errors as "no data"',
    'error',
    swallowCatches,
    'log and rethrow; let the route/caller decide the HTTP status',
  );
  report(
    'GETROWID — selectable <DataTable> without getRowId (selection rides on row index)',
    'warn',
    missingGetRowId,
    'pass getRowId={(row) => row.id} so selection survives data swaps',
  );
  report(
    "NO-MEMO — useReactTable without a 'use no memo' directive (React Compiler freezes sort/filter/pagination)",
    'error',
    missingNoMemo,
    "add 'use no memo'; as the first statement of the component that calls useReactTable",
  );
  if (!errors && !warns) console.log('  ✔ no greppable pitfalls found in the checked scope');
}

console.log(
  `\n${errors} error group(s), ${warns} warning group(s)\n` +
    'Not machine-checkable here: Date params bound into $queryRaw (assert bound params in tests) ·\n' +
    'React Query invalidation after mutations · dataset filters re-fetching server-side ·\n' +
    'useMemo on data props · fail-closed gates · scope overrides · flex-1 squeezing a control ·\n' +
    'files replaced in public/ under the same name — see the references.\n',
);
process.exit(errors > 0 ? 1 : 0);
